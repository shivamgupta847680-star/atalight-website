const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
// Internet server apne aap port lega, warna laptop par 3000 chalega
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Ye line aapke public folder (HTML, CSS, JS, Images) ko internet par live karegi
app.use(express.static('public'));

const products = [
    { id: 1, title: "At Alight 9W LED Bulb (Cool Day Light)", price: 150, image: "images/bulb9w.jpg" },
    { id: 2, title: "At Alight 12W High Bright LED Bulb", price: 199, image: "images/bulb12w.jpg" },
    { id: 3, title: "At Alight 20W LED Batten Tube Light", price: 350, image: "images/tube20w.jpg" },
    { id: 4, title: "At Alight 15W Astra Downlight", price: 450, image: "images/downlight.jpg" }
];

app.get('/api/products', (req, res) => {
    res.json(products);
});

app.post('/api/checkout', (req, res) => {
    const { customerName, phone, address, cartItems } = req.body;

    if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ error: "Cart empty hai!" });
    }

    let subTotal = 0;
    cartItems.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) subTotal += product.price * item.quantity;
    });

    const deliveryCharge = 45;
    const grandTotal = subTotal + deliveryCharge;
    const orderId = "ATALIGHT-" + Math.floor(Math.random() * 100000);
    const date = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const orderDetails = `
=================================
Date: ${date}
Order ID: ${orderId}
Customer Name: ${customerName}
Phone: ${phone}
Address: ${address}
Items Ordered: ${cartItems.map(i => `${i.quantity}x (Product ID: ${i.id})`).join(', ')}
Subtotal: ₹${subTotal}
Delivery: ₹${deliveryCharge}
Grand Total (COD): ₹${grandTotal}
=================================\n`;

    console.log(orderDetails);

    fs.appendFile('orders.txt', orderDetails, (err) => {
        if (err) console.log("Order save karne mein error aaya!");
    });

    res.json({ success: true, orderId, grandTotal });
});

// Agar koi direct link khole, toh use index.html dikhaye


app.listen(PORT, () => {
    console.log(`✅ At Alight Backend running on port ${PORT}`);
});