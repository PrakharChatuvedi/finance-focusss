import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Tone = "income" | "expense" | "savings" | "info" | "warning";

const TONES: Record<Tone, { text: string; bg: string }> = {
  income: { text: "text-income", bg: "bg-income-soft" },
  expense: { text: "text-expense", bg: "bg-expense-soft" },
  savings: { text: "text-savings", bg: "bg-savings-soft" },
  info: { text: "text-info", bg: "bg-info-soft" },
  warning: { text: "text-warning", bg: "bg-warning-soft" },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone: Tone;
}) {
  const t = TONES[tone];
  return (
    <Card className="rounded-2xl border-border shadow-sm">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className={cn("mt-1 truncate text-2xl font-bold tracking-tight", t.text)}>{value}</p>
          {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        <div className={cn("grid size-11 shrink-0 place-items-center rounded-xl", t.bg, t.text)}>
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  );
}
