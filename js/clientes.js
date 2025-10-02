// clientes.js
import { db } from "./firebaseConfig.js";
import { checkAuthAndRedirect, logoutAndRedirect } from "./app.js";
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

checkAuthAndRedirect({ adminOnly: false, whenNotAuthRedirect: "../views/index.html" });
document.getElementById('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logoutAndRedirect(); });

const col = collection(db, "clientes");
const form = document.getElementById("clienteForm");
const lista = document.getElementById("listaClientes");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = form.nombre.value.trim();
  const correo = form.correo.value.trim();
  const telefono = form.telefono.value.trim();
  const direccion = form.direccion.value.trim();
  const clienteId = form.clienteId.value;

  try {
    if (clienteId) {
      await updateDoc(doc(db, "clientes", clienteId), { nombre, correo, telefono, direccion });
      form.clienteId.value = "";
    } else {
      await addDoc(col, { nombre, correo, telefono, direccion });
    }
    form.reset();
    loadClientes();
  } catch (err) {
    alert("Error: " + err.message);
  }
});

async function loadClientes() {
  lista.innerHTML = "";
  const q = query(col, orderBy("nombre"));
  const snaps = await getDocs(q);
  snaps.forEach(s => {
    const c = s.data();
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<div><strong>${c.nombre}</strong> • ${c.correo} <div class="small">${c.telefono || ''} • ${c.direccion || ''}</div></div>`;
    const actions = document.createElement("div");
    const btnEdit = document.createElement("button"); btnEdit.textContent = "Editar";
    btnEdit.addEventListener("click", () => {
      form.nombre.value = c.nombre || "";
      form.correo.value = c.correo || "";
      form.telefono.value = c.telefono || "";
      form.direccion.value = c.direccion || "";
      form.clienteId.value = s.id;
      window.scrollTo({top:0, behavior:"smooth"});
    });
    const btnDelete = document.createElement("button"); btnDelete.textContent = "Eliminar";
    btnDelete.addEventListener("click", async () => {
      if (!confirm("Eliminar cliente?")) return;
      await deleteDoc(doc(db, "clientes", s.id));
      loadClientes();
    });
    actions.appendChild(btnEdit); actions.appendChild(btnDelete);
    li.appendChild(actions);
    lista.appendChild(li);
  });
}

loadClientes();
