import assert from "node:assert/strict";

const base = new URL(process.env.MOMTOOLS_SMOKE_URL || "http://127.0.0.1:3146");
assert(["127.0.0.1", "localhost"].includes(base.hostname), "Run against a local build, not production");

const publicRoutes = [
  "/", "/en", "/tools/baby-age", "/tools/vaccine-schedule", "/checklists/daycare",
  "/parenting-products",
  "/parenting-products/baby-clothes-dresser-storage-tipover-drawer-lock-anchor-guide",
  "/parenting-products/folding-vs-roll-baby-play-mat-guide",
  "/baby-food", "/baby-food/toddler-meals", "/info/train-with-toddler", "/tools/infant-checkup",
  "/info/newborn", "/checklists/newborn", "/checklists/birth", "/tools/birth-support-calculator/chungbuk-cheongju", "/qna", "/qna/health/cold-hands-feet", "/family-health-qna", "/contact", "/privacy", "/en/privacy", "/rss.xml", "/sitemap.xml",
];
const retiredPages = [
  "/login", "/auth/after-login", "/my", "/child", "/child/new",
  "/child/example/pregnancy/timeline", "/family", "/feelings", "/records",
  "/development-check", "/vaccine-check", "/weaning-record", "/feedback",
];
const retiredApis = [
  "/api/auth/kakao", "/api/auth/callback/kakao", "/api/auth/logout", "/api/auth/me",
  "/api/children", "/api/children/example/vaccinations",
  "/api/family/invite-code", "/api/family/join", "/api/feelings/context",
  "/api/feelings/records", "/api/feedback",
];

async function read(path, method = "GET") {
  return fetch(new URL(path, base), {
    method, redirect: "manual", signal: AbortSignal.timeout(25_000),
    headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1" },
  });
}

for (const path of publicRoutes) {
  const res = await read(path);
  assert.equal(res.status, 200, path);
  const body = await res.text();
  assert(!/href="\/(login|my|child|family|feelings|records|feedback|development-check|vaccine-check|weaning-record)(?:["/?]|$)/.test(body), path);
  if (path === "/") assert(!/href="\/en(?:["/?#])/.test(body), "English menu must not advertise excluded routes");
  if (path === "/sitemap.xml") {
    assert(!/<loc>https:\/\/momtools\.kr\/en(?:[</])/.test(body), "English routes excluded from public sitemap");
    for (const slug of ["/tools/infant-checkup", "/baby-food/toddler-meals", "/info/train-with-toddler"]) {
      assert(body.includes(`<loc>https://momtools.kr${slug}</loc>`), slug);
    }
  }
  if (path === "/checklists/newborn") assert(!body.includes("계절에 맞는 얇은 담요"), "Unsafe sleep item must not remain");
  if (path === "/qna/health/cold-hands-feet") {
    assert(body.includes("119"), "Urgent response shown on reviewed Q&A");
    assert(!body.includes("건가요 때문에"), "Malformed repeated intro should not render");
  }
  if (path === "/tools/infant-checkup") assert(body.includes("공단 검진·문진표 안내"), "Official checkup next step");
  if (path.startsWith("/parenting-products/")) assert(/쿠팡 파트너스|data-coupang/.test(body), path);
}
for (const path of retiredPages) {
  assert.equal((await read(path)).status, 404, path);
}
for (const path of retiredApis) {
  for (const method of ["GET", "POST"]) assert.equal((await read(path, method)).status, 404, method + " " + path);
}
console.log(`Passed: ${publicRoutes.length} public pages, ${retiredPages.length} retired pages, ${retiredApis.length * 2} retired API requests.`);
