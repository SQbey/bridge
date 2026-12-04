"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function NavBar({ displayName }: { displayName: string }) {
  const router = useRouter();

  async function onLogout() {
    await api.logout();
    router.push("/login");
  }

  return (
    <nav className="flex items-center justify-between border-b border-border-subtle px-8 py-4">
      <Link href="/dashboard" className="font-semibold tracking-tight">
        BRIDGE
      </Link>
      <div className="flex items-center gap-6 text-sm text-white/70">
        <Link href="/dashboard" className="hover:text-white">
          Dashboard
        </Link>
        <Link href="/connections" className="hover:text-white">
          Connections
        </Link>
        <span className="text-white/40">{displayName}</span>
        <button onClick={onLogout} className="btn-secondary px-3 py-1.5">
          Sign out
        </button>
      </div>
    </nav>
  );
}
