"use client";

import "./prep-print.css";
import { useState, type FormEvent } from "react";

type Mode = "birth" | "daycare";
type Group = { name: string; items: readonly string[] };
type Item = { id: number; name: string; group: number; status: string; custom?: boolean };

const birthGroups: readonly Group[] = [
  { name: "산모 입원용", items: ["병원에서 요청한 서류", "세면도구", "충전기와 긴 케이블", "갈아입을 옷"] },
  { name: "보호자용", items: ["보호자 개인 세면도구", "보호자 갈아입을 옷", "보호자 휴대폰 충전기"] },
  { name: "퇴원용", items: ["아기 퇴원복", "산모 퇴원복", "차로 귀가할 때 사용할 카시트"] },
];

const daycareGroups: readonly Group[] = [
  { name: "매일 가져갈 것", items: ["물병", "원에서 따로 요청한 물품"] },
  { name: "어린이집에 두고 쓸 것", items: ["여벌옷", "개인 위생용품", "원에서 지정한 낮잠 준비물"] },
];

export default function PrepPlanner({ mode }: { mode: Mode }) {
  const isBirth = mode === "birth";
  const groups = isBirth ? birthGroups : daycareGroups;
  const statusOptions = isBirth ? ["확인 전", "병원에서 제공", "직접 준비할 것", "준비 완료"] : ["확인 전", "원에서 제공", "직접 준비할 것", "준비 완료"];
  const [items, setItems] = useState<Item[]>(() =>
    groups.flatMap((group, index) => group.items.map((name, position) => ({
      id: index * 100 + position, name, group: index, status: "확인 전",
    }))),
  );
  const [nextId, setNextId] = useState(1000);
  const [newName, setNewName] = useState("");
  const [newGroup, setNewGroup] = useState(0);

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newName.trim();
    if (!name || items.length >= 30) return;
    setItems((previous) => [...previous, { id: nextId, name, group: newGroup, status: "확인 전", custom: true }]);
    setNextId((previous) => previous + 1);
    setNewName("");
  }

  return (
    <section className="mom-prep-sheet mt-card space-y-4 p-5" aria-labelledby={`${mode}-prep-planner-title`}>
      <h2 id={`${mode}-prep-planner-title`} className="text-xl font-extrabold">{isBirth ? "우리 병원 기준으로 입원가방 챙기기" : "우리 어린이집 기준으로 준비물 나누기"}</h2>
      <p className="text-sm leading-6 text-slate-700">
        {isBirth ? "병원에서 주는 물품과 직접 챙길 것을 나눠 보세요. 입원 안내를 먼저 확인하고, 아래 항목에 빠진 준비물을 추가할 수 있어요." : "어린이집에서 받은 안내를 기준으로 매일 가져갈 것과 원에 둘 것을 나눠 보세요. 필요한 항목만 추가하면 돼요."}
      </p>
      {groups.map(({ name }, index) => (
        <fieldset key={name} className="rounded-xl border border-slate-200 p-3">
          <legend className="px-2 text-sm font-bold text-slate-900">{name}</legend>
          <ul className="divide-y divide-slate-100">
            {items.filter((item) => item.group === index).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-2 py-2">
                <label className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="break-all">{item.name}</span>
                  <select className="mom-prep-controls rounded-lg border border-slate-300 bg-white px-2 py-1" value={item.status} onChange={(e) => {
                    const status = e.target.value;
                    setItems((previous) => previous.map((existing) => existing.id === item.id ? { ...existing, status } : existing));
                  }}>
                    {statusOptions.map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <span className="hidden print:inline">{item.status}</span>
                </label>
                {item.custom ? <button type="button" className="mom-prep-controls text-xs underline" aria-label={`${item.name} 삭제`} onClick={() => setItems((previous) => previous.filter((existing) => existing.id !== item.id))}>삭제</button> : null}
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      <form onSubmit={addItem} className="mom-prep-controls flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">분류
          <select className="rounded-lg border border-slate-300 bg-white p-2" value={newGroup} onChange={(e) => setNewGroup(Number(e.target.value))}>
            {groups.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">추가 준비물
          <input className="rounded-lg border border-slate-300 bg-white p-2" maxLength={60} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="예: 여벌 양말" required />
        </label>
        <button className="mt-button-secondary" type="submit" disabled={!newName.trim() || items.length >= 30}>목록에 추가</button>
      </form>
      <div className="mom-prep-controls space-y-2">
        <button type="button" className="mt-button-secondary" onClick={() => window.print()}>준비표 인쇄 / PDF 저장</button>
        <p className="text-xs leading-5 text-slate-600">작성 내용은 서버에 전송하거나 저장하지 않아요. 화면을 닫기 전 인쇄하거나 PDF로 저장해 주세요. 이름이나 연락처는 적지 마세요.</p>
      </div>
    </section>
  );
}
