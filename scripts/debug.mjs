import puppeteer from "puppeteer-core";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

page.on("pageerror", (err) => {
  console.log("[pageerror]", err.message);
  console.log(err.stack?.split("\n").slice(0, 6).join("\n"));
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
await page.waitForFunction(() => location.pathname === "/dashboard", { timeout: 15000 });
await sleep(2500);

/* 1. Command palette */
console.log("\n== command palette ==");
await page.keyboard.down("Control");
await page.keyboard.press("k");
await page.keyboard.up("Control");
await sleep(800);
console.log(
  "cmdk input present:",
  await page.evaluate(() => document.querySelector("cmdk-input") !== null),
);
console.log(
  "dialog present:",
  await page.evaluate(() => document.querySelector("[role=dialog]") !== null),
);
await page.keyboard.press("Escape");
await sleep(300);

/* 2. Kanban tab */
console.log("\n== kanban tab ==");
await page.goto(BASE + "/tasks", { waitUntil: "domcontentloaded" });
await sleep(2000);
const tabInfo = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll("button")].map((b) => b.textContent.trim());
  const tab = [...document.querySelectorAll("button")].find(
    (el) => el.textContent.trim() === "Kanban",
  );
  if (tab) tab.click();
  return { buttons: buttons.slice(0, 25), found: Boolean(tab) };
});
console.log("found kanban tab:", tabInfo.found);
console.log("buttons:", JSON.stringify(tabInfo.buttons));
await sleep(1200);
console.log(
  "kanban columns visible:",
  await page.evaluate(() => document.body.textContent.includes("To Do")),
);

/* 3. Mobile overflow on dashboard + other pages */
console.log("\n== mobile overflow ==");
await page.setViewport({ width: 390, height: 844 });
for (const route of ["/dashboard", "/campaigns", "/calendar", "/analytics", "/tasks", "/settings"]) {
  await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
  await sleep(2200);
  const result = await page.evaluate(() => {
    const docWidth = document.documentElement.scrollWidth;
    const winWidth = window.innerWidth;
    const offenders = [];
    if (docWidth > winWidth + 1) {
      for (const el of document.querySelectorAll("*")) {
        const rect = el.getBoundingClientRect();
        if (rect.width > winWidth + 1 || rect.right > winWidth + 1) {
          offenders.push(
            `${el.tagName.toLowerCase()}.${String(el.className || "").slice(0, 80)} w=${Math.round(rect.width)} right=${Math.round(rect.right)}`,
          );
        }
        if (offenders.length >= 8) break;
      }
    }
    return { docWidth, winWidth, offenders };
  });
  console.log(
    `${route}: scrollW=${result.docWidth} winW=${result.winWidth}`,
    result.offenders.length ? "\n  " + result.offenders.join("\n  ") : "OK",
  );
}

await browser.close();
