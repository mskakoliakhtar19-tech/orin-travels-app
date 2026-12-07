const DEFAULT_ROUTES = [
  { id: "gaibandha-dhaka", name: "গাইবান্ধা – ঢাকা (মহাখালী / গাবতলী)", fare: 700 },
  { id: "hili-dhaka", name: "হিলি – বগুড়া – ঢাকা", fare: 750 },
  { id: "rangpur-dhaka", name: "রংপুর – পীরগঞ্জ – ঢাকা", fare: 720 },
  { id: "bogura-dhaka", name: "বগুড়া – সিরাজগঞ্জ – ঢাকা", fare: 600 }
];

function getRoutes() {
  const saved = JSON.parse(localStorage.getItem("orin_routes") || "null");
  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    localStorage.setItem("orin_routes", JSON.stringify(DEFAULT_ROUTES));
    return DEFAULT_ROUTES;
  }
  return saved;
}

function saveRoutes(routes) {
  localStorage.setItem("orin_routes", JSON.stringify(routes));
}

function getBookings() {
  return JSON.parse(localStorage.getItem("orin_bookings") || "[]");
}

function saveBookings(bookings) {
  localStorage.setItem("orin_bookings", JSON.stringify(bookings));
}

function initAdmin() {
  const routes = getRoutes();
  const select = document.getElementById("fareRouteSelect");
  select.innerHTML = routes
    .map((r) => `<option value="${r.id}">${r.name} (বর্তমান: ৳${r.fare})</option>`)
    .join("");

  loadSelectedFareInput();
  renderStats();
  renderBookings();
}

function loadSelectedFareInput() {
  const routes = getRoutes();
  const id = document.getElementById("fareRouteSelect").value;
  const route = routes.find((r) => r.id === id) || routes[0];
  document.getElementById("newFareInput").value = route ? route.fare : 0;
}

function updateRouteFare() {
  const id = document.getElementById("fareRouteSelect").value;
  const newFare = Number(document.getElementById("newFareInput").value);
  const msgEl = document.getElementById("fareMsg");

  if (!newFare || newFare <= 0) {
    msgEl.textContent = "দয়া করে সঠিক ভাড়ার পরিমাণ লিখুন।";
    return;
  }

  const routes = getRoutes().map((r) => (r.id === id ? { ...r, fare: newFare } : r));
  saveRoutes(routes);
  msgEl.textContent = "রুটের নতুন ভাড়া সংরক্ষণ করা হয়েছে!";
  initAdmin();
}

function renderStats() {
  const bookings = getBookings();
  const confirmed = bookings.filter((b) => b.status === "Confirmed");
  const totalRevenue = confirmed.reduce((sum, b) => sum + Number(b.totalFare || 0), 0);

  document.getElementById("totalBookingsNum").textContent = bookings.length;
  document.getElementById("confirmedBookingsNum").textContent = confirmed.length;
  document.getElementById("totalRevenueNum").textContent = `৳${totalRevenue}`;
}

function updateBookingStatus(bookingId, newStatus) {
  const bookings = getBookings().map((b) =>
    b.id === bookingId ? { ...b, status: newStatus } : b
  );
  saveBookings(bookings);
  renderStats();
  renderBookings();
}

function renderBookings() {
  const bookings = getBookings();
  const listEl = document.getElementById("adminBookingsList");

  if (bookings.length === 0) {
    listEl.innerHTML = `<div class="booking-card">এখনো কোনো যাত্রীর বুকিং আসেনি।</div>`;
    return;
  }

  listEl.innerHTML = bookings
    .map((b) => {
      let badgeClass = "badge-pending";
      if (b.status === "Confirmed") badgeClass = "badge-confirmed";
      if (b.status === "Cancelled") badgeClass = "badge-cancelled";

      return `
        <div class="booking-card">
          <div>
            <strong>আইডি:</strong> ${b.id}
            <span class="badge ${badgeClass}">${b.status}</span>
          </div>
          <div><strong>যাত্রী:</strong> ${b.passengerName} (${b.passengerPhone})</div>
          <div><strong>রুট:</strong> ${b.routeName}</div>
          <div><strong>তারিখ ও সময়:</strong> ${b.date} | ${b.shift}</div>
          <div><strong>সিট:</strong> ${(b.seats || []).join(", ")} | <strong>ভাড়া:</strong> ৳${b.totalFare}</div>
          <div><strong>bKash:</strong> ${b.bkashNumber} | <strong>TrxID:</strong> ${b.trxId}</div>
          <div class="action-row">
            <button class="btn btn-confirm" onclick="updateBookingStatus('${b.id}', 'Confirmed')">কনফার্ম</button>
            <button class="btn btn-cancel" onclick="updateBookingStatus('${b.id}', 'Cancelled')">ক্যান্সেল</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function logoutAdmin() {
  localStorage.removeItem("orin_admin_auth");
  window.location.href = "./login.html";
}

initAdmin();
