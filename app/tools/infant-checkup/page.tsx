import type { Metadata } from "next";
import Link from "next/link";
import InfantCheckupClient from "./InfantCheckupClient";

const officialGuide = "https://www.nhis.or.kr/renewal_popup/poster/20261013_poster_longdesc_1.html";

export const metadata: Metadata = {
  title: "영유아 건강검진 시기 계산기",
  description: "생년월일로 영유아 건강검진·구강검진의 표준 시기를 확인하고, 국민건강보험공단 대상 조회와 문진표로 이어가세요.",
  alternates: { canonical: "/tools/infant-checkup" },
};

export default function InfantCheckupPage() {
  return (
    <div className="mt-page">
      <div className="mt-container-narrow space-y-5">
        <header className="mt-page-hero">
          <span className="mt-badge">검진 준비</span>
          <h1 className="mt-title-xl mt-4">다음 영유아 건강검진은 언제일까요?</h1>
          <p className="mt-text-main mt-3">공단의 표준 월령표로 날짜를 가늠해 보세요. 이 도구는 이미 받은 검진이나 개인별 예외를 반영하지 않으니, 예약 전 공단에서 실제 대상과 기간을 확인하세요.</p>
        </header>
        <InfantCheckupClient />
        <section className="mt-card space-y-3 p-5">
          <h2 className="text-lg font-bold">예약 전 확인할 것</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
            <li>국민건강보험 홈페이지 또는 건강보험25시 앱에서 ‘영유아 건강검진’의 대상 여부와 기간을 확인하세요.</li>
            <li>검진기관에 원하는 날짜로 예약하고, 문진표를 미리 작성할 수 있는지 확인하세요.</li>
            <li>온라인 문진표는 1차 건강검진부터, 발달선별검사지는 3차부터 작성할 수 있어요. 온라인 작성이 어렵다면 검진기관의 서면 안내를 따르세요.</li>
          </ol>
          <div className="flex flex-wrap gap-3">
            <a className="mt-button-secondary" href={officialGuide}>공단 검진·문진표 안내</a>
            <Link className="mt-button-secondary" href="/policy/medical-health/infant-health-checkup-data">영유아 건강검진 제도 보기</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
