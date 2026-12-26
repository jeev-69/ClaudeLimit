# ClaudeLimit

Minimal Claude AI usage tracker Chrome extension.

## Features

- Live usage estimation
- Prompt tracking
- Token estimation
- Claude free-limit detection
- Floating usage widget
- ASCII terminal UI

Token estimates follow the currently visible conversation, including streamed response text and conversation changes. Unchanged totals do not trigger another usage save. These are character-based estimates, not authoritative account-wide token counts or Claude quota measurements.

## Install

1. Download ZIP
2. Open `chrome://extensions`
3. Enable Developer Mode
4. Click Load Unpacked
5. Select extension folder

## Screenshot

Coming soon.

## Development checks

With Node.js 18 or newer, run the regression tests without installing dependencies:

```sh
node --test tests/content.test.cjs tests/popup.test.cjs
```

The content-script tests simulate DOM mutations and asynchronous extension storage callbacks to check that the floating widget settles when a free-message limit is visible and still updates when usage changes. The popup tests check that invalid stored counts do not break rendering and that live updates respect the usage cap. These tests do not validate Claude's live page selectors or its actual usage limits.
