function renderCart() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const container = document.getElementById("cartContainer");
    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:60px; color:gray;">
                <h3>Your cart is empty</h3>
                <a href="index.html">Continue Shopping</a>
            </div>`;
        return;
    }

    // Check each cart item still exists in Firestore
    const checks = cart.map(product => 
        db.collection("products")
        .where("title", "==", product.title)
        .get()
        .then(snapshot => snapshot.empty ? null : product)
    );

    Promise.all(checks).then(results => {
        const validCart = results.filter(item => item !== null);

        if(validCart.length !== cart.length){
            localStorage.setItem("cart", JSON.stringify(validCart));
            showToast("Some items are no longer available and were removed");
            cart = validCart;
        }

        if(cart.length === 0){
            container.innerHTML = `
                <div style="text-align:center; padding:60px; color:gray;">
                    <h3>Your cart is empty</h3>
                    <a href="index.html">Continue Shopping</a>
                </div>`;
            return;
        }

        let total = 0;
        cart.forEach((product, index) => {
            total += product.price * product.quantity;
            container.innerHTML += `
                <div class="cart-item">
                    <img src="${product.image}" alt="${product.title}">
                    <div class="cart-item-info">
                        <h3>${product.title}</h3>
                        <p class="category">${product.category}</p>
                        <p class="price">₹${product.price}</p>
                    </div>
                    <div class="cart-item-controls">
                        <button onclick="changeQty(${index}, -1)">−</button>
                        <span>${product.quantity}</span>
                        <button onclick="changeQty(${index}, 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
                </div>
            `;
        });

        container.innerHTML += `
            <div class="cart-total">
            <h3>Total: ₹${total}</h3>
            <button onclick="window.location.href='checkout.html'">Checkout</button>
        </div>
        `;
    });
}
function changeQty(index, delta) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

renderCart();