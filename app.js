
// =================================
// IMPORTAR FIREBASE
// =================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    setPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    getFirestore,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// =================================
// CONFIGURACIÓN DE FIREBASE
// =================================

const firebaseConfig = {
    // Conserva aquí los valores exactos
    // de tu configuración de Firebase.
  apiKey: "AIzaSyApfpFNXo1z8WrWOpiqsjpnFRtHjjZ-gVg",
  authDomain: "new-years-letters.firebaseapp.com",
  projectId: "new-years-letters",
  storageBucket: "new-years-letters.firebasestorage.app",
  messagingSenderId: "709857527581",
  appId: "1:709857527581:web:b57a35ca1707ddd0b4c3f4"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
// Inicializar servicios
const auth = getAuth(app);
// Conectar con la base de datos llamada "default"
const db = getFirestore(app, "default");


// =================================
// USUARIOS
// =================================

// Relacionamos el nombre de usuario
// con el correo registrado en Firebase.

const usernameToEmail = {
    invitado1: "maria@letters.example.com",
    invitado2: "daniel@letters.example.com",
    mama: "mama@letters.example.com",
    papa: "papa@letters.example.com",
    ingrid: "ingrid@letters.example.com",
    luis: "luis@letters.example.com",
    javi: "javi@letters.example.com",
    jenn: "jenn@letters.example.com",
    diana: "diana@letters.example.com",
    emi: "emi@letters.example.com",
    sebas: "sebas@letters.example.com",
    iris: "iris@letters.example.com",
    gise: "gise@letters.example.com",
    mari: "mari@letters.ezample.com",
    lalo: "lalo@letters.example.com",
    martin: "martin@letters.example.com"
};


// =================================
// ELEMENTOS DE NUESTRA PÁGINA
// =================================

// Pantallas
const welcomeScreen = document.getElementById("welcome-screen");
const loginScreen = document.getElementById("login-screen");
const letterScreen = document.getElementById("letter-screen");

// Botones y formulario
const startButton = document.getElementById("start-button");
const loginForm = document.getElementById("login-form");
const logoutButton = document.getElementById("logout-button");

// Campos de acceso
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const errorMessage = document.getElementById("error-message");

// Elementos de la carta
const letterGreeting = document.getElementById("letter-greeting");
const letterMessage = document.getElementById("letter-message");
const letterSignature = document.getElementById("letter-signature");

// Elementos del sobre
const envelopeButton = document.getElementById("envelope-button");
const letterContent = document.getElementById("letter-content");


// =================================
// CAMBIAR DE PANTALLA
// =================================

function showScreen(screenToShow) {

    welcomeScreen.classList.add("hidden");
    loginScreen.classList.add("hidden");
    letterScreen.classList.add("hidden");

    screenToShow.classList.remove("hidden");
}


// =================================
// BOTÓN DE BIENVENIDA
// =================================

startButton.addEventListener("click", () => {

    showScreen(loginScreen);

});


// =================================
// INICIO DE SESIÓN CON FIREBASE
// =================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    // Obtener los datos ingresados
    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    errorMessage.textContent = "";

    // Buscar el correo asociado al usuario
    const email = usernameToEmail[username];

    // Comprobar si existe el nombre de usuario
    if (!email) {

        errorMessage.textContent =
            "Usuario o contraseña incorrectos. Inténtalo de nuevo ♡";

        return;
    }

    try {

        // Mantener la sesión únicamente en esta pestaña
         await setPersistence(auth, browserSessionPersistence);

        // Validar usuario y contraseña con Firebase
        const userCredential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        // Obtener el UID del usuario autenticado
        const uid = userCredential.user.uid;

        // Buscar su documento personal en Firestore
        const documentReference = doc(db, "users", uid);

        const documentSnapshot = await getDoc(documentReference);

        // Comprobar que exista su carta
        if (!documentSnapshot.exists()) {

            await signOut(auth);

            errorMessage.textContent =
                "No encontramos tu carta. Contacta con quien te envió el enlace ♡";

            return;
        }

        // Obtener los datos de la carta
        const userData = documentSnapshot.data();

        // Comprobar que tenga todos los campos necesarios
        if (
            typeof userData.greeting !== "string" ||
            typeof userData.message !== "string" ||
            typeof userData.signature !== "string"
        ) {

            await signOut(auth);

            errorMessage.textContent =
                "Tu carta todavía no está lista. Inténtalo más tarde ♡";

            return;
        }

        // Limpiar el formulario
        passwordInput.value = "";

        // Mostrar la carta personalizada
        displayLetter(userData);

    } catch (error) {

        console.error("Error de inicio de sesión:", error);

        errorMessage.textContent =
            "Usuario o contraseña incorrectos. Inténtalo de nuevo ♡";

    }

});


// =================================
// PREPARAR LA CARTA
// =================================

function displayLetter(user) {

    // Colocar la información personalizada
    letterGreeting.textContent = user.greeting;
    letterMessage.textContent = user.message;
    letterSignature.textContent = user.signature;

    // Reiniciar el sobre
    envelopeButton.classList.remove("opened");
    envelopeButton.classList.remove("hidden");

    // Ocultar la carta
    letterContent.classList.add("hidden");

    // Mostrar la pantalla del sobre
    showScreen(letterScreen);

}


// =================================
// ABRIR EL SOBRE
// =================================

envelopeButton.addEventListener("click", () => {

    // Iniciar animación
    envelopeButton.classList.add("opened");

    // Esperar a que termine la animación
    setTimeout(() => {

        // Ocultar el sobre
        envelopeButton.classList.add("hidden");

        // Mostrar la carta
        letterContent.classList.remove("hidden");

    }, 1100);

});

/* =================================
   CERRAR SESIÓN
================================= */

logoutButton.addEventListener("click", async () => {

    try {

        // Cerrar sesión en Firebase
        await signOut(auth);

        // Limpiar los datos de la carta
        letterGreeting.textContent = "";
        letterMessage.textContent = "";
        letterSignature.textContent = "";

        // Reiniciar el sobre
        envelopeButton.classList.remove("opened");
        envelopeButton.classList.remove("hidden");

        // Ocultar el contenido de la carta
        letterContent.classList.add("hidden");

        // Limpiar los campos del formulario
        usernameInput.value = "";
        passwordInput.value = "";

        // Limpiar mensajes de error
        errorMessage.textContent = "";

        // Regresar a la pantalla inicial
        showScreen(welcomeScreen);

    } catch (error) {

        console.error("Error al cerrar sesión:", error);

        alert("No se pudo cerrar la sesión. Inténtalo nuevamente.");

    }

});
