function loadCheckout(){
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const container = document.getElementById("checkoutContainer");

    if(cart.length === 0){
        container.innerHTML = `
            <div style="text-align:center; padding:60px; color:gray;">
                <h3>Your cart is empty</h3>
                <a href="index.html">Continue Shopping</a>
            </div>`;
        return;
    }

    let total = 0;
    let orderSummaryHTML = "";

    cart.forEach(product => {
        total += product.price * product.quantity;
        orderSummaryHTML += `
            <div class="checkout-item">
                <img src="${product.image}" alt="${product.title}">
                <div class="checkout-item-info">
                    <p>${product.title}</p>
                    <p class="category">Qty: ${product.quantity}</p>
                </div>
                <p><strong>₹${product.price * product.quantity}</strong></p>
            </div>
        `;
    });

    container.innerHTML = `
        <div class="checkout-container">
            <div class="checkout-form">
                <h2>Delivery Details</h2>
                <input type="text" id="name" placeholder="Full name">
                <input type="tel" id="phone" placeholder="Phone number">
                <input type="text" id="address" placeholder="Street address">
                <input type="text" id="city" placeholder="City">
                <input type="text" id="pincode" placeholder="Pincode">
                <select id="payment">
                    <option value="">Select payment method</option>
                    <option value="cod">Cash on Delivery</option>
                    <option value="upi">UPI</option>
                    <option value="card">Credit / Debit Card</option>
                </select>
                <button onclick="placeOrder()">Place Order</button>
            </div>

            <div class="checkout-summary">
                <h2>Order Summary</h2>
                ${orderSummaryHTML}
                <div class="checkout-total">
                    <p>Subtotal</p>
                    <p>₹${total}</p>
                </div>
                <div class="checkout-total">
                    <p>Delivery</p>
                    <p style="color:green;">FREE</p>
                </div>
                <div class="checkout-total" style="font-weight:bold; font-size:18px;">
                    <p>Total</p>
                    <p>₹${total}</p>
                </div>
            </div>
        </div>
    `;
}

function placeOrder(){
    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const address = document.getElementById("address").value;
    const city = document.getElementById("city").value;
    const pincode = document.getElementById("pincode").value;
    const payment = document.getElementById("payment").value;

    if(!name || !phone || !address || !city || !pincode || !payment){
        alert("Please fill in all fields");
        return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = {
        name, phone, address, city, pincode, payment,
        items: cart,
        total: total,
        status: "Order Placed",
        createdAt: new Date().toISOString()
    };

    auth.onAuthStateChanged((user) => {
        if(user) order.userId = user.uid;

        db.collection("orders").add(order)
        .then((doc) => {
            localStorage.removeItem("cart");
            window.location.href = `order-success.html?id=${doc.id}`;
        })
        .catch((error) => {
            alert(error.message);
        });
    });
}