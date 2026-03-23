const TELEGRAM_TOKEN = "8238136423:AAGhlFwZbDMqzOr5RmZBNxe6PGWNvcFv0lU";
const TELEGRAM_CHAT_ID = "-5234504493";

async function sendToTelegram(name, phone) {
  const now = new Date();
  const date = now.toLocaleDateString("uk-UA");
  const time = now.toLocaleTimeString("uk-UA");
  const pageUrl = window.location.href;

  let ip = "Невідомо";
  try {
    const ipRes = await fetch("https://api.ipify.org?format=json");
    const ipData = await ipRes.json();
    ip = ipData.ip;
  } catch (e) {}

  const text =
    `🛒 <b>Нове замовлення!</b>\n\n` +
    `👤 <b>Ім'я:</b> ${name}\n` +
    `📞 <b>Телефон:</b> ${phone}\n` +
    `📅 <b>Дата:</b> ${date}\n` +
    `⏰ <b>Час:</b> ${time}\n` +
    `🌐 <b>IP:</b> ${ip}\n` +
    `🔗 <b>Сайт:</b> ${pageUrl}`;

  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
        parse_mode: "HTML"
      })
    });
  } catch (e) {}
}

const visitorsEl = document.getElementById("visitorsCount");
const stockEl = document.getElementById("stockCount");
const orderForm = document.getElementById("orderForm");
const phoneInput = document.getElementById("phone");

function randomRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let visitors = randomRange(14, 29);
let stock = randomRange(18, 37);

if (visitorsEl) {
  visitorsEl.textContent = visitors;
}

if (stockEl) {
  stockEl.textContent = stock;
}

setInterval(() => {
  if (!visitorsEl) return;
  const change = Math.random() > 0.5 ? 1 : -1;
  visitors += change;

  if (visitors < 9) visitors = 9;
  if (visitors > 36) visitors = 36;

  visitorsEl.textContent = visitors;
}, 2500);

setInterval(() => {
  if (!stockEl) return;
  const shouldChange = Math.random() > 0.45;

  if (shouldChange) {
    const direction = Math.random() > 0.65 ? 1 : -1;
    stock += direction;

    if (stock < 7) stock = 7;
    if (stock > 41) stock = 41;

    stockEl.textContent = stock;
  }
}, 4200);

if (phoneInput) {
  phoneInput.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, "");

    if (value.startsWith("380")) {
      value = value.slice(0, 12);
      e.target.value = "+" + value;
    } else if (value.startsWith("0")) {
      value = value.slice(0, 10);
      e.target.value = "+38" + value;
    } else if (value.length > 0) {
      value = value.slice(0, 12);
      e.target.value = "+" + value;
    }
  });
}

if (orderForm) {
  orderForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (name.length < 3) {
      alert("Будь ласка, введіть коректне ПІБ.");
      return;
    }

    if (phone.length < 10) {
      alert("Будь ласка, введіть коректний номер телефону.");
      return;
    }

    await sendToTelegram(name, phone);

    const params = new URLSearchParams({
      name,
      phone,
      price: "319 грн",
      product: "Підвіс для бананів з нержавіючої сталі"
    });

    // Track Meta Lead event before redirecting to the thank-you page.
    // Note: we intentionally do not send phone/name to Meta as event properties (privacy).
    try {
      if (typeof fbq === "function") {
        fbq("track", "Lead", {
          content_name: params.get("product") || "Lead"
        });
      }
    } catch (err) {
      // Do not break the checkout flow if tracking fails.
    }

    window.location.href = `thanks.html?${params.toString()}`;
  });
}