export type CoupangPartnersBannerKind = "category" | "dynamic";

export type CoupangPartnersBannerConfig = {
  kind: CoupangPartnersBannerKind;
  label: string;
  html: string;
  width: number;
  height: number;
};

const COUPANG_PARTNERS_BANNER_SIZE = {
  width: 320,
  height: 100,
} as const;

export const COUPANG_PARTNERS = {
  enabled: process.env.NEXT_PUBLIC_COUPANG_PARTNERS_ENABLED === "true",
  categoryBannerHtml:
    process.env.NEXT_PUBLIC_COUPANG_PARTNERS_CATEGORY_BANNER_HTML?.trim() ?? "",
  dynamicBannerHtml:
    process.env.NEXT_PUBLIC_COUPANG_PARTNERS_DYNAMIC_BANNER_HTML?.trim() ?? "",
  bannerEnabled:
    process.env.NEXT_PUBLIC_COUPANG_PARTNERS_BANNER_ENABLED !== "false",
  categoryBanner: {
    ...COUPANG_PARTNERS_BANNER_SIZE,
    label: "로켓 출산/유아동",
  },
  dynamicBanner: {
    ...COUPANG_PARTNERS_BANNER_SIZE,
    label: "육아용품 추천 배너",
  },
} as const;

export const COUPANG_PARTNERS_DISCLOSURE =
  "이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

export const COUPANG_PRODUCT_AD_VERSION = "2";

const GLOBAL_COUPANG_EXCLUDED_PATH_PREFIXES = [
  "/auth",
  "/cal",
  "/child",
  "/content",
  "/db-check",
  "/development-check",
  "/en",
  "/family",
  "/my",
  "/tools",
  "/parenting-products",
] as const;

const GLOBAL_COUPANG_EXCLUDED_PATHS = new Set<string>([
  "/",
  "/about",
  "/contact",
  "/faq",
  "/login",
  "/privacy",
  "/search",
  "/terms",
  "/parenting-products",
] as const);

// Keep care decisions, public services and newborn sleep guidance distraction-free.
// This applies to the shared banner as well as the product-card API and UI.
const COUPANG_GUIDANCE_ONLY_PREFIXES = [
  "/health",
  "/family-health-qna",
  "/qna/health",
  "/qna/growth",
  "/policy",
  "/tools/vaccine-schedule",
  "/cal/vaccine-schedule",
  "/tools/infant-checkup",
  "/tools/growth-percentile",
  "/cal/growth-percentile",
  "/tools/birth-support-calculator",
  "/info/family-finance",
  "/info/childcare-portal",
  "/info/newborn",
  "/baby-food/toddler-meals",
  "/info/train-with-toddler",
  "/checklists/newborn",
  "/checklists/newborn-prep",
  "/monthly-guide/0-month",
  "/moonlight-hospitals",
  "/parenting-products/newborn-baby-pillow-safe-sleep-flat-surface-guide",
  "/parenting-products/crib-bumper-guard-safe-sleep-empty-crib-guide",
  "/parenting-products/baby-reflux-wedge-pillow-incline-sleep-use-guide",
  "/parenting-products/car-seat-infant-insert-aftermarket-manufacturer-guide",
  "/parenting-products/car-seat-harness-cover-neck-pillow-aftermarket-guide",
] as const;

export function normalizeCoupangPathname(pathname: string) {
  return pathname.split(/[?#]/)[0]?.replace(/\/+$/, "") || "/";
}

function matchesPathPrefix(pathname: string, prefixes: readonly string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function isCoupangGuidanceOnlyPage(pathname: string) {
  return matchesPathPrefix(normalizeCoupangPathname(pathname), COUPANG_GUIDANCE_ONLY_PREFIXES);
}

export function shouldShowGlobalCoupangPartnersAd(pathname: string) {
  if (!COUPANG_PARTNERS.enabled || !COUPANG_PARTNERS.bannerEnabled) return false;

  const normalizedPathname = normalizeCoupangPathname(pathname);

  return !GLOBAL_COUPANG_EXCLUDED_PATHS.has(normalizedPathname) &&
    !matchesPathPrefix(normalizedPathname, GLOBAL_COUPANG_EXCLUDED_PATH_PREFIXES) &&
    !isCoupangGuidanceOnlyPage(normalizedPathname);
}


const PRODUCT_AD_EXCLUDED_PATH_PREFIXES = [
  "/auth",
  "/child",
  "/content",
  "/db-check",
  "/development-check",
  "/en",
  "/family",
  "/my",
] as const;

const PRODUCT_AD_EXCLUDED_PATHS = new Set<string>([
  "/",
  "/about",
  "/contact",
  "/faq",
  "/login",
  "/privacy",
  "/search",
  "/terms",
  "/parenting-products",
] as const);

export function shouldShowCoupangProductAds(pathname: string) {
  if (!COUPANG_PARTNERS.enabled) return false;
  const normalizedPathname = normalizeCoupangPathname(pathname);

  return !PRODUCT_AD_EXCLUDED_PATHS.has(normalizedPathname) &&
    !matchesPathPrefix(normalizedPathname, PRODUCT_AD_EXCLUDED_PATH_PREFIXES) &&
    !isCoupangGuidanceOnlyPage(normalizedPathname);
}

export function getGlobalCoupangPartnerBanners(): CoupangPartnersBannerConfig[] {
  if (!COUPANG_PARTNERS.enabled) return [];

  return [
    {
      kind: "category" as const,
      label: COUPANG_PARTNERS.categoryBanner.label,
      html: COUPANG_PARTNERS.categoryBannerHtml,
      width: COUPANG_PARTNERS.categoryBanner.width,
      height: COUPANG_PARTNERS.categoryBanner.height,
    },
    {
      kind: "dynamic" as const,
      label: COUPANG_PARTNERS.dynamicBanner.label,
      html: COUPANG_PARTNERS.dynamicBannerHtml,
      width: COUPANG_PARTNERS.dynamicBanner.width,
      height: COUPANG_PARTNERS.dynamicBanner.height,
    },
  ].filter((banner) => banner.html.length > 0);
}
