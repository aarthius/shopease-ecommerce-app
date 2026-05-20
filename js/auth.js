function renderNav() {
  const nav = `
    <nav>
      <h2>ShopEase</h2>
      <div>
        <a href="/index.html">Home</a>
        <a href="/orders.html">My Orders</a>
        <a href="/cart.html">🛒 Cart <span id="cartCount"></span></a>
        <span id="authLink"></span>
      </div>
    </nav>
  `;
  document.body.insertAdjacentHTML('afterbegin', nav);

  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  if (cart.length > 0) {
    document.getElementById('cartCount').textContent = `(${cart.length})`;
  }
  auth.onAuthStateChanged((user) => {
    const authLink = document.getElementById('authLink');
    if (user) {
      authLink.innerHTML = `<a href="#" onclick="logoutUser()">Logout</a>`;
    } else {
      authLink.innerHTML = `<a href="/login.html">Login</a>`;
    }
  });
}

function logoutUser() {
  auth.signOut().then(() => {
    window.location.href = '/login.html';
  });
}
function registerUser(){
    const email=document.getElementById("email").value;
    const password=document.getElementById("password").value;
    auth.createUserWithEmailAndPassword(
        email, password
    )
    .then(()=>{
        alert("Registration successful");
    })
    .catch((error)=>{
        alert(error.message);
    });
}   
function loginUser(){
    const email=document.getElementById("loginEmail").value;
    const password=document.getElementById("loginPassword").value;
    auth.signInWithEmailAndPassword(
        email, password
    )
    .then(()=>{
        alert("Login successful");
        window.location.href="index.html";
    })
    .catch((error)=>{
        alert(error.message);
    })
}
function adminLogin(){
    const email=document.getElementById("adminEmail").value;
    const password=document.getElementById("adminPassword").value;
    auth.signInWithEmailAndPassword(
        email, password
    )
    .then(()=>{
        if(email==="admin@gmail.com"){
            alert("Admin Login Successful");
            window.location.href="admin.html";
        }
        else{
            alert("You are not admin");
        }
    })
    .catch((error)=>{
        alert(error.message);
    });
}
function requireAdmin(){
    auth.onAuthStateChanged((user) => {
        if(!user || user.email !== "admin@gmail.com"){
            window.location.href = "/admin/admin-login.html";
        }
    });
}
function showToast(message){
    const existing = document.getElementById("toast");
    if(existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}