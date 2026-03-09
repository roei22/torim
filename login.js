const tabButtons = document.querySelectorAll(".tab-btn");
const customerPanel = document.getElementById("customerPanel");
const adminPanel = document.getElementById("adminPanel");

const registerFullName = document.getElementById("registerFullName");
const registerPhone = document.getElementById("registerPhone");
const registerBtn = document.getElementById("registerBtn");

const loginFullName = document.getElementById("loginFullName");
const loginPhone = document.getElementById("loginPhone");
const loginBtn = document.getElementById("loginBtn");

const adminPassword = document.getElementById("adminPassword");
const adminLoginBtn = document.getElementById("adminLoginBtn");

const termsModal = document.getElementById("termsModal");
const smsConsent = document.getElementById("smsConsent");
const callConsent = document.getElementById("callConsent");
const confirmTermsBtn = document.getElementById("confirmTermsBtn");

let pendingUser = null;

function showCustomerTab() {
  tabButtons.forEach((btn) => btn.classList.remove("active"));
  document.querySelector('[data-tab="customer"]').classList.add("active");

  customerPanel.classList.add("active");
  adminPanel.classList.remove("active");
}

function showAdminTab() {
  tabButtons.forEach((btn) => btn.classList.remove("active"));
  document.querySelector('[data-tab="admin"]').classList.add("active");

  adminPanel.classList.add("active");
  customerPanel.classList.remove("active");
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.tab === "customer") {
      showCustomerTab();
    } else {
      showAdminTab();
    }
  });
});

function isValidIsraeliPhone(phone) {
  return /^05\d{8}$/.test(phone);
}

registerBtn.addEventListener("click", async () => {
  const fullName = registerFullName.value.trim();
  const phone = registerPhone.value.trim();

  if (fullName.length < 2) {
    alert("נא להזין שם מלא!");
    return;
  }

  if (!phone) {
    alert("נא להזין מספר טלפון!");
    return;
  }

  if (!isValidIsraeliPhone(phone)) {
    alert("נא להזין מספר טלפון תקין!");
    return;
  }

  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "שגיאה בהרשמה");
      return;
    }

    alert("ההרשמה בוצעה בהצלחה");

    loginFullName.value = fullName;
    loginPhone.value = phone;
    registerFullName.value = "";
    registerPhone.value = "";
  } catch (error) {
    alert("שגיאת שרת בהרשמה");
  }
});

loginBtn.addEventListener("click", async () => {
  const fullName = loginFullName.value.trim();
  const phone = loginPhone.value.trim();

  if (fullName.length < 2) {
    alert("נא להזין שם מלא!");
    return;
  }

  if (!phone) {
    alert("נא להזין מספר טלפון!");
    return;
  }

  if (!isValidIsraeliPhone(phone)) {
    alert("נא להזין מספר טלפון תקין!");
    return;
  }

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "שגיאה בכניסה");
      return;
    }

    localStorage.setItem("torimUser", JSON.stringify(data.user));

    if (!data.user.termsAccepted) {
      pendingUser = data.user;
      termsModal.classList.add("show");
      return;
    }

    window.location.href = "booking.html";
  } catch (error) {
    alert("שגיאת שרת בכניסה");
  }
});

confirmTermsBtn.addEventListener("click", async () => {
  if (!smsConsent.checked || !callConsent.checked) {
    alert("יש לאשר את שני הסעיפים כדי להמשיך");
    return;
  }

  if (!pendingUser) {
    alert("אין משתמש פעיל לאישור");
    return;
  }

  try {
    const response = await fetch("/api/accept-terms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: pendingUser.phone,
        smsConsent: smsConsent.checked,
        callConsent: callConsent.checked,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "שגיאה באישור תנאי שימוש");
      return;
    }

    localStorage.setItem("torimUser", JSON.stringify(data.user));
    termsModal.classList.remove("show");
    window.location.href = "booking.html";
  } catch (error) {
    alert("שגיאת שרת באישור תנאי שימוש");
  }
});

adminLoginBtn.addEventListener("click", async () => {
  const password = adminPassword.value.trim();

  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "שגיאה בכניסת אדמין");
      return;
    }

    localStorage.setItem("torimAdmin", "true");
    window.location.href = "dashBoard.html";
  } catch (error) {
    alert("שגיאת שרת בכניסת אדמין");
  }
});