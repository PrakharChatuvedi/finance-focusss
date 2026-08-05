import { createFileRoute } from "@tanstack/react-router";
import { PieChart as PieIcon, TrendingUp, Wallet } from "lucide-react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORY_COLORS,
  byCategory,
  currentMonthKey,
  formatINR,
  monthlySeries,
  safeRate,
  sumBy,
} from "@/lib/finance";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — Personal Finance Analytics" },
      {
        name: "description",
        content: "Visual insights: income vs expenses, expense distribution and savings trend charts.",
      },
      { property: "og:title", content: "Analytics — Personal Finance Analytics" },
      {
        property: "og:description",
        content: "Turn raw transaction data into meaningful visual financial insights.",
      },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { transactions, budgets } = useStore();

  const series = useMemo(() => monthlySeries(transactions, 6), [transactions]);
  const cats = useMemo(() => byCategory(transactions), [transactions]);
  const totalIncome = sumBy(transactions, "income");
  const totalExpenses = sumBy(transactions, "expense");
  const savings = totalIncome - totalExpenses;
  const rate = safeRate(savings, totalIncome);
  const top = cats[0];
  const insights = useMemo(
    () => buildInsights(transactions, budgets, currentMonthKey()),
    [transactions, budgets],
  );

  if (transactions.length < 2) {
    return (
      <AppLayout title="Analytics" description="Visual insights from your transactions">
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-12 text-center text-sm text-muted-foreground">
            Add more transactions to see financial trends.
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Analytics" description="All-time visual insights from your transactions">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total Spending" value={formatINR(totalExpenses)} icon={Wallet} tone="expense" hint="All recorded months" />
          <StatCard label="Savings Rate" value={`${rate.toFixed(1)}%`} icon={TrendingUp} tone="savings" hint={`${formatINR(savings)} saved`} />
          <StatCard
            label="Top Spending Category"
            value={top ? top.category : "—"}
            icon={PieIcon}
            tone="info"
            hint={top ? `${formatINR(top.amount)} spent` : "No expenses yet"}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="rounded-2xl shadow-sm lg:col-span-3">
            <CardHeader><CardTitle className="text-base">Monthly Income vs Expenses</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series}>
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
            <CardHeader><CardTitle className="text-base">Expense Distribution</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cats} dataKey="amount" nameKey="category" outerRadius={95} label={(e: { name?: string }) => e.name ?? ""}>
                    {cats.map((c) => (
                      <Cell key={c.category} fill={CATEGORY_COLORS[c.category] ?? "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="rounded-2xl shadow-sm lg:col-span-3">
            <CardHeader><CardTitle className="text-base">Savings Trend</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Line type="monotone" dataKey="savings" name="Savings" stroke="#0284c7" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <InsightsCard insights={insights} />
          </div>
        </div>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle className="text-base">Category Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {cats.map((c) => (
              <div key={c.category} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[c.category] ?? "#94a3b8" }} />
                  <span className="truncate font-medium">{c.category}</span>
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {formatINR(c.amount)} — {safeRate(c.amount, totalExpenses).toFixed(1)}%
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
