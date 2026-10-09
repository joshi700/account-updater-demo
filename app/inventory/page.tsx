"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ELIGIBILITY, expiry, masked, merchantName, type Eligibility } from "@/lib/data";
import { isEligible, useDemo, visibleAccounts } from "@/lib/state";
import { Card, EligibilityChip, OutcomeChip, PageHeader, btn, btnGhost } from "@/components/ui";

export default function Inventory() {
  const { state, dispatch } = useDemo();
  const router = useRouter();
  const rows = visibleAccounts(state);
  const eligible = rows.filter(isEligible);
  const sel = state.selection;
  const allOn = eligible.length > 0 && eligible.every((r) => sel.includes(r.id));

  const counts = (Object.keys(ELIGIBILITY) as Eligibility[])
    .map((k) => [k, rows.filter((r) => r.eligibility === k).length] as const)
    .filter(([, n]) => n > 0);

  return (
    <div>
      <PageHeader step="Stage 1" title={`Stored cards · ${merchantName(state.merchantId)}`}>
        These are the cards this merchant keeps on file for recurring and card-on-file payments. The status shows which
        ones may need an update. Select cards one at a time, or select every eligible card for a batch.
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        {counts.map(([k, n]) => (
          <span key={k} className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs">
            <EligibilityChip value={k} /> <b className="tabular-nums">{n}</b>
          </span>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-stone-100 px-4 py-3">
          <span className="text-sm text-stone-600">
            <b className="tabular-nums text-stone-900">{sel.length}</b> of {eligible.length} eligible selected
          </span>
          <button className={`${btnGhost} !py-1 text-xs`} onClick={() => dispatch({ type: allOn ? "CLEAR_SELECTION" : "SELECT_ALL_ELIGIBLE" })}>
            {allOn ? "Clear selection" : "Select all eligible"}
          </button>
          <button className={`${btn} ml-auto`} disabled={sel.length === 0} onClick={() => router.push("/request")}>
            Submit update request{sel.length ? ` (${sel.length})` : ""} →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="w-10 px-4 py-2"><span className="sr-only">Select</span></th>
                <th className="px-2 py-2 font-medium">Record</th>
                <th className="px-2 py-2 font-medium">Customer</th>
                <th className="px-2 py-2 font-medium">Card</th>
                <th className="px-2 py-2 font-medium">Expiry</th>
                <th className="px-2 py-2 font-medium">Status</th>
                <th className="px-2 py-2 font-medium">Why it's included</th>
                <th className="px-2 py-2 font-medium">Last result</th>
                <th className="px-4 py-2 font-medium">Last reviewed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map((r) => {
                const ok = isEligible(r);
                const on = sel.includes(r.id);
                return (
                  <tr key={r.id} className={`${on ? "bg-indigo-50/60" : ""} ${ok ? "" : "text-stone-400"}`}>
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-indigo-900"
                        checked={on}
                        disabled={!ok}
                        onChange={() => dispatch({ type: "TOGGLE", id: r.id })}
                        aria-label={`Select ${r.id}`}
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="font-mono text-xs font-semibold">{r.id}</div>
                      <div className="font-mono text-[10px] text-stone-400">{r.tokenRef}</div>
                    </td>
                    <td className="px-2 py-2.5">{r.customer}</td>
                    <td className="whitespace-nowrap px-2 py-2.5 font-mono text-xs">{masked(r.card)}</td>
                    <td className="px-2 py-2.5 font-mono text-xs">{expiry(r.card)}</td>
                    <td className="px-2 py-2.5"><EligibilityChip value={r.eligibility} /></td>
                    <td className="px-2 py-2.5 text-xs">{r.reason}</td>
                    <td className="px-2 py-2.5">{r.lastOutcome ? <OutcomeChip value={r.lastOutcome} /> : <span className="text-xs text-stone-300">—</span>}</td>
                    <td className="px-4 py-2.5 text-xs">{r.lastReviewed}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-3 text-xs text-stone-400">
        Statuses follow demo rules only. Real eligibility criteria must be confirmed with the product implementation.{" "}
        <Link href="/reports" className="underline">See history</Link>
      </p>
    </div>
  );
}
