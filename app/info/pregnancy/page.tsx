import type { Metadata } from "next";
import Link from "next/link";
import PregnancyInfoClient from "./PregnancyInfoClient";
import ContentUpdateNote from "@/components/common/ContentUpdateNote";
import { buildCanonical, SITE_DATES } from "@/lib/content-meta";
import AdFitAd from "@/components/ads/AdFitAd";
import { ADFIT_UNITS } from "@/lib/adfit";

export const metadata: Metadata = {
  title: "임신 정보 | 주차별 체크포인트와 준비 가이드 | MomTools",
  description:
    "임신 초기, 중기, 후기에 꼭 확인하면 좋은 체크포인트와 생활 팁을 한눈에 정리해보세요. 진료 일정, 준비물, 생활 습관, 출산 준비 흐름까지 MomTools 임신 정보 페이지에서 확인할 수 있습니다.",
  keywords: [
    "임신 정보",
    "임신 초기 증상",
    "임신 중기 체크리스트",
    "임신 후기 준비",
    "출산 준비",
    "MomTools",
  ],
  alternates: {
    canonical: buildCanonical("/info/pregnancy"),
  },
  openGraph: {
    title: "임신 정보 | 주차별 체크포인트와 준비 가이드 | MomTools",
    description:
      "임신 초기, 중기, 후기별 체크포인트와 생활 팁을 한눈에 확인해보세요.",
    url: buildCanonical("/info/pregnancy"),
    siteName: "MomTools",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "임신 정보 | MomTools",
    description:
      "임신 초기, 중기, 후기별 체크포인트와 준비 가이드를 한눈에 확인해보세요.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PregnancyPage() {
  return (
    <div className="space-y-8">
      <PregnancyInfoClient />

      <AdFitAd {...ADFIT_UNITS.contentMedium} />

      <ContentUpdateNote publishedOn={SITE_DATES.published} updatedOn={SITE_DATES.updated} />

      <div className="mt-container-narrow space-y-8">

        <section className="mt-card p-6 md:p-8">
          <span className="mt-badge">추가 안내</span>
          <h2 className="mt-title-lg mt-4">임신 정보 페이지를 더 잘 활용하는 방법</h2>
          <div className="mt-4 space-y-4 text-sm leading-8 text-slate-600 md:text-base">
            <p>
              이 페이지의 핵심은 임신 초기, 중기, 후기 흐름을 한 번에 파악하는 데 있습니다.
              임신 시기마다 병원 진료 일정, 생활 습관, 몸의 변화, 준비해야 할 물건이 달라지기 때문에
              한 시기만 따로 보기보다 전체 흐름으로 연결해서 보는 편이 훨씬 이해하기 쉽습니다.
            </p>
            <p>
              특히 출산 준비는 막달에 몰아서 하기보다 임신 중기부터 조금씩 정리해두는 것이 좋습니다.
              출산 예정일, 입원 가방, 신생아 준비물, 보호자 일정처럼 실제 생활과 연결되는 부분까지
              같이 보면 훨씬 덜 급하게 준비할 수 있습니다.
            </p>
            <p>
              다만 이 페이지는 일반적인 참고 정보이며, 출혈, 심한 복통, 태동 변화처럼 건강 상태와 직접
              연결되는 부분은 반드시 병원과 의료진 안내를 먼저 따라야 합니다.
            </p>
          </div>
        </section>

        <section className="mt-card-soft p-6 md:p-8" aria-labelledby="birth-preparation">
          <h2 id="birth-preparation" className="text-lg font-bold text-slate-900">입원 가방과 퇴원 준비</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            먼저 분만 병원에 서류와 제공 물품을 물어보세요. 직접 챙길 물건을 입원 중 쓰는 것과 퇴원할 때 필요한 것으로 나누면 짐을 줄일 수 있어요.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <RelatedLink
              href="/checklists/birth"
              title="출산 준비 체크리스트"
              description="병원에 가져갈 서류와 가방에 넣을 물건을 확인해요."
            />
            <RelatedLink
              href="/checklists/newborn"
              title="퇴원 후 신생아 준비 체크리스트"
              description="집에 도착해 바로 쓸 수유·기저귀·위생용품을 구분해요."
            />
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            수유패드를 직접 챙길 계획이라면 <Link href="/parenting-products/disposable-vs-reusable-nursing-pads-change-wash-guide" className="font-semibold text-amber-800 underline">일회용과 다회용의 차이</Link>를 먼저 비교해 보세요.
          </p>
        </section>
      </div>
    </div>
  );
}

function RelatedLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-slate-100 bg-white p-5 transition hover:-translate-y-0.5 hover:border-amber-200"
    >
      <div className="font-semibold text-slate-800">{title}</div>
      <div className="mt-2 text-sm leading-7 text-slate-500">{description}</div>
    </Link>
  );
}
