let currentLatitude = "";
let currentLongitude = "";
let currentMapLink = "";
import { db } from "./firebase.js";

import {
    addDoc,
    collection
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Elements
const form = document.getElementById("bookingForm");
const message = document.getElementById("message");
const loader = document.getElementById("loader");
const submitBtn = document.getElementById("submitBtn");
const gpsBtn = document.getElementById("gpsBtn");
const locationInput = document.getElementById("location");
const successCard = document.getElementById("successCard");
const downloadReceiptBtn = document.getElementById("downloadReceiptBtn");
const newBookingBtn = document.getElementById("newBookingBtn");

// ============================
// GPS LOCATION
// ============================

gpsBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        alert("Geolocation is not supported on this device.");
        return;
    }

    gpsBtn.disabled = true;
    gpsBtn.innerHTML = "📍 Getting Location...";

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // Save coordinates
            currentLatitude = lat;
            currentLongitude = lng;
            currentMapLink = `https://www.google.com/maps?q=${lat},${lng}`;

            try {

                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
                );

                const data = await response.json();

                locationInput.value =
                    data.display_name || `${lat}, ${lng}`;

            } catch (error) {

                // Fallback if address lookup fails
                locationInput.value = `${lat}, ${lng}`;

            }

            gpsBtn.disabled = false;
            gpsBtn.innerHTML = "📍 Use My Current Location";

        },

        (error) => {

            alert("Unable to access your location.");

            console.log(error);

            gpsBtn.disabled = false;
            gpsBtn.innerHTML = "📍 Use My Current Location";

        }

    );

});

// ============================
// BOOKING SUBMISSION
// ============================

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    loader.style.display = "block";

    submitBtn.disabled = true;

    submitBtn.innerHTML = "Submitting...";

    message.innerHTML = "";

    const bookingId = "SMS-" + Math.floor(100000 + Math.random() * 900000);

    const booking = {

    bookingId,

    name: document.getElementById("name").value,

    phone: document.getElementById("phone").value,

    email: document.getElementById("email").value,

    location: document.getElementById("location").value,

    latitude: currentLatitude,

    longitude: currentLongitude,

    mapLink: currentMapLink,

    service: document.getElementById("service").value,

    date: document.getElementById("date").value,

    time: document.getElementById("time").value,

    notes: document.getElementById("notes").value,

    status: "Pending",

    payment: "Unpaid",

    createdAt: new Date()

};

    try {

        await addDoc(

            collection(db, "bookings"),

            booking

        );

        successCard.style.display = "block";

        document.getElementById("bookingId").innerText = booking.bookingId;

        document.getElementById("customerName").innerText = booking.name;

        document.getElementById("customerService").innerText = booking.service;

        document.getElementById("customerDate").innerText = booking.date;

        document.getElementById("customerTime").innerText = booking.time;

        message.style.color = "green";

        message.innerHTML = "✅ Booking submitted successfully.";

        form.reset();

    }

    catch (error) {

        message.style.color = "red";

        message.innerHTML = "❌ " + error.message;

    }

    loader.style.display = "none";

    submitBtn.disabled = false;

    submitBtn.innerHTML = "Book Service";

});

// ============================
// NEW BOOKING
// ============================

newBookingBtn.addEventListener("click", () => {

    successCard.style.display = "none";

    message.innerHTML = "";

    form.reset();

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

});
downloadReceiptBtn.addEventListener("click", () => {

    if (!window.jspdf) {
        alert("jsPDF failed to load.");
        return;
    }

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("MG Blueprint", 20, 20);

    doc.setFontSize(16);
    doc.text("Sewer Management System", 20, 30);

    doc.setDrawColor(0);
    doc.line(20, 35, 190, 35);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");

    let y = 50;

    doc.text("Booking Receipt", 20, y);

    y += 12;
    doc.text("Booking ID: " + document.getElementById("bookingId").innerText, 20, y);

    y += 10;
    doc.text("Customer: " + document.getElementById("customerName").innerText, 20, y);

    y += 10;
doc.text("Service: " + document.getElementById("customerService").innerText, 20, y);

y += 10;
doc.text(
    "Location: " + document.getElementById("location").value,
    20,
    y
);

y += 10;
doc.text("Date: " + document.getElementById("customerDate").innerText, 20, y);
    y += 10;
    doc.text("Time: " + document.getElementById("customerTime").innerText, 20, y);

    y += 10;
    doc.text("Status: Pending", 20, y);

    y += 10;
    doc.text("Payment: Unpaid", 20, y);

    y += 20;

    doc.setFont("helvetica", "italic");
    doc.text("Generated by MG Blueprint", 20, y);

    doc.save(
        document.getElementById("bookingId").innerText + ".pdf"
    );

});