import type { Outcome, ScenarioId } from "./data";
import type { RecordResult, State, UpdateRequest } from "./state";

export type Filters = { merchantId: string | "ALL"; requestId: string | "ALL"; outcome: Outcome | "ALL"; scenarioId: ScenarioId | "ALL" | "NONE" };

export const NO_FILTERS: Filters = { merchantId: "ALL", requestId: "ALL", outcome: "ALL", scenarioId: "ALL" };

export type ResultRow = RecordResult & { request: UpdateRequest };

/** Every figure on the reports and partner screens comes from here, so they always agree. */
export function compute(s: State, f: Filters) {
  const reqs = s.requests.filter(
    (r) =>
      (f.merchantId === "ALL" || r.merchantId === f.merchantId) &&
      (f.requestId === "ALL" || r.id === f.requestId) &&
      (f.scenarioId === "ALL" || (f.scenarioId === "NONE" ? r.scenarioId === null : r.scenarioId === f.scenarioId)),
  );
  const rows: ResultRow[] = reqs
    .flatMap((r) => r.results.map((x) => ({ ...x, request: r })))
    .filter((x) => f.outcome === "ALL" || x.outcome === f.outcome);
  const accounts = s.accounts.filter((a) => f.merchantId === "ALL" || a.merchantId === f.merchantId);
  const n = (o: Outcome) => rows.filter((x) => x.outcome === o).length;
  return {
    reqs,
    rows,
    totalRecords: accounts.length,
    selected: s.selection.filter((id) => accounts.some((a) => a.id === id)).length,
    requests: reqs.length,
    processed: rows.length,
    updates: n("UPDATE_AVAILABLE"),
    noChange: n("NO_CHANGE"),
    noMatch: n("NO_MATCH"),
    exceptions: n("CLOSED"),
    applied: rows.filter((x) => x.applied).length,
  };
}
