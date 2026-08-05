import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Plus, PiggyBank, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppLayout } from "@/components/finance/AppLayout";
import { InsightsCard, buildInsights } from "@/components/finance/Insights";
import { StatCard } from "@/components/finance/StatCard";
import { TransactionDialog } from "@/components/finance/TransactionDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORY_COLORS,
  byCategory,
  currentMonthKey,
  formatINR,
  monthKey,
  monthlySeries,
  safeRate,
  sumBy,
} from "@/lib/finance";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Personal Finance Analytics" },
      {
        name: "description",
        content: "See total income, expenses, savings and budget usage with live charts.",
      },
      { property: "og:title", content: "Dashboard — Personal Finance Analytics" },
      {
        property: "og:description",
        content: "A live overview of your income, expenses, savings and budgets.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { transactions, budgets } = useStore();
  const [open, setOpen] = useState(false);
  const month = currentMonthKey();

  const data = useMemo(() => {
    const monthTxs = transactions.filter((t) => monthKey(t.date) === month);
    const income = sumBy(monthTxs, "income");
    const expenses = sumBy(monthTxs, "expense");
    const savings = income - expenses;
    const monthBudgets = budgets.filter((b) => b.month === month);
    const budgetTotal = monthBudgets.reduce((s, b) => s + b.amount, 0);
    const budgetSpent = monthTxs
      .filter((t) => t.type === "expense" && monthBudgets.some((b) => b.category === t.category))
      .reduce((s, t) => s + t.amount, 0);
    const cats = byCategory(monthTxs);
    return {
      income,
      expenses,
      savings,
      rate: safeRate(savings, income),
      budgetTotal,
      remainingBudget: budgetTotal - budgetSpent,
      cats,
      series: monthlySeries(transactions, 6),
    };
  }, [transactions, budgets, month]);

  const insights = useMemo(
    () => buildInsights(transactions, budgets, month),
    [transactions, budgets, month],
  );

  const recent = transactions.slice(0, 6);
  const totalCatSpend = data.cats.reduce((s, c) => s + c.amount, 0);

  return (
    <AppLayout
      title="Dashboard"
      description="Your financial overview for this month"
      action={
        <Button onClick={() => setOpen(true)} size="sm">
          <Plus className="size-4" /> Add Transaction
        </Button>
      }
    >
      <TransactionDialog open={open} onOpenChange={setOpen} />

      {transactions.length === 0 ? (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
            <PiggyBank className="size-10 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No transactions yet.</h2>
            <p className="text-sm text-muted-foreground">
              Add your first income or expense to start tracking your finances.
            </p>
            <Button onClick={() => setOpen(true)}><Plus className="size-4" /> Add Transaction</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Income" value={formatINR(data.income)} icon={ArrowUpRight} tone="income" hint="This month" />
            <StatCard label="Total Expenses" value={formatINR(data.expenses)} icon={ArrowDownRight} tone="expense" hint="This month" />
            <StatCard label="Total Savings" value={formatINR(data.savings)} icon={PiggyBank} tone="savings" hint={`Savings rate ${data.rate.toFixed(1)}%`} />
            <StatCard
              label="Remaining Budget"
              value={formatINR(data.remainingBudget)}
              icon={Wallet}
              tone={data.remainingBudget < 0 ? "warning" : "info"}
              hint={data.budgetTotal > 0 ? `of ${formatINR(data.budgetTotal)} budgeted` : "No budgets set"}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="rounded-2xl shadow-sm lg:col-span-3">
              <CardHeader><CardTitle className="text-base">Income vs Expenses (last 6 months)</CardTitle></CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.series}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#16a34a" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#dc2626" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm lg:col-span-2">
              <CardHeader><CardTitle className="text-base">Expenses by Category</CardTitle></CardHeader>
              <CardContent>
                {data.cats.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Add more transactions to see financial trends.
                  </p>
                ) : (
                  <>
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={data.cats} dataKey="amount" nameKey="category" innerRadius={45} outerRadius={80} paddingAngle={2}>
                            {data.cats.map((c) => (
                              <Cell key={c.category} fill={CATEGORY_COLORS[c.category] ?? "#94a3b8"} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v: number) => formatINR(v)} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {data.cats.slice(0, 5).map((c) => (
                        <li key={c.category} className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="size-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: CATEGORY_COLORS[c.category] ?? "#94a3b8" }}
                            />
                            <span className="truncate">{c.category}</span>
                          </span>
                          <span className="shrink-0 text-muted-foreground">
                            {formatINR(c.amount)} — {safeRate(c.amount, totalCatSpend).toFixed(0)}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="rounded-2xl shadow-sm lg:col-span-3">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-base">Recent Transactions</CardTitle>
                <Button asChild variant="outline" size="sm">
                  <Link to="/transactions">View All Transactions</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {recent.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{t.description}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {t.date} • {t.category} • {t.paymentMethod}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold ${t.type === "income" ? "text-income" : "text-expense"}`}
                    >
                      {t.type === "income" ? "+" : "-"}
                      {formatINR(t.amount)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="lg:col-span-2">
              <InsightsCard insights={insights} />
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
