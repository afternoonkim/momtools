import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getKoreanNameBySlug,
  meaningPureKoreanNames,
  nameMeaningCanonical,
  nameMeaningPath,
  personalHanjaUrl,
  relatedNameMeanings,
} from "@/data/koreanNames";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return meaningPureKoreanNames.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getKoreanNameBySlug((await params).slug);
  if (!item) return { title: "이름을 찾을 수 없습니다", robots: { index: false } };
  const title = `${item.name} 이름 뜻`;
  const description = `${item.meaning}. ${item.description}`;
  const url = `${nameMeaningCanonical}/${item.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "MomTools", type: "website" },
  };
}

export default async function KoreanNameMeaningDetailPage({ params }: Props) {
  const item = getKoreanNameBySlug((await params).slug);
  if (!item) notFound();
  const related = relatedNameMeanings(item);
  const breadcrumbs = [
    { name: "아기 이름과 뜻", item: "https://momtools.kr/baby-names" },
    { name: "이름 뜻 모아보기", item: nameMeaningCanonical },
    { name: item.name, item: `${nameMeaningCanonical}/${item.slug}` },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
  };

  return (
    <div className="mt-page">
      <article className="mt-container-narrow space-y-4 md:space-y-6">
        <nav aria-label="현재 위치" className="flex flex-wrap gap-2 px-1 text-sm text-slate-600">
          <Link href="/baby-names" className="underline underline-offset-2">아기 이름과 뜻</Link>
          <span aria-hidden="true">/</span>
          <Link href={nameMeaningPath} className="underline underline-offset-2">이름 뜻 모아보기</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{item.name}</span>
        </nav>
        <header className="mt-card px-4 py-5 md:px-7 md:py-8">
          <span className="mt-badge">{item.theme} · {item.name.length}글자</span>
          <h1 className="mt-title-xl mt-3">{item.name} 이름 뜻</h1>
          <p className="mt-4 text-sm font-bold text-slate-600">이름에 담을 수 있는 뜻</p>
          <p className="mt-1 text-lg font-extrabold leading-relaxed text-slate-900">{item.meaning}</p>
          <p className="mt-text-main mt-3">{item.description}</p>
        </header>

        {item.wordSource ? (
          <section className="mt-card px-4 py-5 md:px-7 md:py-6">
            <h2 className="mt-title-md">낱말 뜻과 출처</h2>
            <p className="mt-text-main mt-2">{item.wordSource.note}</p>
            <a href={item.wordSource.url} className="mt-3 inline-block text-sm font-semibold text-slate-800 underline underline-offset-2">
              {item.wordSource.label}
            </a>
          </section>
        ) : (
          <p className="mt-text-sub px-1">위 풀이는 이름에 담을 수 있는 뜻이에요. 이 표기의 사전 뜻이나 어원으로 확인된 설명은 아니에요.</p>
        )}

        <details className="mt-section-details">
          <summary className="mt-section-summary">한자로 지을 때는 뜻이 달라지나요?</summary>
          <div className="mt-detail-body">
            <p>같은 소리라도 선택한 한자에 따라 이름 뜻이 달라져요. 한글 표기만 보고 어떤 한자를 썼는지 알 수는 없어요.</p>
            <a className="mt-2 inline-block font-semibold underline underline-offset-2" href={personalHanjaUrl}>
              대법원 인명용 한자 조회
            </a>
          </div>
        </details>

        {related.length > 0 ? (
          <section className="mt-card px-4 py-5 md:px-7 md:py-6">
            <h2 className="mt-title-md">함께 비교할 이름</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {related.map((name) => (
                <li key={name.slug}>
                  <Link href={`${nameMeaningPath}/${name.slug}`} className="block h-full rounded-2xl border border-amber-100 px-3 py-3 hover:border-amber-400 active:bg-amber-50">
                    <span className="font-extrabold text-slate-900">{name.name}</span>
                    <span className="mt-1 block text-sm leading-5 text-slate-700">{name.meaning}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <Link href={nameMeaningPath} className="mt-button-secondary min-h-11 px-4">이름 뜻 전체 보기</Link>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
