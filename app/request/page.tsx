"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SCENARIOS, expiry, masked, merchantName } from "@/lib/data";
import { isEligible, useDemo } from "@/lib/state";
import { Card, EligibilityChip, Empty, PageHeader, btn, btnGhost } from "@/components/ui";

export default function RequestSummary() {
  const { state, dispatch } = useDemo();
  const router = useRouter();
  const picked = state.accounts.filter((a) => state.selection.includes(a.id));
  const valid = picked.filter((a) => isEligible(a) && a.merchantId === state.merchantId);
  const invalid = picked.length - valid.length;
  const mode = valid.length > 1 ? "Batch" : "Individual";
  const scenario = state.guided ? SCENARIOS.find((s) => s.id === state.guided!.scenarioId) : null;

  if (picked.length === 0) {
    return (
      <div>
        <PageHeader step="Stage 2" title="Submit an update request" />
        <Empty>
          No cards are selected yet. <Link href="/inventory" className="font-semibold text-indigo-800 underline">Choose cards in the inventory</Link>{" "}
          to build a request.
        </Empty>
      </div>
    );
  }

  return (
    <div>
      <PageHeader step="Stage 2" title="Check and submit the request">
        This is what will be sent. In the demo, nothing leaves the browser: submitting creates a fictional request
        reference.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Record</th>
                <th className="px-2 py-2 font-medium">Customer</th>
                <th className="px-2 py-2 font-medium">Card</th>
                <th className="px-2 py-2 font-medium">Expiry</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {picked.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold">{a.id}</td>
                  <td className="px-2 py-2.5">{a.customer}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 font-mono text-xs">{masked(a.card)}</td>
                  <td className="px-2 py-2.5 font-mono text-xs">{expiry(a.card)}</td>
                  <td className="px-4 py-2.5"><EligibilityChip value={a.eligibility} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold">Request summary</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Merchant</dt><dd>{merchantName(state.merchantId)}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Request mode</dt><dd className="font-semibold">{mode}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Cards included</dt><dd className="font-semibold tabular-nums">{valid.length}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Scenario</dt><dd>{scenario ? `${scenario.id}: ${scenario.title}` : "Exploration"}</dd></div>
          </dl>
          {invalid > 0 && (
            <p className="mt-3 rounded-md bg-amber-50 p-2 text-xs text-amber-800">
              {invalid} selected card{invalid > 1 ? "s are" : " is"} not eligible and will be left out.
            </p>
          )}
          <div className="mt-5 flex gap-2">
            <button
              className={`${btn} flex-1`}
              disabled={valid.length === 0}
              onClick={() => {
                dispatch({ type: "SUBMIT", scenarioId: scenario?.id ?? null });
                router.push("/processing");
              }}
            >
              Submit request
            </button>
            <button className={btnGhost} onClick={() => router.push("/inventory")}>
              Cancel
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
