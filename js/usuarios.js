// usuarios.js (solo edición de docs en 'usuarios', no creación de cuentas en Auth)
import { db } from "./firebaseConfig.js";
import { checkAuthAndRedirect, logoutAndRedirect } from "./app.js";
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

checkAuthAndRedirect({ adminOnly: true, whenNotAuthRedirect: "../views/index.html" });
document.getElementById('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logoutAndRedirect(); });

const usuariosCol = collection(db, "usuarios");
const form = document.getElementById("usuarioForm");
const lista = document.getElementById("listaUsuarios");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = form.nombre.value.trim();
  const correo = form.correo.value.trim();
  const rol = form.rol.value;

  try {
    await addDoc(usuariosCol, { nombre, correo, rol });
    form.reset();
    loadUsuarios();
  } catch (err) {
    alert("Error: " + err.message);
  }
});

async function loadUsuarios() {
  lista.innerHTML = "";
  const q = query(usuariosCol, orderBy("nombre"));
  const snaps = await getDocs(q);
  snaps.forEach(s => {
    const u = s.data();
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<div><strong>${u.nombre || '(sin nombre)'}</strong> • ${u.correo || ''} • <em>${u.rol || ''}</em></div>`;
    const actions = document.createElement("div");
    const btnDelete = document.createElement("button"); btnDelete.textContent = "Eliminar doc";
    btnDelete.addEventListener("click", async () => {
      if (!confirm("Eliminar documento de usuario? (esto no elimina la cuenta Auth)")) return;
      await deleteDoc(doc(db, "usuarios", s.id));
      loadUsuarios();
    });
    actions.appendChild(btnDelete);
    li.appendChild(actions);
    lista.appendChild(li);
  });
}

loadUsuarios();
