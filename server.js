const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./firebaseConfig");

const app = express();

/* =============================
   MIDDLEWARES
============================= */
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(express.static("public"));

/* =============================
   SIGNUP
============================= */
app.post("/signup", async (req, res) => {
    try {
        console.log("Signup route hit");

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const existingUser = await db.collection("users")
            .where("email", "==", email)
            .limit(1)
            .get();

        if (!existingUser.empty) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.collection("users").add({
            name,
            email,
            password: hashedPassword,
            createdAt: new Date()
        });

        console.log("User saved successfully");

        res.status(201).json({ message: "Signup successful" });

    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});


/* =============================
   LOGIN
============================= */
app.post("/login", async (req, res) => {
    try {
        console.log("Login route hit");

        const { email, password } = req.body;

        const userSnapshot = await db.collection("users")
            .where("email", "==", email)
            .limit(1)
            .get();

        if (userSnapshot.empty) {
            return res.status(400).json({ message: "User not found" });
        }

        const userData = userSnapshot.docs[0].data();

        const validPassword = await bcrypt.compare(password, userData.password);

        if (!validPassword) {
            return res.status(400).json({ message: "Invalid password" });
        }

        console.log("Login successful");

        res.status(200).json({ message: "Login successful" });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});


/* =============================
   PLACE ORDER
============================= */
app.post("/place-order", async (req, res) => {
    try {
        console.log("Place order route hit");
        console.log("Received cart:", req.body);

        const { cartItems } = req.body;

        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        let totalAmount = 0;

        cartItems.forEach(item => {
            totalAmount += item.price * item.quantity;
        });

        const orderRef = await db.collection("orders").add({
            items: cartItems,
            totalAmount,
            orderDate: new Date()
        });

        console.log("Order saved with ID:", orderRef.id);

        res.status(201).json({ message: "Order placed successfully" });

    } catch (error) {
        console.error("Order Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
