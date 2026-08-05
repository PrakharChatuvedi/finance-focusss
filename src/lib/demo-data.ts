import {
  hashPassword,
  lastMonthKeys,
  uid,
  type Budget,
  type Transaction,
  type User,
} from "./finance";

export const DEMO_EMAIL = "demo@finance.com";
export const DEMO_PASSWORD = "demo123";

const EXPENSE_PLAN: { description: string; category: string; base: number; method: string; day: number }[] = [
  { description: "House Rent", category: "Rent", base: 12000, method: "Bank Transfer", day: 3 },
  { description: "Groceries", category: "Food", base: 3800, method: "UPI", day: 6 },
  { description: "Restaurant & Cafe", category: "Food", base: 2200, method: "Credit Card", day: 18 },
  { description: "Petrol & Metro", category: "Transport", base: 3000, method: "UPI", day: 9 },
  { description: "Clothing & Essentials", category: "Shopping", base: 4500, method: "Credit Card", day: 14 },
  { description: "Movies & Subscriptions", category: "Entertainment", base: 2000, method: "Debit Card", day: 21 },
  { description: "Electricity & Internet", category: "Bills", base: 3500, method: "UPI", day: 11 },
  { description: "Online Course", category: "Education", base: 2500, method: "Debit Card", day: 16 },
  { description: "Medicines & Checkup", category: "Healthcare", base: 1400, method: "Cash", day: 24 },
];

function vary(base: number, i: number, seed: number): number {
  const factor = 0.85 + (((i * 7 + seed * 13) % 30) / 100);
  return Math.round((base * factor) / 50) * 50;
}

export function buildDemoUser(): { user: User; transactions: Transaction[]; budgets: Budget[] } {
  const months = lastMonthKeys(6);
  const userId = "demo-user";
  const user: User = {
    id: userId,
    name: "Demo Student",
    email: DEMO_EMAIL,
    password: hashPassword(DEMO_PASSWORD),
    createdAt: `${months[0]}-01`,
  };

  const transactions: Transaction[] = [];
  months.forEach((m, i) => {
    transactions.push({
      id: uid(),
      userId,
      type: "income",
      amount: 50000 + i * 2000,
      description: "Monthly Salary",
      category: "Salary",
      date: `${m}-01`,
      paymentMethod: "Bank Transfer",
    });
    if (i % 2 === 0) {
      transactions.push({
        id: uid(),
        userId,
        type: "income",
        amount: 8000,
        description: "Freelance Project",
        category: "Freelance",
        date: `${m}-12`,
        paymentMethod: "UPI",
      });
    }
    EXPENSE_PLAN.forEach((p, j) => {
      transactions.push({
        id: uid(),
        userId,
        type: "expense",
        amount: p.category === "Rent" ? p.base : vary(p.base, i, j),
        description: p.description,
        category: p.category,
        date: `${m}-${String(p.day).padStart(2, "0")}`,
        paymentMethod: p.method,
      });
    });
  });

  const thisMonth = months[months.length - 1] ?? "";
  const budgets: Budget[] = [
    { id: uid(), userId, category: "Food", amount: 8000, month: thisMonth },
    { id: uid(), userId, category: "Transport", amount: 4000, month: thisMonth },
    { id: uid(), userId, category: "Shopping", amount: 5000, month: thisMonth },
    { id: uid(), userId, category: "Entertainment", amount: 2000, month: thisMonth },
    { id: uid(), userId, category: "Bills", amount: 4000, month: thisMonth },
    { id: uid(), userId, category: "Rent", amount: 12000, month: thisMonth },
  ];

  return { user, transactions, budgets };
}
