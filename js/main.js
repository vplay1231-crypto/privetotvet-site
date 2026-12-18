/* ==========================================================================
   PrivetOtvet — Клиентский скрипт (демо-чат, тарифы, валидация, localStorage)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initBillingToggle();
  initDemoChat();
  initFaqAccordion();
  initOrderModal();
  renderOrders();
});

function initMobileMenu() {
  const burger = document.getElementById("burger-btn");
  const nav = document.getElementById("nav-menu");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

function initBillingToggle() {
  const buttons = document.querySelectorAll(".billing-toggle__btn");
  const prices = document.querySelectorAll(".price-value");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const period = btn.dataset.period;

      prices.forEach((el) => {
        const raw = Number(el.dataset[period]);
        el.textContent = raw.toLocaleString("ru-RU");
      });
    });
  });
}

function initDemoChat() {
  const chat = document.getElementById("demo-chat");
  const form = document.getElementById("demo-form");
  const input = document.getElementById("demo-input");
  const styleButtons = document.querySelectorAll(".style-btn");
  const promptChips = document.querySelectorAll(".prompt-chip");

  let currentStyle = "friendly";
  const styleLabels = {
    friendly: "Дружеский стиль",
    business: "Деловой стиль",
    short: "Краткий стиль"
  };

  styleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      styleButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      currentStyle = btn.dataset.style;
    });
  });

  function generateBotReply(text, style) {
    const lower = text.toLowerCase();

    if (lower.includes("свобод") || lower.includes("занят") || lower.includes("где")) {
      if (style === "business") {
        return "Добрый день! Сейчас я нахожусь на встрече, но смогу ответить лично после 17:00. Пожалуйста, опишите ваш вопрос — я обязательно вернусь с ответом.";
      }
      if (style === "short") {
        return "Сейчас занят, освобожусь к 17:00. Пиши сюда, отвечу позже.";
      }
      return "Привет! Сейчас немного занят, освобожусь ближе к 17:00. Напиши, что случилось — как освобожусь, сразу подключусь!";
    }

    if (lower.includes("стоит") || lower.includes("цен") || lower.includes("услуг") || lower.includes("тариф")) {
      if (style === "business") {
        return "Здравствуйте! Стоимость зависит от выбранного тарифа: базовый пакет — от 990 ₽/мес, профессиональный — 2 490 ₽/мес. Готов направить подробное предложение.";
      }
      if (style === "short") {
        return "От 990 ₽/мес. Подробности в разделе «Тарифы».";
      }
      return "Привет! Базовый вариант стоит 990 ₽ в месяц, а самый популярный «Про» — 2 490 ₽. Могу помочь подобрать лучший под твои задачи!";
    }

    if (lower.includes("созвон") || lower.includes("завтра") || lower.includes("встреч")) {
      if (style === "business") {
        return "Благодарю за предложение. Завтра в 15:00 время предварительно свободно — я зафиксировал запрос в календаре и подтвержу встречу дополнительно.";
      }
      if (style === "short") {
        return "Ок, завтра в 15:00 подходит. Записал.";
      }
      return "Отличная идея! Завтра в 15:00 мне удобно, записал себе в календарь. Напишу за полчаса до созвона!";
    }

    if (style === "business") {
      return "Спасибо за ваше сообщение! Я передал информацию владельцу аккаунта и вернусь с подробным ответом в ближайшее время.";
    }
    if (style === "short") {
      return "Принял, передам владельцу. Скоро отвечу.";
    }
    return "Понял тебя! Сообщение зафиксировал — если вопрос срочный, помечу его важным, и тебе ответят в первую очередь.";
  }

  function appendMessage(text, type, meta) {
    const div = document.createElement("div");
    div.className = `msg msg--${type}`;

    const p = document.createElement("p");
    p.textContent = text;
    div.appendChild(p);

    const span = document.createElement("span");
    span.textContent = meta;
    div.appendChild(span);

    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  }

  function sendUserMessage(text) {
    const clean = text.trim();
    if (!clean) return;

    appendMessage(clean, "in", "Вы · только что");
    const reply = generateBotReply(clean, currentStyle);
    appendMessage(reply, "out", `PrivetOtvet · ${styleLabels[currentStyle]}`);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendUserMessage(input.value);
    input.value = "";
  });

  promptChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      sendUserMessage(chip.dataset.prompt);
    });
  });
}

function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const btn = item.querySelector(".faq-item__btn");
    btn.addEventListener("click", () => {
      const isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
}

const STORAGE_KEY = "privetotvet_orders";

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function renderOrders() {
  const container = document.getElementById("orders-container");
  if (!container) return;

  const orders = getOrders();
  if (orders.length === 0) {
    container.innerHTML =
      '<p class="orders-empty">Пока нет оформленных заявок. Выберите тариф и нажмите «Купить бота».</p>';
    return;
  }

  container.innerHTML = "";
  orders.forEach((order) => {
    const item = document.createElement("div");
    item.className = "order-item";

    const info = document.createElement("div");
    info.className = "order-item__info";

    const title = document.createElement("strong");
    title.textContent = `Тариф «${order.tariff}» — ${order.messenger} (${order.contact})`;

    const meta = document.createElement("div");
    meta.className = "order-item__meta";
    meta.textContent = `Клиент: ${order.name} · ${order.email} · Оформлено: ${order.date}`;

    info.appendChild(title);
    info.appendChild(meta);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "order-item__del";
    delBtn.textContent = "Отменить";
    delBtn.addEventListener("click", () => {
      const updated = getOrders().filter((o) => o.id !== order.id);
      saveOrders(updated);
      renderOrders();
    });

    item.appendChild(info);
    item.appendChild(delBtn);
    container.appendChild(item);
  });
}

function initOrderModal() {
  const modal = document.getElementById("order-modal");
  const form = document.getElementById("order-form");
  const formView = document.getElementById("order-form-view");
  const successView = document.getElementById("order-success-view");
  const successText = document.getElementById("order-success-text");

  const tariffSelect = document.getElementById("order-tariff");
  const nameInput = document.getElementById("order-name");
  const emailInput = document.getElementById("order-email");
  const messengerSelect = document.getElementById("order-messenger");
  const contactInput = document.getElementById("order-contact");
  const consentInput = document.getElementById("order-consent");

  function clearErrors() {
    ["name", "email", "contact", "consent"].forEach((field) => {
      const err = document.getElementById(`error-${field}`);
      if (err) err.textContent = "";
    });
    [nameInput, emailInput, contactInput].forEach((el) => el.classList.remove("is-invalid"));
  }

  function openModal(tariff) {
    if (tariff) tariffSelect.value = tariff;
    clearErrors();
    formView.hidden = false;
    successView.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.tariff));
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();

    let isValid = true;
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const contactVal = contactInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nameVal.length < 2) {
      document.getElementById("error-name").textContent = "Введите имя (не менее 2 символов)";
      nameInput.classList.add("is-invalid");
      isValid = false;
    }

    if (!emailRegex.test(emailVal)) {
      document.getElementById("error-email").textContent = "Введите корректный адрес электронной почты";
      emailInput.classList.add("is-invalid");
      isValid = false;
    }

    if (contactVal.length < 3) {
      document.getElementById("error-contact").textContent = "Укажите никнейм (@username) или номер телефона";
      contactInput.classList.add("is-invalid");
      isValid = false;
    }

    if (!consentInput.checked) {
      document.getElementById("error-consent").textContent = "Необходимо согласие на обработку персональных данных";
      isValid = false;
    }

    if (!isValid) return;

    const newOrder = {
      id: Date.now(),
      tariff: tariffSelect.value,
      name: nameVal,
      email: emailVal,
      messenger: messengerSelect.value,
      contact: contactVal,
      date: new Date().toLocaleString("ru-RU")
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);
    renderOrders();

    successText.textContent = `Спасибо, ${nameVal}! Заявка на тариф «${newOrder.tariff}» (${newOrder.messenger}) сохранена. Инструкция по подключению отправлена на ${emailVal}.`;
    formView.hidden = true;
    successView.hidden = false;
    form.reset();
  });
}
