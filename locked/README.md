# Locked storefront

Open `/locked/` on the site's development server. The page has a black background, centered navigation logo, slots with 16px corners, sliding cyan focus ring, pink rejection ring, and a collapse-and-expand reset. Characters are visible, as in the reference. Keyboard entry, paste, deletion, mobile input, and reduced motion are supported.

The page opens on a countdown with an "I have a password" button that reveals the code entry. Set `launchAt` in `locked.js` to a fixed date for a real launch; left `null`, each visitor gets `countdownHours` (9) from their first visit, remembered in localStorage.

The preview password is `mama22`. Change `previewPassword` in `locked.js` to change the password; the pill count, input limit, accessible label, and reset animation adapt to its character count. Correct entry opens the shop; incorrect entry resets the pills. This browser-visible preview password is not real access protection.

## Connect real access protection

This repository contains static pages, not an authentication server. Creating this page does **not** restrict access to the shop or its assets. The existing storefront is unchanged.

1. Configure your hosting platform or backend to send unauthenticated store requests to `/locked/` while the store is locked. Protect every private route and asset on the server; allow the lock page, its CSS/JS/font, and verification endpoint through.
2. Set the form's `data-endpoint` in `locked/index.html` to a same-origin endpoint, for example `/api/unlock`. Set `data-code-length` to the server password's character count. With an endpoint configured, the preview password is ignored.
3. Accept `POST` JSON `{ "password": "…" }`. Verify the code on the server, rate-limit attempts, and establish a secure HttpOnly session cookie on success. Never put the real production code in frontend source.
4. Return JSON `{ "unlocked": true, "redirect": "/" }` on success, HTTP 401/403 for an invalid code, or HTTP 429 for throttled attempts. Redirects must stay on the same origin.

With no endpoint configured, verification happens locally for the preview. No code is saved or sent anywhere.
