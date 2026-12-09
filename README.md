# Root Singlefile UI

Public source for the Root ChromeOS-inspired home desktop and its CDN-ready UI bundle. The UI includes a blue wave wallpaper, icon-only ChromeOS-style shelf, DuckDuckGo search/address, and a Scramjet-powered browser. The UI does not host a public proxy; the Wisp backend remains authenticated and should be run privately.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

1. Copy `.env.example` to `.env` and set `ROOT_PASSWORD` to a unique password of at least 16 characters.
2. Run `npm install`.
3. Run `npm run dev` and open `http://127.0.0.1:3000`.

The server binds to loopback by default. It requires a password before serving the app, keeps login sessions in memory for 12 hours, and checks that same session on the Scramjet Wisp WebSocket at `/wisp/`. The Wisp service leaves its default private/loopback restrictions unchanged. Use Chrome or another browser that supports service workers.

To make a production build, run `npm run build`, then `npm start`. The app and Wisp transport run in the same Node.js HTTP server.

## Embed the UI from jsDelivr

Run `npm run build:all` to build the app and the single-file JavaScript UI bundle at `dist/cdn/root-ui.js` with its stylesheet at `dist/cdn/root-ui.css`. The pinned `singlefile.html` template is copied to `dist/singlefile.html`. Sign in at `/`, then open `/singlefile.html`.

The template loads the versioned files from this public repository:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/luketsg17gamer-hash/root-singlefile-ui@3a254dcf48325df2efed98f0c6257c9458454a07/dist/cdn/root-ui.css">
<div id="root"></div>
<script src="/scramjet/scramjet.js"></script>
<script src="/controller/controller.api.js"></script>
<script src="https://cdn.jsdelivr.net/gh/luketsg17gamer-hash/root-singlefile-ui@3a254dcf48325df2efed98f0c6257c9458454a07/dist/cdn/root-ui.js"></script>
```

Keep the page on the Root server's own origin. Its same-origin service worker, controller assets, authenticated session cookie, and protected `/wisp/` WebSocket are required; the jsDelivr bundle is only the custom UI client. Never publish credentials or point the client at an unauthenticated Wisp server. The `@scramjet/utility` URL is a CommonJS Transform Hub utility package, not the browser proxy runtime.

## Hosting and access

No hosting provider or Cloudflare resources are configured. This app is not a static-site-only deployment: Scramjet needs a running Wisp WebSocket transport as well as the web app. If you later host it, keep the application password enabled, put the entire origin—including `/wisp/` WebSocket upgrades—behind an owner-controlled authentication layer, enable `ROOT_COOKIE_SECURE=1` behind HTTPS, and do not bind to a public interface until that protection is in place. `ROOT_HOST` defaults to `127.0.0.1`; changing it is an explicit exposure decision. Cloudflare Pages alone is not the server architecture implemented here.

## Scramjet

This uses the latest published Scramjet client/controller, Libcurl transport, and Wisp server packages. The fork's current demo and dev server document the same client/controller/transport setup; the fork's unreleased 3.0 alpha is not published to npm. Scramjet and its controller are licensed `AGPL-3.0-only`, and Wisp is `LGPL-3.0-or-later`; review the licenses and corresponding source obligations before distributing or offering this as a network service. Root does not copy Scramjet source code.

The CDN bundle includes Scramjet client/controller and Libcurl packages. See `THIRD_PARTY_NOTICES.md` and the included license texts for applicable terms.
