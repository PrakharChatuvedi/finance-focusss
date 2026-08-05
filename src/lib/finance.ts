export type TxType = "income" | "expense";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // hashed (demo hash; bcrypt on a real Node/Mongo backend)
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TxType;
  amount: number;
  description: string;
  category: string;
  date: string; // YYYY-MM-DD
  paymentMethod: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  amount: number;
  month: string; // YYYY-MM
}

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Education",
  "Healthcare",
  "Bills",
  "Rent",
  "Other",
];

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investment",
  "Gift",
  "Other",
];

export const PAYMENT_METHODS = [
  "Cash",
  "UPI",
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Other",
];

export const CATEGORY_COLORS: Record<string, string> = {
  Food: "#16a34a",
  Transport: "#2563eb",
  Shopping: "#f97316",
  Entertainment: "#a855f7",
  Education: "#0891b2",
  Healthcare: "#e11d48",
  Bills: "#eab308",
  Rent: "#64748b",
  Other: "#94a3b8",
};

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `₹${Math.round(safe).toLocaleString("en-IN")}`;
}

export function safeRate(part: number, total: number): number {
  if (!total || !Number.isFinite(total) || total <= 0) return 0;
  const r = (part / total) * 100;
  return Number.isFinite(r) ? r : 0;
}

export function monthKey(date: string): string {
  return date.slice(0, 7);
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleString("en-US", { month: "short", year: "numeric" });
}

export function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function sumBy(txs: Transaction[], type: TxType): number {
  return txs.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}

export function byCategory(txs: Transaction[]): { category: string; amount: number }[] {
  const map = new Map<string, number>();
  txs
    .filter((t) => t.type === "expense")
    .forEach((t) => map.set(t.category, (map.get(t.category) ?? 0) + t.amount));
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function lastMonthKeys(months: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
}

export function monthlySeries(txs: Transaction[], months = 6) {
  return lastMonthKeys(months).map((k) => {
    const monthTxs = txs.filter((t) => monthKey(t.date) === k);
    const income = sumBy(monthTxs, "income");
    const expenses = sumBy(monthTxs, "expense");
    return { key: k, month: monthLabel(k), income, expenses, savings: income - expenses };
  });
}

/** Demo-grade hash. A production Node/Express backend would use bcrypt. */
export function hashPassword(pw: string): string {
  let h = 5381;
  for (let i = 0; i < pw.length; i++) h = (h * 33) ^ pw.charCodeAt(i);
  return `h${(h >>> 0).toString(16)}`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
