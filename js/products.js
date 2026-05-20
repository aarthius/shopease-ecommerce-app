let allProducts=[];
let cart = JSON.parse(
    localStorage.getItem("cart")
) || [];
const PROJECT_ID = "my-ecommerce-app-5f049";
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
function parseFirestoreDoc(doc){
    const fields = doc.fields;
    const result = { id: doc.name.split("/").pop() };
    
    for(let key in fields){
        const val = fields[key];
        if(val.stringValue !== undefined) result[key] = val.stringValue;
        else if(val.integerValue !== undefined) result[key] = Number(val.integerValue);
        else if(val.doubleValue !== undefined) result[key] = Number(val.doubleValue);
        else if(val.booleanValue !== undefined) result[key] = val.booleanValue;
    }
    
    return result;
}
function getProducts(){
    if(!document.getElementById("productContainer")) return; // ← add this
    
    axios.get(`${BASE_URL}/products`)
    .then((response) => {
        allProducts = [];
        const documents = response.data.documents || [];
        documents.forEach((doc) => {
            allProducts.push(parseFirestoreDoc(doc));
        });
        applyFilters();
    })
    .catch((error) => {
        console.log(error.message);
    });
}
function displayProducts(products) {
    const container = document.getElementById("productContainer");
    if(!container) return; // ← add this line
    
    container.innerHTML = "";

    if (products.length === 0) {
        container.innerHTML = `<p style="padding:20px;color:gray;">No products found.</p>`;
        return;
    }

    products.forEach((product) => {
        container.innerHTML += `
            <div class="card" onclick="window.location.href='product-detail.html?id=${product.id}'">
                <img src="${product.image}" alt="${product.title}">
                <div class="card-info">
                    <h3>${product.title}</h3>
                    <p class="category">${product.category}</p>
                    <div class="card-footer">
                        <span class="price">₹${product.price}</span>
                        <button onclick='event.stopPropagation(); addToCart(${JSON.stringify(product)})'>Add to Cart</button>
                    </div>
                </div>
            </div>
        `;
    });
}

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    
    const existing = cart.findIndex(item => item.title === product.title);
    
    if (existing !== -1) {
        cart[existing].quantity += 1;
    } else {
        product.quantity = 1;
        cart.push(product);
    }
    const cartCount = document.getElementById("cartCount");
    if(cartCount) cartCount.textContent = `(${cart.length})`;
    
    localStorage.setItem("cart", JSON.stringify(cart));
    showToast("Product added to cart! 🛒");
}
getProducts();
function loadProductDetail(){
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");

    if(!id){
        window.location.href = "index.html";
        return;
    }

    db.collection("products").doc(id).get()
    .then((doc) => {
        if(!doc.exists){
            window.location.href = "index.html";
            return;
        }

        const p = { id: doc.id, ...doc.data() };
        
        // store product globally so onclick can access it safely
        window.currentProduct = p;

        const container = document.getElementById("productDetail");
        container.innerHTML = `
            <div class="detail-container">
                <div class="detail-image">
                    <img src="${p.image}" alt="${p.title}">
                </div>
                <div class="detail-info">
                    <p class="category">${p.category}</p>
                    <h1>${p.title}</h1>
                    <p class="detail-price">₹${p.price}</p>
                    <p class="detail-description">${p.description}</p>
                    <button class="detail-btn" onclick="addToCart(window.currentProduct)">Add to Cart</button>
                    <a href="index.html" class="back-link">← Back to Products</a>
                </div>
            </div>
        `;
    })
    .catch((error) => {
        console.log(error.message);
    });
}
function applyFilters(){
    const searchEl = document.getElementById("searchInput");
    const priceEl = document.getElementById("priceRange");
    const categoryEl = document.querySelector('input[name="category"]:checked');

    const query = searchEl ? searchEl.value.toLowerCase() : "";
    const maxPrice = priceEl ? Number(priceEl.value) : 100000;
    const category = categoryEl ? categoryEl.value : "All";

    if(document.getElementById("priceValue")){
        document.getElementById("priceValue").textContent = maxPrice;
    }

    let filtered = allProducts.filter(product => {
        const matchesSearch = product.title.toLowerCase().includes(query) ||
                              product.description.toLowerCase().includes(query);
        const matchesPrice = product.price <= maxPrice;
        const matchesCategory = category === "All" || product.category === category;

        return matchesSearch && matchesPrice && matchesCategory;
    });

    displayProducts(filtered);
}