import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const email = document.getElementById("email");
const password = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const error = document.getElementById("error");

loginBtn.onclick = async function () {

    error.innerText = "";

    if (email.value === "" || password.value === "") {
        error.innerText = "Please enter your email and password.";
        return;
    }

    try {

        await signInWithEmailAndPassword(
            auth,
            email.value,
            password.value
        );

        window.location.href = "admin.html";

    } catch (err) {

        console.log(err);

        error.innerText = err.code + " - " + err.message;

    }

};