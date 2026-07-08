import { db, auth } from "./firebase.js";

import {
    collection,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ===================================
// Protect Admin Dashboard
// ===================================

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.href = "login.html";

    }

});

// ===================================
// Dashboard Elements
// ===================================

const table = document.getElementById("bookingTable");

const searchInput = document.getElementById("searchInput");

const totalBookings = document.getElementById("totalBookings");
const todayBookings = document.getElementById("todayBookings");
const pendingBookings = document.getElementById("pendingBookings");
const confirmedBookings = document.getElementById("confirmedBookings");
const onTheWayBookings = document.getElementById("onTheWayBookings");
const completedBookings = document.getElementById("completedBookings");
const cancelledBookings = document.getElementById("cancelledBookings");
const totalRevenue = document.getElementById("totalRevenue");

const exportBtn = document.getElementById("exportBtn");
const logoutBtn = document.getElementById("logoutBtn");

const ctx = document.getElementById("bookingChart");

// ===================================
// Booking Modal
// ===================================

const modal = document.getElementById("bookingModal");
const closeBtn = document.querySelector(".close");

const mBookingId = document.getElementById("mBookingId");
const mName = document.getElementById("mName");
const mPhone = document.getElementById("mPhone");
const mEmail = document.getElementById("mEmail");
const mLocation = document.getElementById("mLocation");
const mService = document.getElementById("mService");
const mDate = document.getElementById("mDate");
const mTime = document.getElementById("mTime");
const mStatus = document.getElementById("mStatus");
const mPayment = document.getElementById("mPayment");
const mNotes = document.getElementById("mNotes");

// ===================================
// Action Buttons
// ===================================

const callBtn = document.getElementById("callBtn");
const whatsappBtn = document.getElementById("whatsappBtn");
const gpsBtn = document.getElementById("gpsBtn");
const printBtn = document.getElementById("printBtn");

const confirmBtn = document.getElementById("confirmBtn");
const dispatchBtn = document.getElementById("dispatchBtn");
const completeBtn = document.getElementById("completeBtn");
const cancelBtn = document.getElementById("cancelBtn");
const deleteBtn = document.getElementById("deleteBtn");
// ===================================
// Variables
// ===================================

let selectedBookingId = "";

let bookingsData = [];

let bookingChart = null;

console.log("✅ Admin Dashboard Loaded");
// ===================================
// Load Bookings
// ===================================

onSnapshot(collection(db, "bookings"), (snapshot) => {

    table.innerHTML = "";
    bookingsData = [];

    let total = 0;
    let today = 0;
    let pending = 0;
    let confirmed = 0;
    let onTheWay = 0;
    let completed = 0;
    let cancelled = 0;
    let revenue = 0;

    const todayDate = new Date().toISOString().split("T")[0];

    snapshot.forEach((docSnap) => {

        const booking = docSnap.data();
        const docId = docSnap.id;

        total++;

        if (booking.date === todayDate) {
            today++;
        }

        switch (booking.status) {

            case "Pending":
                pending++;
                break;

            case "Confirmed":
                confirmed++;
                break;

            case "On the Way":
                onTheWay++;
                break;

            case "Completed":
                completed++;

                if (booking.amountPaid) {
                    revenue += Number(booking.amountPaid);
                }

                break;

            case "Cancelled":
                cancelled++;
                break;
        }

        bookingsData.push({

            id: docId,
            bookingId: booking.bookingId || docId,
            name: booking.name || "",
            phone: booking.phone || "",
            email: booking.email || "",
            location: booking.location || "",
            latitude: booking.latitude || "",
            longitude: booking.longitude || "",
            mapLink: booking.mapLink || "",
            service: booking.service || "",
            date: booking.date || "",
            time: booking.time || "",
            status: booking.status || "",
            payment: booking.payment || "",
            amountPaid: booking.amountPaid || 0,
            notes: booking.notes || ""

        });

        table.innerHTML += `

<tr>

<td>${booking.bookingId || docId}</td>

<td>${booking.name || ""}</td>

<td>${booking.phone || ""}</td>

<td>${booking.service || ""}</td>

<td>${booking.date || ""}</td>

<td>

<span class="status ${String(booking.status || "").replace(/\s/g,'')}">

${booking.status || ""}

</span>

</td>

<td>

<button
class="viewBtn"

data-id="${docId}"

data-bookingid="${booking.bookingId || docId}"

data-name="${booking.name || ""}"

data-phone="${booking.phone || ""}"

data-email="${booking.email || ""}"

data-location="${booking.location || ""}"

data-latitude="${booking.latitude || ""}"

data-longitude="${booking.longitude || ""}"

data-map="${booking.mapLink || ""}"

data-service="${booking.service || ""}"

data-date="${booking.date || ""}"

data-time="${booking.time || ""}"

data-status="${booking.status || ""}"

data-payment="${booking.payment || ""}"

data-notes="${booking.notes || ""}">

👁 View

</button>

</td>

</tr>

`;

    });

    // Dashboard Counters

    totalBookings.innerText = total;
    todayBookings.innerText = today;
    pendingBookings.innerText = pending;
    confirmedBookings.innerText = confirmed;
    onTheWayBookings.innerText = onTheWay;
    completedBookings.innerText = completed;
    cancelledBookings.innerText = cancelled;

    if (totalRevenue) {
        totalRevenue.innerText = "MK " + revenue.toLocaleString();
    }

    // Destroy previous chart

    if (bookingChart) {
        bookingChart.destroy();
    }

    // Draw Chart

    bookingChart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: [
                "Pending",
                "Confirmed",
                "On The Way",
                "Completed",
                "Cancelled"
            ],

            datasets: [{

                label: "Bookings",

                data: [
                    pending,
                    confirmed,
                    onTheWay,
                    completed,
                    cancelled
                ],

                backgroundColor: [
                    "#ff9800",
                    "#1976d2",
                    "#2e7d32",
                    "#4CAF50",
                    "#e53935"
                ],

                borderRadius: 8

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    display: false

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        precision: 0

                    }

                }

            }

        }

    });

});// ===================================
// Search Bookings
// ===================================

searchInput.addEventListener("keyup", () => {

    const value = searchInput.value.toLowerCase();

    const rows = table.querySelectorAll("tr");

    rows.forEach((row) => {

        row.style.display = row.innerText.toLowerCase().includes(value)
            ? ""
            : "none";

    });

});

// ===================================
// View Booking Details
// ===================================

document.addEventListener("click", (e) => {

    const btn = e.target.closest(".viewBtn");

    if (!btn) return;

    selectedBookingId = btn.dataset.id;

    modal.style.display = "flex";

    // Booking Details

    mBookingId.innerText = btn.dataset.bookingid || "";
    mName.innerText = btn.dataset.name || "";
    mPhone.innerText = btn.dataset.phone || "";

    if (mEmail) {
        mEmail.innerText = btn.dataset.email || "No Email";
    }

    mLocation.innerText = btn.dataset.location || "";
    mService.innerText = btn.dataset.service || "";
    mDate.innerText = btn.dataset.date || "";
    mTime.innerText = btn.dataset.time || "";
    mStatus.innerText = btn.dataset.status || "";
    mPayment.innerText = btn.dataset.payment || "";
    mNotes.innerText = btn.dataset.notes || "No Notes";

    // ==========================
    // Call Button
    // ==========================

    callBtn.href = "tel:" + btn.dataset.phone;

    // ==========================
    // WhatsApp Button
    // ==========================

    let phone = (btn.dataset.phone || "").replace(/\D/g, "");

    if (phone.startsWith("0")) {

        phone = "265" + phone.substring(1);

    }

    whatsappBtn.href = "https://wa.me/" + phone;

    // ==========================
    // GPS Button
    // ==========================

    if (btn.dataset.map) {

        gpsBtn.href = btn.dataset.map;

    } else if (
        btn.dataset.latitude &&
        btn.dataset.longitude
    ) {

        gpsBtn.href =
            `https://www.google.com/maps?q=${btn.dataset.latitude},${btn.dataset.longitude}`;

    } else {

        gpsBtn.href =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(btn.dataset.location);

    }

});// ===================================
// Close Modal
// ===================================

closeBtn.onclick = () => {

    modal.style.display = "none";
document.body.style.overflow = "auto";
document.documentElement.style.overflow = "auto";

};

window.onclick = (event) => {

    if (event.target === modal) {

        modal.style.display = "none";
document.body.style.overflow = "auto";
document.documentElement.style.overflow = "auto";

    }

};

// ===================================
// Update Booking Status
// ===================================

async function updateBookingStatus(status) {

    if (!selectedBookingId) return;

    try {

        let updateData = {
            status: status
        };

        // Automatically update payment when completed
        if (status === "Completed") {

            updateData.payment = "Paid";

        }

        await updateDoc(
            doc(db, "bookings", selectedBookingId),
            updateData
        );

        modal.style.display = "none";
document.body.style.overflow = "auto";
document.documentElement.style.overflow = "auto";

    } catch (error) {

        console.error(error);

        alert("Failed to update booking.");

    }

}

// ===================================
// Confirm Booking
// ===================================

confirmBtn.onclick = () => {

    updateBookingStatus("Confirmed");

};

// ===================================
// Dispatch Booking
// ===================================

dispatchBtn.onclick = () => {

    updateBookingStatus("On the Way");

};

// ===================================
// Complete Booking
// ===================================

completeBtn.onclick = () => {

    updateBookingStatus("Completed");

};

// ===================================
// Cancel Booking
// ===================================

cancelBtn.onclick = () => {

    updateBookingStatus("Cancelled");

};// ===================================
// Export Bookings to CSV
// ===================================

exportBtn.onclick = () => {

    if (bookingsData.length === 0) {

        alert("No bookings available.");

        return;

    }

    let csv =
"Booking ID,Customer,Phone,Email,Location,Service,Date,Time,Status,Payment,Notes\n";

    bookingsData.forEach((b) => {

        csv += `"${b.bookingId}","${b.name}","${b.phone}","${b.email}","${b.location}","${b.service}","${b.date}","${b.time}","${b.status}","${b.payment}","${b.notes}"\n`;

    });

    const blob = new Blob([csv], {

        type: "text/csv"

    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "Bookings.csv";

    a.click();

};

// ===================================
// Print Booking Receipt
// ===================================

printBtn.onclick = () => {

    const win = window.open("", "", "width=800,height=700");

    win.document.write(`

<html>

<head>

<title>Booking Receipt</title>

<style>

body{

font-family:Arial;

padding:30px;

line-height:1.8;

}

h2{

text-align:center;

color:#0077cc;

}

table{

width:100%;

border-collapse:collapse;

margin-top:20px;

}

td{

padding:10px;

border-bottom:1px solid #ddd;

}

.footer{

margin-top:40px;

text-align:center;

color:#777;

font-size:14px;

}

</style>

</head>

<body>

<h2>Sewer Management System</h2>

<hr>

<table>

<tr><td><strong>Booking ID</strong></td><td>${mBookingId.innerText}</td></tr>

<tr><td><strong>Customer</strong></td><td>${mName.innerText}</td></tr>

<tr><td><strong>Phone</strong></td><td>${mPhone.innerText}</td></tr>

<tr><td><strong>Email</strong></td><td>${mEmail ? mEmail.innerText : ""}</td></tr>

<tr><td><strong>Location</strong></td><td>${mLocation.innerText}</td></tr>

<tr><td><strong>Service</strong></td><td>${mService.innerText}</td></tr>

<tr><td><strong>Date</strong></td><td>${mDate.innerText}</td></tr>

<tr><td><strong>Time</strong></td><td>${mTime.innerText}</td></tr>

<tr><td><strong>Status</strong></td><td>${mStatus.innerText}</td></tr>

<tr><td><strong>Payment</strong></td><td>${mPayment.innerText}</td></tr>

<tr><td><strong>Notes</strong></td><td>${mNotes.innerText}</td></tr>

</table>

<div class="footer">

<p><strong>MG Blueprint</strong></p>

<p>Building Ideas Into Reality</p>

<p>Sewer Management System</p>

</div>

</body>

</html>

`);

    win.document.close();

    win.focus();

    win.print();

};
// =======================
// Delete Booking
// =======================

deleteBtn.onclick = async function () {

    if (!selectedBookingId) return;

    const confirmDelete = confirm(
        "⚠️ Are you sure you want to permanently delete this booking?\n\nThis action cannot be undone."
    );

    if (!confirmDelete) return;

    try{

        await deleteDoc(doc(db, "bookings", selectedBookingId));

        alert("✅ Booking deleted successfully.");

        modal.style.display = "none";
document.body.style.overflow = "auto";
document.documentElement.style.overflow = "auto";
document.body.style.overflow = "auto";
document.documentElement.style.overflow = "auto";

    }catch(error){

        console.error(error);

        alert("❌ Failed to delete booking.");

    }

};
// ===================================
// Logout
// ===================================

logoutBtn.onclick = async () => {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        console.error(error);

        alert("Logout failed.");

    }

};

console.log("✅ Sewer Management Dashboard Ready");// ===================================
// FINAL DASHBOARD POLISH
// ===================================

// Automatically focus on search box

window.addEventListener("load", () => {

    if (searchInput) {

        searchInput.focus();

    }

});

// Highlight Today's Bookings

function highlightTodayRows() {

    const today = new Date().toISOString().split("T")[0];

    table.querySelectorAll("tr").forEach(row => {

        const dateCell = row.cells[4];

        if (!dateCell) return;

        if (dateCell.innerText === today) {

            row.style.background = "#e8f5ff";

            row.style.fontWeight = "bold";

        }

    });

}

// Run after every table update

const tableObserver = new MutationObserver(() => {

    highlightTodayRows();

});

tableObserver.observe(table, {

    childList: true,

    subtree: true

});

// Smooth modal animation

modal.addEventListener("transitionend", () => {

    if (modal.style.display === "none") {

        document.body.style.overflow = "auto";

    }

});

// Prevent background scrolling while modal is open

document.addEventListener("click", (e) => {

    if (e.target.closest(".viewBtn")) {

        document.body.style.overflow = "hidden";

    }

});

closeBtn.addEventListener("click", () => {

    document.body.style.overflow = "auto";

});

window.addEventListener("click", (e) => {

    if (e.target === modal) {

        document.body.style.overflow = "auto";

    }

});

// ===================================
// Dashboard Version
// ===================================

console.log("%cMG Blueprint", "color:#0077cc;font-size:20px;font-weight:bold;");

console.log("%cSewer Management System v1.0", "color:#4CAF50;font-size:14px;");

console.log("Dashboard Ready ✔");