"use client";

import { useState } from "react";
import { MERCHANTS, OUTCOMES, SCENARIOS, expiry, masked, merchantName, type Outcome, type ScenarioId } from "@/lib/data";
import { compute, NO_FILTERS, type Filters } from "@/lib/metrics";
import { useDemo } from "@/lib/state";
import OutcomeBar from "@/components/OutcomeBar";
import { Card, OutcomeChip, PageHeader, StatusChip, btnGhost } from "@/components/ui";

export default function Reports() {
  const { state } = useDemo();
  const partner = state.perspective === "partner";
  const [f, setF] = useState<Filters>(NO_FILTERS);
  const filters: Filters = partner ? f : { ...f, merchantId: state.merchantId };
  const m = compute(state, filters);
  const [tab, setTab] = useState<"records" | "requests" | "history">("records");

  const history = state.history.filter(
    (h) =>
      (filters.merchantId === "ALL" || h.merchantId === filters.merchantId) &&
      (filters.requestId === "ALL" || h.requestId === filters.requestId),
  );

  const set = (patch: Partial<Filters>) => setF({ ...f, ...patch });
  const requestOptions = state.requests.filter((r) => filters.merchantId === "ALL" || r.merchantId === filters.merchantId);

  function exportCsv() {
    const lines = [
      "# SIMULATED DATA - fictional Account Updater demo records, not real accounts",
      "request_id,merchant,scenario,mode,record_id,customer,outcome,returned_card,returned_expiry,applied,processed_at",
      ...m.rows.map((r) => {
        const a = state.accounts.find((x) => x.id === r.recordId)!;
        return [
          r.request.id,
          merchantName(r.request.merchantId),
          r.request.scenarioId ?? "",
          r.request.mode,
          r.recordId,
          a.customer,
          OUTCOMES[r.outcome].label,
          r.returned ? masked(r.returned) : "",
          r.returned ? expiry(r.returned) : "",
          r.applied ? "yes" : "no",
          r.processedAt,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",");
      }),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "account-updater-demo-report-SIMULATED.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const tiles: [string, number, string?][] = [
    ["Records in scope", m.totalRecords],
    ["Selected now", m.selected],
    ["Requests submitted", m.requests],
    ["Updates available", m.updates, "text-emerald-700"],
    ["No change required", m.noChange],
    ["No match", m.noMatch, "text-amber-700"],
    ["Exceptions (closed)", m.exceptions, "text-rose-700"],
    ["Updates applied", m.applied, "text-indigo-800"],
  ];

  const sel = "rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader step="Reports" title={partner && filters.merchantId === "ALL" ? "Portfolio report" : `Report · ${merchantName(filters.merchantId as string)}`}>
          Totals, outcomes and a full history of the simulated activity. Every figure uses the same data as the workflow
          screens.
        </PageHeader>
        <button className={btnGhost} onClick={exportCsv} disabled={m.rows.length === 0}>
          ⬇ Export CSV (simulated data)
        </button>
      </div>

      <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
        {partner && (
          <label className="text-xs text-stone-500">
            <span className="mb-1 block">Merchant</span>
            <select className={sel} value={f.merchantId} onChange={(e) => set({ merchantId: e.target.value, requestId: "ALL" })}>
              <option value="ALL">All merchants</option>
              {MERCHANTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        )}
        <label className="text-xs text-stone-500">
          <span className="mb-1 block">Request</span>
          <select className={sel} value={f.requestId} onChange={(e) => set({ requestId: e.target.value })}>
            <option value="ALL">All requests</option>
            {requestOptions.map((r) => <option key={r.id} value={r.id}>{r.id}</option>)}
          </select>
        </label>
        <label className="text-xs text-stone-500">
          <span className="mb-1 block">Outcome</span>
          <select className={sel} value={f.outcome} onChange={(e) => set({ outcome: e.target.value as Outcome | "ALL" })}>
            <option value="ALL">All outcomes</option>
            {(Object.keys(OUTCOMES) as Outcome[]).map((o) => <option key={o} value={o}>{OUTCOMES[o].label}</option>)}
          </select>
        </label>
        <label className="text-xs text-stone-500">
          <span className="mb-1 block">Scenario</span>
          <select className={sel} value={f.scenarioId} onChange={(e) => set({ scenarioId: e.target.value as ScenarioId | "ALL" | "NONE" })}>
            <option value="ALL">All scenarios</option>
            <option value="NONE">Exploration / earlier activity</option>
            {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.id}: {s.title}</option>)}
          </select>
        </label>
        <button className="ml-auto text-xs font-semibold text-indigo-800 hover:underline" onClick={() => setF(NO_FILTERS)}>
          Clear filters
        </button>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {tiles.map(([label, v, cls]) => (
          <Card key={label} className="p-3">
            <div className="text-[11px] text-stone-500">{label}</div>
            <div className={`mt-1 text-2xl font-semibold tabular-nums ${cls ?? ""}`}>{v}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-4">
        <h2 className="mb-3 text-sm font-semibold">Outcome distribution · {m.processed} card result{m.processed === 1 ? "" : "s"}</h2>
        <OutcomeBar counts={{ UPDATE_AVAILABLE: m.updates, NO_CHANGE: m.noChange, NO_MATCH: m.noMatch, CLOSED: m.exceptions }} />
      </Card>

      <Card className="mt-4 overflow-hidden">
        <div className="flex gap-1 border-b border-stone-200 px-3 text-sm" role="tablist">
          {(
            [
              ["records", "Record results"],
              ["requests", "Request history"],
              ["history", "Activity log"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 px-3 py-2.5 ${tab === id ? "border-indigo-900 font-semibold text-indigo-950" : "border-transparent text-stone-500"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          {tab === "records" && (
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Record</th>
                  {partner && <th className="px-2 py-2 font-medium">Merchant</th>}
                  <th className="px-2 py-2 font-medium">Request</th>
                  <th className="px-2 py-2 font-medium">Outcome</th>
                  <th className="px-2 py-2 font-medium">Returned</th>
                  <th className="px-2 py-2 font-medium">Applied</th>
                  <th className="px-4 py-2 font-medium">Processed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {m.rows.map((r) => (
                  <tr key={r.request.id + r.recordId}>
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold">{r.recordId}</td>
                    {partner && <td className="px-2 py-2.5">{merchantName(r.request.merchantId)}</td>}
                    <td className="px-2 py-2.5 font-mono text-xs">{r.request.id}</td>
                    <td className="px-2 py-2.5"><OutcomeChip value={r.outcome} /></td>
                    <td className="px-2 py-2.5 font-mono text-xs">{r.returned ? `${masked(r.returned)} · ${expiry(r.returned)}` : "—"}</td>
                    <td className="px-2 py-2.5 text-xs">{r.applied ? "✓ Yes" : r.outcome === "UPDATE_AVAILABLE" ? "Pending" : "n/a"}</td>
                    <td className="px-4 py-2.5 text-xs text-stone-500">{r.processedAt}</td>
                  </tr>
                ))}
                {m.rows.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-stone-500">No results match these filters.</td></tr>
                )}
              </tbody>
            </table>
          )}
          {tab === "requests" && (
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Reference</th>
                  {partner && <th className="px-2 py-2 font-medium">Merchant</th>}
                  <th className="px-2 py-2 font-medium">Mode</th>
                  <th className="px-2 py-2 font-medium">Cards</th>
                  <th className="px-2 py-2 font-medium">Scenario</th>
                  <th className="px-2 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {m.reqs.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold">{r.id}</td>
                    {partner && <td className="px-2 py-2.5">{merchantName(r.merchantId)}</td>}
                    <td className="px-2 py-2.5 capitalize">{r.mode}</td>
                    <td className="px-2 py-2.5 tabular-nums">{r.recordIds.length}</td>
                    <td className="px-2 py-2.5 text-xs">{r.scenarioId ?? "—"}</td>
                    <td className="px-2 py-2.5"><StatusChip status={r.status} /></td>
                    <td className="px-4 py-2.5 text-xs text-stone-500">{r.submittedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === "history" && (
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-stone-50 text-left text-xs text-stone-500">
                <tr>
                  <th className="px-4 py-2 font-medium">When</th>
                  <th className="px-2 py-2 font-medium">Record</th>
                  <th className="px-2 py-2 font-medium">Request</th>
                  <th className="px-2 py-2 font-medium">Action</th>
                  <th className="px-4 py-2 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {history.map((h, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2.5 text-xs text-stone-500">{h.at}</td>
                    <td className="px-2 py-2.5 font-mono text-xs font-semibold">{h.recordId}</td>
                    <td className="px-2 py-2.5 font-mono text-xs">{h.requestId}</td>
                    <td className="px-2 py-2.5 text-xs font-semibold">
                      {h.action === "APPLIED" ? "Update applied" : h.action === "RESULT" ? "Result received" : "Submitted"}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {h.action === "RESULT" ? (
                        <OutcomeChip value={h.detail as Outcome} />
                      ) : h.action === "APPLIED" && h.previous && h.next ? (
                        <span className="font-mono">
                          {masked(h.previous)} {expiry(h.previous)} → <b>{masked(h.next)} {expiry(h.next)}</b>
                        </span>
                      ) : (
                        h.detail
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
