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

## Downsides of the CSP Bypass Approach

1. **Broad header stripping** — removes CSP entirely from the response, not just `frame-ancestors`. This disables other CSP protections (XSS mitigations, etc.) for that page while loaded in the extension.

2. **Rule persists globally** — the dynamic rule applies to all requests to that domain from the entire browser, not just the extension popup. Any tab loading that domain will also have its CSP stripped while the extension is installed and active.

3. **Host permission prompt** — users will see a warning during install that the extension can "read and change your data" on the target domain, which may feel alarming.

4. **Service worker lifecycle** — MV3 service workers are terminated when idle. If `onInstalled`/`onStartup` don't fire (e.g. after a crash), the rule may not be registered until the next browser restart.

---

## UX Considerations

- **Popup size** — Chrome caps extension popups at 900×600px. The iframe fills this space but users cannot resize it.
- **No address bar** — users have no URL visibility or navigation controls beyond what the site itself provides.
- **Login state** — the iframe uses the user's existing browser session. If they aren't logged into the target site, they'll see a login page inside the iframe.
- **Link navigation** — links that open `_blank` or trigger a top-level navigation will break out of the iframe and open in a new tab.

---

## Loading in Chrome

1. Go to `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the extension folder you want to test

Repeat for both to compare behavior side by side.
