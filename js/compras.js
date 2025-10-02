// compras.js
import { db } from "./firebaseConfig.js";
import { checkAuthAndRedirect, logoutAndRedirect } from "./app.js";
import {
  collection, getDocs, doc, getDoc, query, orderBy, where, runTransaction, addDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

checkAuthAndRedirect({ adminOnly: false, whenNotAuthRedirect: "../views/index.html" });
document.getElementById('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logoutAndRedirect(); });

const clientesCol = collection(db, "clientes");
const productosCol = collection(db, "productos");
const comprasCol = collection(db, "compras");

const selectCliente = document.getElementById("selectCliente");
const selectProducto = document.getElementById("selectProducto");
const compraForm = document.getElementById("compraForm");
const listaCompras = document.getElementById("listaCompras");
const filterCliente = document.getElementById("filterCliente");

async function loadSelects() {
  // clientes
  selectCliente.innerHTML = "";
  filterCliente.innerHTML = '<option value="">--Todos--</option>';
  const qClientes = query(clientesCol, orderBy("nombre"));
  const snapsC = await getDocs(qClientes);
  snapsC.forEach(s => {
    const c = s.data();
    const opt = document.createElement("option"); opt.value = s.id; opt.textContent = c.nombre;
    selectCliente.appendChild(opt);
    const opt2 = opt.cloneNode(true);
    filterCliente.appendChild(opt2);
  });

  // productos
  selectProducto.innerHTML = "";
  const qProd = query(productosCol, orderBy("nombre"));
  const snapsP = await getDocs(qProd);
  snapsP.forEach(s => {
    const p = s.data();
    const opt = document.createElement("option"); opt.value = s.id; opt.textContent = `${p.nombre} (stock:${p.stock||0}) - $${(p.precio||0)}`;
    selectProducto.appendChild(opt);
  });
}

compraForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const clienteId = selectCliente.value;
  const productoId = selectProducto.value;
  const cantidad = parseInt(document.getElementById("cantidad").value) || 1;

  if (!clienteId || !productoId) return alert("Seleccione cliente y producto");

  try {
    // Transaction: verificar stock, restar stock y crear compra atomically
    await runTransaction(db, async (tx) => {
      const prodRef = doc(db, "productos", productoId);
      const prodSnap = await tx.get(prodRef);
      if (!prodSnap.exists()) throw new Error("Producto no encontrado");
      const prod = prodSnap.data();
      if ((prod.stock || 0) < cantidad) throw new Error("Stock insuficiente");
      const nuevoStock = (prod.stock || 0) - cantidad;
      tx.update(prodRef, { stock: nuevoStock });

      const total = (prod.precio || 0) * cantidad;
      const compraRef = doc(comprasCol); // new doc ref
      tx.set(compraRef, {
        clienteId,
        productoId,
        cantidad,
        total,
        fecha: new Date().toISOString()
      });
    });

    alert("Compra registrada correctamente");
    loadSelects();
    loadCompras();
  } catch (err) {
    alert("Error al registrar compra: " + err.message);
  }
});

async function loadCompras(clienteFilter = "") {
  listaCompras.innerHTML = "";
  let q;
  if (clienteFilter) q = query(comprasCol, where("clienteId", "==", clienteFilter), orderBy("fecha", "desc"));
  else q = query(comprasCol, orderBy("fecha", "desc"));

  const snaps = await getDocs(q);
  for (const s of snaps.docs) {
    const c = s.data();
    const clienteSnap = await getDoc(doc(db, "clientes", c.clienteId));
    const prodSnap = await getDoc(doc(db, "productos", c.productoId));
    const clienteNombre = clienteSnap.exists() ? clienteSnap.data().nombre : "Cliente eliminado";
    const prodNombre = prodSnap.exists() ? prodSnap.data().nombre : "Producto eliminado";
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<div><strong>${prodNombre}</strong> • Cant: ${c.cantidad} • Total: $${c.total}
                    <div class="small">Cliente: ${clienteNombre} • Fecha: ${new Date(c.fecha).toLocaleString()}</div></div>`;
    listaCompras.appendChild(li);
  }
}

filterCliente.addEventListener("change", () => loadCompras(filterCliente.value));

loadSelects();
loadCompras();
