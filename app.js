(() => {
  "use strict";

  const SERVICES = [
    { id: "haircut", name: "Стрижка и укладка", duration: 60, price: 1800 },
    { id: "manicure", name: "Маникюр", duration: 90, price: 2200 },
    { id: "brows", name: "Коррекция бровей", duration: 40, price: 900 },
    { id: "makeup", name: "Вечерний макияж", duration: 75, price: 2500 },
    { id: "color", name: "Окрашивание волос", duration: 150, price: 5500 },
    { id: "care", name: "Уходовая процедура", duration: 60, price: 1600 }
  ];
  const TIMES = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"];
  const STORAGE_KEY = "beautyStudioBookingsV1";
  const state = { serviceId: null, date: "", time: "" };

  const $ = (id) => document.getElementById(id);
  const serviceList = $("service-list");
  const timeList = $("time-list");
  const dateInput = $("booking-date");
  const message = $("form-message");

  function readBookings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter(item => item && item.id && item.serviceName) : [];
    } catch (_) {
      return [];
    }
  }

  function saveBookings(bookings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
      return true;
    } catch (_) {
      return false;
    }
  }

  function selectedService() {
    return SERVICES.find(service => service.id === state.serviceId) || null;
  }

  function formatDate(dateString) {
    if (!dateString) return "—";
    const date = new Date(dateString + "T12:00:00");
    return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(date);
  }

  function todayString() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function renderServices() {
    serviceList.innerHTML = "";
    SERVICES.forEach(service => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "service-option" + (state.serviceId === service.id ? " selected" : "");
      button.setAttribute("aria-pressed", String(state.serviceId === service.id));
      const name = document.createElement("span");
      name.className = "service-name";
      name.textContent = service.name;
      const meta = document.createElement("span");
      meta.className = "service-meta";
      const duration = document.createElement("span");
      duration.textContent = service.duration + " мин.";
      const price = document.createElement("span");
      price.className = "service-price";
      price.textContent = service.price.toLocaleString("ru-RU") + " ₽";
      meta.append(duration, price);
      button.append(name, meta);
      button.addEventListener("click", () => {
        state.serviceId = service.id;
        renderServices();
        renderSummary();
        renderTimes();
      });
      serviceList.appendChild(button);
    });
  }

  function renderTimes() {
    timeList.innerHTML = "";
    state.time = "";
    const date = dateInput.value;
    if (!date) {
      const hint = document.createElement("span");
      hint.className = "summary-note";
      hint.textContent = "Сначала выберите дату.";
      timeList.appendChild(hint);
      renderSummary();
      return;
    }
    const taken = readBookings().filter(b => b.date === date).map(b => b.time);
    TIMES.forEach(time => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "time-option";
      button.textContent = time;
      button.disabled = taken.includes(time);
      button.title = button.disabled ? "Это время уже занято в ваших записях" : "Выбрать " + time;
      button.addEventListener("click", () => {
        state.time = time;
        timeList.querySelectorAll(".time-option").forEach(el => {
          el.classList.toggle("selected", el === button);
        });
        renderSummary();
      });
      timeList.appendChild(button);
    });
    renderSummary();
  }

  function renderSummary() {
    const service = selectedService();
    $("summary-service").textContent = service ? service.name : "Не выбрана";
    $("summary-duration").textContent = service ? service.duration + " минут" : "—";
    $("summary-date").textContent = state.date ? formatDate(state.date) : "—";
    $("summary-time").textContent = state.time || "—";
    $("summary-price").textContent = service ? service.price.toLocaleString("ru-RU") + " ₽" : "—";
  }

  function showPage(page) {
    const home = page === "home";
    $("home-page").classList.toggle("hidden", !home);
    $("bookings-page").classList.toggle("hidden", home);
    document.querySelectorAll(".nav-link").forEach(button => {
      button.classList.toggle("active", button.dataset.page === page);
    });
    if (!home) renderBookings();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderBookings() {
    const container = $("bookings-list");
    const bookings = readBookings().sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
    $("booking-count").textContent = String(bookings.length);
    container.innerHTML = "";
    if (!bookings.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const heading = document.createElement("h2");
      heading.textContent = "Пока нет записей";
      const copy = document.createElement("p");
      copy.textContent = "Выберите услугу и удобное время — ваша запись появится здесь.";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary-btn";
      button.textContent = "Записаться";
      button.addEventListener("click", () => showPage("home"));
      empty.append(heading, copy, button);
      container.appendChild(empty);
      return;
    }

    bookings.forEach(booking => {
      const card = document.createElement("article");
      card.className = "booking-card";
      const main = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = booking.serviceName;
      const details = document.createElement("div");
      details.className = "booking-details";
      [formatDate(booking.date), booking.time, booking.duration + " мин."].forEach(value => {
        const span = document.createElement("span");
        span.textContent = value;
        details.appendChild(span);
      });
      const client = document.createElement("p");
      client.className = "booking-client";
      client.textContent = "Клиент: " + booking.clientName + " · " + booking.phone;
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "cancel-btn";
      cancel.textContent = "Отменить запись";
      cancel.addEventListener("click", () => {
        const updated = readBookings().filter(item => item.id !== booking.id);
        if (saveBookings(updated)) {
          renderBookings();
          renderTimes();
          renderBookingCount();
        }
      });
      main.append(heading, details, client, cancel);
      const price = document.createElement("div");
      price.className = "booking-price";
      price.textContent = Number(booking.price).toLocaleString("ru-RU") + " ₽";
      card.append(main, price);
      container.appendChild(card);
    });
  }

  function renderBookingCount() {
    $("booking-count").textContent = String(readBookings().length);
  }

  function confirmBooking() {
    message.textContent = "";
    const service = selectedService();
    const name = $("client-name").value.trim();
    const phone = $("client-phone").value.trim();
    const date = dateInput.value;
    const phoneDigits = phone.replace(/\D/g, "");

    if (!service) return message.textContent = "Пожалуйста, выберите услугу.";
    if (!date) return message.textContent = "Пожалуйста, выберите дату.";
    if (date < todayString()) return message.textContent = "Нельзя выбрать дату в прошлом.";
    if (!state.time) return message.textContent = "Пожалуйста, выберите время.";
    if (name.length < 2) return message.textContent = "Укажите имя (не менее 2 символов).";
    if (phoneDigits.length < 10) return message.textContent = "Проверьте номер телефона.";

    const bookings = readBookings();
    if (bookings.some(item => item.date === date && item.time === state.time)) {
      message.textContent = "Это время уже занято. Выберите другое.";
      renderTimes();
      return;
    }
    const booking = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2),
      serviceId: service.id,
      serviceName: service.name,
      duration: service.duration,
      price: service.price,
      date,
      time: state.time,
      clientName: name,
      phone
    };
    if (!saveBookings([...bookings, booking])) {
      message.textContent = "Не удалось сохранить запись. Проверьте настройки браузера и попробуйте снова.";
      return;
    }
    message.textContent = "Запись успешно сохранена! Она уже доступна в разделе «Мои записи».";
    renderBookingCount();
    renderTimes();
    showPage("bookings");
  }

  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      showPage(button.dataset.page);
    });
  });
  dateInput.min = todayString();
  dateInput.value = todayString();
  state.date = dateInput.value;
  dateInput.addEventListener("change", () => {
    state.date = dateInput.value;
    state.time = "";
    renderTimes();
  });
  $("confirm-booking").addEventListener("click", confirmBooking);

  renderServices();
  renderTimes();
  renderSummary();
  renderBookingCount();
})();