// productos.js
import { db } from "./firebaseConfig.js";
import { checkAuthAndRedirect, getCurrentUid, getUserRole, logoutAndRedirect } from "./app.js";
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, getDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// proteger ruta (solo autenticados)
checkAuthAndRedirect({ adminOnly: false, whenNotAuthRedirect: "../views/index.html" });

const productosCol = collection(db, "products");

const form = document.getElementById("productoForm");
const lista = document.getElementById("listaProductos");
const thresholdInput = document.getElementById("threshold");
const btnLowStock = document.getElementById("btnLowStock");

document.getElementById('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logoutAndRedirect(); });

// Mostrar/ocultar sección admin según rol
(async () => {
  const uid = await getCurrentUid();
  const role = await getUserRole(uid);
  const adminSection = document.getElementById("adminProductSection");
  if (role !== "administrador") {
    adminSection.classList.add("hidden");
  }
})();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = form.nombre.value.trim();
  const descripcion = form.descripcion.value.trim();
  const precio = parseFloat(form.precio.value) || 0;
  const categoria = form.categoria.value.trim();
  const stock = parseInt(form.stock.value) || 0;
  const prodId = form.prodId.value;

  try {
    if (prodId) {
      await updateDoc(doc(db, "products", prodId), { nombre, descripcion, precio, categoria, stock });
      form.prodId.value = "";
    } else {
      await addDoc(productosCol, { nombre, descripcion, precio, categoria, stock });
    }
    form.reset();
    loadProductos();
  } catch (err) {
    alert("Error al guardar producto: " + err.message);
  }
});

async function loadProductos(onlyLowStock = false) {
  lista.innerHTML = "";
  const q = query(productosCol, orderBy("nombre"));
  const snaps = await getDocs(q);
  snaps.forEach(s => {
    const p = s.data();
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<div><strong>${p.nombre}</strong> • $${(p.precio||0).toFixed(2)} • Stock: ${p.stock || 0}
                    <div class="small">${p.descripcion || ''} • ${p.categoria || ''}</div></div>`;
    const actions = document.createElement("div");
    actions.className = "actions";
    // editar
    const btnEdit = document.createElement("button"); btnEdit.textContent = "Editar";
    btnEdit.addEventListener("click", async () => {
      document.querySelector('input[name="nombre"]').value = p.nombre || "";
      document.querySelector('input[name="descripcion"]').value = p.descripcion || "";
      document.querySelector('input[name="precio"]').value = p.precio || 0;
      document.querySelector('input[name="categoria"]').value = p.categoria || "";
      document.querySelector('input[name="stock"]').value = p.stock || 0;
      document.querySelector('input[name="prodId"]').value = s.id;
      window.scrollTo({top:0, behavior:"smooth"});
    });
    actions.appendChild(btnEdit);

    // eliminar -> solo permitimos eliminar en cliente si el 'usuarios' doc indica admin;
    const btnDelete = document.createElement("button"); btnDelete.textContent = "Eliminar";
    btnDelete.addEventListener("click", async () => {
      if (!confirm("Eliminar producto?")) return;
      // verificar rol localmente
      const uid = await getCurrentUid();
      const rol = await getUserRole(uid);
      if (rol !== "administrador") { alert("Solo administradores pueden eliminar productos."); return; }
      await deleteDoc(doc(db, "productos", s.id));
      loadProductos();
    });
    actions.appendChild(btnDelete);

    li.appendChild(actions);

    if (onlyLowStock) {
      const threshold = parseInt(thresholdInput.value) || 5;
      if ((p.stock || 0) <= threshold) lista.appendChild(li);
    } else {
      lista.appendChild(li);
    }
  });
}

btnLowStock.addEventListener("click", () => loadProductos(true));

// carga inicial
loadProductos();
