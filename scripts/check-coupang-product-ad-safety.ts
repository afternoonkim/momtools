import assert from "node:assert/strict";
import { isCoupangPartnerUrl, isRelevantCoupangProduct, selectRelevantCoupangProducts } from "../lib/coupang-product-relevance";

async function main() {
  process.env.NEXT_PUBLIC_COUPANG_PARTNERS_ENABLED = "true";
  process.env.NEXT_PUBLIC_COUPANG_PARTNERS_BANNER_ENABLED = "true";
  const { shouldShowCoupangProductAds, shouldShowGlobalCoupangPartnersAd } = await import("../lib/coupang-partners");

  for (const path of [
    "/health/baby-fever?from=search", "/qna/health/baby-fever-38/#result", "/qna/growth/example",
    "/family-health-qna", "/family-health-qna/medicine/example",
    "/tools/vaccine-schedule", "/cal/vaccine-schedule", "/tools/infant-checkup",
    "/tools/growth-percentile", "/cal/growth-percentile",
    "/tools/birth-support-calculator/11-seoul", "/policy/birth-support-calculator", "/policy/example/benefit",
    "/info/family-finance", "/info/childcare-portal/hourly-care", "/info/newborn",
    "/checklists/newborn", "/checklists/newborn-prep", "/monthly-guide/0-month", "/moonlight-hospitals",
    "/parenting-products/newborn-baby-pillow-safe-sleep-flat-surface-guide",
    "/parenting-products/crib-bumper-guard-safe-sleep-empty-crib-guide",
    "/parenting-products/baby-reflux-wedge-pillow-incline-sleep-use-guide",
    "/parenting-products/car-seat-infant-insert-aftermarket-manufacturer-guide",
    "/parenting-products/car-seat-harness-cover-neck-pillow-aftermarket-guide",
    "/en/checklists/daycare", "/parenting-products",
  ]) {
    assert.equal(shouldShowCoupangProductAds(path), false, "product ads excluded: " + path);
    assert.equal(shouldShowGlobalCoupangPartnersAd(path), false, "global banner excluded: " + path);
  }

  for (const path of ["/checklists/birth", "/checklists/daycare/", "/baby-food/early"]) {
    assert.equal(shouldShowCoupangProductAds(path), true, "eligible product ads: " + path);
    assert.equal(shouldShowGlobalCoupangPartnersAd(path), true, "eligible banner: " + path);
  }
  const eligibleGuide = "/parenting-products/baby-clothes-dresser-storage-tipover-drawer-lock-anchor-guide";
  assert.equal(shouldShowCoupangProductAds(eligibleGuide), true);
  assert.equal(shouldShowGlobalCoupangPartnersAd(eligibleGuide), false);

  for (const title of ["보쉬 충전 임팩 전동드릴", "에센스 커버 팩트", "가그린 구강청결제", "키친아트 프라이팬", "패브릭 소파"]) {
    assert.equal(isRelevantCoupangProduct(title, "thermometer"), false, title);
  }
  assert.equal(isRelevantCoupangProduct("칠레산 블루베리", "development-toy"), false);
  assert.equal(isRelevantCoupangProduct("디지털 귀 체온계 케이스 포함", "thermometer"), true);
  assert.equal(isRelevantCoupangProduct("측정 구강청결제", "unknown"), false);
  assert.equal(isRelevantCoupangProduct("벨라블 눈금 이유식 보관 용기", "baby-food-tool"), true);
  assert.equal(isRelevantCoupangProduct("베이비 아기 옷 수납장, 5단", "newborn-item", ["아기 옷 수납장"]), true);
  assert.equal(isRelevantCoupangProduct("폭 넓은 서랍장 5단", "newborn-item", ["아기 옷 수납장"]), false);
  assert.equal(isRelevantCoupangProduct("전동 장난감 포함 휴대용 유모차", "stroller", ["휴대용 유모차 가방"]), false);
  assert.equal(isRelevantCoupangProduct("어린이집 낮잠이불 일체형", "daycare-item"), true);
  assert.equal(isRelevantCoupangProduct("신생아 유아용 인기 상품", "newborn-item", ["신생아 인기 상품"]), false);

  for (const url of ["https://link.coupang.com/a/test", "https://coupa.ng/test", "https://www.coupang.com/vp/test"]) {
    assert.equal(isCoupangPartnerUrl(url), true, url);
  }
  for (const url of ["javascript:alert(1)", "https://coupang.com.example/a/test", "https://coupang.com@example.invalid", "https://me@link.coupang.com/a/test", "http://www.coupang.com/vp/test"]) {
    assert.equal(isCoupangPartnerUrl(url), false, url);
  }

  const product = (productId: number | string, productName: string, productUrl = "https://link.coupang.com/a/test") => (
    { productId, productName, productUrl }
  );
  const rows = [
    product(1, "전동드릴"),
    product(2, "귀 체온계"),
    product("2", "비접촉 체온계"),
    product(3, "귀체온계"),
    product(4, "전자 체온계", "https://example.invalid"),
    product(5, "아기 체온계"),
    product(6, "비접촉식 체온계"),
    product(7, "유아 디지털 체온계"),
  ];
  assert.deepEqual(selectRelevantCoupangProducts(rows, "thermometer", undefined, 3).map(({ productId }) => productId), [2, 5, 6]);
  assert.deepEqual(selectRelevantCoupangProducts([rows[0]], "thermometer", undefined, 3), []);
  console.log("Coupang: safety routes, eligible placements, relevance, links, deduplication, card cap passed.");
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
