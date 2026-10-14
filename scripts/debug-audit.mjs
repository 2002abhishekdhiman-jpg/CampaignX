import puppeteer from "puppeteer-core";

const CHROME =
  process.env.CHROME_PATH ??
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

page.on("pageerror", (err) =>
  console.log("[pageerror]", err.message.split("\n").slice(0, 4).join(" | ")),
);
page.on("console", (msg) => {
  if (msg.type() === "error") console.log("[console.error]", msg.text().slice(0, 300));
});

// login
await page.goto(BASE + "/login", { waitUntil: "domcontentloaded" });
await sleep(1000);
await page.evaluate(() => {
  [...document.querySelectorAll("button")]
    .find((el) => el.textContent.trim() === "Admin")
    ?.click();
});
await sleep(200);
await page.evaluate(() => document.querySelector("form")?.requestSubmit());
await page.waitForFunction(() => location.pathname === "/dashboard", {
  timeout: 15000,
});
await sleep(2500);

/* 1. Command palette via Ctrl+K */
console.log("\n== command palette ==");
await page.keyboard.down("Control");
await page.keyboard.press("k");
await page.keyboard.up("Control");
await sleep(1000);
const palette = await page.evaluate(() => ({
  dialog: document.querySelector("[role=dialog]") !== null,
  tagInput: (() => { try { return document.querySelector("cmdk-input") !== null; } catch (e) { return "ERR:" + e.message; } })(),
  attrInput: document.querySelector("[cmdk-input]") !== null,
  inputTag: document.querySelector("input[cmdk-input]") !== null,
  items: document.querySelectorAll("[cmdk-item]").length,
}));
console.log("palette state:", JSON.stringify(palette));
await page.keyboard.press("Escape");
await sleep(500);

/* 1b. Header search box click (reported subscribe bug) */
console.log("\n== header search box click ==");
const headerClick = await page.evaluate(() => {
  const el =
    document.querySelector("header input") ||
    [...document.querySelectorAll("header button, header [role=button]")].find(
      (b) => /search|⌘|ctrl|k/i.test(b.textContent + " " + (b.getAttribute("placeholder") || "")),
    );
  if (el) {
    el.click();
    return el.tagName + "." + String(el.className).slice(0, 60);
  }
  return null;
});
console.log("clicked:", headerClick);
await sleep(1200);
const palette2 = await page.evaluate(() => ({
  dialog: document.querySelector("[role=dialog]") !== null,
  attrInput: document.querySelector("[cmdk-input]") !== null,
}));
console.log("after header click:", JSON.stringify(palette2));
await page.keyboard.press("Escape");
await sleep(400);

/* 2. Kanban tab on /tasks */
console.log("\n== tasks kanban ==");
await page.goto(BASE + "/tasks", { waitUntil: "domcontentloaded" });
await sleep(2500);
const tabs = await page.evaluate(() =>
  [...document.querySelectorAll("button")]
    .map((b) => b.textContent.trim())
    .filter((t) => t && t.length < 30)
    .slice(0, 40),
);
console.log("buttons:", JSON.stringify(tabs));
const kanbanClicked = await page.evaluate(() => {
  const tab = [...document.querySelectorAll("button")].find(
    (el) => el.textContent.trim() === "Kanban",
  );
  if (tab) { tab.click(); return true; }
  return false;
});
await sleep(1500);
const kanban = await page.evaluate(() => ({
  hasToDo: document.body.textContent.includes("To Do"),
  hasInProgress: document.body.textContent.includes("In Progress"),
  hasDrag: document.querySelectorAll("[data-rfd-draggable-item]").length,
  viewState: null,
}));
console.log("kanban clicked:", kanbanClicked, "state:", JSON.stringify(kanban));

/* 3. Mobile overflow sweep */
console.log("\n== mobile overflow ==");
await page.setViewport({ width: 390, height: 844 });
const routes = [
  "/dashboard",
  "/campaigns",
  "/tasks",
  "/calendar",
  "/analytics",
  "/reports",
  "/settings",
  "/leads",
  "/users",
  "/roles",
];
for (const route of routes) {
  await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
  await sleep(2000);
  const result = await page.evaluate(() => {
    const docWidth = document.documentElement.scrollWidth;
    const winWidth = window.innerWidth;
    const offenders = [];
    if (docWidth > winWidth + 1) {
      for (const el of document.querySelectorAll("body *")) {
        const rect = el.getBoundingClientRect();
        if (rect.right > winWidth + 1 || rect.width > winWidth + 1) {
          offenders.push(
            `${el.tagName.toLowerCase()}.${String(el.className || "").slice(0, 70)} w=${Math.round(rect.width)} right=${Math.round(rect.right)}`,
          );
        }
        if (offenders.length >= 6) break;
      }
    }
    return { docWidth, winWidth, offenders };
  });
  console.log(
    `${route}: scrollW=${result.docWidth} winW=${result.winWidth}` +
      (result.offenders.length ? "\n  " + result.offenders.join("\n  ") : " OK"),
  );
}

await browser.close();
