import type { Controller as ScramjetController, Frame } from "@mercuryworkshop/scramjet-controller";
import "./style.css";

const root = document.querySelector<HTMLDivElement>("#root");
if (!root) throw new Error("Root app container was not found.");

const icons = {
  chrome: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#fbbc04"/><path fill="#ea4335" d="M24 2a22 22 0 0 0-19 11h20a11 11 0 0 1 9.5 5.5L44 11A22 22 0 0 0 24 2Z"/><path fill="#34a853" d="M5 13a22 22 0 0 0 19 33l10-17a11 11 0 0 1-19-5.5L5 13Z"/><path fill="#4285f4" d="M24 46a22 22 0 0 0 20-35L34.5 29A11 11 0 0 1 24 35a11 11 0 0 1-9.5-5.5L5 13a22 22 0 0 0 19 33Z"/><circle cx="24" cy="24" r="10" fill="#f8fafc"/><circle cx="24" cy="24" r="8" fill="#4285f4"/></svg>`,
  schoology: `<span class="schoology-mark" aria-hidden="true">S</span>`,
  launcher: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="19" cy="5" r="1.7"/><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/><circle cx="5" cy="19" r="1.7"/><circle cx="12" cy="19" r="1.7"/><circle cx="19" cy="19" r="1.7"/></svg>`,
  wifi: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 7.3a11.2 11.2 0 0 1 15 0M5.2 10a7.2 7.2 0 0 1 9.6 0m-6.8 2.8a3.1 3.1 0 0 1 4 0M10 16h.01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  volume: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3V5L6 8H3Zm10.5-.8a4 4 0 0 1 0 5.6m2.2-7.8a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  battery: `<svg viewBox="0 0 22 20" aria-hidden="true"><rect x="2" y="5" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M20 8v5M5 8h9v5H5z" fill="currentColor"/></svg>`,
};

root.innerHTML = `
  <main class="desktop">
    <header class="topbar">
      <div class="brand"><span class="brand-mark">r</span><span>Root</span></div>
      <div class="topbar-right"><span class="connection"><i></i> Private desktop</span><button class="sign-out" type="button" aria-label="Sign out">Sign out</button></div>
    </header>
    <section class="home" aria-label="Desktop">
      <div class="welcome">
        <div class="root-orb"><span>r</span></div>
        <div class="eyebrow">YOUR HOME FOR THE WEB</div>
        <h1>Welcome to Root</h1>
        <p>Search with DuckDuckGo or open one of your apps.</p>
        <form class="home-search">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input name="query" type="text" autocomplete="off" placeholder="Search with DuckDuckGo or enter a URL" aria-label="Search or enter an address">
          <button type="submit" aria-label="Search">↵</button>
        </form>
      </div>
      <section class="browser" aria-label="Chrome browser" hidden>
        <div class="browser-title">
          <div class="traffic"><i></i><i></i><i></i></div>
          <div class="browser-tab"><span class="tab-icon">${icons.chrome}</span><span class="tab-title">New tab</span><button class="tab-close" type="button" aria-label="Close browser">×</button></div>
          <button class="browser-home" type="button" aria-label="Return to desktop">+</button>
        </div>
        <div class="browser-toolbar">
          <button class="nav-button back" type="button" aria-label="Back" title="Back">‹</button>
          <button class="nav-button forward" type="button" aria-label="Forward" title="Forward">›</button>
          <button class="nav-button reload" type="button" aria-label="Reload" title="Reload">↻</button>
          <form class="address-form">
            <span class="secure-mark" aria-hidden="true">◈</span>
            <input name="address" type="text" autocomplete="off" spellcheck="false" aria-label="Address or DuckDuckGo search">
            <button type="submit" aria-label="Go">↵</button>
          </form>
          <button class="nav-button exit-browser" type="button" aria-label="Return to desktop" title="Desktop">⌂</button>
        </div>
        <div class="frame-wrap"><div class="frame-status" role="status" hidden></div><iframe title="Proxied web page" referrerpolicy="no-referrer"></iframe></div>
      </section>
    </section>
    <footer class="shelf" aria-label="ChromeOS shelf">
      <button class="launcher-button" type="button" aria-label="Open app launcher" aria-expanded="false" title="Launcher">${icons.launcher}</button>
      <section class="launcher-panel" aria-label="Apps" hidden>
        <h2>Apps</h2>
        <div class="launcher-grid">
          <button class="launcher-app launcher-chrome" type="button" aria-label="Open Chrome">${icons.chrome}<span>Chrome</span></button>
          <button class="launcher-app launcher-schoology" type="button" aria-label="Open Schoology">${icons.schoology}<span>Schoology</span></button>
        </div>
      </section>
      <div class="shelf-apps">
        <button class="app-launcher" type="button" aria-label="Open Chrome" title="Chrome">${icons.chrome}</button>
        <button class="app-launcher" type="button" aria-label="Open Schoology" title="Schoology">${icons.schoology}</button>
      </div>
      <div class="system-tray" aria-label="System tray">
        <div class="tray-icons"><span title="Wi-Fi">${icons.wifi}</span><span title="Volume">${icons.volume}</span><span title="Battery">${icons.battery}</span></div>
        <div class="date-time"><span class="date"></span><span class="clock"></span></div>
        <span class="avatar" aria-label="Root profile">R</span>
      </div>
    </footer>
  </main>
`;

const browser = root.querySelector<HTMLElement>(".browser")!;
const iframe = root.querySelector<HTMLIFrameElement>("iframe")!;
const addressInput = root.querySelector<HTMLInputElement>(".address-form input")!;
const homeInput = root.querySelector<HTMLInputElement>(".home-search input")!;
const frameStatus = root.querySelector<HTMLElement>(".frame-status")!;
const tabTitle = root.querySelector<HTMLElement>(".tab-title")!;
const date = root.querySelector<HTMLElement>(".date")!;
const clock = root.querySelector<HTMLElement>(".clock")!;
const launcherButton = root.querySelector<HTMLButtonElement>(".launcher-button")!;
const launcherPanel = root.querySelector<HTMLElement>(".launcher-panel")!;
let controller: ScramjetController | undefined;
let frame: Frame | undefined;

function updateClock() {
  const now = new Date();
  date.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(now);
  clock.textContent = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
}
updateClock();
setInterval(updateClock, 30_000);

function setStatus(message = "") {
  frameStatus.textContent = message;
  frameStatus.hidden = !message;
}

function resolveAddress(input: string): string {
  const query = input.trim();
  if (!query) throw new TypeError("Enter a search or web address.");

  if (/\s/.test(query) || (!query.includes(".") && !/^[a-z][a-z\d+.-]*:\/\//i.test(query))) {
    return `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
  }

  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(query) ? query : `https://${query}`;
  const url = new URL(candidate);
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new TypeError("Only HTTP and HTTPS addresses are supported.");
  }
  return url.href;
}

async function waitForController(): Promise<ServiceWorker> {
  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;

  if (!navigator.serviceWorker.controller) {
    await Promise.race([
      new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true }),
      ),
      new Promise<void>((_, reject) =>
        setTimeout(() => reject(new Error("Service worker did not take control in time.")), 10_000),
      ),
    ]);
  }

  const worker = navigator.serviceWorker.controller ?? registration.active;
  if (!worker) throw new Error("Scramjet's service worker is not active.");
  return worker;
}

async function initializeProxy() {
  if (controller) return;
  setStatus("Starting private browser…");
  try {
    const serviceworker = await waitForController();
    const [{ defaultConfig }, { Controller }, { default: LibcurlClient }] = await Promise.all([
      import("@mercuryworkshop/scramjet"),
      import("@mercuryworkshop/scramjet-controller"),
      import("@mercuryworkshop/libcurl-transport"),
    ]);
    const wisp = new URL("/wisp/", window.location.href);
    wisp.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    controller = new Controller({
      serviceworker,
      transport: new LibcurlClient({ wisp: wisp.href }),
      scramjetConfig: defaultConfig,
    });
    await controller.wait();
    frame = controller.createFrame(iframe);
    setStatus("");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "The private browser could not start.");
    throw error;
  }
}

async function navigate(input: string) {
  let url: string;
  try {
    url = resolveAddress(input);
  } catch (error) {
    openBrowser();
    setStatus(error instanceof Error ? error.message : "That address is not valid.");
    return;
  }

  openBrowser();
  addressInput.value = url;
  tabTitle.textContent = new URL(url).hostname;
  setStatus("Connecting to your private proxy…");
  try {
    await initializeProxy();
    frame?.go(url);
    setStatus("");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Navigation failed.");
  }
}

function openBrowser() {
  browser.hidden = false;
  homeInput.blur();
}

function showDesktop() {
  browser.hidden = true;
  setStatus("");
}

root.querySelector(".home-search")!.addEventListener("submit", (event) => {
  event.preventDefault();
  void navigate(homeInput.value);
});
root.querySelector(".address-form")!.addEventListener("submit", (event) => {
  event.preventDefault();
  void navigate(addressInput.value);
});
root.querySelector(".app-launcher[aria-label='Open Chrome']")!.addEventListener("click", () => {
  openBrowser();
  if (!frame) {
    addressInput.value = "";
    tabTitle.textContent = "New tab";
  }
});
root.querySelector(".app-launcher[aria-label='Open Schoology']")!.addEventListener("click", () => {
  void navigate("https://app.schoology.com");
});
root.querySelector(".launcher-chrome")!.addEventListener("click", () => {
  launcherPanel.hidden = true;
  launcherButton.setAttribute("aria-expanded", "false");
  openBrowser();
});
root.querySelector(".launcher-schoology")!.addEventListener("click", () => {
  launcherPanel.hidden = true;
  launcherButton.setAttribute("aria-expanded", "false");
  void navigate("https://app.schoology.com");
});
launcherButton.addEventListener("click", () => {
  launcherPanel.hidden = !launcherPanel.hidden;
  launcherButton.setAttribute("aria-expanded", String(!launcherPanel.hidden));
});
root.querySelector(".back")!.addEventListener("click", () => frame?.back());
root.querySelector(".forward")!.addEventListener("click", () => frame?.forward());
root.querySelector(".reload")!.addEventListener("click", () => frame?.reload());
root.querySelector(".tab-close")!.addEventListener("click", showDesktop);
root.querySelector(".browser-home")!.addEventListener("click", showDesktop);
root.querySelector(".exit-browser")!.addEventListener("click", showDesktop);

root.querySelector(".sign-out")!.addEventListener("click", async () => {
  const response = await fetch("/api/logout", { method: "POST" });
  if (!response.ok) throw new Error("Could not sign out.");
  window.location.replace("/login");
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l" && !browser.hidden) {
    event.preventDefault();
    addressInput.focus();
    addressInput.select();
  }
});
