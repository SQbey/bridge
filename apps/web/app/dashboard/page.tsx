"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, type ConnectedAccount, type User } from "@/lib/api";
import { NavBar } from "@/components/NavBar";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.me(), api.connections()])
      .then(([meRes, connRes]) => {
        setUser(meRes.user);
        setAccounts(connRes.accounts);
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading || !user) {
    return <main className="p-8 text-white/50">Loading…</main>;
  }

  return (
    <>
      <NavBar displayName={user.displayName} />
      <main className="mx-auto max-w-6xl px-8 py-10">
        <h1 className="text-2xl font-semibold">
          Welcome back, {user.displayName.split(" ")[0]}
        </h1>
        <p className="mt-1 text-white/50">Here&apos;s what&apos;s happening across your BRIDGE.</p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Connected accounts" value={accounts.length} />
          <StatCard label="Active automations" value={0} hint="Workflow builder coming soon" />
          <StatCard label="Webhook events (24h)" value={0} hint="See Connections → Webhooks" />
        </div>

        <section className="mt-10">
          <h2 className="text-lg font-medium">Connected accounts</h2>
          {accounts.length === 0 ? (
            <p className="mt-3 text-white/50">
              You haven&apos;t connected any services yet.{" "}
              <a href="/connections" className="text-accent-blue">
                Connect one now
              </a>
              .
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {accounts.map((acc) => (
                <li key={acc.id} className="card flex items-center justify-between px-4 py-3">
                  <span>
                    {acc.provider} — {acc.providerUsername}
                  </span>
                  <span className="text-xs text-white/40">
                    connected {new Date(acc.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="card p-5">
      <p className="text-sm text-white/50">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-white/30">{hint}</p>}
    </div>
  );
}
