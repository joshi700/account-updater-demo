"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { OUTCOMES, expiry, masked, merchantName, type CardValues } from "@/lib/data";
import { useDemo } from "@/lib/state";
import { Card, EligibilityChip, Empty, OutcomeChip, PageHeader, btn, btnGhost } from "@/components/ui";

export default function ReviewPage() {
  return (
    <Suspense>
      <Review />
    </Suspense>
  );
}

function Review() {
  const { state, dispatch } = useDemo();
  const params = useSearchParams();
  const [confirming, setConfirming] = useState(false);

  const requestId = params.get("request");
  const recordId = params.get("record");
  const req = state.requests.find((r) => r.id === requestId);
  const res = req?.results.find((r) => r.recordId === recordId);
  const acct = state.accounts.find((a) => a.id === recordId);

  // No record chosen: list everything waiting to be applied for this merchant.
  if (!req || !res || !acct) {
    const pending = state.requests
      .filter((r) => r.merchantId === state.merchantId)
      .flatMap((r) => r.results.filter((x) => x.outcome === "UPDATE_AVAILABLE").map((x) => ({ req: r, res: x })));
    return (
      <div>
        <PageHeader step="Stage 5" title="Review and apply updates">
          Pick a card with an update available to compare its details and apply the simulated update.
        </PageHeader>
        {pending.length === 0 ? (
          <Empty>
            Nothing to review for {merchantName(state.merchantId)} yet. Run a request and look for <b>Update available</b> in the
            outcomes.
          </Empty>
        ) : (
          <Card className="divide-y divide-stone-100">
            {pending.map(({ req: r, res: x }) => {
              const a = state.accounts.find((y) => y.id === x.recordId)!;
              return (
                <div key={r.id + x.recordId} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                  <span className="font-mono text-xs font-semibold">{x.recordId}</span>
                  <span>{a.customer}</span>
                  <span className="font-mono text-xs text-stone-500">{r.id}</span>
                  <span className="ml-auto">
                    {x.applied ? (
                      <span className="text-xs font-semibold text-emerald-700">✓ Applied</span>
                    ) : (
                      <Link href={`/review?request=${r.id}&record=${x.recordId}`} className={`${btn} !px-2.5 !py-1 text-xs`}>
                        Review
                      </Link>
                    )}
                  </span>
                </div>
              );
            })}
          </Card>
        )}
      </div>
    );
  }

  const canApply = res.outcome === "UPDATE_AVAILABLE" && !!res.returned;
  const applied = res.applied;
  const entry = state.history.find((h) => h.action === "APPLIED" && h.recordId === acct.id && h.requestId === req.id);
  const before: CardValues = applied && entry?.previous ? entry.previous : acct.card;
  const after = res.returned;

  const rows: [string, string, string][] = [
    ["Demo account reference", acct.id, acct.id],
    ["Card", masked(before), after ? masked(after) : "—"],
    ["Expiry month", before.expMonth, after?.expMonth ?? "—"],
    ["Expiry year", before.expYear, after?.expYear ?? "—"],
  ];

  return (
    <div>
      <PageHeader step="Stage 5" title={`Review ${acct.id} · ${acct.customer}`}>
        Compare the details on file with the values returned in request <span className="font-mono">{req.id}</span>. Applying
        changes only this fictional demo record.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
            <span className="text-sm font-semibold">Before and after</span>
            <OutcomeChip value={res.outcome} />
          </div>
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Field</th>
                <th className="px-2 py-2 font-medium">Existing demo value</th>
                <th className="px-4 py-2 font-medium">Simulated updated value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map(([f, b, a]) => {
                const changed = canApply && a !== b;
                return (
                  <tr key={f}>
                    <td className="px-4 py-3 text-stone-600">{f}</td>
                    <td className={`px-2 py-3 font-mono ${changed ? "text-stone-400 line-through" : ""}`}>{b}</td>
                    <td className={`px-4 py-3 font-mono ${changed ? "font-semibold text-emerald-700" : ""}`}>
                      {a}
                      {changed && <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-800">changed</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        <Card className="p-5">
          {applied ? (
            <div className="animate-rise">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-lg text-emerald-700">✓</div>
              <h2 className="mt-3 font-semibold">Simulated update applied</h2>
              <p className="mt-1 text-sm text-stone-600">
                {acct.id} now shows {masked(acct.card)}, expiring {expiry(acct.card)}.
              </p>
              <div className="mt-2"><EligibilityChip value={acct.eligibility} /></div>
              {entry && <p className="mt-2 text-xs text-stone-500">Recorded in history at {entry.at}.</p>}
              <div className="mt-4 flex flex-col gap-2">
                <Link href="/inventory" className={btnGhost}>See it in the inventory</Link>
                <Link href="/reports" className={btnGhost}>Open history</Link>
                <Link href="/results" className={btnGhost}>Back to outcomes</Link>
              </div>
            </div>
          ) : canApply ? (
            <>
              <h2 className="font-semibold">Apply this update?</h2>
              <p className="mt-1 text-sm text-stone-600">
                The returned details will replace the stored values for this demo record. No real account is changed and
                nothing is sent to Mastercard Gateway.
              </p>
              {confirming ? (
                <div className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                  <p className="text-sm font-medium text-indigo-950">Confirm the simulated update for {acct.id}?</p>
                  <div className="mt-3 flex gap-2">
                    <button className={`${btn} flex-1`} onClick={() => dispatch({ type: "APPLY", requestId: req.id, recordId: acct.id })}>
                      Confirm
                    </button>
                    <button className={btnGhost} onClick={() => setConfirming(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button className={`${btn} mt-4 w-full`} onClick={() => setConfirming(true)}>
                  Apply simulated update
                </button>
              )}
              <p className="mt-4 text-xs text-stone-400">
                In production, how updates are delivered and applied depends on the supported integration model.
              </p>
            </>
          ) : (
            <>
              <h2 className="font-semibold">Nothing to apply</h2>
              <p className="mt-1 text-sm text-stone-600">{OUTCOMES[res.outcome].message}</p>
              <button className={`${btn} mt-4 w-full`} disabled>
                Apply simulated update
              </button>
              <Link href="/results" className={`${btnGhost} mt-2 w-full`}>Back to outcomes</Link>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
