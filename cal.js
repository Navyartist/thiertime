export const HOURLY_RATE_KRW = 10320;

// Static fallback rates for a serverless GitHub Pages deployment.
export const CURRENCIES = [
  { code: "KRW", unit: "\uC6D0", symbol: "\u20A9", krwPerUnit: 1, locale: "ko-KR", decimals: 0 },
  { code: "USD", unit: "USD", symbol: "$", krwPerUnit: 1450, locale: "en-US", decimals: 2 },
  { code: "EUR", unit: "EUR", symbol: "\u20AC", krwPerUnit: 1580, locale: "de-DE", decimals: 2 },
  { code: "JPY", unit: "JPY", symbol: "\u00A5", krwPerUnit: 9.7, locale: "ja-JP", decimals: 0 },
  { code: "GBP", unit: "GBP", symbol: "\u00A3", krwPerUnit: 1840, locale: "en-GB", decimals: 2 },
  { code: "CNY", unit: "CNY", symbol: "\u00A5", krwPerUnit: 200, locale: "zh-CN", decimals: 2 }
];

const BIRTH_INPUT_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}):(\d{2}))?$/;

export function parseBirthInput(input) {
  const normalized = String(input ?? "").trim();
  const match = normalized.match(BIRTH_INPUT_PATTERN);

  if (!match) {
    return null;
  }

  const [, yearText, monthText, dayText, hourText = "00", minuteText = "00"] = match;
  const year = Number(yearText);
  const monthIndex = Number(monthText) - 1;
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);

  const candidate = new Date(year, monthIndex, day, hour, minute, 0, 0);

  if (
    Number.isNaN(candidate.getTime()) ||
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== monthIndex ||
    candidate.getDate() !== day ||
    candidate.getHours() !== hour ||
    candidate.getMinutes() !== minute
  ) {
    return null;
  }

  return candidate;
}

export function createBirthDate(parts) {
  const year = Number(parts.year);
  const monthIndex = Number(parts.month) - 1;
  const day = Number(parts.day);
  const hour = Number(parts.hour ?? 0);
  const minute = Number(parts.minute ?? 0);

  const candidate = new Date(year, monthIndex, day, hour, minute, 0, 0);

  if (
    Number.isNaN(candidate.getTime()) ||
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== monthIndex ||
    candidate.getDate() !== day ||
    candidate.getHours() !== hour ||
    candidate.getMinutes() !== minute
  ) {
    return null;
  }

  return candidate;
}

export function calculateLifetimeValue(birthDate, now = new Date()) {
  const elapsedMilliseconds = Math.max(0, now.getTime() - birthDate.getTime());
  const elapsedHours = elapsedMilliseconds / (1000 * 60 * 60);
  const amountKrw = elapsedHours * HOURLY_RATE_KRW;

  return {
    elapsedHours,
    amountKrw,
    birthDate,
    now
  };
}

export function convertFromKrw(amountKrw, currencyCode) {
  const currency = getCurrency(currencyCode);
  const rawAmount = amountKrw / currency.krwPerUnit;

  return {
    currency,
    rawAmount
  };
}

export function getCurrency(currencyCode) {
  return CURRENCIES.find((currency) => currency.code === currencyCode) ?? CURRENCIES[0];
}

export function formatAmount(amountKrw, currencyCode) {
  const { currency, rawAmount } = convertFromKrw(amountKrw, currencyCode);
  const formatter = new Intl.NumberFormat(currency.locale, {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals
  });

  return {
    formattedNumber: formatter.format(rawAmount),
    unit: currency.unit,
    symbol: currency.symbol,
    code: currency.code
  };
}

export function formatClock(now = new Date()) {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(now);
}

export function formatStopwatch(elapsedMilliseconds = 0) {
  const totalSeconds = Math.max(0, Math.floor(elapsedMilliseconds / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const timeParts = [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

  return `${days}일 ${timeParts}`;
}

export function formatDate(now = new Date()) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short"
  }).format(now);
}

export function formatBirthSummary(_birthDate, amountKrw) {
  const roundedKrw = new Intl.NumberFormat("ko-KR", {
    maximumFractionDigits: 0
  }).format(amountKrw);

  return `\uC785\uB825\uD55C \uC2DC\uAC04\uC744 \uAE30\uC900\uC73C\uB85C \uAE08\uC561\uC774 \uACC4\uC0B0\uB429\uB2C8\uB2E4. \uD604\uC7AC \uAE30\uC900 \uC6D0\uD654 \uAC12\uC740 ${roundedKrw}\uC6D0\uC785\uB2C8\uB2E4.`;
}
