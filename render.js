import {
  CURRENCIES,
  calculateLifetimeValue,
  formatAmount,
  formatBirthSummary,
  formatClock,
  formatDate,
  parseBirthInput
} from "./cal.js";

const clockElement = document.getElementById("clock");
const clockDateElement = document.getElementById("clock-date");
const moneyNumberElement = document.getElementById("money-number");
const moneyUnitElement = document.getElementById("money-unit");
const currencyButtonsElement = document.getElementById("currency-buttons");
const birthSummaryElement = document.getElementById("birth-summary");

let selectedCurrencyCode = "KRW";
let birthDate = null;

function promptForBirthDate() {
  const message =
    "\uC0DD\uB144\uC6D4\uC77C\uC2DC\uB97C \uC785\uB825\uD558\uC138\uC694.\n\uC608: 2001-06-15 \uB610\uB294 2001-06-15 14:30\n\uC2DC\uAC04\uC744 \uC0DD\uB7B5\uD558\uBA74 00:00\uC73C\uB85C \uCC98\uB9AC\uD569\uB2C8\uB2E4.";

  while (true) {
    const input = window.prompt(message, "");

    if (input === null) {
      return new Date();
    }

    const parsedDate = parseBirthInput(input);

    if (parsedDate) {
      return parsedDate;
    }

    window.alert("\uD615\uC2DD\uC774 \uB9DE\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. YYYY-MM-DD \uB610\uB294 YYYY-MM-DD HH:mm \uD615\uC2DD\uC73C\uB85C \uC785\uB825\uD574\uC8FC\uC138\uC694.");
  }
}

function renderCurrencyButtons() {
  currencyButtonsElement.innerHTML = "";

  for (const currency of CURRENCIES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "currency-button";
    button.textContent = `${currency.code} ${currency.symbol}`;
    button.dataset.currencyCode = currency.code;

    if (currency.code === selectedCurrencyCode) {
      button.classList.add("is-active");
    }

    button.addEventListener("click", () => {
      selectedCurrencyCode = currency.code;
      updateDisplay();
      syncActiveCurrencyButton();
    });

    currencyButtonsElement.appendChild(button);
  }
}

function syncActiveCurrencyButton() {
  const buttons = currencyButtonsElement.querySelectorAll(".currency-button");

  for (const button of buttons) {
    button.classList.toggle("is-active", button.dataset.currencyCode === selectedCurrencyCode);
  }
}

function updateDisplay() {
  const now = new Date();
  const { amountKrw } = calculateLifetimeValue(birthDate, now);
  const money = formatAmount(amountKrw, selectedCurrencyCode);

  clockElement.textContent = formatClock(now);
  clockDateElement.textContent = formatDate(now);
  moneyNumberElement.textContent = money.formattedNumber;
  moneyUnitElement.textContent = money.code === "KRW" ? money.unit : `${money.symbol} ${money.unit}`;
  birthSummaryElement.textContent = formatBirthSummary(birthDate, amountKrw);
}

function start() {
  birthDate = promptForBirthDate();
  renderCurrencyButtons();
  updateDisplay();
  window.setInterval(updateDisplay, 1000);
}

start();
