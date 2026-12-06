"use client";

import { useState, type FormEvent } from "react";
import { checkupWindows, formatCheckupDate, parseCheckupDate, type CheckupKind } from "@/lib/infant-checkup-windows";

export default function InfantCheckupClient() {
  const [birth, setBirth] = useState("");
  const [kind, setKind] = useState<CheckupKind>("health");
  const [result, setResult] = useState<{ date: Date; kind: CheckupKind; today: Date } | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const date = parseCheckupDate(birth);
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts();
    const part = (name: string) => parts.find(({ type }) => type === name)?.value;
    const today = parseCheckupDate(`${part("year")}-${part("month")}-${part("day")}`)!;
    if (!date || date > today) {
      setResult(null);
      setError("오늘까지의 생년월일을 정확히 입력해 주세요.");
      return;
    }
    setError("");
    setResult({ date, today, kind });
  }

  const windows = result ? checkupWindows(result.date, result.kind).filter(({ end }) => end >= result.today) : [];
  return (
    <section className="mt-card space-y-4 p-5" aria-labelledby="checkup-input-title">
      <h2 id="checkup-input-title" className="text-lg font-bold">생년월일로 검진 시기 확인</h2>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={calculate}>
        <label className="grid gap-1 text-sm font-semibold">아이 생년월일
          <input required autoComplete="off" type="date" className="rounded-xl border border-slate-300 bg-white p-3" value={birth} onChange={(e) => { setBirth(e.target.value); setResult(null); setError(""); }} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">검진 종류
          <select className="rounded-xl border border-slate-300 bg-white p-3" value={kind} onChange={(e) => { setKind(e.target.value as CheckupKind); setResult(null); setError(""); }}>
            <option value="health">영유아 건강검진</option>
            <option value="dental">영유아 구강검진</option>
          </select>
        </label>
        <button className="mt-button-primary sm:col-span-2" type="submit">검진 시기 보기</button>
      </form>
      {error ? <p role="alert" className="text-sm font-semibold text-red-700">{error}</p> : null}
      <div aria-live="polite" className="space-y-2">
        {result && !windows.length ? <p className="text-sm">표준 월령표상 남은 기간이 없어요. 예외 또는 정확한 대상 여부는 공단에서 확인하세요.</p> : null}
        {result && windows.length ? (
          <>
            <p className="text-sm font-bold">가까운 검진 시기 (참고용)</p>
            <ul className="space-y-2">
              {windows.slice(0, 2).map(({ round, age, start, end }) => (
                <li key={round} className="rounded-xl bg-amber-50 p-3 text-sm text-slate-800">
                  <strong>{start <= result.today ? "현재 기간" : "다가오는 기간"}: {round}차 · 생후 {age}</strong>
                  <span className="block">{formatCheckupDate(start)} ~ {formatCheckupDate(end)}</span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
      <p className="text-xs leading-5 text-slate-600">생년월일은 이 화면에서만 계산에 쓰고, 서버로 보내거나 저장하지 않아요.</p>
    </section>
  );
}
