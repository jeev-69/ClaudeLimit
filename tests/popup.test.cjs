const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "popup.js"), "utf8");

function loadPopup(usage) {
  const elements = new Map();
  let onChange;
  vm.runInNewContext(source, {
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, { textContent: "" });
        return elements.get(id);
      }
    },
    chrome: {
      storage: {
        local: { get(keys, callback) { callback({ usage }); } },
        onChanged: { addListener(callback) { onChange = callback; } }
      }
    }
  });
  return {
    text(id) { return elements.get(id).textContent; },
    update(value) { onChange({ usage: { newValue: value } }, "local"); }
  };
}

test("invalid stored counts do not break the usage bar", () => {
  for (const tokens of [-20, -Infinity, Infinity, "not a number"]) {
    const popup = loadPopup({ tokens, prompts: -1 });
    assert.equal(popup.text("usage"), "0%");
    assert.equal(popup.text("bar"), "[----------]");
    assert.equal(popup.text("prompts"), 0);
    assert.equal(popup.text("tokens"), 0);
  }
});

test("live updates retain normal usage and cap the bar at full", () => {
  const popup = loadPopup({ tokens: 250, prompts: 2 });
  assert.equal(popup.text("usage"), "25%");
  assert.equal(popup.text("bar"), "[==--------]");
  popup.update({ tokens: 1500, prompts: 3 });
  assert.equal(popup.text("usage"), "100%");
  assert.equal(popup.text("bar"), "[==========]");
});

test("cleared or null storage resets the popup", () => {
  const popup = loadPopup({ tokens: 250, prompts: 2, limitReached: true });
  for (const value of [null, undefined]) {
    popup.update(value);
    assert.equal(popup.text("usage"), "0%");
    assert.equal(popup.text("bar"), "[----------]");
    assert.equal(popup.text("prompts"), 0);
    assert.equal(popup.text("reset"), "~5h");
  }
  assert.equal(loadPopup(null).text("tokens"), 0);
});
