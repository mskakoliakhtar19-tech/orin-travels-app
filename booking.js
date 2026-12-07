const FLEET_BUSES = [
  {
    id: "bus-1-benz-40",
    label: "১. Mercedes-Benz OF 1623 (নন-এসি — ৪০ সিট)",
    model: "Mercedes-Benz OF 1623",
    type: "নন-এসি",
    totalSeats: 40,
    layout: "2+2",
    seats: [
      "A1", "A2", "A3", "A4",
      "B1", "B2", "B3", "B4",
      "C1", "C2", "C3", "C4",
      "D1", "D2", "D3", "D4",
      "E1", "E2", "E3", "E4",
      "F1", "F2", "F3", "F4",
      "G1", "G2", "G3", "G4",
      "H1", "H2", "H3", "H4",
      "I1", "I2", "I3", "I4",
      "J1", "J2", "J3", "J4"
    ]
  },
  {
    id: "bus-2-leyland-36",
    label: "২. Ashok Leyland 12MFE (এসি — ৩৬ সিট)",
    model: "Ashok Leyland 12MFE",
    type: "এসি",
    totalSeats: 36,
    layout: "2+2",
    seats: [
      "A1", "A2", "A3", "A4",
      "B1", "B2", "B3", "B4",
      "C1", "C2", "C3", "C4",
      "D1", "D2", "D3", "D4",
      "E1", "E2", "E3", "E4",
      "F1", "F2", "F3", "F4",
      "G1", "G2", "G3", "G4",
      "H1", "H2", "H3", "H4",
      "I1", "I2", "I3", "I4"
    ]
  },
  {
    id: "bus-3-leyland-36",
    label: "৩. Ashok Leyland 12MFE (এসি — ৩৬ সিট)",
    model: "Ashok Leyland 12MFE",
    type: "এসি",
    totalSeats: 36,
    layout: "2+2",
    seats: [
      "A1", "A2", "A3", "A4",
      "B1", "B2", "B3", "B4",
      "C1", "C2", "C3", "C4",
      "D1", "D2", "D3", "D4",
      "E1", "E2", "E3", "E4",
      "F1", "F2", "F3", "F4",
      "G1", "G2", "G3", "G4",
      "H1", "H2", "H3", "H4",
      "I1", "I2", "I3", "I4"
    ]
  },
  {
    id: "bus-4-ac-28",
    label: "৪. ২৮ সিটের এসি বিজনেস ক্লাস (এসি — ২৮ সিট)",
    model: "২৮ সিটের এসি বাস",
    type: "এসি",
    totalSeats: 28,
    layout: "2+1",
    seats: [
      "A1", "A2", "A3",
      "B1", "B2", "B3",
      "C1", "C2", "C3",
      "D1", "D2", "D3",
      "E1", "E2", "E3",
      "F1", "F2", "F3",
      "G1", "G2", "G3",
      "H1", "H2", "H3",
      "I1", "I2", "I3",
      "J1"
    ]
  }
];

const DEFAULT_ROUTES = [
  { id: "gaibandha-dhaka", name: "গাইবান্ধা – পলাশবাড়ী – গোবিন্দগঞ্জ – ঢাকা", fare: 700 },
  { id: "hili-dhaka", name: "হিলি – জয়পুরহাট – বগুড়া – ঢাকা", fare: 750 },
  { id: "rangpur-dhaka", name: "রংপুর – শঠিবাড়ী – পীরগঞ্জ – ঢাকা", fare: 750 },
  { id: "bogura-dhaka", name: "বগুড়া – সিরাজগঞ্জ – বাইপাইল – সাভার – গাবতলী", fare: 600 },
  { id: "dhaka-gaibandha", name: "ঢাকা (মহাখালী / কল্যাণপুর / সামরাইল) – গাইবান্ধা – হিলি", fare: 720 }
];

const BOARDING_POINTS = [
  "গাইবান্ধা কাউন্টার",
  "রংপুর কাউন্টার",
  "শঠিবাড়ী কাউন্টার",
  "পীরগঞ্জ কাউন্টার",
  "হিলি কাউন্টার",
  "জয়পুরহাট কাউন্টার",
  "গোবিন্দগঞ্জ কাউন্টার",
  "পলাশবাড়ী কাউন্টার",
  "বগুড়া কাউন্টার",
  "সিরাজগঞ্জ কাউন্টার",
  "বাইপাইল কাউন্টার",
  "সাভার কাউন্টার",
  "গাবতলী কাউন্টার",
  "কল্যাণপুর কাউন্টার",
  "মহাখালী কাউন্টার",
  "সামরাইল কাউন্টার"
];

const COUNTERS_LIST = [
  { area: "গাইবান্ধা প্রধান কাউন্টার", address: "কেন্দ্রীয় বাস টার্মিনাল, গাইবান্ধা", phone: "01700000001" },
  { area: "হিলি কাউন্টার", address: "হিলি স্থলবন্দর রোড, দিনাজপুর", phone: "01700000002" },
  { area: "জয়পুরহাট কাউন্টার", address: "পাঁচুর মোড়, জয়পুরহাট", phone: "01700000003" },
  { area: "রংপুর ও পীরগঞ্জ কাউন্টার", address: "কামারপাড়া / পীরগঞ্জ বাসস্ট্যান্ড", phone: "01700000004" },
  { area: "গোবিন্দগঞ্জ ও পলাশবাড়ী", address: "ঢাকা-রংপুর মহাসড়ক কাউন্টার", phone: "01700000005" },
  { area: "বগুড়া ও সিরাজগঞ্জ কাউন্টার", address: "চারমাথা / কড্ডার মোড় কাউন্টার", phone: "01700000006" },
  { area: "ঢাকা (গাবতলী ও কল্যাণপুর)", address: "গাবতলী মাজার রোড / কল্যাণপুর", phone: "01700000007" },
  { area: "ঢাকা (মহাখালী ও সামরাইল)", address: "মহাখালী টার্মিনাল / সাভার / বাইপাইল", phone: "01700000008" }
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

function getBkashMerchant() {
  return localStorage.getItem("orin_bkash_number") || "01700-000000";
}

function getBookings() {
  return JSON.parse(localStorage.getItem("orin_bookings") || "[]");
}

function saveBookings(list) {
  localStorage.setItem("orin_bookings", JSON.stringify(list));
}

function switchBookingTab(tabName, btnEl) {
  document.querySelectorAll(".tab-section").forEach((el) => el.classList.remove("active"));
  document.querySelectorAll(".nav-pill").forEach((el) => el.classList.remove("active"));
  document.getElementById(tabName).classList.add("active");
  if (btnEl) btnEl.classList.add("active");
}

function initPassenger() {
  const passenger = JSON.parse(localStorage.getItem("orin_passenger") || "null");
  if (passenger && passenger.name) {
    document.getElementById("pName").textContent = passenger.name;
    document.getElementById("pPhone").textContent = passenger.phone || "---";
  }

  document.getElementById("merchantBkashText").textContent = getBkashMerchant();

  const today = new Date().toISOString().split("T")[0];
  document.getElementById("journeyDate").value = today;

  // রুট লোড
  const routes = getRoutes();
  document.getElementById("routeSelect").innerHTML = routes
    .map((r) => `<option value="${r.id}">${r.name} — ৳${r.fare}</option>`)
    .join("");

  // বোর্ডিং ও ড্রপিং পয়েন্ট লোড
  const pointOptions = BOARDING_POINTS.map((p) => `<option value="${p}">${p}</option>`).join("");
  document.getElementById("boardingPoint").innerHTML = pointOptions;
  document.getElementById("droppingPoint").innerHTML = pointOptions;
  document.getElementById("droppingPoint").selectedIndex = 13;

  // ৪টি আসল বাস লোড
  document.getElementById("busSelect").innerHTML = FLEET_BUSES.map(
    (b) => `<option value="${b.id}">${b.label}</option>`
  ).join("");

  renderCounters();
  onBusOrRouteChange();
  renderMyBookings();
}

function getCurrentRoute() {
  const routes = getRoutes();
  const id = document.getElementById("routeSelect").value;
  return routes.find((r) => r.id === id) || routes[0];
}

function getCurrentBus() {
  const id = document.getElementById("busSelect").value;
  return FLEET_BUSES.find((b) => b.id === id) || FLEET_BUSES[0];
}

function onBusOrRouteChange() {
  const bus = getCurrentBus();
  document.getElementById("busInfoText").textContent = `${bus.model} (${bus.type})`;
  document.getElementById("busSeatCountText").textContent = `মোট সিট: ${bus.totalSeats}টি`;
  renderSeats();
}

function updateFareDisplay() {
  const route = getCurrentRoute();
  const bus = getCurrentBus();
  // এসি বাস হলে ১০০ টাকা অতিরিক্ত যোগ হবে (অথবা অ্যাডমিন নির্ধারিত ভাড়া)
  const acExtra = bus.type === "এসি" ? 150 : 0;
  const unitFare = Number(route.fare || 0) + acExtra;

  document.getElementById("unitFareText").textContent = `৳${unitFare}`;
  document.getElementById("selectedSeatsText").textContent =
    selectedSeats.length > 0 ? selectedSeats.join(", ") : "কোনো সিট নেই";
  document.getElementById("totalFareText").textContent = `৳${unitFare * selectedSeats.length}`;
  return unitFare;
}

function getBookedSeatsForSelection() {
  const routeId = document.getElementById("routeSelect").value;
  const busId = document.getElementById("busSelect").value;
  const date = document.getElementById("journeyDate").value;
  const bookings = getBookings();
  const booked = [];

  bookings.forEach((b) => {
    if (
      b.routeId === routeId &&
      b.busId === busId &&
      b.date === date &&
      b.status !== "Cancelled"
    ) {
      (b.seats || []).forEach((s) => booked.push(s));
    }
  });
  return booked;
}

function resetSelectedSeats() {
  selectedSeats = [];
  renderSeats();
}

function renderSeats() {
  selectedSeats = [];
  updateFareDisplay();

  const bus = getCurrentBus();
  const bookedSeats = getBookedSeatsForSelection();
  const grid = document.getElementById("seatGrid");
  grid.innerHTML = "";

  if (bus.layout === "2+1") {
    grid.className = "seat-grid-3";
    for (let i = 0; i < bus.seats.length; i += 3) {
      const rowSeats = bus.seats.slice(i, i + 3);
      if (rowSeats[0]) grid.appendChild(createSeatButton(rowSeats[0], bookedSeats));
      if (rowSeats[1]) grid.appendChild(createSeatButton(rowSeats[1], bookedSeats));
      if (rowSeats.length >= 2) {
        const aisle = document.createElement("div");
        aisle.className = "aisle-space";
        aisle.textContent = "|";
        grid.appendChild(aisle);
      }
      if (rowSeats[2]) grid.appendChild(createSeatButton(rowSeats[2], bookedSeats));
    }
  } else {
    grid.className = "seat-grid-4";
    for (let i = 0; i < bus.seats.length; i += 4) {
      const rowSeats = bus.seats.slice(i, i + 4);
      if (rowSeats[0]) grid.appendChild(createSeatButton(rowSeats[0], bookedSeats));
      if (rowSeats[1]) grid.appendChild(createSeatButton(rowSeats[1], bookedSeats));

      const aisle = document.createElement("div");
      aisle.className = "aisle-space";
      aisle.textContent = "|";
      grid.appendChild(aisle);

      if (rowSeats[2]) grid.appendChild(createSeatButton(rowSeats[2], bookedSeats));
      if (rowSeats[3]) grid.appendChild(createSeatButton(rowSeats[3], bookedSeats));
    }
  }
}

function createSeatButton(seat, bookedSeats) {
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
  return btn;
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
  const bus = getCurrentBus();
  const date = document.getElementById("journeyDate").value;
  const shift = document.getElementById("busShift").value;
  const boarding = document.getElementById("boardingPoint").value;
  const dropping = document.getElementById("droppingPoint").value;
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
  const unitFare = updateFareDisplay();
  const totalFare = unitFare * selectedSeats.length;

  const newBooking = {
    id: "ORN-" + Date.now().toString().slice(-6),
    passengerName: passenger.name || "যাত্রী",
    passengerPhone: passenger.phone || "---",
    routeId: route.id,
    routeName: route.name,
    busId: bus.id,
    busName: `${bus.model} (${bus.type} - ${bus.totalSeats} সিট)`,
    boardingPoint: boarding,
    droppingPoint: dropping,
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
    `বুকিং সম্পন্ন! টিকিট আইডি: ${newBooking.id} | বাস: ${bus.model} | মোট ভাড়া: ৳${totalFare}`,
    true
  );

  renderSeats();
  renderMyBookings();
}

function renderCounters() {
  const listEl = document.getElementById("countersList");
  listEl.innerHTML = COUNTERS_LIST.map(
    (c) => `
      <div class="counter-card">
        <div class="counter-info">
          <h3>${c.area}</h3>
          <p>${c.address}</p>
          <p>নম্বর: <strong>${c.phone}</strong></p>
        </div>
        <a href="tel:${c.phone}" class="call-btn">📞 কল করুন</a>
      </div>
    `
  ).join("");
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
    .map(
      (b) => `
      <div class="ticket-card">
        <div><strong>টিকিট আইডি:</strong> ${b.id} | <strong>স্ট্যাটাস:</strong> ${b.status}</div>
        <div><strong>বাস:</strong> ${b.busName || "Orin Travels"}</div>
        <div><strong>রুট:</strong> ${b.routeName}</div>
        <div><strong>বোর্ডিং → ড্রপিং:</strong> ${b.boardingPoint || ""} → ${b.droppingPoint || ""}</div>
        <div><strong>তারিখ ও সময়:</strong> ${b.date} (${b.shift})</div>
        <div><strong>সিট:</strong> ${(b.seats || []).join(", ")} | <strong>মোট ভাড়া:</strong> ৳${b.totalFare}</div>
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
