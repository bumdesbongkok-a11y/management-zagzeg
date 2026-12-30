
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBsms45BVMgx7voiYd1m7hrZE78MxVVXdc",
    authDomain: "zagzeg-management.firebaseapp.com",
    projectId: "zagzeg-management",
    storageBucket: "zagzeg-management.firebasestorage.app",
    messagingSenderId: "809790588217",
    appId: "1:809790588217:web:c03732a24cbcb2d65954e8",
    measurementId: "G-1N0CTDZWVZ"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
