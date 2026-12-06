import assert from "node:assert/strict";
import { checkupWindows, formatCheckupDate, parseCheckupDate } from "../lib/infant-checkup-windows";

assert.equal(parseCheckupDate("2025-02-29"), null);
assert.equal(parseCheckupDate("2024-02-30"), null);
assert.equal(parseCheckupDate("24-02-29"), null);
const birth = parseCheckupDate("2024-10-31")!;
const health = checkupWindows(birth, "health");
const dental = checkupWindows(birth, "dental");
assert.deepEqual([health.length, dental.length], [8, 4]);
assert.deepEqual([formatCheckupDate(health[0].start), formatCheckupDate(health[0].end)], ["2024-11-14", "2024-12-05"]);
assert.deepEqual([formatCheckupDate(health[1].start), formatCheckupDate(health[1].end)], ["2025-02-28", "2025-05-30"]);
assert.deepEqual([formatCheckupDate(dental[0].start), formatCheckupDate(dental[0].end)], ["2026-04-30", "2027-04-29"]);
assert.equal(health.at(-1)?.age, "66~71개월");
assert.equal(dental.at(-1)?.age, "54~65개월");
console.log("Infant checkup: validated newborn dates, month-end, and health/dental windows.");
