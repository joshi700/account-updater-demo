"use client";

// Client-side demo state. Every action is a pure function of the previous state, so the
// same clicks always give the same result. Nothing here makes a network call.

import { createContext, useContext, useEffect, useReducer, useState } from "react";
import {
  ELIGIBILITY,
  HOME_MERCHANT,
  SCENARIOS,
  SEED_ACCOUNTS,
  type CardValues,
  type Outcome,
  type Perspective,
  type ScenarioId,
  type StoredAccount,
} from "./data";

export type RecordResult = {
  recordId: string;
  outcome: Outcome;
  returned?: CardValues;
  processedAt: string;
  applied: boolean;
};

export type UpdateRequest = {
  id: string;
  merchantId: string;
  scenarioId: ScenarioId | null;
  mode: "individual" | "batch";
  status: "SUBMITTED" | "COMPLETED";
  submittedAt: string;
  completedAt?: string;
  recordIds: string[];
  results: RecordResult[];
};

export type HistoryEntry = {
  recordId: string;
  requestId: string;
  merchantId: string;
  action: "SUBMITTED" | "RESULT" | "APPLIED";
  detail: string;
  previous?: CardValues;
  next?: CardValues;
  at: string;
};

export type Guided = { scenarioId: ScenarioId; step: number; requestId: string | null };

export type State = {
  perspective: Perspective;
  merchantId: string;
  accounts: StoredAccount[];
  selection: string[];
  requests: UpdateRequest[];
  currentRequestId: string | null;
  history: HistoryEntry[];
  counter: number;
  tick: number;
  guided: Guided | null;
};

export type Action =
  | { type: "PERSPECTIVE"; perspective: Perspective }
  | { type: "MERCHANT"; merchantId: string }
  | { type: "TOGGLE"; id: string }
  | { type: "SELECT_ALL_ELIGIBLE" }
  | { type: "CLEAR_SELECTION" }
  | { type: "SUBMIT"; scenarioId?: ScenarioId | null }
  | { type: "PROCESS"; requestId: string }
  | { type: "APPLY"; requestId: string; recordId: string }
  | { type: "CURRENT"; requestId: string }
  | { type: "GUIDED_START"; scenarioId: ScenarioId }
  | { type: "GUIDED_GO"; step: number }
  | { type: "GUIDED_EXIT" }
  | { type: "RESET" }
  | { type: "LOAD"; state: State };

// ---------------------------------------------------------------------------
// Simulated clock: each action moves time on by a few minutes from a fixed start.

const START = Date.UTC(2026, 9, 9, 9, 0);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function stamp(tick: number) {
  const d = new Date(START + tick * 4 * 60000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm}`;
}

// ---------------------------------------------------------------------------
// Pure operations (also used to build the seeded history and by the guided demo)

export const isEligible = (a: StoredAccount) => ELIGIBILITY[a.eligibility].eligible;

export function visibleAccounts(s: State) {
  return s.accounts.filter((a) => a.merchantId === s.merchantId);
}

function submit(s: State, scenarioId: ScenarioId | null = null): State {
  const ids = s.selection.filter((id) => {
    const a = s.accounts.find((x) => x.id === id);
    return a && isEligible(a) && a.merchantId === s.merchantId;
  });
  if (ids.length === 0) return s;
  const mode = ids.length === 1 ? "individual" : "batch";
  const n = s.counter + 1;
  const id = `${mode === "batch" ? "AUB" : "AUR"}-2026-${String(n).padStart(4, "0")}`;
  const tick = s.tick + 1;
  const at = stamp(tick);
  const req: UpdateRequest = {
    id,
    merchantId: s.merchantId,
    scenarioId,
    mode,
    status: "SUBMITTED",
    submittedAt: at,
    recordIds: ids,
    results: [],
  };
  return {
    ...s,
    counter: n,
    tick,
    selection: [],
    requests: [req, ...s.requests],
    currentRequestId: id,
    history: [
      ...ids.map((r) => ({
        recordId: r,
        requestId: id,
        merchantId: s.merchantId,
        action: "SUBMITTED" as const,
        detail: `Included in ${mode} request`,
        at,
      })),
      ...s.history,
    ],
  };
}

function processReq(s: State, requestId: string): State {
  const req = s.requests.find((r) => r.id === requestId);
  if (!req || req.status === "COMPLETED") return s;
  const tick = s.tick + 1;
  const at = stamp(tick);
  const results: RecordResult[] = req.recordIds.map((rid) => {
    const a = s.accounts.find((x) => x.id === rid)!;
    return { recordId: rid, outcome: a.outcome, returned: a.returned, processedAt: at, applied: false };
  });
  return {
    ...s,
    tick,
    requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: "COMPLETED", completedAt: at, results } : r)),
    accounts: s.accounts.map((a) => (req.recordIds.includes(a.id) ? { ...a, lastOutcome: a.outcome, lastReviewed: at.split(",")[0] } : a)),
    history: [
      ...results.map((r) => ({
        recordId: r.recordId,
        requestId,
        merchantId: req.merchantId,
        action: "RESULT" as const,
        detail: r.outcome,
        at,
      })),
      ...s.history,
    ],
  };
}

function apply(s: State, requestId: string, recordId: string): State {
  const req = s.requests.find((r) => r.id === requestId);
  const res = req?.results.find((r) => r.recordId === recordId);
  const acct = s.accounts.find((a) => a.id === recordId);
  if (!req || !res || !acct || res.applied || res.outcome !== "UPDATE_AVAILABLE" || !res.returned) return s;
  const tick = s.tick + 1;
  const at = stamp(tick);
  const next = res.returned;
  return {
    ...s,
    tick,
    requests: s.requests.map((r) =>
      r.id === requestId
        ? { ...r, results: r.results.map((x) => (x.recordId === recordId ? { ...x, applied: true } : x)) }
        : r,
    ),
    accounts: s.accounts.map((a) =>
      a.id === recordId
        ? { ...a, card: next, eligibility: "UPDATED", reason: `Updated from request ${requestId}`, lastReviewed: at.split(",")[0] }
        : a,
    ),
    history: [
      { recordId, requestId, merchantId: req.merchantId, action: "APPLIED", detail: "Simulated update applied", previous: acct.card, next, at },
      ...s.history,
    ],
  };
}

// ---------------------------------------------------------------------------
// Initial state: Lumen Fitness starts clean; the other merchants have earlier activity
// so the partner view has something to show.

function initialState(): State {
  let s: State = {
    perspective: "merchant",
    merchantId: HOME_MERCHANT,
    accounts: SEED_ACCOUNTS,
    selection: [],
    requests: [],
    currentRequestId: null,
    history: [],
    counter: 0,
    tick: -60,
    guided: null,
  };
  s = submit({ ...s, merchantId: "M-300", selection: ["DEMO-3001", "DEMO-3002", "DEMO-3003", "DEMO-3004"] });
  s = processReq(s, s.currentRequestId!);
  s = apply(s, s.currentRequestId!, "DEMO-3001");
  s = submit({ ...s, merchantId: "M-200", selection: ["DEMO-2003"] });
  s = processReq(s, s.currentRequestId!);
  return { ...s, merchantId: HOME_MERCHANT, currentRequestId: null, tick: 0 };
}

// ---------------------------------------------------------------------------
// Guided demo

export type GuidedStep = {
  title: string;
  body: string;
  route: (s: State) => string;
  /** Brings the state to where this step needs it (selects records, submits, processes). */
  enter: (s: State, sc: (typeof SCENARIOS)[number]) => State;
};

const firstUpdate = (s: State) => {
  const req = s.requests.find((r) => r.id === s.guided?.requestId);
  return req?.results.find((r) => r.outcome === "UPDATE_AVAILABLE")?.recordId;
};

const ensureSubmitted = (s: State, sc: (typeof SCENARIOS)[number]): State => {
  if (s.guided?.requestId) return s;
  const next = submit({ ...s, merchantId: sc.merchantId, selection: sc.records }, sc.id);
  if (next === s || next.counter === s.counter) return s;
  return { ...next, guided: { ...s.guided!, requestId: next.currentRequestId } };
};

const ensureProcessed = (s: State, sc: (typeof SCENARIOS)[number]): State => {
  const t = ensureSubmitted(s, sc);
  if (!t.guided?.requestId) return t;
  return processReq({ ...t, currentRequestId: t.guided!.requestId }, t.guided!.requestId!);
};

const MERCHANT_STEPS: GuidedStep[] = [
  {
    title: "Identify eligible cards",
    body: "The inventory shows the merchant's stored cards. Some have expired, some expire soon, and some declined recently. The cards for this scenario are already selected.",
    route: () => "/inventory",
    enter: (s, sc) => ({ ...s, perspective: sc.perspective, merchantId: sc.merchantId, selection: sc.records }),
  },
  {
    title: "Submit the update request",
    body: "Check the summary, then submit. One card makes an individual request; several make a batch. Each request gets a reference.",
    route: () => "/request",
    enter: (s, sc) => (s.guided?.requestId ? s : { ...s, merchantId: sc.merchantId, selection: sc.records }),
  },
  {
    title: "Simulate processing",
    body: "The request moves from submitted to results available. In the demo the results are predefined, and no service is called.",
    route: () => "/processing",
    enter: ensureSubmitted,
  },
  {
    title: "Review the outcomes",
    body: "Each card gets its own outcome, separate from the overall request status. Only cards with an update available can go on to be applied.",
    route: () => "/results",
    enter: ensureProcessed,
  },
  {
    title: "Review and apply",
    body: "Compare the existing and returned values, then apply the simulated update. Only the fictional demo record changes.",
    route: (s) => (firstUpdate(s) ? `/review?request=${s.guided?.requestId}&record=${firstUpdate(s)}` : "/results"),
    enter: ensureProcessed,
  },
  {
    title: "Reports and history",
    body: "The report totals every outcome, and the history shows each action. Both use the same data as the workflow screens.",
    route: () => "/reports",
    enter: ensureProcessed,
  },
];

const PARTNER_STEPS: GuidedStep[] = [
  {
    title: "Portfolio overview",
    body: "The acquirer sees every merchant it supports, with request activity, outcomes and exceptions in one place.",
    route: () => "/partner",
    enter: (s) => ({ ...s, perspective: "partner" }),
  },
  {
    title: "Drill into a merchant",
    body: "Open Harbor Streaming to see its stored cards. Its eligible cards are selected for a batch.",
    route: () => "/inventory",
    enter: (s, sc) => ({ ...s, perspective: "partner", merchantId: sc.merchantId, selection: sc.records }),
  },
  {
    title: "Submit and process the batch",
    body: "Submit the batch on the merchant's behalf, then simulate processing.",
    route: () => "/processing",
    enter: ensureSubmitted,
  },
  {
    title: "Review merchant results",
    body: "The batch completed, with different outcomes per card. Updates can be applied for the merchant.",
    route: () => "/results",
    enter: ensureProcessed,
  },
  {
    title: "Back to the consolidated view",
    body: "The portfolio totals now include the new batch.",
    route: () => "/partner",
    enter: ensureProcessed,
  },
];

export const guidedSteps = (id: ScenarioId) => (id === "F" ? PARTNER_STEPS : MERCHANT_STEPS);

// ---------------------------------------------------------------------------

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "PERSPECTIVE":
      return {
        ...s,
        perspective: a.perspective,
        merchantId: a.perspective === "merchant" ? HOME_MERCHANT : s.merchantId,
        selection: [],
      };
    case "MERCHANT":
      return { ...s, merchantId: a.merchantId, selection: [] };
    case "TOGGLE": {
      const acct = s.accounts.find((x) => x.id === a.id);
      if (!acct || !isEligible(acct)) return s;
      const on = s.selection.includes(a.id);
      return { ...s, selection: on ? s.selection.filter((x) => x !== a.id) : [...s.selection, a.id] };
    }
    case "SELECT_ALL_ELIGIBLE":
      return { ...s, selection: visibleAccounts(s).filter(isEligible).map((x) => x.id) };
    case "CLEAR_SELECTION":
      return { ...s, selection: [] };
    case "SUBMIT": {
      const next = submit(s, a.scenarioId ?? null);
      // A request submitted by hand during a guided run becomes that run's request.
      if (next.guided && !next.guided.requestId && next.counter !== s.counter) {
        return { ...next, guided: { ...next.guided, requestId: next.currentRequestId } };
      }
      return next;
    }
    case "PROCESS":
      return processReq(s, a.requestId);
    case "APPLY":
      return apply(s, a.requestId, a.recordId);
    case "CURRENT":
      return { ...s, currentRequestId: a.requestId };
    case "GUIDED_START": {
      const sc = SCENARIOS.find((x) => x.id === a.scenarioId)!;
      // Every guided run starts from the initial data so it plays the same way each time.
      const g: State = { ...initialState(), guided: { scenarioId: a.scenarioId, step: 0, requestId: null } };
      return guidedSteps(a.scenarioId)[0].enter(g, sc);
    }
    case "GUIDED_GO": {
      if (!s.guided) return s;
      const sc = SCENARIOS.find((x) => x.id === s.guided!.scenarioId)!;
      const steps = guidedSteps(sc.id);
      const step = Math.max(0, Math.min(steps.length - 1, a.step));
      return steps[step].enter({ ...s, guided: { ...s.guided, step } }, sc);
    }
    case "GUIDED_EXIT":
      return { ...s, guided: null };
    case "RESET":
      return initialState();
    case "LOAD":
      return a.state;
  }
}

// ---------------------------------------------------------------------------

const KEY = "account-updater-demo.v1";

const Ctx = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) dispatch({ type: "LOAD", state: JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  if (!ready) return null;
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo outside DemoProvider");
  return v;
}

export { stamp };
