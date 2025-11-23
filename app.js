function showLogin() { 
    document.getElementById("signup-box").style.display = "none";
 document.getElementById("login-box").style.display = "block"; 
}
function showSignup() { 
    document.getElementById("login-box").style.display = "none"; 
    document.getElementById("signup-box").style.display = "block";
 }

// Signup
function signup() {
    var name = document.getElementById("signup-name").value.trim();
    var email = document.getElementById("signup-email").value.trim();
    var pass = document.getElementById("signup-password").value.trim();
    if (!name || !email || !pass) {
         alert("Fill all fields!"); 
         return; 
        }

    var users = JSON.parse(localStorage.getItem("users")) || [];
    if (users.find(u => u.email === email)) { 
        alert("Email already exists!");
         return; 
        }

    users.push({ name, email, pass });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Account created!");
    showLogin();
}

// Login
function login() {
    var email = document.getElementById("login-email").value.trim();
    var pass = document.getElementById("login-password").value.trim();
    var users = JSON.parse(localStorage.getItem("users")) || [];
    var user = users.find(u => u.email === email && u.pass === pass);
    if (user) {
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        window.location.href = "feed.html";
    } else { alert("Wrong credentials!"); }
}

// Logout
function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
}

var feed = document.getElementById("feed");
var posts = JSON.parse(localStorage.getItem("posts")) || [];
var user = JSON.parse(localStorage.getItem("loggedInUser"));
if (user) { document.getElementById("user-name").innerText = user.name; renderPosts(); }

function createPost() {
    var text = document.getElementById("post-text").value.trim();
    var img = document.getElementById("post-img").value.trim();
    if (!text && !img) { alert("Add text or image!"); return; }

    let post = { id: Date.now(), user: user.name, text, img, likes: 0, time: new Date() };
    posts.unshift(post);
    localStorage.setItem("posts", JSON.stringify(posts));
    document.getElementById("post-text").value = "";
    document.getElementById("post-img").value = "";
    renderPosts();
}

function renderPosts(filter = "") {
    feed.innerHTML = "";
    let filtered = posts.filter(p => p.text.toLowerCase().includes(filter.toLowerCase()));
    for (let p of filtered) {
        let div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
            <strong>${p.user}</strong> <small>${p.time.toLocaleString()}</small>
            <p>${p.text}</p>
            ${p.img ? `<img src="${p.img}">` : ""}
            <p><span class="like-btn" onclick="likePost(${p.id})">❤️ ${p.likes}</span> 
            <span style="float:right;cursor:pointer;color:red;" onclick="deletePost(${p.id})">🗑️</span></p>
        `;
        feed.appendChild(div);
    }
}

function likePost(id) {
   
    let likedPosts = JSON.parse(localStorage.getItem("likedPosts_" + user.email)) || [];

    if (!likedPosts.includes(id)) {
        var p = posts.find(x => x.id === id);
        if (p) {
            p.likes++;
            likedPosts.push(id); 
            localStorage.setItem("likedPosts_" + user.email, JSON.stringify(likedPosts));
            localStorage.setItem("posts", JSON.stringify(posts));
            renderPosts(document.getElementById("search").value.trim());
        }
    } 
}


function deletePost(id) {
    if (confirm("Delete this post?")) {
        posts = posts.filter(p => p.id !== id);
        localStorage.setItem("posts", JSON.stringify(posts));
        renderPosts();
    }
}

function searchPosts() {
    var val = document.getElementById("search").value.trim();
    renderPosts(val);
}

function sortPosts() {
    var val = document.getElementById("sort").value;
    if (val === "latest") posts.sort((a, b) => b.id - a.id);
    else if (val === "oldest") posts.sort((a, b) => a.id - b.id);
    else if (val === "mostLiked") posts.sort((a, b) => b.likes - a.likes);
    renderPosts(document.getElementById("search").value.trim());
}


var postText = document.getElementById("post-text");
postText.addEventListener("keypress", function(e){
    if(e.key === "Enter"){ 
        e.preventDefault();
        createPost();      
    }
});