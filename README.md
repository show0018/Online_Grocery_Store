Overview
This project is an online grocery store system designed to simulate a real-world e-commerce experience.
Users can explore products by category, add them to a cart, update quantities, and place orders.

The application focuses on usability, responsive design, and practical implementation of front-end and back-end integration.

Features
- Browse products by category and subcategory
- Search products with keyword suggestions
- Add items to the shopping cart
- Update item quantity or remove items
- Cart persistence using localStorage (20-minute session)
- Disable purchase when items are out of stock
- Order processing and tracking
- Responsive UI with interactive product highlighting

Setup
1. Install and start MariaDB/MySQL.
2. Create the database and import the SQL file:

```sql
CREATE DATABASE IF NOT EXISTS assignment1;
USE assignment1;
SOURCE /path/to/Online_Grocery_Store-main/assignment1.sql;
```

3. Install the Node dependencies:

```bash
cd js
npm install
```

4. Start the API server:

```bash
node server.js
```

By default, the API runs on `http://localhost:3001` and connects to MariaDB with:

- host: `localhost`
- user: `root`
- password: empty
- database: `assignment1`
- port: `3307`

If your database uses another port, start the server with `DB_PORT`:

```bash
DB_PORT=3306 node server.js
```

5. Open the site through a local web server, for example:

```text
http://localhost/UTS/Online_Grocery_Store-main/products.html
```

Admin login:

- email: `admin@admin.com`
- phone: `1234567890`
