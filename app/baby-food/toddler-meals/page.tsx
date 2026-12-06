import type { Metadata } from "next";
import Link from "next/link";
import MedicalDisclaimer from "@/components/common/MedicalDisclaimer";

const title = "후기 이유식에서 유아식으로 넘어갈 때";
const description = "돌 전후에 죽과 진밥에서 유아식으로 옮겨 갈 때, 아이가 씹고 삼키는 모습을 보고 식감과 간을 조절하는 방법을 정리했어요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://momtools.kr/baby-food/toddler-meals" },
};

export default function ToddlerMealsPage() {
  return (
    <article className="mt-page">
      <div className="mt-container space-y-5 md:space-y-6">
        <header className="mt-page-hero">
          <span className="mt-badge">이유식·유아식</span>
          <h1 className="mt-title-xl mt-4">{title}</h1>
          <p className="mt-text-main mt-3 max-w-3xl">
            돌이 됐다고 죽을 바로 일반 밥으로 바꿀 필요는 없어요. 후기 이유식을 편하게 먹는다면 익숙한 한 끼에서 식감부터 조금씩 바꿔 보세요. 가족과 같은 재료를 쓰더라도 크기, 익힌 정도, 간은 아이에게 맞춥니다.
          </p>
        </header>
        <MedicalDisclaimer lang="ko" variant="compact" />

        <section className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">한 끼에서 한 가지만 바꿔 보세요</h2>
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-700">
            <li><strong>죽에서 진밥으로:</strong> 익숙한 죽을 먹을 때 작은 덩어리를 편하게 씹고 삼킨다면, 같은 재료로 밥알이 조금 더 느껴지는 진밥을 내보세요. 처음에는 한 끼 전부를 바꾸지 않아도 됩니다.</li>
            <li><strong>한 그릇에서 밥과 반찬으로:</strong> 익숙한 진밥 옆에 충분히 익혀 부드럽게 으깬 애호박이나, 가시를 확인하고 잘게 부순 생선을 조금씩 따로 내보세요. 이미 잘 먹던 재료로 시작하면 새 식감에 대한 반응을 살피기 쉽습니다.</li>
            <li><strong>가족과 같은 재료로:</strong> 국이나 양념 반찬을 만들 때 소금·간장·양념을 넣기 전에 아이 몫을 덜어 주세요. 예를 들어 두부와 채소를 익혀 아이 몫부터 덜고, 어른 몫에만 양념을 넣는 식이에요.</li>
          </ol>
        </section>

        <section className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">크게 자르는 것보다 안전한 모양과 질감이 먼저예요</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
            <li>아이가 안정적으로 앉아 있을 때 먹이고, 식사 내내 곁에서 지켜보세요. 걸어 다니거나 누운 채 먹게 하지 않습니다.</li>
            <li>통포도·통방울토마토처럼 둥근 음식은 통째로 주지 마세요. 통견과류, 딱딱한 사탕, 질긴 고기 덩어리도 피하세요. 딱딱한 생당근 대신 푹 익힌 당근을 아이가 먹기 좋은 크기와 질감으로 준비할 수 있어요.</li>
            <li>낯선 질감을 거부하면 억지로 먹이지 말고, 잘 먹던 형태로 돌아갔다가 다음 끼니에 조금 다시 내보세요. 익숙한 음식에서도 자주 사레가 들거나 삼키기 어려워하면 더 단단한 식감으로 넘어가기 전에 소아청소년과에 상담하세요.</li>
          </ul>
        </section>

        <section className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">양을 정하기보다 식사 리듬을 만들어 보세요</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            질병관리청은 생후 12개월 이후 가족 식사에 가까운 형태로 조금씩 옮기며 세 끼와 한두 번의 간식으로 식사 습관을 만들도록 안내합니다. 매 끼니 정해진 양을 다 먹이는 것보다 아이의 식욕과 성장 상태를 함께 보는 게 중요해요. 미숙아로 태어났거나 성장·알레르기 등에 대한 별도 안내를 받은 아이라면 담당 의료진의 기준을 우선하세요.
          </p>
        </section>

        <footer className="mt-card-soft p-4 md:p-6">
          <h2 className="text-lg font-extrabold">공식 자료와 함께 보기</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
            <li><a className="underline underline-offset-4" href="https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=5212">질병관리청 국가건강정보포털: 영유아 식이영양</a></li>
            <li><a className="underline underline-offset-4" href="https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs039&amp;menu_grp=MENU_NEW03&amp;menu_no=4847&amp;ntctxt_no=21299">식품의약품안전처 식품안전나라: 이유식 단계별 특징</a></li>
            <li><a className="underline underline-offset-4" href="https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/choking-hazards.html">미국 CDC: 영유아의 음식 질식 예방(영문)</a></li>
          </ul>
          <Link href="/baby-food/late" className="mt-button-secondary mt-4">후기 이유식 메뉴 보기</Link>
        </footer>
      </div>
    </article>
  );
}
