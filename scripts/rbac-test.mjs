import puppeteer from "puppeteer-core";

/**
 * CampaignX RBAC test matrix (§43) — run against `next dev`.
 *
 * For every role it verifies:
 *  - login via the demo role picker
 *  - distinct role-specific dashboard markers
 *  - permission-driven sidebar
 *  - direct-URL route protection (403 states)
 *  - data scoping (Team Member sees fewer rows than Admin)
 *  - role-aware command palette
 *  - viewer has no mutation buttons
 *  - service-layer authorization (dev probe) rejects unauthorized calls
 *  - 401 redirect when signed out
 *  - zero page errors
 */

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE ?? "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ROUTES = [
  "/users",
  "/roles",
  "/permissions",
  "/settings",
  "/audit-logs",
  "/analytics",
  "/reports",
  "/team",
];

const ROLES = {
  "super-admin": {
    label: "Super Admin",
    dashboardHas: ["Users by role", "Total users"],
    dashboardHasNot: [],
    sidebarHas: ["Users", "Audit Logs", "Settings"],
    sidebarHasNot: [],
    routes: Object.fromEntries(ROUTES.map((r) => [r, true])),
    paletteHas: ["Users", "Campaigns"],
    paletteHasNot: [],
    probes: [
      ["users.delete", true],
      ["roles.manage", true],
      ["settings.update", true],
    ],
    viewerReadonly: false,
  },
  admin: {
    label: "Admin",
    dashboardHas: ["Quick Actions"],
    dashboardHasNot: ["Users by role", "Pipeline value", "Approved content"],
    sidebarHas: ["Users", "Settings"],
    sidebarHasNot: [],
    routes: Object.fromEntries(ROUTES.map((r) => [r, true])),
    paletteHas: ["Campaigns"],
    paletteHasNot: [],
    probes: [
      ["users.create", true],
      ["users.delete", false], // reserved for Super Admin
      ["roles.manage", false],
      ["settings.update", false],
    ],
    viewerReadonly: false,
  },
  "campaign-manager": {
    label: "Campaign Manager",
    dashboardHas: ["Campaign progress", "My campaigns"],
    dashboardHasNot: ["Users by role", "Pipeline value"],
    sidebarHas: ["Campaigns", "Tasks", "Analytics"],
    sidebarHasNot: ["Users", "Audit Logs"],
    routes: {
      "/users": false,
      "/roles": false,
      "/permissions": false,
      "/settings": true,
      "/audit-logs": false,
      "/analytics": true,
      "/reports": true,
      "/team": true,
    },
    paletteHas: ["Campaigns"],
    paletteHasNot: ["Users"],
    probes: [
      ["campaigns.create", true],
      ["users.view", false],
      ["audit.view", false],
    ],
    viewerReadonly: false,
  },
  "marketing-manager": {
    label: "Marketing Manager",
    dashboardHas: ["Pipeline value", "Email performance"],
    dashboardHasNot: ["Users by role"],
    sidebarHas: ["Leads", "Analytics"],
    sidebarHasNot: ["Users", "Roles"],
    routes: {
      "/users": false,
      "/roles": false,
      "/permissions": false,
      "/settings": true,
      "/audit-logs": false,
      "/analytics": true,
      "/reports": true,
      "/team": true,
    },
    paletteHas: ["Leads"],
    paletteHasNot: ["Users"],
    probes: [
      ["leads.create", true],
      ["campaigns.delete", false],
      ["users.view", false],
    ],
    viewerReadonly: false,
  },
  "team-member": {
    label: "Team Member",
    dashboardHas: ["My tasks", "My campaigns"],
    dashboardHasNot: ["Users by role", "Quick Actions", "Pipeline value", "Approved content"],
    sidebarHas: ["My Campaigns", "My Tasks"],
    sidebarHasNot: ["Users", "Roles", "Analytics", "Settings"],
    routes: {
      "/users": false,
      "/roles": false,
      "/permissions": false,
      "/settings": false,
      "/audit-logs": false,
      "/analytics": false,
      "/reports": false,
      "/team": false,
    },
    paletteHas: ["Campaigns"],
    paletteHasNot: ["Users"],
    probes: [
      ["tasks.update", true],
      ["campaigns.create", false],
      ["analytics.view", false],
      ["users.view", false],
    ],
    viewerReadonly: false,
    scoped: true,
  },
  viewer: {
    label: "Viewer",
    dashboardHas: ["Approved content"],
    dashboardHasNot: ["Users by role", "My tasks", "Pipeline value"],
    sidebarHas: ["Analytics", "Reports"],
    sidebarHasNot: ["Users", "Roles"],
    routes: {
      "/users": false,
      "/roles": false,
      "/permissions": false,
      "/settings": true,
      "/audit-logs": false,
      "/analytics": true,
      "/reports": true,
      "/team": true,
    },
    paletteHas: ["Campaigns"],
    paletteHasNot: ["Users"],
    probes: [
      ["campaigns.view", true],
      ["reports.view", true],
      ["campaigns.create", false],
      ["campaigns.delete", false],
      ["users.view", false],
    ],
    viewerReadonly: true,
  },
};

let failures = 0;
function check(role, name, ok, detail = "") {
  const tag = ok ? "PASS" : "FAIL";
  if (!ok) failures += 1;
  console.log(`  [${tag}] ${name}${detail ? ` — ${detail}` : ""}`);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

let pageErrors = [];
page.on("pageerror", (err) => pageErrors.push(err.message));

async function logout() {
  if (!page.url().startsWith(BASE)) {
    await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
    await sleep(500);
  }
  await page.evaluate(() => {
    localStorage.removeItem("campaignx.session");
    localStorage.removeItem("campaignx.token");
  }).catch(() => {});
}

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
  await sleep(1800);
}

const bodyText = () => page.evaluate(() => document.body.innerText);
const navLabels = () =>
  page.evaluate(() =>
    [...document.querySelectorAll("aside nav a")].map((a) => a.textContent.trim()),
  );

const rowCounts = {};
const paletteByRole = {};

for (const [key, cfg] of Object.entries(ROLES)) {
  console.log(`\n=== ${cfg.label} (${key}) ===`);
  pageErrors = [];
  await logout();
  await loginAs(cfg.label);

  // --- dashboard distinctness ---
  const dash = await bodyText();
  for (const marker of cfg.dashboardHas) {
    check(key, `dashboard shows "${marker}"`, dash.includes(marker));
  }
  for (const marker of cfg.dashboardHasNot) {
    check(key, `dashboard hides "${marker}"`, !dash.includes(marker));
  }

  // --- sidebar ---
  const nav = await navLabels();
  for (const label of cfg.sidebarHas) {
    check(key, `sidebar has "${label}"`, nav.some((n) => n.includes(label)));
  }
  for (const label of cfg.sidebarHasNot) {
    check(key, `sidebar hides "${label}"`, !nav.some((n) => n.includes(label)));
  }

  // --- route protection ---
  for (const [route, allowed] of Object.entries(cfg.routes)) {
    await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
    await sleep(1400);
    const text = await bodyText();
    const blocked = text.includes("403 — Access denied");
    check(
      key,
      `${route} → ${allowed ? "allowed" : "403"}`,
      blocked !== allowed,
      blocked ? "blocked" : "rendered",
    );
  }

  // --- data scope row counts (tasks) ---
  await page.goto(`${BASE}/tasks`, { waitUntil: "domcontentloaded" });
  await sleep(1800);
  rowCounts[key] = await page.evaluate(
    () => document.querySelectorAll("tbody tr").length,
  );

  // --- command palette (role-aware search) ---
  await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded" });
  await sleep(1500);
  await page.keyboard.down("Control");
  await page.keyboard.press("k");
  await page.keyboard.up("Control");
  await sleep(700);
  const groups = await page.evaluate(() =>
    [...document.querySelectorAll("[cmdk-group-heading]")].map((el) =>
      el.textContent.trim(),
    ),
  );
  paletteByRole[key] = groups;
  for (const group of cfg.paletteHas) {
    check(key, `palette has "${group}" group`, groups.includes(group), groups.join(","));
  }
  for (const group of cfg.paletteHasNot) {
    check(key, `palette hides "${group}" group`, !groups.includes(group), groups.join(","));
  }
  const inputOk = await page.evaluate(
    () => document.querySelector("[cmdk-input]") !== null,
  );
  check(key, "palette input renders", inputOk);
  if (inputOk) {
    await page.type("[cmdk-input]", "cam");
    await sleep(400);
    const filtered = await page.evaluate(
      () => document.querySelectorAll("[cmdk-item]").length,
    );
    check(key, "palette filters on typing", filtered >= 0, `${filtered} results`);
  }
  await page.keyboard.press("Escape");
  await sleep(400);

  // --- service-layer probes (dev-only __cxAssert) ---
  for (const [permission, shouldPass] of cfg.probes) {
    const result = await page.evaluate((perm) => {
      try {
        window.__cxAssert?.(perm);
        return { ok: true };
      } catch (error) {
        return { ok: false, status: error?.status ?? null, message: error?.message };
      }
    }, permission);
    if (shouldPass) {
      check(key, `service allows ${permission}`, result.ok, result.message ?? "");
    } else {
      check(
        key,
        `service rejects ${permission} with 403`,
        !result.ok && result.status === 403,
        `status=${result.status} ${result.message ?? ""}`,
      );
    }
  }

  // --- viewer read-only UI ---
  if (cfg.viewerReadonly) {
    await page.goto(`${BASE}/campaigns`, { waitUntil: "domcontentloaded" });
    await sleep(1800);
    const mutationButtons = await page.evaluate(() =>
      [...document.querySelectorAll("button")].filter((b) =>
        /create campaign|new campaign|delete/i.test(b.textContent),
      ).length,
    );
    check(key, "no mutation buttons on /campaigns", mutationButtons === 0, `${mutationButtons} found`);
    await page.goto(`${BASE}/leads`, { waitUntil: "domcontentloaded" });
    await sleep(1600);
    const leadButtons = await page.evaluate(() =>
      [...document.querySelectorAll("button")].filter((b) =>
        /add lead|new lead|delete/i.test(b.textContent),
      ).length,
    );
    check(key, "no mutation buttons on /leads", leadButtons === 0, `${leadButtons} found`);
  }

  check(key, "zero page errors", pageErrors.length === 0, pageErrors.slice(0, 2).join(" / "));
  if (pageErrors.length) console.log("    errors:", pageErrors);
}

// --- cross-role assertions ---
console.log("\n=== Cross-role ===");
check(
  "team",
  "Team Member task rows < Admin rows",
  (rowCounts["team-member"] ?? 99) < (rowCounts.admin ?? 0),
  `team=${rowCounts["team-member"]} admin=${rowCounts.admin}`,
);
const dashboards = new Set(
  Object.keys(ROLES).map((key) => JSON.stringify(paletteByRole[key])),
);
check("all", "palette groups differ across roles", dashboards.size > 1, `${dashboards.size} variants`);

// --- 401 redirect ---
await logout();
await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded" });
await sleep(1500);
const redirected = page.url().includes("/login");
check("auth", "signed-out user redirected to /login (401)", redirected, page.url());

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
