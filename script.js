// ---------------- LOGIN ----------------
function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    if (user === "admin" && pass === "123") {
        localStorage.setItem("loggedIn", "true");
        window.location = "dashboard.html";
    } else {
        alert("Wrong credentials");
    }
}

function logout() {
    localStorage.removeItem("loggedIn");
    window.location = "index.html";
}

// Protect dashboard
if (window.location.pathname.includes("dashboard.html")) {
    if (!localStorage.getItem("loggedIn")) {
        window.location = "index.html";
    }
}

// ---------------- INDEXED DB ----------------
let db;
const request = indexedDB.open("StorageDB", 1);

request.onupgradeneeded = function(e) {
    db = e.target.result;
    db.createObjectStore("files", { keyPath: "name" });
};

request.onsuccess = function(e) {
    db = e.target.result;
    loadFiles();
};

// Save file
function saveFile(file) {
    const reader = new FileReader();
    reader.onload = function() {
        const tx = db.transaction("files", "readwrite");
        const store = tx.objectStore("files");

        store.put({
            name: file.name,
            data: reader.result
        });

        loadFiles();
    };
    reader.readAsDataURL(file);
}

// Load files
function loadFiles() {
    if (!db) return;

    const list = document.getElementById("fileList");
    if (!list) return;

    list.innerHTML = "";

    const tx = db.transaction("files", "readonly");
    const store = tx.objectStore("files");

    store.openCursor().onsuccess = function(e) {
        const cursor = e.target.result;
        if (cursor) {
            const file = cursor.value;

            list.innerHTML += `
                <div class="file-card">
                    <p>${file.name}</p>
                    <a href="${file.data}" target="_blank">Open</a>
                    <button onclick="deleteFile('${file.name}')">Delete</button>
                </div>
            `;

            cursor.continue();
        }
    };
}

// Delete
function deleteFile(name) {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").delete(name);
    loadFiles();
}

// ---------------- DRAG & DROP ----------------
const dropArea = document.getElementById("dropArea");
const fileInput = document.getElementById("fileInput");

if (dropArea) {
    ["dragover", "drop"].forEach(event => {
        dropArea.addEventListener(event, e => e.preventDefault());
    });

    dropArea.addEventListener("drop", e => {
        for (let file of e.dataTransfer.files) {
            saveFile(file);
        }
    });

    fileInput.addEventListener("change", () => {
        for (let file of fileInput.files) {
            saveFile(file);
        }
    });
}