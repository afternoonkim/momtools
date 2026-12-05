"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export interface RecentPageItem {
  href: string;
  title: string;
  category: string;
  viewedAt: number;
}

export type RecentPagesScope = { type: "guest"; storageKey: string };
const scope: RecentPagesScope = { type: "guest", storageKey: "momtools:recent-pages:guest" };
export const RECENT_PAGES_UPDATED_EVENT = "momtools:recent-pages-updated";
const roots = [
  ["/tools", "계산하기"], ["/cal", "계산하기"], ["/qna", "확인하기"],
  ["/health", "확인하기"], ["/family-health-qna", "확인하기"],
  ["/moonlight-hospitals", "달빛아동병원"], ["/checklists", "체크리스트"],
  ["/baby-food", "이유식"], ["/monthly-guide", "월령 가이드"],
  ["/policy", "정책"], ["/info", "참고하기"], ["/parenting-products", "육아용품"],
] as const;

function getCategory(pathname: string) {
  return roots.find(([root]) => pathname === root || pathname.startsWith(root + "/"))?.[1];
}

export function resolveRecentPagesScope(): RecentPagesScope {
  return scope;
}

export function readRecentPagesFromScope(scope: RecentPagesScope): RecentPageItem[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(scope.storageKey) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item?.href === "string" && getCategory(item.href) &&
      !item.href.includes("?") && !item.href.includes("#") && !item.href.includes("\\") &&
      typeof item?.title === "string" && typeof item?.category === "string" &&
      typeof item?.viewedAt === "number");
  } catch {
    return [];
  }
}

export function clearRecentPagesFromScope(scope: RecentPagesScope) {
  try { window.localStorage.removeItem(scope.storageKey); } catch {}
  window.dispatchEvent(new Event(RECENT_PAGES_UPDATED_EVENT));
}

export default function RecentPageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const category = getCategory(pathname);
    if (!category) return;

    const timer = window.setTimeout(() => {
      const title = (document.querySelector("main h1")?.textContent?.trim() || document.title)
        .replace(/\s+/g, " ").slice(0, 48) || "최근 본 페이지";
      const current = readRecentPagesFromScope(scope).filter((entry) => entry.href !== pathname);
      try {
        window.localStorage.setItem(scope.storageKey, JSON.stringify([
          { href: pathname, title, category, viewedAt: Date.now() }, ...current,
        ].slice(0, 8)));
      } catch { return; }
      window.dispatchEvent(new Event(RECENT_PAGES_UPDATED_EVENT));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  return null;
}
