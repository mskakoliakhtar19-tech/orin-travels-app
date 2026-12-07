const ADMIN_USER = "orinadmin";
const ADMIN_PASS = "orin2026";

let logoTapCount = 0;
let logoTapTimer = null;

function switchMode(mode) {
  const pTab = document.getElementById("passengerTab");
  const aTab = document.getElementById("adminTab");
  const pBox = document.getElementById("passengerBox");
  const aBox = document.getElementById("adminBox");
  document.getElementById("loginMsg").textContent = "";

  if (mode === "admin") {
    aTab.classList.add("active");
    pTab.classList.remove("active");
    aBox.classList.add("active");
    pBox.classList.remove("active");
  } else {
    pTab.classList.add("active");
    aTab.classList.remove("active");
    pBox.classList.add("active");
    aBox.classList.remove("active");
  }
}

function handleLogoTap() {
  logoTapCount += 1;
  clearTimeout(logoTapTimer);

  if (logoTapCount >= 5) {
    logoTapCount = 0;
    switchMode("admin");
    document.getElementById("loginMsg").textContent =
      "অ্যাডমিন লগইন মোড সক্রিয় হয়েছে।";
    return;
  }

  logoTapTimer = setTimeout(() => {
    logoTapCount = 0;
  }, 1500);
}

function passengerLogin(event) {
  event.preventDefault();
  const name = document.getElementById("passengerName").value.trim();
  const phone = document.getElementById("passengerPhone").value.trim();
  const msgEl = document.getElementById("loginMsg");

  if (!name) {
    msgEl.textContent = "দয়া করে যাত্রীর নাম লিখুন।";
    return;
  }
  if (!phone || phone.length < 11) {
    msgEl.textContent = "সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।";
    return;
  }

  localStorage.setItem("orin_passenger", JSON.stringify({ name, phone }));
  window.location.href = "./booking.html";
}

function adminLogin(event) {
  event.preventDefault();
  const user = document.getElementById("adminUser").value.trim();
  const pass = document.getElementById("adminPass").value.trim();
  const msgEl = document.getElementById("loginMsg");

  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    localStorage.setItem("orin_admin_auth", "true");
    window.location.href = "./admin.html";
  } else {
    msgEl.textContent = "অ্যাডমিন আইডি বা পাসওয়ার্ড সঠিক নয়।";
  }
}
