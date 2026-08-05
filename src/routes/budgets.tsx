import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppLayout } from "@/components/finance/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EXPENSE_CATEGORIES,
  currentMonthKey,
  formatINR,
  lastMonthKeys,
  monthKey,
  monthLabel,
  safeRate,
} from "@/lib/finance";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/budgets")({
  head: () => ({
    meta: [
      { title: "Budgets — Personal Finance Analytics" },
      {
        name: "description",
        content: "Set monthly category budgets and track usage with progress bars and status alerts.",
      },
      { property: "og:title", content: "Budgets — Personal Finance Analytics" },
      {
        property: "og:description",
        content: "Create monthly budgets per category and see exactly how much is left.",
      },
    ],
  }),
  component: BudgetsPage,
});

function status(usage: number) {
  if (usage > 100) return { label: "Exceeded", cls: "bg-expense-soft text-expense", bar: "bg-expense" };
  if (usage > 90) return { label: "Warning", cls: "bg-expense-soft text-expense", bar: "bg-expense" };
  if (usage >= 70) return { label: "Near Limit", cls: "bg-warning-soft text-warning", bar: "bg-warning" };
  return { label: "On Track", cls: "bg-income-soft text-income", bar: "bg-income" };
}

function BudgetsPage() {
  const { budgets, transactions, saveBudget, deleteBudget } = useStore();
  const months = useMemo(() => [...lastMonthKeys(6), ...futureMonths()], []);
  const [month, setMonth] = useState(currentMonthKey());
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [formMonth, setFormMonth] = useState(currentMonthKey());
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    const monthTxs = transactions.filter((t) => monthKey(t.date) === month && t.type === "expense");
    return budgets
      .filter((b) => b.month === month)
      .map((b) => {
        const spent = monthTxs.filter((t) => t.category === b.category).reduce((s, t) => s + t.amount, 0);
        return { ...b, spent, remaining: b.amount - spent, usage: safeRate(spent, b.amount) };
      })
      .sort((a, b) => b.usage - a.usage);
  }, [budgets, transactions, month]);

  const totals = rows.reduce(
    (acc, r) => ({ budget: acc.budget + r.amount, spent: acc.spent + r.spent }),
    { budget: 0, spent: 0 },
  );

  function submit() {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return setError("Enter a valid budget amount.");
    saveBudget({ category, amount: value, month: formMonth });
    toast.success("Budget saved successfully.");
    setOpen(false);
    setAmount("");
    setMonth(formMonth);
    setError("");
  }

  return (
    <AppLayout
      title="Budgets"
      description="Set monthly limits and track your spending"
      action={
        <Button size="sm" onClick={() => { setFormMonth(month); setOpen(true); }}>
          <Plus className="size-4" /> Add Budget
        </Button>
      }
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add / Update Budget</DialogTitle>
            <DialogDescription>Set a monthly spending limit for a category.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bamount">Monthly Budget (₹)</Label>
              <Input id="bamount" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="8000" />
            </div>
            <div className="space-y-2">
              <Label>Month</Label>
              <Select value={formMonth} onValueChange={setFormMonth}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {months.map((m) => (
                    <SelectItem key={m} value={m}>{monthLabel(m)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {error ? <p className="text-sm font-medium text-expense">{error}</p> : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Save Budget</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Label className="text-sm text-muted-foreground">Month</Label>
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m} value={m}>{monthLabel(m)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {rows.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            Total budget {formatINR(totals.budget)} • Spent {formatINR(totals.spent)} • Remaining{" "}
            {formatINR(totals.budget - totals.spent)}
          </p>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col items-center gap-3 p-12 text-center">
            <Wallet className="size-10 text-muted-foreground" />
            <p className="font-semibold">No budgets for {monthLabel(month)}.</p>
            <p className="text-sm text-muted-foreground">Create a category budget to track your spending limits.</p>
            <Button onClick={() => { setFormMonth(month); setOpen(true); }}>
              <Plus className="size-4" /> Add Budget
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => {
            const s = status(r.usage);
            return (
              <Card key={r.id} className="rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <CardTitle className="truncate text-base">{r.category}</CardTitle>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete budget"
                      className="text-muted-foreground"
                      onClick={() => { deleteBudget(r.id); toast.success("Budget removed."); }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-semibold">{formatINR(r.spent)} spent</span>
                    <span className="text-muted-foreground">of {formatINR(r.amount)}</span>
                  </div>
                  <Progress value={Math.min(r.usage, 100)} indicatorClassName={s.bar} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{r.usage.toFixed(1)}% used</span>
                    <span className={r.remaining < 0 ? "text-expense" : ""}>
                      {r.remaining < 0 ? `${formatINR(-r.remaining)} over` : `${formatINR(r.remaining)} remaining`}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}

function futureMonths(): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 1; i <= 2; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}
