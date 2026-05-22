document.getElementById("login-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const phone = document.getElementById("mobile").value;
    const errorMessage = document.getElementById("login-error");

    fetch("http://localhost:3001/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Invalid credentials");
        }
        return response.json();
    })
    .then(data => {
        localStorage.setItem("adminToken", data.token);
        window.location.href = "admin.html";
    })
    .catch(() => {
        errorMessage.innerHTML = "Invalid credentials";
    });

});
