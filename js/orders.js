function loadOrders(){
    const container = document.getElementById("ordersContainer");

    auth.onAuthStateChanged((user) => {
        if(!user){
            container.innerHTML = `
                <div style="text-align:center; padding:60px; color:gray;">
                    <h3>Please login to view your orders</h3>
                    <a href="login.html">Login</a>
                </div>`;
            return;
        }

        db.collection("orders")
        .where("userId", "==", user.uid)
        .get()
        .then((snapshot) => {
            if(snapshot.empty){
                container.innerHTML = `
                    <div style="text-align:center; padding:60px; color:gray;">
                        <h3>No orders yet</h3>
                        <a href="index.html">Start Shopping</a>
                    </div>`;
                return;
            }

            let ordersHTML = `<div style="padding:30px;">
                <h2>My Orders</h2>`;

            snapshot.forEach((doc) => {
                const order = doc.data();
                const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric'
                });

                let itemsHTML = order.items.map(item => `
                    <div class="order-item">
                        <img src="${item.image}" alt="${item.title}">
                        <div class="order-item-info">
                            <p>${item.title}</p>
                            <p class="category">Qty: ${item.quantity} × ₹${item.price}</p>
                        </div>
                        <p><strong>₹${item.price * item.quantity}</strong></p>
                    </div>
                `).join("");

                ordersHTML += `
                    <div class="order-card">
                        <div class="order-header">
                            <div>
                                <p class="order-id">Order ID: ${doc.id}</p>
                                <p class="order-date">${date}</p>
                            </div>
                            <div style="text-align:right;">
                                <p class="order-status">${order.status}</p>
                                <p><strong>₹${order.total}</strong></p>
                            </div>
                        </div>
                        <div class="order-items">
                            ${itemsHTML}
                        </div>
                        <div class="order-footer">
                            <p>📍 ${order.address}, ${order.city} – ${order.pincode}</p>
                            <p>💳 ${order.payment === 'cod' ? 'Cash on Delivery' : order.payment === 'upi' ? 'UPI' : 'Card'}</p>
                        </div>
                    </div>
                `;
            });

            ordersHTML += `</div>`;
            container.innerHTML = ordersHTML;
        })
        .catch((error) => {
            console.log(error.message);
        });
    });
}