import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { buildDemoUser } from "./demo-data";
import { hashPassword, uid, type Budget, type Transaction, type User } from "./finance";

const KEY = "pfad.v1";

interface DB {
  users: User[];
  transactions: Transaction[];
  budgets: Budget[];
  sessionUserId: string | null;
}

function seed(): DB {
  const { user, transactions, budgets } = buildDemoUser();
  return { users: [user], transactions, budgets, sessionUserId: null };
}

function load(): DB {
  if (typeof window === "undefined") return { users: [], transactions: [], budgets: [], sessionUserId: null };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const fresh = seed();
      window.localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as DB;
  } catch {
    return seed();
  }
}

interface StoreValue {
  ready: boolean;
  user: User | null;
  transactions: Transaction[];
  budgets: Budget[];
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  addTransaction: (t: Omit<Transaction, "id" | "userId">) => void;
  updateTransaction: (id: string, t: Omit<Transaction, "id" | "userId">) => void;
  deleteTransaction: (id: string) => void;
  saveBudget: (b: Omit<Budget, "id" | "userId">) => void;
  deleteBudget: (id: string) => void;
  updateName: (name: string) => void;
  changePassword: (current: string, next: string) => { ok: boolean; error?: string };
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>({ users: [], transactions: [], budgets: [], sessionUserId: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDb(load());
    setReady(true);
  }, []);

  const persist = useCallback((next: DB) => {
    setDb(next);
    if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const user = useMemo(
    () => db.users.find((u) => u.id === db.sessionUserId) ?? null,
    [db.users, db.sessionUserId],
  );

  const transactions = useMemo(
    () =>
      db.transactions
        .filter((t) => t.userId === db.sessionUserId)
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [db.transactions, db.sessionUserId],
  );

  const budgets = useMemo(
    () => db.budgets.filter((b) => b.userId === db.sessionUserId),
    [db.budgets, db.sessionUserId],
  );

  const value: StoreValue = {
    ready,
    user,
    transactions,
    budgets,
    login: (email, password) => {
      const found = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) return { ok: false, error: "No account found with this email." };
      if (found.password !== hashPassword(password)) return { ok: false, error: "Incorrect password." };
      persist({ ...db, sessionUserId: found.id });
      return { ok: true };
    },
    register: (name, email, password) => {
      const clean = email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === clean))
        return { ok: false, error: "An account with this email already exists." };
      const newUser: User = {
        id: uid(),
        name: name.trim(),
        email: clean,
        password: hashPassword(password),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      persist({ ...db, users: [...db.users, newUser], sessionUserId: newUser.id });
      return { ok: true };
    },
    logout: () => persist({ ...db, sessionUserId: null }),
    addTransaction: (t) => {
      if (!db.sessionUserId) return;
      persist({
        ...db,
        transactions: [...db.transactions, { ...t, id: uid(), userId: db.sessionUserId }],
      });
    },
    updateTransaction: (id, t) => {
      persist({
        ...db,
        transactions: db.transactions.map((x) => (x.id === id ? { ...x, ...t } : x)),
      });
    },
    deleteTransaction: (id) => {
      persist({ ...db, transactions: db.transactions.filter((x) => x.id !== id) });
    },
    saveBudget: (b) => {
      if (!db.sessionUserId) return;
      const existing = db.budgets.find(
        (x) => x.userId === db.sessionUserId && x.category === b.category && x.month === b.month,
      );
      if (existing) {
        persist({
          ...db,
          budgets: db.budgets.map((x) => (x.id === existing.id ? { ...x, amount: b.amount } : x)),
        });
      } else {
        persist({ ...db, budgets: [...db.budgets, { ...b, id: uid(), userId: db.sessionUserId }] });
      }
    },
    deleteBudget: (id) => persist({ ...db, budgets: db.budgets.filter((x) => x.id !== id) }),
    updateName: (name) => {
      persist({
        ...db,
        users: db.users.map((u) => (u.id === db.sessionUserId ? { ...u, name: name.trim() } : u)),
      });
    },
    changePassword: (current, next) => {
      if (!user) return { ok: false, error: "Not signed in." };
      if (user.password !== hashPassword(current)) return { ok: false, error: "Current password is incorrect." };
      if (next.length < 6) return { ok: false, error: "New password must be at least 6 characters." };
      persist({
        ...db,
        users: db.users.map((u) => (u.id === user.id ? { ...u, password: hashPassword(next) } : u)),
      });
      return { ok: true };
    },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
