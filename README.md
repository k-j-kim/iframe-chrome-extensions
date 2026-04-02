# iframe Chrome Extensions

Two Chrome extensions demonstrating iframe embedding of sites that restrict framing via `Content-Security-Policy: frame-ancestors` or `X-Frame-Options`.

## The Problem

Chrome extensions have the origin `chrome-extension://`. The CSP `frame-ancestors *` wildcard only covers `http://` and `https://` schemes — it does **not** cover `chrome-extension://`. This means even a permissive `frame-ancestors *` policy blocks embedding inside a Chrome extension popup.

---

## Extensions

### [`iframe-embed-extension`](./iframe-embed-extension)

Strips `content-security-policy` and `x-frame-options` response headers using the `declarativeNetRequest` API, allowing the iframe to load without restriction.

**How it works:**
- A background service worker registers a dynamic `declarativeNetRequest` rule on install/startup
- The rule intercepts responses from the target domain and removes the blocking headers before the browser enforces them
- Dynamic rules (vs. static `rules.json`) are used because they reliably apply to requests initiated from extension pages

**Permissions required:**
- `declarativeNetRequest`
- `declarativeNetRequestWithHostAccess`
- Host permission for the target domain

**Limitations — won't help if the site also uses:**
- JavaScript frame-busting (`if (window.top !== window.self) ...`)
- Server-side origin checks on `Referer` / `Sec-Fetch-Dest`
- Mixed content (HTTP target in a secure context)

---

### [`iframe-embed-extension-plain`](./iframe-embed-extension-plain)

A minimal extension with no workarounds — just a plain iframe pointing at the same URL. Demonstrates the baseline failure: the browser blocks the iframe and logs:

```
Refused to load <url> because it does not appear in the frame-ancestors
directive of the Content Security Policy.
```

---

## Loading in Chrome

1. Go to `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the extension folder you want to test

Repeat for both to compare behavior side by side.
