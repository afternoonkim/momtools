import assert from "node:assert/strict";
import {
  getKoreanNameBySlug, meaningPureKoreanNames, nameThemes,
  readNameFilters, relatedNameMeanings, searchNameMeanings,
} from "../data/koreanNames";

const names = meaningPureKoreanNames;
assert.equal(names.length, 130);
for (const key of ["name", "slug", "meaning", "description"] as const) {
  assert.equal(new Set(names.map((item) => item[key])).size, names.length, `Duplicate name ${key}`);
}
for (const name of names) {
  assert.match(name.slug, /^[a-z]+(?:-[a-z]+)*$/);
  assert.ok(nameThemes.includes(name.theme));
  assert.equal(getKoreanNameBySlug(name.slug), name);
  assert.equal(getKoreanNameBySlug(encodeURIComponent(name.name)), name);
  assert.ok(name.description.length > 32);
  if (name.wordSource) {
    assert.ok(name.wordSource.note.trim());
    assert.match(new URL(name.wordSource.url).hostname, /(?:^|\.)korean\.go\.kr$/);
  }
  for (const related of relatedNameMeanings(name)) {
    assert.notEqual(name.slug, related.slug);
    assert.ok(names.includes(related));
  }
}
assert.equal(getKoreanNameBySlug("%"), undefined);
assert.equal(getKoreanNameBySlug("unknown-name"), undefined);

const search = (params?: Parameters<typeof readNameFilters>[0]) => searchNameMeanings(readNameFilters(params));
assert.equal(search().length, 130);
assert.equal(search({ q: " 이든 이름 뜻 " })[0]?.slug, "ideun");
assert.equal(search({ q: "혜윰" })[0]?.slug, "hyeyum");
assert.equal(search({ q: "온새미로 이름 뜻", length: "4" })[0]?.slug, "onsaemiro");
assert.equal(search({ q: "ㄷㅇ" }).some((item) => item.slug === "daon"), true);
assert.equal(search({ q: "ᄃᄋ" }).some((item) => item.slug === "daon"), true);
assert.equal(search({ q: "다온".normalize("NFD") })[0]?.slug, "daon");
assert.equal(search({ q: "반짝이는 잔물결" }).some((item) => item.slug === "yunseul"), true);
assert.deepEqual(search({ initial: "ㅇ", length: "3" }).map((item) => item.slug), ["arisu"]);
assert.equal(search({ initial: "ㅎ", length: "1" }).length, 0);
assert.equal(search({ initial: "invalid", length: "9" }).length, 130);
assert.equal(search({ q: ["혜윰", "이든"] })[0]?.slug, "hyeyum");
assert.equal(search({ q: "zznotaname" }).length, 0);
console.log("130 name entries, source links, comparisons, and filters passed.");

async function checkPages() {
  const root = "http://127.0.0.1:3146";
  const path = "/baby-names/meanings";
  const canonical = `https://momtools.kr${path}`;
  const get = async (url: string, status = 200) => {
    const response = await fetch(`${root}${url}`, { redirect: "manual", signal: AbortSignal.timeout(30000) });
    assert.equal(response.status, status, url);
    return response.text();
  };
  const hub = await get(path);
  const sitemap = await get("/sitemap.xml");
  assert.ok(hub.includes("전체 이름<!-- --> 130") || /전체 이름.*130/.test(hub));
  for (let index = 0; index < names.length; index += 8) {
    await Promise.all(names.slice(index, index + 8).map(async ({ slug, name }) => {
      const html = await get(`${path}/${slug}`);
      assert.ok(hub.includes(`href="${path}/${slug}"`), `Missing hub link: ${slug}`);
      assert.ok(sitemap.includes(`<loc>${canonical}/${slug}</loc>`), `Missing from sitemap: ${slug}`);
      assert.ok(html.includes(`rel="canonical" href="${canonical}/${slug}"`), `Wrong canonical: ${slug}`);
      assert.match(html, new RegExp(`<h1[^>]*>${name}(?:<!-- -->)? 이름 뜻</h1>`), slug);
    }));
  }
  const filter = new URLSearchParams({ q: " 이든 이름 뜻 ", initial: "ㅇ", length: "2" });
  const results = await get(`${path}?${filter}`);
  assert.match(results, /<meta name="robots" content="noindex, follow"/);
  assert.ok(results.includes(`href="${path}/ideun"`));
  assert.ok(!results.includes(`href="${path}/hyeyum"`));
  assert.ok((await get(`${path}?q=zznotaname`)).includes("조건에 맞는 이름이 없어요"));
  await get(`${path}/unknown-name`, 404);
  console.log("All 130 name URLs, canonicals, sitemap links, and filtered HTML passed.");
}

if (process.argv.includes("--http")) {
  checkPages().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
