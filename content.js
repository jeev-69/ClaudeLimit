console.log("ClaudeMeter loaded");

const processedMessages = new WeakSet();

/* More realistic free-tier estimation */
const MAX_SESSION_TOKENS = 1000;

/* ---------------- SAFE NUMBER ---------------- */

function safeNumber(value) {
  return Number(value) || 0;
}

/* ---------------- TOKEN ESTIMATION ---------------- */

function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

/* ---------------- DETECT LIMIT STATE ---------------- */

function detectLimitState() {

  const pageText =
    document.body.innerText;

  const limitMatch =
    pageText.match(
      /out of free messages until ([0-9: ]+[APMapm]+)/i
    );

  if (limitMatch) {

    const resetTime =
      limitMatch[1];

    chrome.storage.local.get(
      ["usage"],
      (result) => {

        const usage =
          result.usage || {};

        usage.limitReached = true;

        usage.resetTime =
          resetTime;

        usage.tokens =
          MAX_SESSION_TOKENS;

        chrome.storage.local.set({
          usage
        });

        updateFloatingWidget();
      }
    );
  }
}

/* ---------------- GET TOTAL TOKENS ---------------- */

function getConversationTokens() {

  const userMessages =
    document.querySelectorAll(
      '[data-testid="user-message"]'
    );

  const assistantMessages =
    document.querySelectorAll(
      '.font-claude-message'
    );

  let total = 0;

  /* User prompts */

  userMessages.forEach((message) => {

    const text =
      message.innerText.trim();

    total += estimateTokens(text);
  });

  /* Claude responses */

  assistantMessages.forEach((message) => {

    const text =
      message.innerText.trim();

    total += estimateTokens(text);
  });

  return total;
}

/* ---------------- SAVE USAGE ---------------- */

function saveUsage() {

  const prompts =
    document.querySelectorAll(
      '[data-testid="user-message"]'
    ).length;

  const totalTokens =
    getConversationTokens();

  const usage = {

    prompts,

    tokens: totalTokens,

    limitReached: false,

    resetTime: "~5h"
  };

  chrome.storage.local.set(
    { usage },
    () => {

      updateFloatingWidget();
    }
  );
}

/* ---------------- PROCESS MESSAGES ---------------- */

function processMessages() {

  const messages =
    document.querySelectorAll(
      '[data-testid="user-message"]'
    );

  let hasNew = false;

  messages.forEach((message) => {

    if (
      processedMessages.has(message)
    ) return;

    processedMessages.add(message);

    hasNew = true;
  });

  if (hasNew) {
    saveUsage();
  }

  detectLimitState();
}

/* ---------------- OBSERVER ---------------- */

const observer =
  new MutationObserver(() => {

    processMessages();
  });

observer.observe(document.body, {
  childList: true,
  subtree: true
});

processMessages();

/* ---------------- FLOATING WIDGET ---------------- */

function createFloatingWidget() {

  if (
    document.getElementById(
      "claudemeter-widget"
    )
  ) return;

  const widget =
    document.createElement("div");

  widget.id =
    "claudemeter-widget";

  widget.innerHTML = `
    <div id="cm-percent">
      0.0% used
    </div>
  `;

  Object.assign(widget.style, {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    background: "#111",
    color: "white",
    padding: "10px 14px",
    borderRadius: "12px",
    zIndex: 999999,
    fontSize: "13px",
    fontFamily: "Inter, sans-serif",
    border: "1px solid #222",
    backdropFilter: "blur(10px)"
  });

  document.body.appendChild(widget);

  updateFloatingWidget();
}

/* ---------------- UPDATE FLOATING WIDGET ---------------- */

function updateFloatingWidget() {

  chrome.storage.local.get(
    ["usage"],
    (result) => {

      const usage =
        result.usage || {};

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

      const el =
        document.getElementById(
          "cm-percent"
        );

      if (el) {

        const label = usage.limitReached
          ? "Limit reached"
          : percent + "% used";

        // The body observer also sees widget text changes. Rewriting an
        // unchanged label can trigger another limit check and storage write.
        if (el.innerText !== label) {
          el.innerText = label;
        }
      }
    }
  );
}

createFloatingWidget();
