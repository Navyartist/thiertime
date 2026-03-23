import {
  CURRENCIES,
  calculateLifetimeValue,
  createBirthDate,
  formatAmount,
  formatBirthSummary,
  formatClock,
  formatDate,
  formatStopwatch
} from "./cal.js";

const clockElement = document.getElementById("clock");
const clockDateElement = document.getElementById("clock-date");
const clockModeToggleElement = document.getElementById("clock-mode-toggle");
const moneyNumberElement = document.getElementById("money-number");
const moneyUnitElement = document.getElementById("money-unit");
const currencyButtonsElement = document.getElementById("currency-buttons");
const birthSummaryElement = document.getElementById("birth-summary");
const refreshGuideElement = document.getElementById("refresh-guide");
const birthModalElement = document.getElementById("birth-modal");
const birthFormElement = document.getElementById("birth-form");
const birthFormErrorElement = document.getElementById("birth-form-error");
const timeToggleElement = document.getElementById("time-toggle");
const timeFieldsElement = document.getElementById("time-fields");
const birthModalCloseElement = document.getElementById("birth-modal-close");

const yearInputElement = document.getElementById("birth-year");
const monthInputElement = document.getElementById("birth-month");
const dayInputElement = document.getElementById("birth-day");
const hourInputElement = document.getElementById("birth-hour");
const minuteInputElement = document.getElementById("birth-minute");

let selectedCurrencyCode = "KRW";
let birthDate = null;
let clockMode = "clock";
let modalCloseTimerId = null;

const STORAGE_KEY = "thier-time.birth-date";
const RESET_FLAG_KEY = "thier-time.reset-on-reload";

function sanitizeNumericInput(event) {
  const input = event.currentTarget;
  const maxLength = Number(input.maxLength) || 99;

  input.value = input.value.replace(/\D/g, "").slice(0, maxLength);
}

function setTimeFieldsVisible(isVisible) {
  timeFieldsElement.hidden = !isVisible;
  timeToggleElement.setAttribute("aria-expanded", String(isVisible));
  timeToggleElement.textContent = isVisible
    ? "\uC2DC\uAC04 \uC785\uB825 \uB2EB\uAE30"
    : "\uC2DC\uAC04 \uC785\uB825 \uC5F4\uAE30";
}

function setModalVisible(isVisible) {
  if (isVisible) {
    if (modalCloseTimerId) {
      window.clearTimeout(modalCloseTimerId);
      modalCloseTimerId = null;
    }

    birthModalElement.hidden = false;
    birthModalElement.classList.remove("is-closing");
    yearInputElement.focus();
    return;
  }

  if (birthModalElement.hidden) {
    return;
  }

  birthFormErrorElement.textContent = "";
  birthModalElement.classList.add("is-closing");
  modalCloseTimerId = window.setTimeout(() => {
    birthModalElement.hidden = true;
    birthModalElement.classList.remove("is-closing");
    modalCloseTimerId = null;
  }, 200);
}

function saveBirthDate(date) {
  window.localStorage.setItem(STORAGE_KEY, date.toISOString());
}

function setBirthDateToNow() {
  birthDate = new Date();
  saveBirthDate(birthDate);
}

function clearSavedBirthDate() {
  window.localStorage.removeItem(STORAGE_KEY);
}

function loadSavedBirthDate() {
  const storedValue = window.localStorage.getItem(STORAGE_KEY);

  if (!storedValue) {
    return null;
  }

  const parsedDate = new Date(storedValue);

  if (Number.isNaN(parsedDate.getTime())) {
    clearSavedBirthDate();
    return null;
  }

  return parsedDate;
}

function consumeResetFlag() {
  const shouldReset = window.sessionStorage.getItem(RESET_FLAG_KEY) === "true";

  if (shouldReset) {
    window.sessionStorage.removeItem(RESET_FLAG_KEY);
    clearSavedBirthDate();
  }

  return shouldReset;
}

function readBirthDateFromForm() {
  const year = yearInputElement.value.trim();
  const month = monthInputElement.value.trim();
  const day = dayInputElement.value.trim();
  const hour = timeFieldsElement.hidden ? "0" : hourInputElement.value.trim() || "0";
  const minute = timeFieldsElement.hidden ? "0" : minuteInputElement.value.trim() || "0";
  const hasNoDateInput = !year && !month && !day;
  const hasNoTimeInput = !hourInputElement.value.trim() && !minuteInputElement.value.trim();

  if (hasNoDateInput && hasNoTimeInput) {
    return { dismissed: true };
  }

  if (!year || !month || !day) {
    return {
      error: "\uB144, \uC6D4, \uC77C\uC744 \uBAA8\uB450 \uC785\uB825\uD574\uC8FC\uC138\uC694."
    };
  }

  const createdDate = createBirthDate({ year, month, day, hour, minute });

  if (!createdDate) {
    return {
      error: "\uC720\uD6A8\uD55C \uB0A0\uC9DC\uB97C \uC785\uB825\uD574\uC8FC\uC138\uC694."
    };
  }

  return { value: createdDate };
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
  const isStopwatchMode = clockMode === "stopwatch" && Boolean(birthDate);

  clockElement.textContent = isStopwatchMode
    ? formatStopwatch(now.getTime() - birthDate.getTime())
    : formatClock(now);
  clockDateElement.textContent = formatDate(now);
  clockModeToggleElement.disabled = !birthDate;
  clockModeToggleElement.classList.toggle("is-active", isStopwatchMode);
  clockModeToggleElement.setAttribute("aria-pressed", String(isStopwatchMode));

  if (!birthDate) {
    moneyNumberElement.textContent = "0";
    moneyUnitElement.textContent = "\uC6D0";
    birthSummaryElement.textContent = formatBirthSummary(null, 0);
    refreshGuideElement.hidden = false;
    return;
  }

  const { amountKrw } = calculateLifetimeValue(birthDate, now);
  const money = formatAmount(amountKrw, selectedCurrencyCode);

  moneyNumberElement.textContent = money.formattedNumber;
  moneyUnitElement.textContent = money.code === "KRW" ? money.unit : `${money.symbol} ${money.unit}`;
  birthSummaryElement.textContent = formatBirthSummary(birthDate, amountKrw);
  refreshGuideElement.hidden = false;
}

function attachInputBehaviors() {
  const inputs = [
    yearInputElement,
    monthInputElement,
    dayInputElement,
    hourInputElement,
    minuteInputElement
  ];

  for (const input of inputs) {
    input.addEventListener("input", sanitizeNumericInput);
  }
}

function attachModalBehaviors() {
  birthModalCloseElement.addEventListener("click", () => {
    setBirthDateToNow();
    setModalVisible(false);
    window.setTimeout(updateDisplay, 200);
  });

  clockModeToggleElement.addEventListener("click", () => {
    if (!birthDate) {
      return;
    }

    clockMode = clockMode === "clock" ? "stopwatch" : "clock";
    updateDisplay();
  });

  timeToggleElement.addEventListener("click", () => {
    const nextVisible = timeFieldsElement.hidden;
    setTimeFieldsVisible(nextVisible);

    if (nextVisible) {
      hourInputElement.focus();
    }
  });

  birthFormElement.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = readBirthDateFromForm();

    if (result.error) {
      birthFormErrorElement.textContent = result.error;
      return;
    }

    if (result.dismissed) {
      setBirthDateToNow();
      setModalVisible(false);
      window.setTimeout(updateDisplay, 200);
      return;
    }

    birthDate = result.value;
    saveBirthDate(birthDate);
    setModalVisible(false);
    window.setTimeout(updateDisplay, 200);
  });
}

function attachResetShortcut() {
  window.addEventListener("keydown", (event) => {
    const isHardReloadShortcut =
      event.key === "F5" &&
      event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;

    if (!isHardReloadShortcut) {
      return;
    }

    window.sessionStorage.setItem(RESET_FLAG_KEY, "true");
  });
}

function start() {
  consumeResetFlag();
  birthDate = loadSavedBirthDate();
  clockMode = "clock";
  renderCurrencyButtons();
  attachInputBehaviors();
  attachModalBehaviors();
  attachResetShortcut();
  setTimeFieldsVisible(false);
  setModalVisible(!birthDate);
  updateDisplay();
  window.setInterval(updateDisplay, 1000);
}

start();
