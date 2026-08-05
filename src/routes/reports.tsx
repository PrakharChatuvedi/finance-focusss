import { createFileRoute } from "@tanstack/react-router";
import { Download, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppLayout } from "@/components/finance/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  byCategory,
  currentMonthKey,
  formatINR,
  lastMonthKeys,
  monthKey,
  monthLabel,
  safeRate,
  sumBy,
} from "@/lib/finance";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Monthly Report — Personal Finance Analytics" },
      {
        name: "description",
        content: "Generate a monthly summary of income, expenses, savings rate and budget status.",
      },
      { property: "og:title", content: "Monthly Report — Personal Finance Analytics" },
      {
        property: "og:description",
        content: "Print or export a clean monthly financial summary report.",
      },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { transactions, budgets, user } = useStore();
  const months = useMemo(() => lastMonthKeys(6).reverse(), []);
  const [month, setMonth] = useState(currentMonthKey());

  const report = useMemo(() => {
    const txs = transactions.filter((t) => monthKey(t.date) === month);
    const income = sumBy(txs, "income");
    const expenses = sumBy(txs, "expense");
    const savings = income - expenses;
    const cats = byCategory(txs);
    const monthBudgets = budgets.filter((b) => b.month === month);
    const overBudget = monthBudgets.filter((b) => {
      const spent = txs.filter((t) => t.type === "expense" && t.category === b.category).reduce((s, t) => s + t.amount, 0);
      return spent > b.amount;
    });
    return {
      txs,
      income,
      expenses,
      savings,
      rate: safeRate(savings, income),
      cats,
      budgetStatus:
        monthBudgets.length === 0
          ? "No budgets set"
          : overBudget.length > 0
            ? `Over budget in ${overBudget.map((b) => b.category).join(", ")}`
            : "Within Budget",
      chart: [{ month: monthLabel(month), income, expenses, savings }],
    };
  }, [transactions, budgets, month]);

  function downloadCSV() {
    const header = "Date,Description,Category,Type,Payment Method,Amount\n";
    const body = report.txs
      .map((t) => [t.date, `"${t.description}"`, t.category, t.type, t.paymentMethod, t.amount].join(","))
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finance-report-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const rows = [
    { label: "Monthly Income", value: formatINR(report.income), cls: "text-income" },
    { label: "Monthly Expenses", value: formatINR(report.expenses), cls: "text-expense" },
    { label: "Monthly Savings", value: formatINR(report.savings), cls: "text-savings" },
    { label: "Savings Rate", value: `${report.rate.toFixed(1)}%`, cls: "text-savings" },
    { label: "Highest Spending Category", value: report.cats[0]?.category ?? "—", cls: "text-foreground" },
    { label: "Budget Status", value: report.budgetStatus, cls: "text-info" },
  ];

  return (
    <AppLayout
      title="Monthly Report"
      description="Summarise any month in one page"
      action={
        <div className="flex gap-2 print:hidden">
          <Button size="sm" variant="outline" onClick={downloadCSV}>
            <Download className="size-4" /> CSV
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="size-4" /> Print Report
          </Button>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <Label className="text-sm text-muted-foreground">Select month</Label>
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m} value={m}>{monthLabel(m)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">
              {monthLabel(month)} Report {user ? `— ${user.name}` : ""}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report.txs.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No transactions recorded for {monthLabel(month)}.
              </p>
            ) : (
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((r) => (
                  <div key={r.label} className="rounded-xl border border-border p-4">
                    <dt className="text-xs font-medium uppercase text-muted-foreground">{r.label}</dt>
                    <dd className={`mt-1 truncate text-xl font-bold ${r.cls}`}>{r.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </CardContent>
        </Card>

        {report.txs.length > 0 ? (
          <>
            <Card className="rounded-2xl shadow-sm">
              <CardHeader><CardTitle className="text-base">Monthly Overview</CardTitle></CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.chart}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#16a34a" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#dc2626" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="savings" name="Savings" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader><CardTitle className="text-base">Transactions in {monthLabel(month)}</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[600px] text-sm">
                    <thead className="border-y border-border bg-secondary/60 text-left text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="p-3 font-semibold">Date</th>
                        <th className="p-3 font-semibold">Description</th>
                        <th className="p-3 font-semibold">Category</th>
                        <th className="p-3 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.txs.map((t) => (
                        <tr key={t.id} className="border-b border-border last:border-0">
                          <td className="whitespace-nowrap p-3 text-muted-foreground">{t.date}</td>
                          <td className="p-3 font-medium">{t.description}</td>
                          <td className="p-3">{t.category}</td>
                          <td className={`whitespace-nowrap p-3 text-right font-semibold ${t.type === "income" ? "text-income" : "text-expense"}`}>
                            {t.type === "income" ? "+" : "-"}
                            {formatINR(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </AppLayout>
  );
}
