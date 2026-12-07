const DEFAULT_ROUTES = [
  { id: "gaibandha-dhaka", name: "গাইবান্ধা – ঢাকা (মহাখালী / গাবতলী)", fare: 700 },
  { id: "hili-dhaka", name: "হিলি – বগুড়া – ঢাকা", fare: 750 },
  { id: "rangpur-dhaka", name: "রংপুর – পীরগঞ্জ – ঢাকা", fare: 720 },
  { id: "bogura-dhaka", name: "বগুড়া – সিরাজগঞ্জ – ঢাকা", fare: 600 }
];

const SEATS = [
  "A1", "A2", "A3", "A4",
  "B1", "B2", "B3", "B4",
  "C1", "C2", "C3", "C4",
  "D1", "D2", "D3", "D4",
  "E1", "E2", "E3", "E4"
];

let selectedSeats = [];

function getRoutes() {
  const saved = JSON.parse(localStorage.getItem("orin_routes") || "null");
  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    localStorage.setItem("orin_routes", JSON.stringify(DEFAULT_ROUTES));
    return DEFAULT_ROUTES;
  }
  return saved;
}

function getBookings() {
  return JSON.parse(localStorage.getItem("orin_bookings") || "[]");
}

function saveBookings(list) {
  localStorage.setItem("orin_bookings", JSON.stringify(list));
}

function initPassenger() {
  const passenger = JSON.parse(localStorage.getItem("orin_passenger") || "null");
  if (passenger && passenger.name) {
    document.getElementById("pName").textContent = passenger.name;
    document.getElementById("pPhone").textContent = passenger.phone || "---";
  } else {
    document.getElementById("pName").textContent = "যাত্রী";
    document.getElementById("pPhone").textContent = "লগইন করা হয়নি";
  }

  const today = new Date().toISOString().split("T")[0];
  document.getElementById("journeyDate").value = today;

  const routes = getRoutes();
  const select = document.getElementById("routeSelect");
  select.innerHTML = routes
    .map((r) => `<option value="${r.id}">${r.name} — ৳${r.fare}</option>`)
    .join("");

  updateFareDisplay();
  renderSeats();
  renderMyBookings();
}

function getCurrentRoute() {
  const routes = getRoutes();
  const id = document.getElementById("routeSelect").value;
  return routes.find((r) => r.id === id) || routes[0];
}

function updateFareDisplay() {
  const route = getCurrentRoute();
  const fare = Number(route.fare || 0);
  document.getElementById("unitFareText").textContent = `৳${fare}`;
  document.getElementById("selectedSeatsText").textContent =
    selectedSeats.length > 0 ? selectedSeats.join(", ") : "কোনো সিট নেই";
  document.getElementById("totalFareText").textContent = `৳${fare * selectedSeats.length}`;
}

function getBookedSeatsForSelection() {
  const routeId = document.getElementById("routeSelect").value;
  const date = document.getElementById("journeyDate").value;
  const bookings = getBookings();
  const booked = [];

  bookings.forEach((b) => {
    if (b.routeId === routeId && b.date === date && b.status !== "Cancelled") {
      (b.seats || []).forEach((s) => booked.push(s));
    }
  });
  return booked;
}

function renderSeats() {
  selectedSeats = [];
  updateFareDisplay();

  const bookedSeats = getBookedSeatsForSelection();
  const grid = document.getElementById("seatGrid");
  grid.innerHTML = "";

  SEATS.forEach((seat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seat-btn";
    btn.textContent = seat;

    if (bookedSeats.includes(seat)) {
      btn.classList.add("booked");
      btn.disabled = true;
    } else {
      btn.onclick = () => toggleSeat(seat, btn);
    }

    grid.appendChild(btn);
  });
}

function toggleSeat(seat, btn) {
  if (selectedSeats.includes(seat)) {
    selectedSeats = selectedSeats.filter((s) => s !== seat);
    btn.classList.remove("selected");
  } else {
    selectedSeats.push(seat);
    btn.classList.add("selected");
  }
  updateFareDisplay();
}

function showStatus(msg, isSuccess) {
  const box = document.getElementById("statusMsg");
  box.textContent = msg;
  box.className = "status-msg " + (isSuccess ? "status-success" : "status-error");
}

function submitBooking() {
  const route = getCurrentRoute();
  const date = document.getElementById("journeyDate").value;
  const shift = document.getElementById("busShift").value;
  const bkashNumber = document.getElementById("bkashNumber").value.trim();
  const trxId = document.getElementById("trxId").value.trim();

  if (!date) {
    showStatus("দয়া করে যাত্রার তারিখ নির্বাচন করুন।", false);
    return;
  }
  if (selectedSeats.length === 0) {
    showStatus("অন্তত ১টি সিট নির্বাচন করুন।", false);
    return;
  }
  if (!bkashNumber || bkashNumber.length < 11) {
    showStatus("সঠিক ১১ ডিজিটের bKash নম্বর লিখুন।", false);
    return;
  }
  if (!trxId) {
    showStatus("bKash Transaction ID (TrxID) লিখুন।", false);
    return;
  }

  const passenger = JSON.parse(localStorage.getItem("orin_passenger") || "{}");
  const totalFare = Number(route.fare || 0) * selectedSeats.length;

  const newBooking = {
    id: "ORN-" + Date.now().toString().slice(-6),
    passengerName: passenger.name || "যাত্রী",
    passengerPhone: passenger.phone || "---",
    routeId: route.id,
    routeName: route.name,
    date: date,
    shift: shift,
    seats: [...selectedSeats],
    totalFare: totalFare,
    bkashNumber: bkashNumber,
    trxId: trxId,
    status: "Pending",
    createdAt: new Date().toLocaleString("bn-BD")
  };

  const bookings = getBookings();
  bookings.unshift(newBooking);
  saveBookings(bookings);

  document.getElementById("bkashNumber").value = "";
  document.getElementById("trxId").value = "";

  showStatus(
    `বুকিং রিকোয়েস্ট জমা হয়েছে! টিকিট আইডি: ${newBooking.id} | মোট ভাড়া: ৳${totalFare} (অ্যাডমিন যাচাইয়ের অপেক্ষায়)।`,
    true
  );

  renderSeats();
  renderMyBookings();
}

function renderMyBookings() {
  const passenger = JSON.parse(localStorage.getItem("orin_passenger") || "{}");
  const bookings = getBookings().filter((b) =>
    passenger.phone ? b.passengerPhone === passenger.phone : true
  );

  const listEl = document.getElementById("myBookingsList");
  if (bookings.length === 0) {
    listEl.innerHTML = `<div class="ticket-card">এখনো কোনো বুকিং করা হয়নি।</div>`;
    return;
  }

  listEl.innerHTML = bookings
    .slice(0, 5)
    .map(
      (b) => `
      <div class="ticket-card">
        <div><strong>আইডি:</strong> ${b.id} | <strong>স্ট্যাটাস:</strong> ${b.status}</div>
        <div><strong>রুট:</strong> ${b.routeName}</div>
        <div><strong>তারিখ ও সময়:</strong> ${b.date} (${b.shift})</div>
        <div><strong>সিট:</strong> ${b.seats.join(", ")} | <strong>ভাড়া:</strong> ৳${b.totalFare}</div>
        <div><strong>bKash TrxID:</strong> ${b.trxId}</div>
      </div>
    `
    )
    .join("");
}

function logoutPassenger() {
  localStorage.removeItem("orin_passenger");
  window.location.href = "./login.html";
}

initPassenger();
