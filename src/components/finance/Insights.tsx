import { AlertTriangle, CheckCircle2, Info, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  byCategory,
  formatINR,
  monthKey,
  safeRate,
  sumBy,
  type Budget,
  type Transaction,
} from "@/lib/finance";

type Insight = { tone: "good" | "warn" | "bad" | "info"; text: string };

export function buildInsights(
  transactions: Transaction[],
  budgets: Budget[],
  month: string,
): Insight[] {
  const monthTxs = transactions.filter((t) => monthKey(t.date) === month);
  const income = sumBy(monthTxs, "income");
  const expenses = sumBy(monthTxs, "expense");
  const savings = income - expenses;
  const rate = safeRate(savings, income);
  const cats = byCategory(monthTxs);
  const out: Insight[] = [];

  if (monthTxs.length === 0) {
    return [{ tone: "info", text: "No transactions recorded for this month yet." }];
  }
  if (expenses > income) {
    out.push({ tone: "bad", text: "Your expenses are higher than your income this month." });
  }
  if (rate >= 30) {
    out.push({ tone: "good", text: `You are maintaining a healthy savings rate of ${rate.toFixed(1)}% this month.` });
  } else if (income > 0 && rate > 0) {
    out.push({ tone: "warn", text: `Your savings rate is ${rate.toFixed(1)}%. Aim for at least 30%.` });
  }
  const top = cats[0];
  if (top) {
    out.push({
      tone: "info",
      text: `${top.category} is your highest spending category this month (${formatINR(top.amount)}).`,
    });
  }
  budgets
    .filter((b) => b.month === month)
    .forEach((b) => {
      const spent = monthTxs
        .filter((t) => t.type === "expense" && t.category === b.category)
        .reduce((s, t) => s + t.amount, 0);
      const usage = safeRate(spent, b.amount);
      if (usage > 100) {
        out.push({ tone: "bad", text: `Your ${b.category} budget has been exceeded by ${formatINR(spent - b.amount)}.` });
      } else if (usage >= 90) {
        out.push({ tone: "warn", text: `Your ${b.category} budget is close to its monthly limit.` });
      }
    });
  return out;
}

const STYLES = {
  good: { icon: CheckCircle2, cls: "bg-income-soft text-income" },
  warn: { icon: AlertTriangle, cls: "bg-warning-soft text-warning" },
  bad: { icon: AlertTriangle, cls: "bg-expense-soft text-expense" },
  info: { icon: Info, cls: "bg-info-soft text-info" },
} as const;

export function InsightsCard({ insights }: { insights: Insight[] }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="size-4 text-info" /> Financial Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {insights.map((i, idx) => {
          const s = STYLES[i.tone];
          return (
            <div key={idx} className={`flex items-start gap-3 rounded-xl p-3 text-sm ${s.cls}`}>
              <s.icon className="mt-0.5 size-4 shrink-0" />
              <span className="min-w-0">{i.text}</span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
