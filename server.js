import "dotenv/config";
import crypto from "node:crypto";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const sessions = new Map();
const sessionSockets = new Map();
const sessionLifetimeMs = 12 * 60 * 60 * 1000;
const sessionCookie = "root_session";
const password = process.env.ROOT_PASSWORD ?? "";
const host = process.env.ROOT_HOST || "127.0.0.1";
const port = Number(process.env.ROOT_PORT || "3000");
const secureCookies = process.env.ROOT_COOKIE_SECURE === "1";
const production = process.argv.includes("--production");

if (password.length < 16) {
  throw new Error("Set ROOT_PASSWORD to a unique password of at least 16 characters.");
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("ROOT_PORT must be a valid TCP port.");
}
if (!["0", "1", undefined].includes(process.env.ROOT_COOKIE_SECURE)) {
  throw new Error("ROOT_COOKIE_SECURE must be either 0 or 1.");
}
if (!["127.0.0.1", "::1", "localhost"].includes(host) && !secureCookies) {
  throw new Error("Non-loopback bindings require ROOT_COOKIE_SECURE=1.");
}
app.disable("x-powered-by");
app.use(express.json({ limit: "2kb" }));

function readCookies(header = "") {
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim().split("="))
      .filter(([name, value]) => name && value)
      .map(([name, ...value]) => [name, value.join("=")]),
  );
}

function sessionFor(request) {
  const token = readCookies(request.headers.cookie)[sessionCookie];
  if (!token) return false;
  const expiresAt = sessions.get(token);
  if (!expiresAt || expiresAt <= Date.now()) {
    sessions.delete(token);
    return false;
  }
  return token;
}

function passwordMatches(candidate) {
  if (typeof candidate !== "string" || candidate.length > 1024) return false;
  const expected = crypto.createHash("sha256").update(password).digest();
  const actual = crypto.createHash("sha256").update(candidate).digest();
  return crypto.timingSafeEqual(expected, actual);
}

function sameOrigin(request) {
  const origin = request.headers.origin;
  if (!origin || !request.headers.host) return false;
  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
}

function setSessionCookie(response, token) {
  const secure = secureCookies ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${sessionCookie}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${sessionLifetimeMs / 1000}${secure}`,
  );
}

app.get("/api/session", (request, response) => {
  response.json({ authenticated: Boolean(sessionFor(request)) });
});

app.post("/api/login", (request, response) => {
  if (!sameOrigin(request)) {
    response.status(403).json({ error: "Request origin was rejected." });
    return;
  }
  if (!passwordMatches(request.body?.password)) {
    response.status(401).json({ error: "That password did not match." });
    return;
  }

  for (const [session, expiresAt] of sessions) {
    if (expiresAt <= Date.now()) sessions.delete(session);
  }
  const token = crypto.randomBytes(32).toString("base64url");
  sessions.set(token, Date.now() + sessionLifetimeMs);
  setSessionCookie(response, token);
  response.json({ authenticated: true });
});

app.post("/api/logout", (request, response) => {
  if (!sameOrigin(request)) {
    response.status(403).json({ error: "Request origin was rejected." });
    return;
  }
  const token = sessionFor(request);
  if (token) {
    sessions.delete(token);
    for (const socket of sessionSockets.get(token) ?? []) socket.destroy();
    sessionSockets.delete(token);
  }
  const secure = secureCookies ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${sessionCookie}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
  );
  response.json({ authenticated: false });
});

const loginPage = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="dark">
    <title>Sign in to Root</title>
    <style>
      * { box-sizing: border-box; }
      body { min-height: 100vh; margin: 0; display: grid; place-items: center; padding: 24px; color: #eef2ff; background: #101827; font: 16px system-ui, sans-serif; }
      main { width: min(390px, 100%); padding: 32px; border: 1px solid #ffffff20; border-radius: 22px; background: #1b2638; box-shadow: 0 24px 80px #0006; }
      h1 { margin: 0 0 8px; font-size: 1.5rem; }
      p { color: #aebbd0; line-height: 1.5; }
      label { display: block; margin-top: 24px; font-size: .9rem; }
      input, button { width: 100%; margin-top: 8px; padding: 12px 14px; border: 1px solid #46546a; border-radius: 11px; font: inherit; }
      input { color: #eef2ff; background: #111a28; }
      button { color: white; border: 0; background: #4b79ed; cursor: pointer; font-weight: 650; }
      #error { min-height: 1.4em; color: #ff9a9a; font-size: .9rem; }
    </style>
  </head>
  <body>
    <main>
      <h1>Welcome back</h1>
      <p>Sign in to your private Root desktop.</p>
      <form id="login">
        <label for="password">Home password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
        <button type="submit">Unlock Root</button>
      </form>
      <p id="error" role="alert"></p>
    </main>
    <script>
      const form = document.querySelector("#login");
      const error = document.querySelector("#error");
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        error.textContent = "";
        try {
          const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: new FormData(form).get("password") }),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Sign-in failed.");
          location.replace("/");
        } catch (reason) {
          error.textContent = reason instanceof Error ? reason.message : "Sign-in failed.";
        }
      });
    </script>
  </body>
</html>`;

app.use((request, response, next) => {
  if (sessionFor(request)) {
    next();
    return;
  }
  if (request.method === "GET" && (request.path === "/" || request.path === "/login")) {
    response.type("html").send(loginPage);
    return;
  }
  response.status(401).send("Sign in to access Root.");
});

if (production) {
  app.use(express.static(path.join(root, "dist"), { index: "index.html" }));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    configFile: path.join(root, "vite.config.js"),
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}

const server = http.createServer(app);
server.on("upgrade", (request, socket, head) => {
  let pathname;
  try {
    pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  } catch {
    socket.destroy();
    return;
  }

  const token = sessionFor(request);
  if (pathname !== "/wisp/" || !sameOrigin(request) || !token) {
    socket.write("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
    socket.destroy();
    return;
  }

  let sockets = sessionSockets.get(token);
  if (!sockets) {
    sockets = new Set();
    sessionSockets.set(token, sockets);
  }
  sockets.add(socket);
  socket.once("close", () => {
    sockets.delete(socket);
    if (!sockets.size) sessionSockets.delete(token);
  });
  wisp.routeRequest(request, socket, head);
});

server.listen(port, host, () => {
  console.log(`Root is listening at http://${host}:${port}`);
  console.log("The app and Wisp WebSocket both require an authenticated session.");
});
