"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, type ConnectedAccount, type User } from "@/lib/api";
import { NavBar } from "@/components/NavBar";

const SUPPORTED_PROVIDERS = [
  { key: "DISCORD", label: "Discord", live: true },
  { key: "GITHUB", label: "GitHub", live: false },
  { key: "GOOGLE", label: "Google", live: false },
  { key: "GITLAB", label: "GitLab", live: false },
  { key: "SLACK", label: "Slack", live: false },
] as const;

export default function ConnectionsPage() {
  return (
    <Suspense fallback={<main className="p-8 text-white/50">Loading…</main>}>
      <ConnectionsPageContent />
    </Suspense>
  );
}

function ConnectionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyProvider, setBusyProvider] = useState<string | null>(null);

  const notice = searchParams.get("connected");
  const error = searchParams.get("error");

  useEffect(() => {
    Promise.all([api.me(), api.connections()])
      .then(([meRes, connRes]) => {
        setUser(meRes.user);
        setAccounts(connRes.accounts);
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  async function connectDiscord() {
    setBusyProvider("DISCORD");
    try {
      const { url } = await api.discordAuthorizeUrl();
      window.location.href = url;
    } catch (err) {
      setBusyProvider(null);
      alert(err instanceof Error ? err.message : "Failed to start Discord connection");
    }
  }

  async function disconnectDiscord() {
    setBusyProvider("DISCORD");
    await api.disconnectDiscord();
    const { accounts: fresh } = await api.connections();
    setAccounts(fresh);
    setBusyProvider(null);
  }

  if (loading || !user) {
    return <main className="p-8 text-white/50">Loading…</main>;
  }

  return (
    <>
      <NavBar displayName={user.displayName} />
      <main className="mx-auto max-w-4xl px-8 py-10">
        <h1 className="text-2xl font-semibold">Account Connections</h1>
        <p className="mt-1 text-white/50">
          Connect your accounts via each provider&apos;s official OAuth flow. BRIDGE never asks
          for your passwords.
        </p>

        {notice && (
          <p className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
            Connected {notice} successfully.
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            Connection failed: {error}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {SUPPORTED_PROVIDERS.map((provider) => {
            const connected = accounts.find((a) => a.provider === provider.key);
            return (
              <div key={provider.key} className="card flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-medium">{provider.label}</p>
                  <p className="text-sm text-white/40">
                    {connected
                      ? `Connected as ${connected.providerUsername}`
                      : provider.live
                        ? "Not connected"
                        : "Integration not yet implemented"}
                  </p>
                </div>
                {provider.live ? (
                  connected ? (
                    <button
                      onClick={disconnectDiscord}
                      disabled={busyProvider === provider.key}
                      className="btn-secondary px-4 py-2 text-sm"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={connectDiscord}
                      disabled={busyProvider === provider.key}
                      className="btn-primary px-4 py-2 text-sm"
                    >
                      Connect
                    </button>
                  )
                ) : (
                  <button disabled className="btn-secondary px-4 py-2 text-sm opacity-40">
                    Coming soon
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
