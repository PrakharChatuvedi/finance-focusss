import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LineChart, Lock, Mail, PiggyBank } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Login — Personal Finance Analytics Dashboard" },
      {
        name: "description",
        content:
          "Sign in to your Personal Finance Analytics Dashboard to track income, expenses, budgets and savings.",
      },
      { property: "og:title", content: "Login — Personal Finance Analytics Dashboard" },
      {
        property: "og:description",
        content: "Track. Analyze. Plan. Sign in or use the demo account to explore the dashboard.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login, ready, user } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && user) navigate({ to: "/dashboard", replace: true });
  }, [ready, user, navigate]);

  function submit(mail: string, pass: string) {
    if (!mail.trim() || !pass) return setError("Email and password are required.");
    const res = login(mail, pass);
    if (!res.ok) return setError(res.error ?? "Unable to sign in.");
    toast.success("Welcome back!");
    navigate({ to: "/dashboard", replace: true });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-primary-foreground/15">
            <PiggyBank className="size-6" />
          </div>
          <span className="text-lg font-bold">Finance Analytics</span>
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-bold leading-tight">
            Personal Finance
            <br />
            Analytics Dashboard
          </h2>
          <p className="max-w-md text-primary-foreground/80">
            Turning personal financial records into meaningful insights — income, expenses, budgets,
            savings and monthly reports in one interactive dashboard.
          </p>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li>• Automatic savings and budget calculations</li>
            <li>• Interactive income, expense and category charts</li>
            <li>• Monthly reports you can print or export</li>
          </ul>
        </div>
        <div className="flex items-center gap-2 text-sm text-primary-foreground/70">
          <LineChart className="size-4" /> Track. Analyze. Plan.
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md rounded-2xl shadow-sm">
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="space-y-1 text-center">
              <h1 className="text-2xl font-bold">Welcome back</h1>
              <p className="text-sm text-muted-foreground">Sign in to continue to your dashboard</p>
            </div>

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                submit(email, password);
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    className="pl-9"
                    value={email}
                    maxLength={255}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    className="pl-9"
                    value={password}
                    maxLength={64}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error ? <p className="text-sm font-medium text-expense">{error}</p> : null}

              <Button type="submit" className="w-full">Login</Button>
            </form>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setEmail(DEMO_EMAIL);
                setPassword(DEMO_PASSWORD);
                submit(DEMO_EMAIL, DEMO_PASSWORD);
              }}
            >
              Demo Login
            </Button>

            <div className="rounded-xl bg-info-soft p-3 text-center text-xs text-info">
              Demo account — {DEMO_EMAIL} / {DEMO_PASSWORD}
            </div>

            <p className="text-center text-sm text-muted-foreground">
              New here?{" "}
              <Link to="/register" className="font-semibold text-primary hover:underline">
                Create Account
              </Link>
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
