import puppeteer from "puppeteer-core";

/**
 * Super Admin workflow tests (§50): create users, change roles,
 * activate/deactivate/suspend, per-user permission overrides, user detail,
 * audit-log entries — plus the blocked-login path for suspended accounts.
 *
 * Radix Select/Dropdown triggers open on pointerdown, so interactions use
 * real mouse clicks at element coordinates.
 */

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE ?? "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const pageErrors = [];
page.on("pageerror", (err) => pageErrors.push(err.message));

const bodyText = () => page.evaluate(() => document.body.innerText);

/** Real mouse click at the centre of the first element matching selector (optionally scoped by text). */
async function clickMouse(selector, textFilter = null) {
  const point = await page.evaluate((sel, text) => {
    const nodes = [...document.querySelectorAll(sel)];
    const el = text
      ? nodes.find((node) => node.textContent.includes(text))
      : nodes[0];
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, selector, textFilter);
  if (!point) return false;
  await page.mouse.click(point.x, point.y);
  return true;
}

/** Mouse click on a selector inside the table row containing `rowText`. */
async function clickInRow(rowText, selector) {
  const point = await page.evaluate(
    (row, sel) => {
      const tr = [...document.querySelectorAll("tbody tr")].find((node) =>
        node.textContent.includes(row),
      );
      const el = tr?.querySelector(sel);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    },
    rowText,
    selector,
  );
  if (!point) return false;
  await page.mouse.click(point.x, point.y);
  return true;
}

async function waitFor(fn, timeout = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await fn()) return true;
    await sleep(250);
  }
  return false;
}

const dialogOpen = () =>
  page.evaluate(() => document.querySelector('[role="dialog"]') !== null);
const dialogClosed = async () => !(await dialogOpen());

async function loginAs(label) {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await sleep(900);
  await page.evaluate((roleLabel) => {
    const btn = [...document.querySelectorAll("button")].find(
      (el) => el.textContent.trim() === roleLabel,
    );
    btn?.click();
  }, label);
  await sleep(200);
  await page.evaluate(() => document.querySelector("form")?.requestSubmit());
  await page.waitForFunction(() => location.pathname === "/dashboard", {
    timeout: 15000,
  });
  await sleep(1500);
}

/** Client-side navigation (no reload) so in-memory mock mutations persist. */
async function sidebarNavigate(label) {
  const clicked = await page.evaluate((text) => {
    const link = [...document.querySelectorAll("aside nav a")].find((a) =>
      a.textContent.includes(text),
    );
    link?.click();
    return Boolean(link);
  }, label);
  if (!clicked) return false;
  await sleep(1500);
  return true;
}

/** Type into the DataTable global search (React-controlled input). */
async function tableSearch(term) {
  await page.evaluate((value) => {
    const input = document.querySelector('input[placeholder*="Search"]');
    if (!input) return;
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set;
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, term);
  await sleep(700);
}

console.log("=== Super Admin: user management workflows ===");
await loginAs("Super Admin");

await page.goto(`${BASE}/users`, { waitUntil: "domcontentloaded" });
await sleep(1800);

// --- stats cards reflect real data ---
const statsText = await bodyText();
check("stats cards show totals", /Total users/.test(statsText));
check("stats cards show role breakdown", /By role:/.test(statsText));


// --- create user ---
check("opens create-user dialog", await clickMouse("button", "Create user"));
check("create dialog rendered", await waitFor(dialogOpen, 5000));
await sleep(400);
await page.type("#cu-name", "Ravi Kumar");
await page.type("#cu-email", "ravi@campaignx.io");
// pick role = Campaign Manager (first select inside the dialog)
await clickMouse('[role="dialog"] [role="combobox"]');
await sleep(500);
await clickMouse('[role="option"]', "Campaign Manager");
await sleep(500);
const dialogText = await bodyText();
check(
  "create dialog previews role permissions",
  dialogText.includes("Default permissions") && dialogText.includes("campaigns.create"),
);
await clickMouse('[role="dialog"] button[type="submit"]', "Create user");
check("create dialog closes after submit", await waitFor(dialogClosed, 9000));
check(
  "new user appears in table",
  await waitFor(async () => (await bodyText()).includes("Ravi Kumar"), 9000),
);
// the table paginates at 10 rows — filter to the new user
await tableSearch("Ravi");
const filteredRows = await page.evaluate(() =>
  [...document.querySelectorAll("tbody tr")].filter((tr) =>
    tr.textContent.includes("Ravi Kumar"),
  ).length,
);
check("new user row found via search", filteredRows === 1, `${filteredRows} matching rows`);
check("new user email + role visible", (await bodyText()).includes("ravi@campaignx.io"));

// --- change role ---
check(
  "opens row actions menu",
  await clickInRow("Ravi Kumar", "button[aria-label^='Actions']"),
);
await sleep(600);
check("menu item Change role visible", await clickMouse('[role="menuitem"]', "Change role"));
check("change-role dialog opens", await waitFor(dialogOpen, 5000));
await sleep(400);
const roleDialog = await bodyText();
check("change-role dialog shows current role", roleDialog.includes("Current role"));
await clickMouse('[role="dialog"] [role="combobox"]');
await sleep(600);
await clickMouse('[role="option"]', "Team Member");
await sleep(600);
// verify the selection actually landed (retry once)
let triggerText = await page.evaluate(
  () => document.querySelector('[role="dialog"] [role="combobox"]')?.textContent ?? "",
);
if (!triggerText.includes("Team Member")) {
  await clickMouse('[role="dialog"] [role="combobox"]');
  await sleep(600);
  await clickMouse('[role="option"]', "Team Member");
  await sleep(600);
  triggerText = await page.evaluate(
    () => document.querySelector('[role="dialog"] [role="combobox"]')?.textContent ?? "",
  );
}
check("role select set to Team Member", triggerText.includes("Team Member"), triggerText);
await clickMouse('[role="dialog"] button', "Change role");
check("change-role dialog closes", await waitFor(dialogClosed, 9000));
const roleChanged = await waitFor(async () => {
  const text = await page.evaluate(() => {
    const row = [...document.querySelectorAll("tbody tr")].find((tr) =>
      tr.textContent.includes("Ravi Kumar"),
    );
    return row?.textContent ?? "";
  });
  return text.includes("Team Member");
}, 9000);
const roleRow = await page.evaluate(() => {
  const row = [...document.querySelectorAll("tbody tr")].find((tr) =>
    tr.textContent.includes("Ravi Kumar"),
  );
  return row?.textContent ?? "";
});
check("row shows new role Team Member", roleChanged, roleRow.slice(0, 90));

// --- suspend ---
check(
  "row menu opens for suspend",
  await clickInRow("Ravi Kumar", "button[aria-label^='Actions']"),
);
check(
  "suspend menu item visible",
  await waitFor(async () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[role="menuitem"]')].some((el) =>
        el.textContent.includes("Suspend"),
      ),
    ),
  ),
);
check("clicks suspend", await clickMouse('[role="menuitem"]', "Suspend"));
const suspendedOk = await waitFor(async () => {
  const text = await page.evaluate(() => {
    const row = [...document.querySelectorAll("tbody tr")].find((tr) =>
      tr.textContent.includes("Ravi Kumar"),
    );
    return row?.textContent ?? "";
  });
  return /Suspended/i.test(text);
}, 9000);
const afterSuspend = await page.evaluate(() => {
  const tables = [...document.querySelectorAll("table")];
  const matches = [...document.querySelectorAll("tbody tr")].filter((tr) =>
    tr.textContent.includes("Ravi Kumar"),
  );
  return JSON.stringify({
    tableCount: tables.length,
    hidden: tables.filter((t) => t.offsetParent === null).length,
    matchCount: matches.length,
    rows: matches.map((m) => m.textContent.slice(0, 130)),
  });
});
check("status becomes Suspended", suspendedOk, afterSuspend);

// --- user detail sheet ---
await clickInRow("Ravi Kumar", "button[aria-label^='Actions']");
await sleep(600);
await clickMouse('[role="menuitem"]', "View profile");
check("detail sheet opens", await waitFor(dialogOpen, 5000));
await sleep(600);
const sheetText = await bodyText();
check("detail sheet shows Profile", sheetText.includes("Profile"));
check("detail sheet shows effective permissions", sheetText.includes("Effective permissions"));
check("detail sheet shows Assignments", sheetText.includes("Assignments"));
check("detail sheet shows Activity", sheetText.includes("Recent activity"));
await page.keyboard.press("Escape");
await waitFor(dialogClosed, 4000);
await sleep(400);

// --- permission override on an existing team member (Sofia) ---
await tableSearch("");
await sleep(500);
await clickInRow("Sofia Almeida", "button[aria-label^='Actions']");
await sleep(600);
await clickMouse('[role="menuitem"]', "Manage permissions");
check("permissions dialog opens", await waitFor(dialogOpen, 5000));
await sleep(600);
const permDialog = await bodyText();
check("permissions dialog explains effective calculation", permDialog.includes("individual grants"));
const granted = await clickMouse(
  '[role="dialog"] label',
  "campaigns.create",
);
check("grant toggle present for campaigns.create", granted);
await sleep(400);
await clickMouse('[role="dialog"] button', "Save permissions");
check("permissions dialog saved and closed", await waitFor(dialogClosed, 9000));

// --- audit log entries recorded (SPA navigation: keeps in-memory logs) ---
check("navigates to audit logs", await sidebarNavigate("Audit Logs"));
await sleep(800);
const auditText = await bodyText();
check("audit log records user created", auditText.includes("Created user"), auditText.slice(0, 120));
check("audit log records role change", auditText.includes("Changed role"));
check("audit log records suspension", auditText.includes("Suspended user"));
check("audit log records permission update", /Updated permissions/.test(auditText));

// --- reactivate ---
check("navigates back to users", await sidebarNavigate("Users"));
await tableSearch("Ravi");
check(
  "row menu opens for activate",
  await clickInRow("Ravi Kumar", "button[aria-label^='Actions']"),
);
check(
  "activate menu item visible",
  await waitFor(async () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[role="menuitem"]')].some((el) =>
        el.textContent.trim().startsWith("Activate"),
      ),
    ),
  ),
);
check("clicks activate", await clickMouse('[role="menuitem"]', "Activate"));
const reactivated = await waitFor(async () => {
  const text = await page.evaluate(() => {
    const row = [...document.querySelectorAll("tbody tr")].find((tr) =>
      tr.textContent.includes("Ravi Kumar"),
    );
    return row?.textContent ?? "";
  });
  // textContent has no spaces ("OperationsActiveInvited"), so no \b boundaries
  return /Active/i.test(text) && !/Suspended|Pending/i.test(text);
}, 9000);
const activateInfo = await page.evaluate(() => {
  const row = [...document.querySelectorAll("tbody tr")].find((tr) =>
    tr.textContent.includes("Ravi Kumar"),
  );
  const q = window.__cxQueryClient
    .getQueryCache()
    .findAll({ queryKey: ["users"] })[0];
  const ravi = (q?.state.data ?? []).find((u) => u.name === "Ravi Kumar");
  return JSON.stringify({
    row: row?.textContent?.slice(0, 130) ?? "none",
    cacheStatus: ravi?.status,
    menuOpen: document.querySelector('[role="menu"]') !== null,
  });
});
check("reactivated to Active", reactivated, activateInfo);

console.log("=== Suspended account cannot log in ===");
await page.evaluate(() => {
  localStorage.removeItem("campaignx.session");
  localStorage.removeItem("campaignx.token");
});
await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await sleep(900);
await page.type("#email", "nina@campaignx.io");
await page.type("#password", "campaignx");
await page.evaluate(() => document.querySelector("form")?.requestSubmit());
await sleep(2000);
const stillLogin = page.url().includes("/login");
const errText = await bodyText();
check(
  "suspended account blocked at login",
  stillLogin && /couldn't sign you in|deactivated|suspended/i.test(errText),
  page.url(),
);

check("zero page errors", pageErrors.length === 0, pageErrors.slice(0, 2).join(" / "));
if (pageErrors.length) console.log("  errors:", pageErrors);

console.log(`\n${failures === 0 ? "ALL ADMIN FLOW CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
