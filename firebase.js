// ============================
// FIREBASE IMPORTS
// ============================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// ============================
// FIREBASE CONFIGURATION
// ============================

const firebaseConfig = {

    apiKey: "AIzaSyBv_Z1xmqIG6VcHB8PIzkzjOH3uBOFlt6k",

    authDomain: "sewer-management-system.firebaseapp.com",

    projectId: "sewer-management-system",

    storageBucket: "sewer-management-system.firebasestorage.app",

    messagingSenderId: "793250764955",

    appId: "1:793250764955:web:5b549d13ea82950e010e3e"

};


// ============================
// INITIALIZE FIREBASE
// ============================

const app = initializeApp(firebaseConfig);


// ============================
// FIRESTORE DATABASE
// ============================

const db = getFirestore(app);


// ============================
// FIREBASE AUTHENTICATION
// ============================

const auth = getAuth(app);


// ============================
// EXPORT
// ============================

export { db, auth };