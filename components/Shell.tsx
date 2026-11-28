"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MERCHANTS, PARTNER, SCENARIOS, merchantName, type ScenarioId } from "@/lib/data";
import { guidedSteps, useDemo } from "@/lib/state";
import { btn, btnGhost } from "./ui";

export function Logo() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="3" fill="#1e1b4b" />
      <rect x="2" y="8" width="20" height="2.5" fill="#4338ca" />
      <path d="M15.5 14.2a2.6 2.6 0 1 1-.8-2.3" stroke="#c7d2fe" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M14.9 10.6v1.6h-1.6" stroke="#c7d2fe" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/inventory", label: "1 · Identify" },
  { href: "/request", label: "2 · Submit" },
  { href: "/processing", label: "3 · Process" },
  { href: "/results", label: "4 · Outcomes" },
  { href: "/review", label: "5 · Review & apply" },
  { href: "/reports", label: "Reports & history" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useDemo();
  const path = usePathname();
  const [picker, setPicker] = useState(false);
  const nav = state.perspective === "partner" ? [...NAV, { href: "/partner", label: "Partner dashboard" }] : NAV;

  return (
    <div className={state.guided ? "pb-44" : ""}>
      <div className="bg-amber-100 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
        <span aria-hidden>⚠ </span>Simulation only. Fictional data, no live Mastercard Gateway or Account Updater calls, and no
        real account information is changed.
      </div>

      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <Logo />
            <span className="text-lg font-semibold tracking-tight">Account Updater</span>
            <span className="hidden rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-500 sm:inline">
              Demo
            </span>
          </Link>

          <div className="flex items-center rounded-lg bg-stone-100 p-0.5 text-sm" role="radiogroup" aria-label="Perspective">
            {(["merchant", "partner"] as const).map((p) => (
              <button
                key={p}
                role="radio"
                aria-checked={state.perspective === p}
                onClick={() => dispatch({ type: "PERSPECTIVE", perspective: p })}
                className={`rounded-md px-3 py-1 ${state.perspective === p ? "bg-white font-semibold shadow-sm" : "text-stone-600"}`}
              >
                {p === "merchant" ? "Merchant" : "Partner / acquirer"}
              </button>
            ))}
          </div>

          <div className="text-xs text-stone-500">
            {state.perspective === "merchant" ? (
              <>Signed in as <b className="text-stone-800">{merchantName(state.merchantId)}</b></>
            ) : (
              <label className="flex items-center gap-1.5">
                {PARTNER.name} · viewing
                <select
                  value={state.merchantId}
                  onChange={(e) => dispatch({ type: "MERCHANT", merchantId: e.target.value })}
                  className="rounded border border-stone-300 bg-white px-1.5 py-0.5 text-xs text-stone-800"
                >
                  {MERCHANTS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="ml-auto flex gap-2">
            <button onClick={() => setPicker(true)} className={btn}>
              ▶ Guided demo
            </button>
            <button
              onClick={() => {
                if (confirm("Reset the demo to its starting data?")) dispatch({ type: "RESET" });
              }}
              className={btnGhost}
            >
              Reset
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 text-sm sm:px-6" aria-label="Workflow">
          {nav.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 ${active ? "bg-indigo-900 text-white" : "text-stone-600 hover:bg-stone-100"}`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>

      <footer className="border-t border-stone-200">
        <div className="mx-auto max-w-7xl px-4 py-4 text-sm sm:px-6">
          <a href="https://mastercard-gateway-demo-hub.vercel.app" className="text-indigo-700 hover:text-indigo-900 hover:underline">
            ← Back to Demo Hub
          </a>
        </div>
      </footer>

      {picker && <ScenarioPicker onClose={() => setPicker(false)} />}
      <GuidedPanel />
    </div>
  );
}

export function ScenarioPicker({ onClose }: { onClose: () => void }) {
  const { dispatch } = useDemo();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Choose a guided scenario"
        className="animate-rise w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">Choose a guided scenario</h2>
            <p className="text-sm text-stone-500">Each run starts from fresh demo data, so it plays the same way every time.</p>
          </div>
          <button onClick={onClose} className="text-xl text-stone-400 hover:text-stone-700" aria-label="Close">
            ×
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                dispatch({ type: "GUIDED_START", scenarioId: s.id as ScenarioId });
                onClose();
              }}
              className="rounded-lg border border-stone-200 p-3 text-left hover:border-indigo-700 hover:bg-indigo-50/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-900 text-xs font-bold text-white">{s.id}</span>
                <span className="text-sm font-semibold">{s.title}</span>
                <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-stone-400">{s.perspective}</span>
              </div>
              <p className="mt-1.5 text-xs text-stone-600">{s.summary}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function GuidedPanel() {
  const { state, dispatch } = useDemo();
  const router = useRouter();
  const last = useRef<string | null>(null);
  const g = state.guided;

  // Follow the guided step to its screen whenever it changes.
  useEffect(() => {
    if (!g) {
      last.current = "";
      return;
    }
    const key = `${g.scenarioId}-${g.step}-${g.requestId ?? ""}`;
    // On first mount (a page load or reload) stay where the presenter is.
    if (last.current === null) {
      last.current = key;
      return;
    }
    if (key === last.current) return;
    last.current = key;
    router.push(guidedSteps(g.scenarioId)[g.step].route(state));
  }, [g, state, router]);

  if (!g) return null;
  const steps = guidedSteps(g.scenarioId);
  const step = steps[g.step];
  const sc = SCENARIOS.find((s) => s.id === g.scenarioId)!;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-200 bg-white shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
            Guided · Scenario {sc.id}: {sc.title} · Step {g.step + 1} of {steps.length}
          </div>
          <div className="mt-0.5 font-semibold">{step.title}</div>
          <p className="mt-0.5 text-sm text-stone-600">{step.body}</p>
          <div className="mt-2 flex gap-1" aria-hidden>
            {steps.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= g.step ? "bg-indigo-700" : "bg-stone-200"}`} />
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btnGhost} disabled={g.step === 0} onClick={() => dispatch({ type: "GUIDED_GO", step: g.step - 1 })}>
            ← Previous
          </button>
          {g.step < steps.length - 1 ? (
            <button className={btn} onClick={() => dispatch({ type: "GUIDED_GO", step: g.step + 1 })}>
              Next →
            </button>
          ) : (
            <button className={btn} onClick={() => dispatch({ type: "GUIDED_EXIT" })}>
              Finish
            </button>
          )}
          <button className={btnGhost} onClick={() => dispatch({ type: "GUIDED_START", scenarioId: g.scenarioId })}>
            Restart
          </button>
          <button className={btnGhost} onClick={() => dispatch({ type: "GUIDED_EXIT" })}>
            Exit
          </button>
        </div>
      </div>
    </div>
  );
}
