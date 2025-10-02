// reportes.js
import { db } from "./firebaseConfig.js";
import { checkAuthAndRedirect, logoutAndRedirect } from "./app.js";
import { collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

checkAuthAndRedirect({ adminOnly: true, whenNotAuthRedirect: "/views/index.html" });
document.getElementById('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logoutAndRedirect(); });

const comprasCol = collection(db, "compras");
const btnGen = document.getElementById("btnGenerar");
const cont = document.getElementById("reporteContainer");

btnGen.addEventListener("click", async () => {
  const desde = document.getElementById("r_desde").value;
  const hasta = document.getElementById("r_hasta").value;
  if (!desde || !hasta) return alert("Seleccione rango de fechas");

  // convertir a ISO y fin de día en 'hasta'
  const desdeISO = new Date(desde).toISOString();
  const hastaDate = new Date(hasta); hastaDate.setHours(23,59,59,999);
  const hastaISO = hastaDate.toISOString();

  // obtener compras en rango
  const q = query(comprasCol, where("fecha", ">=", desdeISO), where("fecha", "<=", hastaISO));
  const snaps = await getDocs(q);

  // agrupar por productoId
  const resumen = {};
  for (const s of snaps.docs) {
    const c = s.data();
    if (!resumen[c.productoId]) {
      // obtener nombre del producto
      const prodSnap = await getDoc(doc(db, "productos", c.productoId));
      resumen[c.productoId] = { nombre: prodSnap.exists() ? prodSnap.data().nombre : "Eliminado", cantidad: 0, ventas: 0 };
    }
    resumen[c.productoId].cantidad += (c.cantidad || 0);
    resumen[c.productoId].ventas += (c.total || 0);
  }

  // mostrar tabla
  cont.innerHTML = "";
  const table = document.createElement("table");
  table.className = "table";
  table.innerHTML = `<thead><tr><th>Producto</th><th>Cantidad vendida</th><th>Ventas (total)</th></tr></thead>`;
  const tbody = document.createElement("tbody");
  for (const pid in resumen) {
    const r = resumen[pid];
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.nombre}</td><td>${r.cantidad}</td><td>$${r.ventas}</td>`;
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  cont.appendChild(table);
});
