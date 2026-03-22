let cart = [];
let backendProducts = [];

// Backend se products mangwana
async function fetchProducts() {
    try {
        const response = await fetch('/api/products');
        backendProducts = await response.json();
        renderProducts();
    } catch (error) {
        document.getElementById("product-grid").innerHTML = "<p>Backend start nahi hai. Terminal mein 'node server.js' run karein.</p>";
    }
}

// Products ko screen par dikhana
function renderProducts() {
    const grid = document.getElementById("product-grid");
    grid.innerHTML = ""; 

    backendProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <div class="price">₹${product.price}</div>
            <button class="add-btn" onclick="addToCart(${product.id})">ADD TO CART</button>
        `;
        grid.appendChild(card);
    });
}

// Cart mein item add karna
function addToCart(productId) {
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    document.getElementById("cart-count").innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
    alert("Item added to cart!");
}

// Cart Modal open/close karna
function toggleCart() {
    const modal = document.getElementById("checkout-modal");
    modal.classList.toggle("hidden");
    
    if(!modal.classList.contains("hidden")) {
        calculateBill();
    }
}

// Bill calculate karna (with ₹45 Delivery)
function calculateBill() {
    let subtotal = 0;
    cart.forEach(cartItem => {
        const product = backendProducts.find(p => p.id === cartItem.id);
        if(product) {
            subtotal += (product.price * cartItem.quantity);
        }
    });

    const deliveryCharge = 45;
    const grandTotal = subtotal > 0 ? subtotal + deliveryCharge : 0;

    document.getElementById("bill-subtotal").innerText = `₹${subtotal}`;
    document.getElementById("bill-total").innerText = `₹${grandTotal}`;
}

// Order Backend ko bhejna
async function submitOrder(event) {
    event.preventDefault(); // Page refresh hone se rokna

    if (cart.length === 0) {
        alert("Aapka cart khali hai!");
        return;
    }

    const name = document.getElementById("c-name").value;
    const phone = document.getElementById("c-phone").value;
    const address = document.getElementById("c-address").value;

    try {
        const response = await fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customerName: name,
                phone: phone,
                address: address,
                cartItems: cart
            })
        });

        const result = await response.json();

        if (result.success) {
            alert(`🎉 Order Confirm ho gaya!\nOrder ID: ${result.orderId}\nAapko Cash on Delivery deni hai: ₹${result.grandTotal}`);
            
            // Cart aur form clear karna
            cart = [];
            document.getElementById("cart-count").innerText = "0";
            document.getElementById("checkout-form").reset();
            toggleCart(); // Modal band karna
        }
    } catch (error) {
        alert("Server se connect nahi ho paya.");
    }
}

// Start website
window.onload = fetchProducts;