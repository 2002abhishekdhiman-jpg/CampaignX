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
  console.log("[pageerror]", err.message.split("\n").slice(0, 3).join(" | ")),
);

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

/* --- kanban tab: synthetic click vs real mouse --- */
console.log("== kanban ==");
await page.goto(BASE + "/tasks", { waitUntil: "domcontentloaded" });
await sleep(2500);
const before = await page.evaluate(() => ({
  active: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim(),
}));
console.log("active tab before:", before.active);
// synthetic click (what smoke.mjs does)
await page.evaluate(() => {
  [...document.querySelectorAll("button")]
    .find((el) => el.textContent.trim() === "Kanban")
    ?.click();
});
await sleep(1000);
let after = await page.evaluate(() => ({
  active: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim(),
  headers: [...document.querySelectorAll("h3")].map((h) => h.textContent.trim()).slice(0, 8),
}));
console.log("after synthetic click:", JSON.stringify(after));
// real mouse click
const pt = await page.evaluate(() => {
  const tab = [...document.querySelectorAll('[role="tab"]')].find(
    (el) => el.textContent.trim() === "Kanban",
  );
  if (!tab) return null;
  const r = tab.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
if (pt) await page.mouse.click(pt.x, pt.y);
await sleep(1200);
after = await page.evaluate(() => ({
  active: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim(),
  headers: [...document.querySelectorAll("h3")].map((h) => h.textContent.trim()).slice(0, 8),
  hasToDo: document.body.textContent.includes("To Do"),
}));
console.log("after real click:", JSON.stringify(after));

/* --- mobile dashboard overflow --- */
console.log("\n== mobile /dashboard overflow ==");
await page.setViewport({ width: 390, height: 844 });
await page.goto(BASE + "/dashboard", { waitUntil: "domcontentloaded" });
await sleep(3000);
const report = await page.evaluate(() => {
  const win = window.innerWidth;
  const out = { docWidth: document.documentElement.scrollWidth, win, sections: [] };
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width > win + 1) {
      out.sections.push({
        tag: el.tagName.toLowerCase(),
        cls: String(el.className || "").slice(0, 110),
        w: Math.round(r.width),
        x: Math.round(r.x),
        children: [...el.children]
          .slice(0, 8)
          .map((c) => {
            const cr = c.getBoundingClientRect();
            return `${c.tagName.toLowerCase()}.${String(c.className || "").slice(0, 60)} w=${Math.round(cr.width)}`;
          }),
      });
    }
  }
  // grid containers
  out.grids = [...document.querySelectorAll('[class*="grid"]')]
    .slice(0, 12)
    .map((g) => `${g.tagName.toLowerCase()}.${String(g.className).slice(0, 120)}`);
  return out;
});
console.log("docWidth:", report.docWidth, "win:", report.win);
for (const s of report.sections) {
  console.log(`\n>> ${s.tag}.${s.cls} w=${s.w} x=${s.x}`);
  for (const c of s.children) console.log("   child:", c);
}
console.log("\ngrids:");
for (const g of report.grids) console.log("  ", g);

await browser.close();
