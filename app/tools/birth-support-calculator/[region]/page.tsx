import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentUpdateNote from "@/components/common/ContentUpdateNote";
import { buildCanonical, getPageDates } from "@/lib/content-meta";
import {
  birthSupportRegions,
  calculateBirthSupport,
  formatWon,
  type BirthSupportRegion,
} from "@/data/birthSupportCalculator";
import BirthSupportCalculatorClient from "../BirthSupportCalculatorClient";

const pageDates = getPageDates("/tools/birth-support-calculator");

type RouteParams = { region: string };

export async function generateStaticParams(): Promise<RouteParams[]> {
  return birthSupportRegions.map((region) => ({ region: region.regionCode }));
}

function findRegion(regionCode: string): BirthSupportRegion | undefined {
  return birthSupportRegions.find((region) => region.regionCode === regionCode);
}

/**
 * 시도/시군구를 기준으로 사용자 검색에서 자주 쓰이는 지역명 후보를 만듭니다.
 * 예) "충청북도 청주시" → ["청주시", "청주", "충청북도 청주시", "충북 청주시", "충북 청주"]
 */
function buildRegionAliases(region: BirthSupportRegion): string[] {
  const sido = region.sido.trim();
  const sigungu = region.sigungu.trim();

  // 광역시도 짧은 이름 (예: "충청북도" → "충북")
  const sidoShort = sido
    .replace("특별자치도", "")
    .replace("특별자치시", "")
    .replace("광역시", "")
    .replace("특별시", "")
    .replace(/도$/, "")
    .replace(/시$/, "")
    .trim();

  // 시군구 짧은 이름 (예: "청주시" → "청주")
  const sigunguShort =
    sigungu === "전체"
      ? ""
      : sigungu.replace(/(시|군|구)$/, "").trim();

  const aliases = new Set<string>();

  if (sigungu && sigungu !== "전체") {
    aliases.add(sigungu);
    if (sigunguShort) aliases.add(sigunguShort);
    aliases.add(`${sido} ${sigungu}`);
    aliases.add(`${sidoShort} ${sigungu}`);
    if (sigunguShort) aliases.add(`${sidoShort} ${sigunguShort}`);
  } else {
    aliases.add(sido);
    if (sidoShort) aliases.add(sidoShort);
  }

  return Array.from(aliases).filter(Boolean);
}

function getRegionDisplayName(region: BirthSupportRegion): string {
  if (!region.sigungu || region.sigungu === "전체") return region.sido;
  return `${region.sido} ${region.sigungu}`.trim();
}

function getRegionShortName(region: BirthSupportRegion): string {
  if (!region.sigungu || region.sigungu === "전체") {
    return region.sido
      .replace("특별자치도", "")
      .replace("특별자치시", "")
      .replace("광역시", "")
      .replace("특별시", "")
      .trim() || region.sido;
  }
  return region.sigungu;
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { region: regionCode } = await params;
  const region = findRegion(regionCode);
  if (!region) return {};

  const aliases = buildRegionAliases(region);
  const displayName = getRegionDisplayName(region);
  const shortName = getRegionShortName(region);
  const result = calculateBirthSupport(region.regionCode, "first");
  const secondResult = calculateBirthSupport(region.regionCode, "second");

  // 가장 많이 검색되는 표현을 메타 타이틀 앞쪽에 배치
  // 예) "청주 출산지원금 2026 첫째 둘째 예상 금액 | MomTools"
  const title = `${shortName} 출산지원금 2026 첫째 둘째 예상 금액 | MomTools`;
  const description =
    `${displayName} 출산지원금을 첫만남이용권, 부모급여, 아동수당, 지자체 출산지원금을 먼저 합산해 ` +
    `첫째 ${result.formattedTotal}, 둘째 ${secondResult.formattedTotal}의 여러 해 비교액을 확인할 수 있어요. ` +
    `${shortName} 출산지원금 신청 조건과 지급 방식까지 한 번에 살펴보세요.`;

  const keywords = Array.from(
    new Set<string>([
      ...aliases.map((alias) => `${alias} 출산지원금`),
      ...aliases.map((alias) => `${alias} 출산축하금`),
      ...aliases.map((alias) => `${alias} 출산장려금`),
      `${shortName} 출산지원금 2026`,
      `${shortName} 출산지원금 첫째`,
      `${shortName} 출산지원금 둘째`,
      `${shortName} 출산지원금 셋째`,
      `${shortName} 첫만남이용권`,
      `${shortName} 부모급여`,
      `${shortName} 아동수당`,
      "출산지원금 계산기",
      "지역별 출산지원금",
      "2026 출산지원금",
    ]),
  ).slice(0, 25);

  const canonicalPath = `/tools/birth-support-calculator/${region.regionCode}`;

  return {
    title,
    description,
    keywords,
    alternates: { canonical: buildCanonical(canonicalPath) },
    openGraph: {
      title,
      description,
      url: buildCanonical(canonicalPath),
      siteName: "MomTools",
      locale: "ko_KR",
      type: "article",
      publishedTime: pageDates.published,
      modifiedTime: region.updatedAt ?? pageDates.updated,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function RegionalBirthSupportCalculatorPage({ params }: { params: Promise<RouteParams> }) {
  const { region: regionCode } = await params;
  const region = findRegion(regionCode);
  if (!region) notFound();

  const displayName = getRegionDisplayName(region);
  const shortName = getRegionShortName(region);
  const firstResult = calculateBirthSupport(region.regionCode, "first");
  const secondResult = calculateBirthSupport(region.regionCode, "second");
  const thirdResult = calculateBirthSupport(region.regionCode, "third");
  const fourthResult = calculateBirthSupport(region.regionCode, "fourthPlus");

  const localBenefits = region.benefits.filter((benefit) => benefit.isLocalSupport);
  const sameLocalAmountAcrossBirthOrders = [secondResult, thirdResult, fourthResult]
    .every((result) => result.localSupportAmount === firstResult.localSupportAmount);
  const isCheongju = region.regionCode === "chungbuk-cheongju";
  const residenceAnswer = isCheongju
    ? "충북 출산육아수당은 부모 중 한 명과 아동이 충북에 함께 주민등록을 두고 계속 거주하는지가 중요해요. 다른 시·도에서 전입했다면 전입일에 따라 지급액이 달라질 수 있으니 주소지 읍·면·동 행정복지센터에 확인하세요."
    : "지원 항목마다 출생일·출생신고일·신청일 중 어느 날을 기준으로 주소나 거주기간을 보는지가 달라요. 위의 거주조건을 확인하고, 최근 전입했다면 전입일과 출생일을 가지고 관할 주민센터에 문의하세요.";
  const applicationAnswer = isCheongju
    ? "전국 공통 지원은 출생신고 후 정부24 행복출산에서 확인하세요. 충북 출산육아수당은 충북 가치자람 또는 아동 주소지 읍·면·동 행정복지센터에서 별도로 신청할 수 있어요. 전입신고만으로 자동 신청되지 않습니다."
    : "출생신고 후 정부24 행복출산에서 전국 공통 지원을 확인할 수 있어요. 지자체 지원은 별도 신청이 필요할 수 있으니 위의 항목별 신청방법과 신청기간을 먼저 확인하세요.";
  const pageUrl = buildCanonical(`/tools/birth-support-calculator/${region.regionCode}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "GovernmentService",
        "@id": `${pageUrl}#service`,
        name: `${displayName} 출산지원금`,
        description: `${displayName}에서 출생한 아이 가정에 지급되는 출산지원금, 출산축하금, 출산장려금, 다자녀지원금 정보입니다.`,
        serviceType: "출산지원금",
        provider: {
          "@type": "GovernmentOrganization",
          name: displayName,
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: displayName,
        },
        audience: {
          "@type": "Audience",
          audienceType: "출산 가정",
        },
        url: pageUrl,
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: `${shortName} 출산지원금은 첫째와 둘째 얼마인가요?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${displayName} 출산지원금을 전국 공통 지원과 합산하면 첫째 ${firstResult.formattedTotal}, 둘째 ${secondResult.formattedTotal} 예상 금액으로 확인할 수 있습니다.`,
            },
          },
          {
            "@type": "Question",
            name: `${shortName} 출산지원금 셋째와 넷째 이상 금액은 어떻게 되나요?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${displayName} 셋째 ${thirdResult.formattedTotal}, 넷째 이상 ${fourthResult.formattedTotal} 예상 금액을 한 번에 확인할 수 있습니다.`,
            },
          },
          {
            "@type": "Question",
            name: `${shortName} 출산지원금은 어떻게 신청하나요?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: applicationAnswer,
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "홈", item: buildCanonical("/") },
          { "@type": "ListItem", position: 2, name: "육아 계산기", item: buildCanonical("/tools") },
          { "@type": "ListItem", position: 3, name: "출산지원금 계산기", item: buildCanonical("/tools/birth-support-calculator") },
          { "@type": "ListItem", position: 4, name: `${displayName} 출산지원금`, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className="mt-page">
      <div className="mt-container-narrow space-y-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500" aria-label="breadcrumb">
          <Link href="/" className="hover:text-amber-700">홈</Link>
          <span>/</span>
          <Link href="/tools" className="hover:text-amber-700">육아 계산기</Link>
          <span>/</span>
          <Link href="/tools/birth-support-calculator" className="hover:text-amber-700">출산지원금 계산기</Link>
          <span>/</span>
          <span>{displayName}</span>
        </nav>

        <section className="mt-card p-8 md:p-10">
          <span className="mt-badge">{region.sido} 출산지원금</span>
          <h1 className="mt-title-xl mt-5">{shortName} 출산지원금 2026 첫째·둘째·셋째 얼마 받을 수 있나요?</h1>
          <p className="mt-text-main mt-4">
            출생 순위를 선택하면 전국 공통 지원금과 {shortName} 지자체 지원금을 참고용으로 합산해 보여드려요.
          </p>
        </section>

        <BirthSupportCalculatorClient
          initialRegionCode={region.regionCode}
          initialBirthOrder="first"
        />

        <section aria-label="출생 순위별 장기 지원액 비교">
          <h2 className="mt-title-md">출생 순위별로 여러 해의 지원 기준액 비교</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            지금 받는 금액이 아니라 전국 공통 지원과 지역 지원의 등록액을 합한 비교값입니다.
            {sameLocalAmountAcrossBirthOrders
              ? " 계산에 포함된 지역 지원액은 출생 순위별로 같아요."
              : " 계산에 포함된 지역 지원액은 출생 순위에 따라 달라요."}
          </p>
          {isCheongju ? (
            <p className="mt-2 text-sm leading-7 text-slate-600">
              충북 출산육아수당은 출생 순위와 무관하게 아동 1인당 총 1,000만 원(요건 충족 시)입니다.
              2024년 이후 출생아는 1~6세에 나눠 받고, 계산기에서 첫째와 둘째 이상 금액이 다른 것은 전국 공통 첫만남이용권 때문이에요.
            </p>
          ) : null}
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {[firstResult, secondResult, thirdResult, fourthResult].map((result) => (
              <article key={result.birthOrder} className="mt-card p-6">
                <h3 className="text-sm font-semibold text-amber-600">{result.birthOrderLabel} 비교액</h3>
                <p className="mt-3 text-2xl font-black text-slate-900">{result.formattedTotal}</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  전국 공통 {result.formattedCommonSupport} · 계산에 포함된 지역 지원 {result.formattedLocalSupport}
                </p>
              </article>
            ))}
          </div>
        </section>

        <ContentUpdateNote
          publishedOn={pageDates.published}
          updatedOn={region.updatedAt ?? pageDates.updated}
          note={`${displayName} 출산지원금은 ${region.sourceName ?? "아이사랑 출산지원금 게시판"}을 기준으로 보여드려요. 신청 직전엔 관할 주민센터에서 최신 금액·조건을 다시 확인해 주세요.`}
        />

        {localBenefits.length > 0 ? (
          <details className="mt-section-details">
            <summary className="mt-section-summary"><span>{shortName} 지자체 지원 항목 자세히 보기</span><span className="text-xs font-bold text-amber-700">열기</span></summary>
            <section className="mt-detail-body">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">{shortName} 지자체 지원 항목</div>
            <h2 className="mt-title-md mt-3">{displayName} 출산지원금 항목별 자세히 보기</h2>
            <a href={region.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-chip-link mt-3">
              {region.sourceName} 보기
            </a>
            <div className="mt-5 space-y-4">
              {localBenefits.map((benefit) => (
                <article key={benefit.id} className="rounded-3xl border border-amber-100 bg-amber-50/40 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-700">{benefit.category}</span>
                    <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-slate-500">{benefit.paymentType}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{benefit.name}</h3>
                  <div className="mt-3 grid gap-2 text-sm leading-7 text-slate-700 md:grid-cols-2">
                    <div>
                      <b className="text-slate-900">금액</b>: {benefit.displayValue || formatWon(benefit.amountByBirthOrder.first)}
                    </div>
                    <div>
                      <b className="text-slate-900">언제 신청하나요?</b>: {benefit.applicationPeriod}
                    </div>
                    <div>
                      <b className="text-slate-900">어디서 신청하나요?</b>: {benefit.applicationMethod}
                    </div>
                    <div>
                      <b className="text-slate-900">문의</b>: {benefit.contact}
                    </div>
                  </div>
                  {benefit.note ? <p className="mt-3 text-sm leading-7 text-slate-600">{benefit.note}</p> : null}
                  {benefit.residenceCondition ? (
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      <b className="text-slate-800">거주조건</b>: {benefit.residenceCondition}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
            </section>
          </details>
        ) : null}

        <details className="mt-section-details">
          <summary className="mt-section-summary"><span>{shortName} 출산지원금 신청 전 자주 묻는 질문</span><span className="text-xs font-bold text-amber-700">열기</span></summary>
          <section className="mt-detail-body">
          <h2 className="sr-only">{shortName} 출산지원금 신청 전 자주 묻는 질문</h2>
          <div className="mt-5 space-y-4">
            <article className="rounded-3xl border border-slate-100 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">{shortName} 출산지원금은 어떻게 신청하나요?</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
                {applicationAnswer}
              </p>
            </article>
            <article className="rounded-3xl border border-slate-100 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">전입한 지 얼마 안 됐는데 {shortName} 출산지원금을 받을 수 있나요?</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
                {residenceAnswer}
              </p>
            </article>
            <article className="rounded-3xl border border-slate-100 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">{shortName} 출산지원금은 일시금인가요, 분할 지급인가요?</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
                항목에 따라 일시금, 분할 지급, 지역화폐, 선불카드, 출산축하용품 등 지급 방식이 다양합니다.
                계산 결과 카드 옆 “지급방식” 표시와 항목별 안내 문구에서 우리 가정에 맞는 방식인지 확인해 보세요.
              </p>
            </article>
          </div>
          </section>
        </details>

        <section className="mt-card-soft p-6 md:p-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">함께 확인하기</div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Link href="/tools/birth-support-calculator" className="mt-list-card">
              <div className="font-semibold text-slate-800">출산지원금 계산기 전체</div>
              <div className="mt-2 text-sm text-slate-500">다른 지역과 비교해 보거나 출생 순위를 다시 선택해 보세요.</div>
            </Link>
            <Link href="/policy/local-check" className="mt-list-card">
              <div className="font-semibold text-slate-800">지역별 출산지원금 안내</div>
              <div className="mt-2 text-sm text-slate-500">우리 시·도 단위에서 챙겨야 할 출산지원금 흐름을 한자리에서 살펴볼 수 있어요.</div>
            </Link>
            <Link href="/policy/pregnancy-birth/first-encounter-voucher-data" className="mt-list-card">
              <div className="font-semibold text-slate-800">첫만남이용권</div>
              <div className="mt-2 text-sm text-slate-500">전국 공통 바우처 금액과 사용 기한을 자세히 볼 수 있어요.</div>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
