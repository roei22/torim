const socket = io();

let appointments = [];
let selectedDate = null;
let selectedService = "haircut";
let pendingSlot = null;

const calendar = document.getElementById("calendar");
const slotsContainer = document.getElementById("slotsContainer");
const confirmModal = document.getElementById("confirmModal");
const confirmText = document.getElementById("confirmText");
const confirmBookingBtn = document.getElementById("confirmBookingBtn");
const cancelBookingBtn = document.getElementById("cancelBookingBtn");

function translateService(service) {
  if (service === "haircut") return "תספורת";
  if (service === "beard") return "זקן";
  if (service === "combo") return "תספורת + זקן";
  return service;
}

async function loadAppointments() {
  const res = await fetch("/api/appointments");
  appointments = await res.json();
  renderCalendar();

  if (selectedDate) {
    renderSlots();
  }
}

function renderCalendar() {
  calendar.innerHTML = "";

  const dates = [...new Set(appointments.map((a) => a.date))];

  dates.forEach((date) => {
    const btn = document.createElement("button");
    btn.className = "day-cell active-date";
    btn.type = "button";
    btn.textContent = date;

    btn.onclick = () => {
      selectedDate = date;
      renderCalendar();
      renderSlots();
    };

    if (selectedDate === date) {
      btn.classList.add("selected-date");
    }

    calendar.appendChild(btn);
  });
}

function renderSlots() {
  slotsContainer.innerHTML = "";

  if (!selectedDate) {
    slotsContainer.innerHTML = `<p>בחר יום כדי לראות שעות.</p>`;
    return;
  }

  const slots = appointments.filter((a) =>
    a.date === selectedDate &&
    a.service === selectedService &&
    a.status === "waiting"
  );

  if (slots.length === 0) {
    slotsContainer.innerHTML = `<p>אין תורים זמינים</p>`;
    return;
  }

  slots.forEach((slot) => {
    const card = document.createElement("div");
    card.className = "slot-card";

    card.innerHTML = `
      <h4>${slot.time}</h4>
      <p>שירות: ${translateService(slot.service)}</p>
      <button class="primary-btn" type="button">בחר</button>
    `;

    card.querySelector("button").onclick = () => {
      pendingSlot = slot;
      confirmText.textContent = `תאריך: ${slot.date} | שעה: ${slot.time} | שירות: ${translateService(slot.service)}`;
      confirmModal.classList.add("show");
    };

    slotsContainer.appendChild(card);
  });
}

confirmBookingBtn.onclick = async () => {
  if (!pendingSlot) return;

  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    alert("אין משתמש מחובר");
    return;
  }

  const res = await fetch("/api/bookAppointment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      appointmentId: pendingSlot.id,
      customerName: user.name,
      phone: user.phone,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.message || "שגיאה בקביעת תור");
    return;
  }

  alert("התור נקבע בהצלחה");
  confirmModal.classList.remove("show");
  pendingSlot = null;
  loadAppointments();
};

cancelBookingBtn.onclick = () => {
  pendingSlot = null;
  confirmModal.classList.remove("show");
};

document.querySelectorAll(".service-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".service-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedService = btn.dataset.service;
    renderSlots();
  };
});

socket.on("update", loadAppointments);

loadAppointments();