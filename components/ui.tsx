import { ELIGIBILITY, OUTCOMES, type Eligibility, type Outcome } from "@/lib/data";

// Status chips always pair an icon and words with the colour, so they never rely on colour alone.

export function EligibilityChip({ value }: { value: Eligibility }) {
  const e = ELIGIBILITY[value];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${e.cls}`}>
      <span aria-hidden>{e.icon}</span>
      {e.label}
    </span>
  );
}

export function OutcomeChip({ value }: { value: Outcome }) {
  const o = OUTCOMES[value];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${o.cls}`}>
      <span aria-hidden>{o.icon}</span>
      {o.label}
    </span>
  );
}

export function StatusChip({ status }: { status: "SUBMITTED" | "COMPLETED" }) {
  return status === "COMPLETED" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
      <span aria-hidden>●</span> Completed (simulated)
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
      <span aria-hidden>○</span> Submitted, awaiting processing
    </span>
  );
}

export function PageHeader({ step, title, children }: { step?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5">
      {step && <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">{step}</div>}
      <h1 className="mt-0.5 text-xl font-semibold tracking-tight">{title}</h1>
      {children && <div className="mt-1 max-w-3xl text-sm text-stone-600">{children}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-stone-200 bg-white ${className}`}>{children}</div>;
}

export const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-md bg-indigo-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40";
export const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-700 hover:bg-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40";

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center text-sm text-stone-500">{children}</div>;
}
