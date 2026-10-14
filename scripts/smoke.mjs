/**
 * CampaignX smoke test — drives the production build in headless Chrome,
 * logs in, visits every module and reports any console/page errors.
 *
 * Run: node scripts/smoke.mjs   (requires `npm start` on port 3000)
 */
import puppeteer from "puppeteer-core";

const CHROME =
  process.env.CHROME_PATH ??
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";

const errors = [];
const warnings = [];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

page.on("console", (msg) => {
  const type = msg.type();
  const text = msg.text();
  if (type === "error") errors.push(`[console.error] ${text}`);
  if (type === "warning") warnings.push(`[console.warn] ${text}`);
});
page.on("pageerror", (err) => errors.push(`[pageerror] ${err.message}`));
page.on("requestfailed", (req) =>
  errors.push(`[requestfailed] ${req.url()} — ${req.failure()?.errorText}`),
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function visit(path, waitMs = 1800) {
  await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
  await sleep(waitMs);
  console.log(`✓ visited ${path}`);
}

try {
  /* ---------- login flow ---------- */
  await page.goto(BASE + "/login", { waitUntil: "domcontentloaded" });
  await sleep(1200);

  // Demo chip prefills credentials for the Admin workspace.
  await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find(
      (el) => el.textContent.trim() === "Admin",
    );
    button?.click();
  });
  await sleep(200);
  await page.evaluate(() => {
    const form = document.querySelector("form");
    form?.requestSubmit();
  });
  await page.waitForFunction(
    () => window.location.pathname === "/dashboard",
    { timeout: 15000 },
  );
  await sleep(2500);
  console.log("✓ logged in → /dashboard");

  /* ---------- every module ---------- */
  const routes = [
    "/dashboard",
    "/campaigns",
    "/campaigns/cmp-001",
    "/leads",
    "/contacts",
    "/organizations",
    "/tasks",
    "/calendar",
    "/content",
    "/assets",
    "/email-campaigns",
    "/social-media",
    "/analytics",
    "/reports",
    "/team",
    "/approvals",
    "/notifications",
    "/users",
    "/roles",
    "/permissions",
    "/audit-logs",
    "/settings",
    "/profile",
  ];
  for (const route of routes) {
    await visit(route);
  }

  /* ---------- command palette ---------- */
  await page.goto(BASE + "/dashboard", { waitUntil: "domcontentloaded" });
  await sleep(1500);
  await page.keyboard.down("Control");
  await page.keyboard.press("k");
  await page.keyboard.up("Control");
  await sleep(800);
  const paletteOpen = await page.evaluate(
    () => document.querySelector("cmdk-input") !== null,
  );
  console.log(paletteOpen ? "✓ command palette opens (⌘K)" : "✗ command palette did not open");
  if (!paletteOpen) errors.push("[test] command palette did not open");
  await page.keyboard.press("Escape");

  /* ---------- tasks kanban tab ---------- */
  await page.goto(BASE + "/tasks", { waitUntil: "domcontentloaded" });
  await sleep(1500);
  await page.evaluate(() => {
    const tab = [...document.querySelectorAll("button")].find(
      (el) => el.textContent.trim() === "Kanban",
    );
    tab?.click();
  });
  await sleep(900);
  const hasBoard = await page.evaluate(
    () => document.body.textContent.includes("To Do"),
  );
  console.log(hasBoard ? "✓ kanban view renders" : "✗ kanban view missing");
  if (!hasBoard) errors.push("[test] kanban view missing");

  /* ---------- mobile drawer ---------- */
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(BASE + "/dashboard", { waitUntil: "domcontentloaded" });
  await sleep(1800);
  const hasHScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  console.log(
    hasHScroll ? "✗ horizontal overflow on mobile" : "✓ no horizontal overflow on mobile",
  );
  if (hasHScroll) errors.push("[test] horizontal overflow on mobile viewport");
} catch (err) {
  errors.push(`[fatal] ${err.message}`);
} finally {
  await browser.close();
}

console.log("\n===== RESULT =====");
console.log(`console warnings: ${warnings.length}`);
console.log(`errors: ${errors.length}`);
for (const error of errors) console.log("  " + error);
if (warnings.length) {
  console.log("warnings (first 10):");
  for (const warning of warnings.slice(0, 10)) console.log("  " + warning);
}
process.exit(errors.length ? 1 : 0);
