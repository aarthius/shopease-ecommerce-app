const PROJECT_ID = "my-ecommerce-app-5f049";
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function addProduct(){
    const title = document.getElementById("title").value;
    const price = document.getElementById("price").value;
    const category = document.getElementById("category").value;
    const image = document.getElementById("image").value;
    const description = document.getElementById("description").value;

    if(!title || !price || !category || !image || !description){
        alert("Please fill in all fields");
        return;
    }

    const productData = {
        fields: {
            title: { stringValue: title },
            price: { doubleValue: Number(price) },
            category: { stringValue: category },
            image: { stringValue: image },
            description: { stringValue: description }
        }
    };

    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get("id");

    if(editId){
        axios.patch(`${BASE_URL}/products/${editId}`, productData)
        .then(() => {
            showToast("Product updated successfully ✓");
            setTimeout(() => {
                window.location.href = "admin.html";
            }, 1500);
        })
        .catch((error) => {
            alert(error.message);
        });
    } else {
        axios.post(`${BASE_URL}/products`, productData)
        .then(() => {
            showToast("Product added successfully ✓");
            setTimeout(() => {
                window.location.href = "admin.html";
            }, 1500);
        })
        .catch((error) => {
            alert(error.message);
        });
    }
}
function loadAdminProducts(){
    axios.get(`${BASE_URL}/products`)
    .then((response) => {
        const container = document.getElementById("adminProductList");
        container.innerHTML = "";

        const documents = response.data.documents || [];

        if(documents.length === 0){
            container.innerHTML = `<p style="color:gray;">No products yet. <a href="add-product.html">Add one</a></p>`;
            return;
        }

        documents.forEach((doc) => {
            const p = parseFirestoreDoc(doc);
            container.innerHTML += `
                <div class="admin-product-row">
                    <img src="${p.image}" alt="${p.title}">
                    <div class="admin-product-info">
                        <h3>${p.title}</h3>
                        <p>${p.category} — ₹${p.price}</p>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button class="edit-btn" onclick="window.location.href='add-product.html?id=${p.id}'">Edit</button>
                        <button class="delete-btn" onclick="deleteProduct('${p.id}')">Delete</button>
                    </div>
                </div>
            `;
        });
    })
    .catch((error) => {
        console.log(error.message);
    });
}
function deleteProduct(id){
    if(confirm("Are you sure you want to delete this product?")){
        axios.delete(`${BASE_URL}/products/${id}`)
        .then(() => {
            showToast("Product deleted");
            loadAdminProducts();
        })
        .catch((error) => {
            alert(error.message);
        });
    }
}

function checkEditMode(){
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get("id");

    if(editId){
        document.querySelector(".auth-container h2").textContent = "Edit Product";
        document.querySelector("button[onclick='addProduct()']").textContent = "Update Product";

        db.collection("products").doc(editId).get()
        .then((doc) => {
            if(doc.exists){
                const p = doc.data();
                document.getElementById("title").value = p.title;
                document.getElementById("price").value = p.price;
                document.getElementById("category").value = p.category;
                document.getElementById("image").value = p.image;
                document.getElementById("description").value = p.description;
            }
        });
    }
}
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