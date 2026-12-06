// Run from the repository root with Node 22: npx --no-install tsx scripts/check-parenting-product-editorial-index.ts
// Stdout contains editorial metadata including future schedules. Save it outside public/ and do not publish it.
// This helper is read-only; npm run check:parenting-products:all remains the mandatory quality gate.
import { parentingProductGuides } from "../data/parentingProductGuides";

const publicationDays: Record<string, number> = Object.create(null);
const categories: Record<string, number> = Object.create(null);
const records = parentingProductGuides.map((g) => {
  const time = Date.parse(g.publishAt);
  if (!Number.isFinite(time)) throw new Error("Invalid schedule for " + g.slug);
  const kstDay = new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  publicationDays[kstDay] = (publicationDays[kstDay] ?? 0) + 1;
  categories[g.category] = (categories[g.category] ?? 0) + 1;
  return {
    batch: g.batch,
    slug: g.slug,
    category: g.category,
    title: g.title,
    summary: g.summary,
    keywords: g.keywords,
    productKeywords: g.coupangKeywords,
    publishAt: g.publishAt,
    status: g.status,
  };
});
let maxBatch = 0;
let latest: (typeof records)[number] | undefined;
for (const g of records) {
  const m = /^batch-(\d+)$/.exec(g.batch);
  if (!m) throw new Error("Invalid batch for " + g.slug);
  maxBatch = Math.max(maxBatch, Number(m[1]));
  if (!latest || Date.parse(g.publishAt) > Date.parse(latest.publishAt)) latest = g;
}
if (!records.length || new Set(records.map(g => g.slug)).size !== records.length) {
  throw new Error("Editorial index must have unique, nonempty guides");
}
process.stdout.write(JSON.stringify({
  schemaVersion: 1,
  timezone: "Asia/Seoul",
  count: records.length,
  nextBatch: "batch-" + String(maxBatch + 1).padStart(3, "0"),
  latestPublishAt: latest?.publishAt ?? null,
  publicationDays,
  categories,
  items: records,
}) + "\n");
