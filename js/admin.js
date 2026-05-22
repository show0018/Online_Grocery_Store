const token = localStorage.getItem("adminToken");
const container = document.getElementById("history-container");

if (!token) {
    window.location.href = "login.html";
    throw new Error("Admin token is missing");
}

fetch("http://localhost:3001/api/purchases", {
method: "POST",
headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
}
})

.then(response => {
    if (response.status === 401) {
        localStorage.removeItem("adminToken");
        window.location.href = "login.html";
        return [];
    }
    return response.json();
})
.then(data => {
    if(data.length === 0) {
        container.innerHTML = "<p>No purchases found.</p>";
        return;
    }

    data.forEach(purchase => {
        const div = document.createElement("div");
        div.className = "purchase-item";
        div.innerHTML = `
        <h3>${purchase.product_name}</h3>
        <p><strong>Quantity:</strong> ${purchase.quantity}</p>
        <p><strong>Buyer:</strong> ${purchase.recipient_name}</p>
        <p><strong>Email:</strong> ${purchase.email}</p>
        <p><strong>Phone:</strong> ${purchase.phone}</p>
        <p><strong>Address:</strong> ${purchase.address}</p>
        <p><strong>Ordered at:</strong> ${new Date(purchase.timestamp).toLocaleString()}</p>
        <hr>
        `;
        container.appendChild(div);
    });
})

.catch(error => {
    console.error("Error fetching purchase history:", error);
  });
