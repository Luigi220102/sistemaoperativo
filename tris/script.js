/* =============================== */
/*         VARIABLES GLOBALES      */
/* =============================== */

let users = JSON.parse(localStorage.getItem("iso_users")) || {};
let currentUser = null;
let files = JSON.parse(localStorage.getItem("iso_files")) || [];
let storageLimit = 1000; // MB

/* =============================== */
/*            LOGIN / REGISTRO     */
/* =============================== */

document.getElementById("go-register").onclick = () => {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("register-screen").classList.remove("hidden");
};

document.getElementById("go-login").onclick = () => {
  document.getElementById("register-screen").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
};

document.getElementById("btn-register").onclick = () => {
  const user = document.getElementById("reg-user").value;
  const pass = document.getElementById("reg-pass").value;

  if (!user || !pass) return alert("Completa todos los campos");

  if (users[user]) return alert("El usuario ya existe");

  users[user] = { password: pass, permissions: {} };
  localStorage.setItem("iso_users", JSON.stringify(users));

  alert("Cuenta creada. Ahora inicia sesión.");
  document.getElementById("go-login").click();
};

document.getElementById("btn-login").onclick = () => {
  const user = document.getElementById("login-user").value;
  const pass = document.getElementById("login-pass").value;

  if (!users[user] || users[user].password !== pass) return alert("Datos incorrectos");

  currentUser = user;
  startDesktop();
};

/* =============================== */
/*             ESCRITORIO          */
/* =============================== */

function startDesktop() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("register-screen").classList.add("hidden");
  document.getElementById("desktop").classList.remove("hidden");
}

/* =============================== */
/*          MENÚ DE INICIO         */
/* =============================== */

document.getElementById("start-btn").onclick = () => {
  document.getElementById("start-menu").classList.toggle("hidden");
};

/* =============================== */
/*            ABRIR VENTANAS       */
/* =============================== */

function openWindow(name) {
  document.getElementById(`win-${name}`).classList.remove("hidden");
}

function closeWindow(name) {
  document.getElementById(`win-${name}`).classList.add("hidden");
}

/* =============================== */
/*         CREAR / EDITAR / BORRAR ARCHIVOS */
/* =============================== */

function createFile() {
  const name = prompt("Nombre del archivo:");
  if (!name) return;

  let size = Math.floor(Math.random() * 100) + 20;
  
  files.push({ name, owner: currentUser, size });
  localStorage.setItem("iso_files", JSON.stringify(files));
  updateFiles();
}

function deleteFile(index) {
  if (files[index].owner !== currentUser) return alert("No tienes permiso");

  files.splice(index, 1);
  localStorage.setItem("iso_files", JSON.stringify(files));
  updateFiles();
}

function updateFiles() {
  const list = document.getElementById("file-list");
  list.innerHTML = "";

  files.forEach((f, i) => {
    const li = document.createElement("li");
    // AQUÍ ESTÁ EL CAMBIO: Agregamos el botón de editar
    li.innerHTML = `
      <span>${f.name} (${f.size} MB)</span>
      <div>
        <button onclick="renameFile(${i})" style="cursor:pointer; margin-right:5px;">✏️</button>
        <button onclick="deleteFile(${i})" style="cursor:pointer;">🗑️</button>
      </div>
    `;
    list.appendChild(li);
  });

  updateStorage();
  updatePermissions();
}

/* =============================== */
/*            PERMISOS             */
/* =============================== */

function updatePermissions() {
  const list = document.getElementById("perm-list");
  list.innerHTML = "";

  files.forEach((f) => {
    const li = document.createElement("li");
    li.textContent = `${f.name} - Dueño: ${f.owner}`;
    list.appendChild(li);
  });
}

/* =============================== */
/*     ALMACENAMIENTO OCUPADO      */
/* =============================== */

function updateStorage() {
  let used = files.reduce((t, f) => t + f.size, 0);
  let free = storageLimit - used;

  document.querySelector("#storage-used::after");

  document.getElementById("storage-used").style.setProperty("--used", used / storageLimit * 100 + "%");
  document.getElementById("storage-free").style.setProperty("--free", free / storageLimit * 100 + "%");
}

/* =============================== */
/*            RELOJ                */
/* =============================== */

setInterval(() => {
  document.getElementById("clock").textContent = new Date().toLocaleTimeString();
}, 1000);

/* =============================== */
/*         CERRAR SESIÓN           */
/* =============================== */

function logout() {
  currentUser = null;
  document.location.reload();
}

/* =============================== */
/*     HACER VENTANAS ARRASTRABLES */
/* =============================== */

const windows = document.querySelectorAll(".window");

windows.forEach((win) => {
  const bar = win.querySelector(".title-bar");

  let offsetX, offsetY;

  bar.addEventListener("mousedown", (e) => {
    offsetX = e.clientX - win.offsetLeft;
    offsetY = e.clientY - win.offsetTop;

    function move(e) {
      win.style.left = e.clientX - offsetX + "px";
      win.style.top = e.clientY - offsetY + "px";
    }

    document.addEventListener("mousemove", move);

    document.addEventListener("mouseup", () => {
      document.removeEventListener("mousemove", move);
    }, { once: true });
  });
});
/* =============================== */
/* MEJORA: TRAER VENTANA AL FRENTE */
/* =============================== */
let zIndexCounter = 10; // Contador global

// Seleccionamos todas las ventanas
document.querySelectorAll(".window").forEach((win) => {
  win.addEventListener("mousedown", () => {
    zIndexCounter++; // Aumentamos el contador
    win.style.zIndex = zIndexCounter; // Se lo aplicamos a la ventana que tocamos
  });
});
const desktop = document.getElementById("desktop");
const contextMenu = document.getElementById("context-menu");

// Detectar clic derecho en el escritorio
desktop.addEventListener("contextmenu", (e) => {
  e.preventDefault(); // Evita el menú real del navegador
  
  // Posicionar el menú donde hiciste clic
  contextMenu.style.top = `${e.clientY}px`;
  contextMenu.style.left = `${e.clientX}px`;
  
  contextMenu.classList.remove("hidden");
});

// Ocultar menú si haces clic izquierdo en cualquier lado
document.addEventListener("click", () => {
  if (!contextMenu.classList.contains("hidden")) {
      contextMenu.classList.add("hidden");
  }
  /* =============================== */
/* NUEVO: FUNCIÓN EDITAR (TEMA 6) */
/* =============================== */

function renameFile(index) {
  // 1. Verificar si el usuario es el dueño
  if (files[index].owner !== currentUser) {
    return alert("❌ No tienes permiso para editar este archivo.");
  }

  // 2. Pedir nuevo nombre
  const newName = prompt("Renombrar archivo:", files[index].name);

  // 3. Guardar cambios si escribió algo
  if (newName) {
    files[index].name = newName;
    localStorage.setItem("iso_files", JSON.stringify(files));
    updateFiles(); // Actualizar la lista visual
  }
}

/* =============================== */
/* NUEVO: MENÚ CONTEXTUAL & Z-INDEX */
/* =============================== */

// Lógica del Menú Clic Derecho
const desktop = document.getElementById("desktop");
const contextMenu = document.getElementById("context-menu");

desktop.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (contextMenu) {
      contextMenu.style.top = `${e.clientY}px`;
      contextMenu.style.left = `${e.clientX}px`;
      contextMenu.classList.remove("hidden");
  }
});

document.addEventListener("click", () => {
  if (contextMenu) contextMenu.classList.add("hidden");
});

// Lógica para traer ventanas al frente (Z-Index)
let zIndexCounter = 10;
document.querySelectorAll(".window").forEach((win) => {
  win.addEventListener("mousedown", () => {
    zIndexCounter++;
    win.style.zIndex = zIndexCounter;
  });
});
});

