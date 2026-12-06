import type { Metadata } from "next";
import Link from "next/link";
import {
  meaningPureKoreanNames,
  nameInitials,
  nameMeaningCanonical,
  nameMeaningPath,
  readNameFilters,
  searchNameMeanings,
} from "@/data/koreanNames";

type Params = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: Params }): Promise<Metadata> {
  const { q, initial, length } = readNameFilters(await searchParams);
  return {
    title: "아기 이름 뜻 모아보기 | 순우리말·한글 이름",
    description: `가람, 이든, 혜윰 등 아기 이름 ${meaningPureKoreanNames.length}개의 풀이를 살펴보세요. 이름이나 키워드로 검색하고 첫 글자 초성·글자 수로 좁혀 볼 수 있어요.`,
    alternates: { canonical: nameMeaningCanonical },
    robots: q || initial || length ? { index: false, follow: true } : undefined,
  };
}

export default async function KoreanNameMeaningsPage({ searchParams }: { searchParams: Params }) {
  const filters = readNameFilters(await searchParams);
  const { q, initial, length } = filters;
  const isFiltered = Boolean(q || initial || length);
  const names = searchNameMeanings(filters);
  const availableInitials = nameInitials.filter((value) => searchNameMeanings({ q: "", initial: value, length: "" }).length > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "아기 이름 뜻 모아보기",
    numberOfItems: meaningPureKoreanNames.length,
    itemListElement: meaningPureKoreanNames.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.name, url: `${nameMeaningCanonical}/${item.slug}`,
    })),
  };

  return (
    <div className="mt-page">
      <div className="mt-container-narrow space-y-4 md:space-y-6">
        <section className="mt-card px-4 py-5 md:px-7 md:py-8">
          <Link href="/baby-names" className="mt-chip-link">아기 이름과 뜻</Link>
          <h1 className="mt-title-xl mt-3">아기 이름 뜻 모아보기</h1>
          <p className="mt-text-main mt-3">
            순우리말에서 가져온 이름과 한글 이름에 담을 수 있는 뜻을 모았어요.
            이름에 담는 바람과 사전에서 찾을 수 있는 낱말의 뜻은 상세 페이지에서 나누어 보여드려요.
          </p>
          <form action={nameMeaningPath} className="mt-5 space-y-3" aria-label="아기 이름 찾기">
            <div>
              <label htmlFor="name-query" className="mb-1 block text-sm font-bold text-slate-800">이름 또는 뜻</label>
              <input
                id="name-query" name="q" type="search" defaultValue={q}
                className="mt-input w-full" placeholder="예: 혜윰, 물결, ㄷㅇ" maxLength={80}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="name-initial" className="mb-1 block text-sm font-bold text-slate-800">첫 글자 초성</label>
                <select id="name-initial" name="initial" className="mt-input w-full" defaultValue={initial}>
                  <option value="">모든 초성</option>
                  {availableInitials.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="name-length" className="mb-1 block text-sm font-bold text-slate-800">이름 글자 수</label>
                <select id="name-length" name="length" className="mt-input w-full" defaultValue={length}>
                  <option value="">모든 길이</option>
                  {["1", "2", "3", "4"].map((item) => <option key={item} value={item}>{item}글자</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="mt-button-primary min-h-11 px-5">이름 찾기</button>
          </form>
        </section>

        <section aria-labelledby="name-results" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 id="name-results" className="mt-title-md">{isFiltered ? "검색 결과" : "전체 이름"} {names.length}개</h2>
            {isFiltered ? <Link href={nameMeaningPath} className="mt-chip-link">필터 초기화</Link> : null}
          </div>
          {names.length === 0 ? (
            <div className="mt-card px-4 py-6">
              <p className="font-bold text-slate-900">조건에 맞는 이름이 없어요.</p>
              <p className="mt-text-sub mt-2">글자 수나 초성을 풀거나, 이름 한 글자로 다시 찾아보세요.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {names.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`${nameMeaningPath}/${item.slug}`} prefetch={false}
                    className="block h-full rounded-2xl border border-amber-100 bg-white px-4 py-3 hover:border-amber-400 active:bg-amber-50 md:px-5 md:py-4"
                  >
                    <h3 className="font-extrabold leading-6 text-slate-900">{item.name}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-700">{item.meaning}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {!isFiltered ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} /> : null}
    </div>
  );
}
