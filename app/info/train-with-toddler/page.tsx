import type { Metadata } from "next";
import Link from "next/link";

const title = "아이와 첫 KTX·SRT 나들이: 유아 좌석과 준비물";
const description = "KTX와 SRT에서 유아·어린이 승차권을 고르는 법, 유모차 동선과 짐 챙기는 순서를 정리했어요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://momtools.kr/info/train-with-toddler" },
};

export default function TrainWithToddlerPage() {
  return (
    <article className="mt-page">
      <div className="mt-container space-y-5 md:space-y-6">
        <header className="mt-page-hero">
          <span className="mt-badge">아이와 외출</span>
          <h1 className="mt-title-xl mt-4">{title}</h1>
          <p className="mt-text-main mt-3 max-w-3xl">
            처음이라면 출발 역과 아이 좌석부터 정하세요. 같은 지역에서도 KTX와 SRT의 출발역이 다를 수 있고, 유아가 무임으로 타는 것과 자기 좌석을 갖는 것은 달라요.
          </p>
        </header>

        <section className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">예매할 때: 좌석이 필요한지 먼저 정하세요</h2>
          <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-7 text-slate-700">
            <li><strong>만 6세 미만, 좌석이 필요 없을 때:</strong> KTX·SRT 모두 보호자 1명당 유아 1명이 좌석을 지정하지 않고 무임으로 동반할 수 있습니다. 무임으로 타더라도 아이 전용 좌석이 생기는 것은 아니에요.</li>
            <li><strong>만 6세 미만, 자기 좌석이 필요할 때:</strong> KTX·SRT 모두 유아 좌석을 지정하면 운임 75% 할인이 적용됩니다. 보호자 한 명이 유아를 두 명 이상 데려간다면 모두 무임으로 계산하지 말고 각 아이의 좌석과 운임을 예매 화면에서 확인하세요.</li>
            <li><strong>만 6세 이상~만 13세 미만:</strong> 두 운영사 모두 어린이 승차권 대상이며 운임 50% 할인이 적용됩니다. 결제하기 전에 어른·유아·어린이 구분과 실제 지정 좌석을 확인하세요.</li>
          </ul>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            SRT 공식 FAQ는 별도 유아 좌석을 예매할 때 인원에서 ‘어린이’를 선택한 뒤 결제 전 할인 항목에서 ‘동반유아’를 선택하도록 안내합니다. 코레일은 공식 FAQ의 유아·어린이 예매 안내를 확인하세요. 앱과 웹의 화면은 다를 수 있으니 최종 결제 전에 할인 이름과 지정 좌석을 확인하는 게 가장 확실해요.
          </p>
        </section>

        <section className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">출발하기 전: 역과 가방을 따로 준비해요</h2>
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-700">
            <li><strong>역:</strong> 왕복 모두 출발역 이름, 역까지 걸리는 시간, 환승 여부를 확인하세요. 유모차를 가져간다면 역 안내도에서 출입구와 승강장 사이 엘리베이터를 먼저 찾아보세요. 수유실이나 기저귀 교환대가 필요하면 이용하는 역에 미리 문의하세요.</li>
            <li><strong>좌석:</strong> 아이 좌석을 예매했다면 결제하기 전에 보호자와 나란히 앉는 배열인지 보세요. 표가 떨어져 있으면 현장에서 자리 교환을 기대하기보다 인접 좌석이 남은 시간대도 함께 비교해 보세요.</li>
            <li><strong>가방:</strong> 기저귀나 여벌 속옷, 물티슈, 갈아입을 옷 한 벌, 봉투, 물과 평소 잘 먹는 간식은 작은 가방 맨 위에 두세요. 목적지에서만 쓸 물건은 큰 짐과 분리하면 이동 중에 짐을 다 열지 않아도 돼요.</li>
          </ol>
        </section>

        <section className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">타고 내릴 때: 손 하나는 비워 두세요</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            승강장에서는 아이 손을 잡고 안전선 안쪽에서 기다리세요. 유모차로 이동한다면 문턱과 열차·승강장 사이 틈을 살피고, 승하차에 도움이 필요하면 직원에게 요청하세요. 접은 유모차와 짐은 통로·출입문을 막지 않도록 승무원이 안내하는 곳에 두세요. 도착역 안내 방송이 나오면 앉은 자리에서 작은 짐부터 정리하면 한꺼번에 서두르지 않아도 됩니다.
          </p>
        </section>

        <footer className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">공식 예매 안내</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">운임·할인 기준 확인: 2026년 12월 6일. 이용할 열차의 예매 화면에서 최종 조건을 확인하세요.</p>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
            <li><a className="underline underline-offset-4" href="https://www.korail.com/ticket/reserve/guide/faq">한국철도공사: 승차권 예매 자주 묻는 질문</a></li>
            <li><a className="underline underline-offset-4" href="https://www.korail.com/file/cubedata/COMMON/jfile/202504/18/2025041819647fb8f38770.pdf#page=8">한국철도공사: 여객운송약관 운임 할인 조항(PDF)</a></li>
            <li><a className="underline underline-offset-4" href="https://etk.srail.kr/cms/article/view.do?pageId=TK0504000000&amp;postNo=90">SR: 유아 승차권 FAQ</a></li>
            <li><a className="underline underline-offset-4" href="https://etk.srail.kr/cms/article/view.do?pageId=TK0504000000&amp;postNo=89">SR: 어린이 승차권 FAQ</a></li>
          </ul>
          <Link href="/info/toddler" className="mt-button-secondary mt-4">유아 육아 정보 더 보기</Link>
        </footer>
      </div>
    </article>
  );
}
