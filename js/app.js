// app.js - utilidades globales
import { auth, db } from "./firebaseConfig.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

/**
 * Devuelve el rol del usuario (o null si no existe)
 * @param {string} uid
 * @returns {Promise<string|null>}
 */
export async function getUserRole(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, "usuarios", uid));
  return snap.exists() ? snap.data().rol : null;
}

/**
 * Comprueba autenticación y (opcional) que sea admin.
 * Si no está autenticado redirige a index.html
 * Si adminOnly y no es admin redirige a productos.html
 *
 * options: { adminOnly: boolean, whenNotAuthRedirect: path }
 */
export function checkAuthAndRedirect(options = { adminOnly: false, whenNotAuthRedirect: "../views/index.html" }) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = options.whenNotAuthRedirect;
      return;
    }
    if (options.adminOnly) {
      const role = await getUserRole(user.uid);
      if (role !== "administrador") {
        alert("No autorizado. Requiere rol de administrador.");
        window.location.href = "../views/productos.html";
      }
    }
    // si pasa, se queda en la página
  });
}

/**
 * Obtiene uid del usuario actual (espera a que firebase lo provea)
 */
export function getCurrentUid() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      resolve(user ? user.uid : null);
    });
  });
}

/**
 * Cierra sesión y redirige al login
 */
export async function logoutAndRedirect() {
  await signOut(auth);
  window.location.href = "../views/index.html";
}
