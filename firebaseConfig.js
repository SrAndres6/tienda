// Firebase Config
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB832BGnnwBzycphxzifNvWBSu8tDE9tgQ",
    authDomain: "pets-a303f.firebaseapp.com",
    projectId: "pets-a303f",
    storageBucket: "pets-a303f.firebasestorage.app",
    messagingSenderId: "234191588565",
    appId: "1:234191588565:web:a9eaacdf0a179d0487a65c",
};

// Inicializar
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
