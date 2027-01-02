const usageText =
  document.getElementById("usage");

const fill =
  document.getElementById("fill");

const promptsText =
  document.getElementById("prompts");

const tokensText =
  document.getElementById("tokens");

const resetText =
  document.getElementById("reset");

/* More realistic estimation */
const MAX_SESSION_TOKENS = 1000;

/* ---------------- SAFE NUMBER ---------------- */

function safeNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

/* ---------------- RENDER UI ---------------- */

function renderUsage(usage = {}) {
  usage = usage || {};

  const prompts =
    safeNumber(usage.prompts);

  const tokens =
    safeNumber(usage.tokens);

  let percent = Math.min(
    (
      (tokens / MAX_SESSION_TOKENS) * 100
    ).toFixed(1),
    100
  );

  if (usage.limitReached) {
    percent = "100";
  }

  usageText.textContent =
    percent + "%";

  promptsText.textContent =
    prompts;

  tokensText.textContent =
    tokens;

  resetText.textContent =
    usage.resetTime || "~5h";

  /* ASCII BAR */

  const filled =
    Math.floor(percent / 10);

  const empty =
    10 - filled;

  const bar =
    "[" +
    "=".repeat(filled) +
    "-".repeat(empty) +
    "]";

  document.getElementById(
    "bar"
  ).textContent = bar;
}

/* ---------------- LOAD STORAGE ---------------- */

function loadUsage() {

  chrome.storage.local.get(
    ["usage"],
    (result) => {

      renderUsage(
        result.usage
      );
    }
  );
}

loadUsage();

/* ---------------- LIVE UPDATES ---------------- */

chrome.storage.onChanged.addListener(
  (changes, areaName) => {

    if (
      areaName === "local" &&
      changes.usage
    ) {

      renderUsage(
        changes.usage.newValue
      );
    }
  }
);