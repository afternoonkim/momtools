"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, CheckCircle2, Landmark, MapPin, Search, WalletCards } from "lucide-react";
import {
  birthOrderLabels,
  birthSupportRegions,
  commonMonthlySupportSchedule,
  calculateBirthSupport,
  type BirthOrder,
  type BirthSupportRegion,
} from "@/data/birthSupportCalculator";

const birthOrderOptions: BirthOrder[] = ["first", "second", "third", "fourthPlus"];

function getRegionLabel(region: BirthSupportRegion) {
  return `${region.sido} ${region.sigungu === "전체" ? "" : region.sigungu}`.trim();
}

function normalizeRegionKeyword(value: string) {
  return value.normalize("NFKC").replace(/[\s·,._-]/g, "").toLowerCase();
}

const regionSearchOptions = birthSupportRegions.map((region) => {
  const label = getRegionLabel(region);
  return {
    regionCode: region.regionCode,
    label,
    sido: region.sido,
    sigungu: region.sigungu,
    searchText: normalizeRegionKeyword(`${label} ${region.title} ${region.regionCode}`),
  };
});

interface BirthSupportCalculatorClientProps {
  initialRegionCode?: string;
  initialBirthOrder?: BirthOrder;
}

export default function BirthSupportCalculatorClient({
  initialRegionCode,
  initialBirthOrder = "first",
}: BirthSupportCalculatorClientProps = {}) {
  const startingRegionCode =
    initialRegionCode && birthSupportRegions.some((region) => region.regionCode === initialRegionCode)
      ? initialRegionCode
      : "";
  const startingRegion = startingRegionCode
    ? birthSupportRegions.find((region) => region.regionCode === startingRegionCode)
    : null;

  const [mounted, setMounted] = useState(false);
  const [regionCode, setRegionCode] = useState(startingRegionCode);
  const [birthOrder, setBirthOrder] = useState<BirthOrder>(initialBirthOrder);
  const [regionSearch, setRegionSearch] = useState(() => (startingRegion ? getRegionLabel(startingRegion) : ""));
  const [regionListOpen, setRegionListOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => (regionCode ? calculateBirthSupport(regionCode, birthOrder) : null), [regionCode, birthOrder]);
  const selectedRegionLabel = result ? getRegionLabel(result.region) : "";

  const filteredRegions = useMemo(() => {
    const query = normalizeRegionKeyword(regionSearch.trim());

    if (!query) {
      return regionSearchOptions.slice(0, 80);
    }

    return regionSearchOptions.filter((region) => region.searchText.includes(query)).slice(0, 80);
  }, [regionSearch]);

  const handleRegionSelect = (option: (typeof regionSearchOptions)[number]) => {
    setRegionCode(option.regionCode);
    setRegionSearch(option.label);
    setRegionListOpen(false);
  };

  if (!mounted) {
    return (
      <section className="mt-card overflow-hidden p-0" suppressHydrationWarning>
        <div className="border-b border-amber-100 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 md:p-8">
          <span className="mt-badge">사는 지역의 출산지원금 비교</span>
          <h2 className="mt-title-lg mt-4">출산지원금 계산기를 불러오고 있어요</h2>
          <p className="mt-text-sub mt-3 max-w-3xl">
            거주 지역과 출생 순위를 선택하면 전국 공통 지원금과 지자체 출산지원금이 합쳐져서 한 번에 보여요.
          </p>
        </div>
        <div className="grid gap-4 p-6 md:p-8 lg:grid-cols-2">
          <div className="h-44 animate-pulse rounded-3xl bg-slate-100" />
          <div className="h-44 animate-pulse rounded-3xl bg-slate-100" />
        </div>
      </section>
    );
  }

  return (
    <section className="mt-card overflow-hidden p-0" suppressHydrationWarning>
      <div className="border-b border-amber-100 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="mt-badge">사는 지역의 출산지원금 비교</span>
            <h2 className="mt-title-lg mt-4">사는 지역과 출생 순위만 선택하세요</h2>
            <p className="mt-text-sub mt-3 max-w-3xl">
              전국 공통 지원금과 지자체 출산지원금을 참고용으로 합산해 보여드려요.
            </p>
          </div>
          <div className="rounded-3xl bg-white/80 p-4 text-sm text-slate-600 shadow-sm ring-1 ring-amber-100">
            <div className="font-semibold text-slate-800">자료 기준일</div>
            <div className="mt-1">{result ? result.region.updatedAt : "지역 선택 후 표시"}</div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 md:p-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <div className="relative">
            <label className="block" htmlFor="birth-support-region-search">
              <span className="text-sm font-semibold text-slate-700">거주 지역</span>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-4 text-slate-400" aria-hidden="true">
                  <Search size={18} />
                </span>
                <input
                  id="birth-support-region-search"
                  type="text"
                  role="combobox"
                  aria-expanded={regionListOpen}
                  aria-controls="birth-support-region-options"
                  aria-autocomplete="list"
                  value={regionSearch}
                  onChange={(event) => {
                    setRegionSearch(event.target.value);
                    setRegionListOpen(true);
                  }}
                  onFocus={(event) => {
                    setRegionListOpen(true);
                    event.currentTarget.select();
                  }}
                  onBlur={() => {
                    window.setTimeout(() => {
                      setRegionListOpen(false);
                      setRegionSearch(selectedRegionLabel);
                    }, 120);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setRegionListOpen(false);
                    }
                    if (event.key === "Enter" && filteredRegions[0]) {
                      event.preventDefault();
                      handleRegionSelect(filteredRegions[0]);
                    }
                  }}
                  placeholder="지역을 선택해주세요"
                  className="block w-full appearance-none rounded-2xl border border-amber-100 bg-white py-3 pl-12 pr-4 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:ring-4 focus:ring-amber-100"
                />
              </div>
            </label>

            <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
              <MapPin size={14} />
              <span>시·도, 시·군·구 이름으로 지역별 출산지원금 데이터를 검색할 수 있습니다.</span>
            </div>

            {regionListOpen ? (
              <div
                id="birth-support-region-options"
                className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-3xl border border-amber-100 bg-white p-2 shadow-2xl"
              >
                {filteredRegions.length > 0 ? (
                  <div className="space-y-1">
                    {filteredRegions.map((region) => {
                      const selected = region.regionCode === regionCode;
                      return (
                        <button
                          key={region.regionCode}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => handleRegionSelect(region)}
                          className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                            selected ? "bg-amber-100 text-amber-900" : "text-slate-700 hover:bg-amber-50"
                          }`}
                        >
                          <span className="font-semibold">{region.label}</span>
                          <span className="ml-3 shrink-0 text-xs text-slate-400">{selected ? "선택됨" : "선택"}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-slate-50 px-4 py-5 text-sm leading-7 text-slate-600">
                    검색 결과가 없습니다. 예를 들어 <b>서울 강남구</b>, <b>부산 해운대구</b>, <b>제주도</b>처럼 입력해 보세요.
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700">출생 순위</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {birthOrderOptions.map((option) => {
                const selected = option === birthOrder;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBirthOrder(option)}
                    className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                      selected
                        ? "border-amber-300 bg-amber-100 text-amber-900 shadow-sm"
                        : "border-slate-100 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50"
                    }`}
                  >
                    {birthOrderLabels[option]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
            <div className="font-semibold text-slate-800">계산 기준</div>
            <p className="mt-2">
              표시된 합계는 첫만남이용권, 부모급여, 아동수당(108개월 비교 시나리오), 선택 지역의 지자체 지원액을 여러 해에 걸쳐 더한 값이며 실제 수령액은 아닙니다. 부모급여는 0세 월 100만 원·1세 월 50만 원 기준이며, 아동수당은 거주 시·도에 따라 수도권 월 10만 원 또는 비수도권 월 10.5만 원 기준으로 적용됩니다. 가정양육수당은 별도로 안내해요. 일반 아동수당 연령은 2027년 10세 미만, 2030년 13세 미만으로 단계적으로 확대됩니다. 2017년생 특례 등 출생연도별 조건을 반영한 실제 수령액이나 최대액이 아닙니다. 부여군 특별지역 현금 기준은 공식 확인된 범위에서 반영했으며, 다른 인구감소지역 우대·특별지역 가산액과 지역화폐 추가 지급은 확정 고시와 지자체 시행 여부를 확인하기 전까지 기본 비교액으로 표시됩니다.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {result ? (
            <>
          <div className="rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl">
            <div className="flex items-center gap-3 text-sm font-semibold text-amber-200">
              <Calculator size={18} /> 장기 지원액 비교 합계
            </div>
            <div className="mt-5 text-4xl font-black tracking-tight md:text-5xl">{result.formattedTotal}</div>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {result.region.sido} {result.region.sigungu === "전체" ? "" : result.region.sigungu} 기준 {result.birthOrderLabel} 출생 이후 여러 해에 걸쳐 받을 수 있는 공통 지원과 지역 지원의 등록 금액을 더한 비교값입니다. 지금 받을 현금이나 확정 수령액이 아닙니다. 아래의 거주기간·신청기한·월 지급 조건과 지역 공고를 확인해 주세요.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300"><WalletCards size={16} /> 현금성·계좌 지원</div>
                <div className="mt-2 text-2xl font-bold">{result.formattedCash}</div>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300"><Landmark size={16} /> 바우처 지원</div>
                <div className="mt-2 text-2xl font-bold">{result.formattedVoucher}</div>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <div className="text-xs font-semibold text-slate-300">전국 공통 기본 합계</div>
                <div className="mt-2 text-2xl font-bold">{result.formattedCommonSupport}</div>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <div className="text-xs font-semibold text-slate-300">지자체 추가 지원</div>
                <div className="mt-2 text-2xl font-bold">{result.formattedLocalSupport}</div>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 sm:col-span-2">
                <div className="text-xs font-semibold text-slate-300">조건 충족 시 추가 가능</div>
                <div className="mt-2 text-2xl font-bold">{result.formattedConditionalPossible}</div>
                <p className="mt-2 text-xs leading-5 text-slate-300">가정양육수당처럼 보육서비스 이용 여부에 따라 달라지는 금액은 기본 합계에 넣지 않았습니다.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            {result.items.map((item) => (
              <article key={item.id} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="text-xs font-semibold text-amber-600">{item.category} · {item.paymentType}</div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{item.name}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">{item.displayValue}</p>
                    {item.isLocalSupport ? (
                      <a href={result.region.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-amber-800 underline">지역 공식 안내 보기</a>
                    ) : null}
                    {item.isConditional ? (
                      <p className="mt-2 inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">조건 충족 시 지급 가능: 거주기간·출생순위·신청기한 등 아래 조건 확인</p>
                    ) : null}
                  </div>
                  <div className="shrink-0 rounded-2xl bg-amber-50 px-4 py-3 text-right">
                    <div className="text-xs text-slate-500">장기 등록 기준액</div>
                    <div className="text-xl font-black text-slate-900">{item.formattedAmount}</div>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 text-sm leading-7 text-slate-600 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4"><b className="text-slate-800">지원대상</b><br />{item.target}</div>
                  <div className="rounded-2xl bg-slate-50 p-4"><b className="text-slate-800">거주조건</b><br />{item.residenceCondition}</div>
                  <div className="rounded-2xl bg-slate-50 p-4"><b className="text-slate-800">언제 신청하나요?</b><br />{item.applicationPeriod}</div>
                  <div className="rounded-2xl bg-slate-50 p-4"><b className="text-slate-800">어디서 신청하나요?</b><br />{item.applicationMethod}</div>
                </div>
              </article>
            ))}
          </div>
          </>
          ) : (
            <div className="rounded-[1.25rem] border border-amber-100 bg-amber-50/70 p-5 text-sm leading-7 text-slate-700">
              <div className="font-extrabold text-slate-900">지역을 선택해주세요</div>
              <p className="mt-2">거주 지역을 먼저 선택하면 전국 공통 지원금과 지자체 출산지원금 예상 금액을 바로 확인할 수 있어요.</p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-white p-6 md:p-8">
        <h3 className="text-lg font-black text-slate-900">연령별 공통 지원 흐름</h3>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          아래 표는 2026년 전국 공통 지원금을 계산기 화면에서 바로 이해할 수 있도록 정리한 내용입니다. 첫만남이용권은 1회, 부모급여·아동수당은 월 단위 기본 지원으로 구분됩니다. 가정양육수당은 보육서비스 이용 여부에 따라 달라지는 조건부 지원입니다.
        </p>
        <div className="mt-5 overflow-x-auto rounded-3xl border border-slate-100">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">연령</th>
                <th className="px-4 py-3">첫만남이용권</th>
                <th className="px-4 py-3">부모급여</th>
                <th className="px-4 py-3">아동수당</th>
                <th className="px-4 py-3">가정양육수당</th>
                <th className="px-4 py-3">월 기준 합계</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {commonMonthlySupportSchedule.map((row) => (
                <tr key={row.ageGroup}>
                  <td className="px-4 py-4 font-semibold text-slate-900">{row.ageGroup}<br /><span className="text-xs font-normal text-slate-500">{row.ageRange}</span></td>
                  <td className="px-4 py-4">{row.firstEncounterVoucher}</td>
                  <td className="px-4 py-4">{row.parentalBenefit}</td>
                  <td className="px-4 py-4">{row.childAllowance}</td>
                  <td className="px-4 py-4">{row.homeCareAllowance}</td>
                  <td className="px-4 py-4 font-bold text-slate-900">{row.monthlyTotalText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border-t border-amber-100 bg-amber-50/60 p-6 md:p-8 space-y-4">
        <div className="flex items-start gap-3 rounded-3xl bg-white p-5 text-sm leading-7 text-slate-600 shadow-sm">
          <CheckCircle2 className="mt-1 shrink-0 text-amber-600" size={20} />
          <div>
            <b className="text-slate-900">신청 전 꼭 확인하세요.</b> 지자체 출산지원금은 지역에 따라 일시금, 분할 지급, 지역화폐, 선불카드, 현물 지원으로 달라질 수 있습니다. 부모급여는 어린이집 이용 시 보육료 차감 후 차액이 지급되고, 가정양육수당은 보육서비스 이용 여부에 따라 실제 지급 여부가 달라질 수 있으므로 신청 전 주민센터 또는 담당 부서 안내를 다시 확인해야 합니다.
          </div>
        </div>
        <div className="rounded-3xl border border-sky-100 bg-sky-50/70 p-5 text-sm leading-7 text-slate-700">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">다음 단계 · 가계 계획</div>
          <div className="mt-2">
            <b className="text-slate-900">받게 될 금액 다음에 챙길 흐름이 있어요.</b>{" "}
            첫만남이용권·부모급여·아동수당·지자체 출산지원금이 들어오면 자녀 적금, 청약, 연말정산 자녀세액공제처럼 가계에서 함께 정리하면 좋은 항목이 늘어요.
            관련 흐름은 함께 보면 좋은 관련 서비스인 <a
              href="https://bluedino.kr"
              target="_blank"
              rel="me external noopener"
              hrefLang="ko-KR"
              className="font-semibold text-sky-700 underline underline-offset-4 hover:text-sky-800"
            >BlueDino(bluedino.kr)</a>에서 한국 가정 기준으로 정리해 두고 있어요.
          </div>
        </div>
      </div>
    </section>
  );
}