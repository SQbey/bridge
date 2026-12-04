import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center px-6 py-28 text-center">
      <span className="mb-6 rounded-full border border-border-subtle bg-bg-raised px-4 py-1 text-sm text-accent-blue">
        Open Source · Apache 2.0
      </span>
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
        Connect Everything.
        <br />
        <span className="bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">
          Automate Anything.
        </span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-white/60">
        BRIDGE is an open-source platform for connecting your accounts, APIs and
        services from a single, self-hostable control center.
      </p>
      <div className="mt-10 flex gap-4">
        <Link href="/register" className="btn-primary px-6 py-3">
          Get Started
        </Link>
        <Link href="/login" className="btn-secondary px-6 py-3">
          Sign In
        </Link>
      </div>
    </main>
  );
}
