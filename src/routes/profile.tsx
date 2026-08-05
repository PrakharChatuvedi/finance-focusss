import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CalendarDays, LogOut, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppLayout } from "@/components/finance/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatINR, sumBy } from "@/lib/finance";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Personal Finance Analytics" },
      {
        name: "description",
        content: "View your account details, update your name, change your password or sign out.",
      },
      { property: "og:title", content: "Profile — Personal Finance Analytics" },
      { property: "og:description", content: "Manage your account details and security." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, transactions, updateName, changePassword, logout } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState("");

  if (!user) return null;

  const income = sumBy(transactions, "income");
  const expenses = sumBy(transactions, "expense");

  return (
    <AppLayout title="Profile" description="Your account details">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle className="text-base">Account</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <UserRound className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate font-medium">{user.name}</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
              <span>Account created on {user.createdAt}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-income-soft p-3">
                <p className="text-xs text-muted-foreground">Total income recorded</p>
                <p className="font-bold text-income">{formatINR(income)}</p>
              </div>
              <div className="rounded-xl bg-expense-soft p-3">
                <p className="text-xs text-muted-foreground">Total expenses recorded</p>
                <p className="font-bold text-expense">{formatINR(expenses)}</p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full text-expense"
              onClick={() => {
                logout();
                navigate({ to: "/", replace: true });
              }}
            >
              <LogOut className="size-4" /> Logout
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle className="text-base">Edit Name</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="pname">Full Name</Label>
                <Input id="pname" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <Button
                onClick={() => {
                  if (!name.trim()) {
                    toast.error("Name cannot be empty.");
                    return;
                  }
                  updateName(name);
                  toast.success("Name updated successfully.");
                }}
              >
                Save Name
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="cur">Current Password</Label>
                <Input id="cur" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new">New Password</Label>
                <Input id="new" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnf">Confirm New Password</Label>
                <Input id="cnf" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
              {pwError ? <p className="text-sm font-medium text-expense">{pwError}</p> : null}
              <Button
                onClick={() => {
                  setPwError("");
                  if (next !== confirm) return setPwError("New passwords do not match.");
                  const res = changePassword(current, next);
                  if (!res.ok) return setPwError(res.error ?? "Unable to change password.");
                  setCurrent("");
                  setNext("");
                  setConfirm("");
                  toast.success("Password changed successfully.");
                }}
              >
                Update Password
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
