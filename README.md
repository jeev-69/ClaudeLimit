# ClaudeLimit

Minimal Claude AI usage tracker Chrome extension.

## Features

- Live usage estimation
- Prompt tracking
- Token estimation
- Claude free-limit detection
- Floating usage widget
- ASCII terminal UI

## Install

1. Download ZIP
2. Open `chrome://extensions`
3. Enable Developer Mode
4. Click Load Unpacked
5. Select extension folder

## Screenshot

Coming soon.

## Development checks

With Node.js 18 or newer, run the content-script regression tests without installing dependencies:

```sh
node --test tests/content.test.cjs
```

These tests simulate DOM mutations and asynchronous extension storage callbacks to check that the floating widget settles when a free-message limit is visible and still updates when usage changes. They do not validate Claude's live page selectors or its actual usage limits.
