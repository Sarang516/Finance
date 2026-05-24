import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Finance</h1>
      <p className="mt-3 text-muted">
        Personal expense tracker for ICICI &amp; Kotak. Stocks coming later.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard"
          className="rounded-xl border border-muted/30 p-5 transition hover:border-accent"
        >
          <div className="text-lg font-medium">Dashboard</div>
          <div className="text-sm text-muted">Spend by category, trends, top merchants.</div>
        </Link>
        <Link
          href="/upload"
          className="rounded-xl border border-muted/30 p-5 transition hover:border-accent"
        >
          <div className="text-lg font-medium">Upload statement</div>
          <div className="text-sm text-muted">ICICI CSV or Kotak XLS.</div>
        </Link>
        <Link
          href="/transactions"
          className="rounded-xl border border-muted/30 p-5 transition hover:border-accent"
        >
          <div className="text-lg font-medium">Transactions</div>
          <div className="text-sm text-muted">Filter, search, recategorize.</div>
        </Link>
        <Link
          href="/rules"
          className="rounded-xl border border-muted/30 p-5 transition hover:border-accent"
        >
          <div className="text-lg font-medium">Rules</div>
          <div className="text-sm text-muted">Auto-categorization rules.</div>
        </Link>
      </div>

      <p className="mt-12 text-xs text-muted">
        Not connected to Supabase yet — copy <code>.env.example</code> to{" "}
        <code>.env.local</code> and follow <code>README.md</code>.
      </p>
    </main>
  );
}
