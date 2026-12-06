// Coupang search can return unrelated inventory even for an exact keyword.
// Match concrete product words in the title; category labels from our own UI
// are not evidence that a returned item belongs to that category.
const CATEGORY_PRODUCT_TERMS: Record<string, readonly string[]> = {
  thermometer: ["체온계"],
  "nasal-aspirator": ["콧물흡입기", "콧물흡인기", "코흡인기", "석션기"],
  humidifier: ["가습기"],
  stroller: ["유모차"],
  "car-seat": ["카시트"],
  "baby-carrier": ["아기띠", "힙시트"],
  "balance-bike": ["밸런스바이크", "밸런스자전거"],
  "baby-food-tool": ["이유식용기", "이유식스푼", "이유식보관", "이유식큐브", "이유식식기", "흡착식판", "흡착볼", "이유식냄비", "이유식도마"],
  "baby-bottle": ["젖병", "젖꼭지"],
  diaper: ["기저귀"],
  "baby-wipes": ["유아물티슈", "아기물티슈", "베이비물티슈", "신생아물티슈"],
  "newborn-item": ["가제손수건", "거즈손수건", "배냇저고리", "속싸개", "면봉", "초점책", "아기욕조", "아기방수요", "신생아내의", "신생아손톱깎이"],
  "daycare-item": ["낮잠이불", "고리수건", "네임스티커", "네임스탬프", "어린이집파우치", "어린이집준비물방수"],
  "baby-bath": ["아기욕조", "유아욕조", "신생아욕조", "유아목욕", "아기목욕"],
  "baby-detergent": ["아기세제", "유아세제", "유아세탁세제", "아기세탁세제", "신생아세제"],
  "sleeping-item": ["수면조끼", "아기침대시트", "피티드시트"],
  "oral-care": ["유아칫솔", "아기칫솔", "유아치약", "아기치약", "손가락칫솔"],
  "potty-training": ["유아변기", "아기변기", "변기커버", "배변훈련변기"],
  "safety-item": ["안전문", "모서리보호대", "서랍잠금", "콘센트안전커버", "문끼임방지"],
  "development-toy": ["발달완구", "소근육장난감", "발달놀이용품", "원목퍼즐", "감각놀이", "스태킹장난감", "비지보드", "초점책"],
};

const GENERIC_MODIFIERS = new Set([
  "아기", "아이", "유아", "영아", "영유아", "유아용", "아기용", "어린이", "어린이용",
  "신생아", "출산", "어린이집", "추천", "인기", "편한", "휴대용", "프리미엄",
  "접이식", "세트", "국산", "정품", "용품", "준비물", "육아용품", "상품",
]);

export function normalizeCoupangProductTitle(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function concreteWords(keyword: string) {
  return keyword
    .normalize("NFKC")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length >= 2 && !GENERIC_MODIFIERS.has(word) && !/^\d+(?:ml|kg|cm|개|p)?$/.test(word));
}

export function isRelevantCoupangProduct(
  title: string,
  categorySlug: string,
  guideKeywords: readonly string[] = [],
) {
  const normalizedTitle = normalizeCoupangProductTitle(title);
  if (!normalizedTitle) return false;

  if (guideKeywords.length) {
    return guideKeywords.some((keyword) => {
      const words = concreteWords(keyword);
      return words.length > 0 && words.every((word) => normalizedTitle.includes(word));
    });
  }

  return (CATEGORY_PRODUCT_TERMS[categorySlug] ?? []).some((word) => normalizedTitle.includes(word));
}

export function isCoupangPartnerUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      (url.hostname === "coupa.ng" || url.hostname === "coupang.com" || url.hostname.endsWith(".coupang.com"));
  } catch {
    return false;
  }
}

export function selectRelevantCoupangProducts<T extends {
  productId: number | string;
  productName: string;
  productUrl: string;
}>(
  products: readonly T[],
  categorySlug: string,
  guideKeywords: readonly string[] | undefined,
  limit: number,
): T[] {
  const matched: T[] = [];
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  for (const product of products) {
    if (matched.length >= limit) break;

    const id = String(product.productId);
    const title = normalizeCoupangProductTitle(product.productName);
    if (seenIds.has(id) || seenTitles.has(title) || !isCoupangPartnerUrl(product.productUrl)) continue;
    if (!isRelevantCoupangProduct(product.productName, categorySlug, guideKeywords)) continue;

    seenIds.add(id);
    seenTitles.add(title);
    matched.push(product);
  }
  return matched;
}
