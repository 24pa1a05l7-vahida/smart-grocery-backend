// =========================
// SIGNUP
// =========================
const signupForm = document.getElementById("signupForm");
console.log("JS Loaded Successfully");


if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const response = await fetch("/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        alert(data.message);
    });
}


// =========================
// LOGIN
// =========================
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        console.log("Login form detected");

        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            console.log("Login button clicked");

            const email = document.getElementById("loginEmail").value;
            const password = document.getElementById("loginPassword").value;

            try {
                const response = await fetch("/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                alert(data.message);

                if (response.status === 200) {
                    localStorage.setItem("userRole", data.role);
                    localStorage.setItem("userEmail", data.email);
                    window.location.href = "index.html";
                }

            } catch (error) {
                console.error("Login error:", error);
            }
        });
    }
});


// =========================
// ADD PRODUCT
// =========================
const productForm = document.getElementById("productForm");

if (productForm) {
    productForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("productName").value;
        const price = document.getElementById("productPrice").value;
        const category = document.getElementById("productCategory").value;
        const stock = document.getElementById("productStock").value;

        const response = await fetch("/add-product", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, price, category, stock })
        });

        const data = await response.json();
        alert(data.message);
    });
}
// =========================
// DISPLAY PRODUCTS 
// =========================
async function loadProducts() {

    const container = document.getElementById("productContainer");
    if (!container) return;

    const response = await fetch("/products");
    const products = await response.json();

    container.innerHTML = "";

    products.forEach(product => {

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <div class="image-container">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="card-content">
                <h3>${product.name}</h3>
                <p class="price">₹${product.price}</p>
                <button onclick="addToCart('${product.id}', '${product.name}', ${product.price})">
                    Add
                </button>
            </div>
        `;

        container.appendChild(card);
    });
}

loadProducts();

// =========================
// ADD TO CART
// =========================
function addToCart(id, name, price) {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(item => item.id === id);

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            id,
            name,
            price,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    alert("Product added to cart!");
}
// =========================
// DISPLAY CART
// =========================
function loadCart() {

    const container = document.getElementById("cartContainer");

    if (!container) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    container.innerHTML = "";

    let total = 0;

    cart.forEach(item => {

        total += item.price * item.quantity;

        const div = document.createElement("div");

        div.innerHTML = `
            <h3>${item.name}</h3>
            <p>Price: ₹${item.price}</p>
            <p>Quantity: ${item.quantity}</p>
            <hr>
        `;

        container.appendChild(div);
    });

    const totalDiv = document.createElement("h3");
    totalDiv.innerText = "Total: ₹" + total;

    container.appendChild(totalDiv);
}

loadCart();
// =========================
// PLACE ORDER
// =========================
async function placeOrder() {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    const response = await fetch("/place-order", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ cartItems: cart })
    });

    const data = await response.json();

    alert(data.message);

    if (response.status === 201) {
        localStorage.removeItem("cart");
        window.location.reload();
    }
}
// =========================
// DISPLAY ALL ORDERS (ADMIN)
// =========================
async function loadOrders() {

    const container = document.getElementById("ordersContainer");

    if (!container) return;

    const response = await fetch("/orders");
    const orders = await response.json();

    container.innerHTML = "";

    if (orders.length === 0) {
        container.innerHTML = "<p>No orders found</p>";
        return;
    }

    orders.forEach(order => {

        const orderDiv = document.createElement("div");
        orderDiv.style.border = "1px solid black";
        orderDiv.style.padding = "10px";
        orderDiv.style.marginBottom = "15px";

        let itemsHTML = "";

        order.items.forEach(item => {
            itemsHTML += `
                <p>
                    ${item.name} 
                    (₹${item.price}) 
                    × ${item.quantity}
                </p>
            `;
        });

        orderDiv.innerHTML = `
            <h3>Order ID: ${order.id}</h3>
            <p><strong>Total:</strong> ₹${order.totalAmount}</p>
            <p><strong>Date:</strong> ${new Date(order.orderDate._seconds * 1000).toLocaleString()}</p>
            <h4>Items:</h4>
            ${itemsHTML}
        `;

        container.appendChild(orderDiv);
    });
}

loadOrders();
// =========================
// LOGOUT
// =========================
function logout() {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("cart");

    alert("Logged out successfully!");

    window.location.href = "login.html";
}
// =========================
// PROTECT USER PAGES
// =========================
function protectUserPage() {
    const role = localStorage.getItem("userRole");

    if (!role) {
        alert("Please login first!");
        window.location.href = "login.html";
    }
}

if (window.location.pathname.includes("index.html")) {
    protectUserPage();
}
