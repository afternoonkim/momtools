export type CheckupKind = "health" | "dental";

type Range = { from: number; to: number; unit: "days" | "months" };
const ranges: Record<CheckupKind, readonly Range[]> = {
  health: [
    { from: 14, to: 35, unit: "days" }, { from: 4, to: 6, unit: "months" },
    { from: 9, to: 12, unit: "months" }, { from: 18, to: 24, unit: "months" },
    { from: 30, to: 36, unit: "months" }, { from: 42, to: 48, unit: "months" },
    { from: 54, to: 60, unit: "months" }, { from: 66, to: 71, unit: "months" },
  ],
  dental: [
    { from: 18, to: 29, unit: "months" }, { from: 30, to: 41, unit: "months" },
    { from: 42, to: 53, unit: "months" }, { from: 54, to: 65, unit: "months" },
  ],
};

export function parseCheckupDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? parsed : null;
}

function addDays(date: Date, count: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + count);
  return result;
}

function addMonths(date: Date, count: number) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + count + 1, 0);
  result.setUTCDate(Math.min(day, result.getUTCDate()));
  return result;
}

export function formatCheckupDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function checkupWindows(birth: Date, kind: CheckupKind) {
  return ranges[kind].map(({ from, to, unit }, index) => ({
    round: index + 1,
    age: `${from}~${to}${unit === "days" ? "일" : "개월"}`,
    start: unit === "days" ? addDays(birth, from) : addMonths(birth, from),
    end: unit === "days" ? addDays(birth, to) : addDays(addMonths(birth, to + 1), -1),
  }));
}
