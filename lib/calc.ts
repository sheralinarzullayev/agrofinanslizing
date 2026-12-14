// Annuitet hisob-kitobi (klient va server uchun umumiy).
export type ClientType = "individual" | "legal" | "gov";

export type CalcInput = { price: number; downPercent: number; termMonths: number; annualRatePercent: number };
export type ScheduleRow = { n: number; payment: number; principal: number; interest: number; balance: number };
export type CalcResult = { financed: number; down: number; monthly: number; total: number; overpay: number; rows: ScheduleRow[] };

const round = (x: number) => Math.round(x);

export function annuity(input: CalcInput): CalcResult {
  const price = Math.max(0, input.price);
  const down = round((price * input.downPercent) / 100);
  const financed = price - down;
  const n = Math.max(1, Math.round(input.termMonths));
  const r = input.annualRatePercent / 100 / 12;
  const monthlyExact = r === 0 ? financed / n : (financed * r) / (1 - Math.pow(1 + r, -n));
  const monthly = round(monthlyExact);
  const rows: ScheduleRow[] = [];
  let balance = financed;
  for (let i = 1; i <= n; i++) {
    const interest = balance * r;
    let principal = monthlyExact - interest;
    if (i === n) principal = balance;
    balance = Math.max(0, balance - principal);
    rows.push({ n: i, payment: round(principal + interest), principal: round(principal), interest: round(interest), balance: round(balance) });
  }
  const paid = rows.reduce((s, x) => s + x.payment, 0);
  return { financed, down, monthly, total: paid + down, overpay: paid - financed, rows };
}
