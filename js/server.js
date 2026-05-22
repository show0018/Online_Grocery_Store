const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app =express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const crypto = require("crypto");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@admin.com";
const ADMIN_PHONE = process.env.ADMIN_PHONE || "1234567890";
const adminTokens = new Set();

function requireAdmin(req, res, next) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");

    if (!token || !adminTokens.has(token)) {
        return res.status(401).json({ error: "Forbidden" });
    }
    next();
}

app.post("/api/admin/login", (req, res) => {
    const { email, phone } = req.body;

    if (email === ADMIN_EMAIL && phone === ADMIN_PHONE) {
        const token = crypto.randomUUID();
        adminTokens.add(token);
        return res.json({ success: true, token });
    }
    res.status(401).json({ error: "Invalid credentials" });
    });

//Database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "assignment1",
    port: process.env.DB_PORT || 3307
});

db.connect(err => {
    if(err){
        console.error("Connection error", err);
    }else{
        console.log("Successfully connection with database")
    }
});

app.get("/api/products", (req, res) => {
    db.query("SELECT * FROM products", (err, results) => {
        if (err){
            console.error("Query Error");
            res.status(500).json({ error: "Database error" });
        }else{
            res.json(results);
        }
    });
});

function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, result) => {
            if (err) reject(err);
            else resolve(result);
        });
    });
}

function beginTransaction() {
    return new Promise((resolve, reject) => {
        db.beginTransaction(err => {
            if (err) reject(err);
            else resolve();
        });
    });
}

function commitTransaction() {
    return new Promise((resolve, reject) => {
        db.commit(err => {
            if (err) reject(err);
            else resolve();
        });
    });
}

function rollbackTransaction() {
    return new Promise(resolve => {
        db.rollback(() => resolve());
    });
}

app.post("/api/placeOrder", async (req, res) => {
    console.log("Received request to place order");
    console.log("Order Data:", req.body);
    
    const { recipientName, address, phone, email, cart } = req.body;
    const cartItems = Object.entries(cart || {});

    if (!recipientName || !address || !phone || !email || cartItems.length === 0) {
        return res.status(400).json({ success: false, message: "Order details are incomplete" });
    }

    try {
        await beginTransaction();

        for (const [productId, product] of cartItems) {
            const quantity = Number(product.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                await rollbackTransaction();
                return res.status(400).json({ success: false, message: "Invalid item quantity" });
            }

            const updateResult = await runQuery(
                "UPDATE products SET in_stock = in_stock - ? WHERE product_id = ? AND in_stock >= ?",
                [quantity, productId, quantity]
            );

            if (updateResult.affectedRows === 0) {
                await rollbackTransaction();
                return res.json({
                    success: false,
                    message: `${product.product_name} is out of stock or has insufficient quantity`
                });
            }
        }

        for (const [productId, product] of cartItems) {
            await runQuery(
                `
                INSERT INTO orders (product_id, quantity, recipient_name, email, phone, address)
                VALUES (?, ?, ?, ?, ?, ?)
                `,
                [
                    productId,
                    product.quantity,
                    recipientName,
                    email,
                    phone,
                    address
                ]
            );
        }

        await commitTransaction();
        res.json({ success: true });
    } catch (error) {
        await rollbackTransaction();
        console.error("Error placing order:", error);
        res.status(500).json({ success: false, message: "An error occurred while processing the order" });
    }
});

app.post("/api/purchases", requireAdmin, (req, res) => {
    const sql = `
        SELECT o.order_id, o.recipient_name, o.address, o.timestamp,
        p.product_name, o.quantity, o.email, o.phone
        FROM orders o
        JOIN products p ON o.product_id = p.product_id
        ORDER BY o.timestamp DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Failed to fetch purchase history:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
});


//Server satrt
app.listen(PORT, ()=> {
    console.log(`http://localhost:${PORT}`);
});
