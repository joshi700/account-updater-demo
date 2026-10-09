"use client";

import Link from "next/link";
import { useState } from "react";
import { OUTCOMES, expiry, masked, merchantName, type Outcome } from "@/lib/data";
import { useDemo } from "@/lib/state";
import RequestPicker, { useCurrentRequest } from "@/components/RequestPicker";
import { Card, Empty, OutcomeChip, PageHeader, StatusChip, btn } from "@/components/ui";

export default function Results() {
  const { state } = useDemo();
  const req = useCurrentRequest();
  const [filter, setFilter] = useState<Outcome | "ALL">("ALL");

  if (!req || req.status !== "COMPLETED") {
    return (
      <div>
        <PageHeader step="Stage 4" title="Outcomes" />
        <Empty>
          {req ? (
            <>Request {req.id} hasn&apos;t been processed yet. <Link href="/processing" className="font-semibold text-indigo-800 underline">Simulate processing</Link> first.</>
          ) : (
            <>No results yet. <Link href="/inventory" className="font-semibold text-indigo-800 underline">Start by selecting cards</Link>.</>
          )}
        </Empty>
      </div>
    );
  }

  const counts = (Object.keys(OUTCOMES) as Outcome[]).map((o) => [o, req.results.filter((r) => r.outcome === o).length] as const);
  const shown = req.results.filter((r) => filter === "ALL" || r.outcome === filter);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader step="Stage 4" title="Outcomes">
          The request as a whole completed, but each card has its own result. Only cards with an update available can be
          reviewed and applied.
        </PageHeader>
        <RequestPicker />
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="p-4 lg:col-span-1">
          <div className="text-xs text-stone-500">Request status</div>
          <div className="mt-1 font-mono text-sm font-semibold">{req.id}</div>
          <div className="mt-2"><StatusChip status={req.status} /></div>
          <dl className="mt-3 space-y-1 text-xs text-stone-600">
            <div className="flex justify-between"><dt>Merchant</dt><dd>{merchantName(req.merchantId)}</dd></div>
            <div className="flex justify-between"><dt>Mode</dt><dd className="capitalize">{req.mode}</dd></div>
            <div className="flex justify-between"><dt>Cards</dt><dd>{req.recordIds.length}</dd></div>
            <div className="flex justify-between"><dt>Completed</dt><dd>{req.completedAt}</dd></div>
          </dl>
        </Card>
        <div className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-4">
          {counts.map(([o, n]) => (
            <button
              key={o}
              onClick={() => setFilter(filter === o ? "ALL" : o)}
              aria-pressed={filter === o}
              className={`rounded-xl border bg-white p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                filter === o ? "border-indigo-900 ring-1 ring-indigo-900" : "border-stone-200 hover:border-stone-400"
              }`}
            >
              <OutcomeChip value={o} />
              <div className="mt-2 text-2xl font-semibold tabular-nums">{n}</div>
              <div className="text-xs text-stone-500">{OUTCOMES[o].next}</div>
            </button>
          ))}
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-2.5 text-xs text-stone-500">
          <span>
            Showing {shown.length} of {req.results.length} cards{filter !== "ALL" && ` · ${OUTCOMES[filter].label}`}
          </span>
          {filter !== "ALL" && (
            <button className="font-semibold text-indigo-800 hover:underline" onClick={() => setFilter("ALL")}>
              Show all
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Record</th>
                <th className="px-2 py-2 font-medium">Outcome</th>
                <th className="px-2 py-2 font-medium">What it means</th>
                <th className="px-2 py-2 font-medium">Returned values</th>
                <th className="px-4 py-2 text-right font-medium">Next action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {shown.map((r) => {
                const a = state.accounts.find((x) => x.id === r.recordId)!;
                return (
                  <tr key={r.recordId}>
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold">{r.recordId}</div>
                      <div className="text-xs text-stone-500">{a.customer}</div>
                    </td>
                    <td className="px-2 py-3"><OutcomeChip value={r.outcome} /></td>
                    <td className="px-2 py-3 text-xs text-stone-600">{OUTCOMES[r.outcome].message}</td>
                    <td className="whitespace-nowrap px-2 py-3 font-mono text-xs">
                      {r.returned ? `${masked(r.returned)} · exp ${expiry(r.returned)}` : <span className="text-stone-300">None</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.outcome === "UPDATE_AVAILABLE" ? (
                        r.applied ? (
                          <span className="text-xs font-semibold text-emerald-700">✓ Applied</span>
                        ) : (
                          <Link href={`/review?request=${req.id}&record=${r.recordId}`} className={`${btn} whitespace-nowrap !px-2.5 !py-1 text-xs`}>
                            Review & apply
                          </Link>
                        )
                      ) : (
                        <span className="text-xs text-stone-500">{OUTCOMES[r.outcome].next}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-3 text-xs text-stone-400">
        Outcome labels are illustrative. Confirm the real response categories and reason codes before customer use.
      </p>
    </div>
  );
}
