"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MERCHANTS, PARTNER, merchantName } from "@/lib/data";
import { compute, NO_FILTERS } from "@/lib/metrics";
import { isEligible, useDemo } from "@/lib/state";
import OutcomeBar from "@/components/OutcomeBar";
import { Card, PageHeader, StatusChip, btn, btnGhost } from "@/components/ui";

export default function Partner() {
  const { state, dispatch } = useDemo();
  const router = useRouter();

  if (state.perspective !== "partner") {
    return (
      <div className="mx-auto max-w-lg text-center">
        <PageHeader title="Partner dashboard">This view is for partners and acquirers.</PageHeader>
        <button className={btn} onClick={() => dispatch({ type: "PERSPECTIVE", perspective: "partner" })}>
          Switch to the partner perspective
        </button>
      </div>
    );
  }

  const all = compute(state, NO_FILTERS);
  const perMerchant = MERCHANTS.map((m) => ({
    m,
    stats: compute(state, { ...NO_FILTERS, merchantId: m.id }),
    eligible: state.accounts.filter((a) => a.merchantId === m.id && isEligible(a)).length,
  }));

  function open(id: string, to: string) {
    dispatch({ type: "MERCHANT", merchantId: id });
    router.push(to);
  }

  return (
    <div>
      <PageHeader step="Partner / acquirer" title={`${PARTNER.name} · portfolio`}>
        Account Updater activity across every merchant you support. Open a merchant to work on its stored cards.
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(
          [
            ["Merchants", MERCHANTS.length],
            ["Stored cards", all.totalRecords],
            ["Requests", all.requests],
            ["Updates available", all.updates],
            ["Exceptions", all.exceptions + all.noMatch],
          ] as const
        ).map(([l, v]) => (
          <Card key={l} className="p-4">
            <div className="text-xs text-stone-500">{l}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{v}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-4">
        <h2 className="mb-3 text-sm font-semibold">Consolidated outcomes · {all.processed} card results</h2>
        <OutcomeBar counts={{ UPDATE_AVAILABLE: all.updates, NO_CHANGE: all.noChange, NO_MATCH: all.noMatch, CLOSED: all.exceptions }} />
      </Card>

      <Card className="mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-stone-50 text-left text-xs text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Merchant</th>
                <th className="px-2 py-2 font-medium">Stored cards</th>
                <th className="px-2 py-2 font-medium">Eligible now</th>
                <th className="px-2 py-2 font-medium">Requests</th>
                <th className="px-2 py-2 font-medium">Updates available</th>
                <th className="px-2 py-2 font-medium">Applied</th>
                <th className="px-2 py-2 font-medium">No match / closed</th>
                <th className="px-4 py-2 text-right font-medium">Drill down</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {perMerchant.map(({ m, stats, eligible }) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{m.name}</div>
                    <div className="text-xs text-stone-500">{m.id} · {m.sector}</div>
                  </td>
                  <td className="px-2 py-3 tabular-nums">{stats.totalRecords}</td>
                  <td className="px-2 py-3 tabular-nums">{eligible}</td>
                  <td className="px-2 py-3 tabular-nums">{stats.requests}</td>
                  <td className="px-2 py-3 tabular-nums text-emerald-700">{stats.updates}</td>
                  <td className="px-2 py-3 tabular-nums">{stats.applied}</td>
                  <td className="px-2 py-3 tabular-nums text-rose-700">{stats.noMatch + stats.exceptions}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button className={`${btnGhost} !px-2.5 !py-1 text-xs`} onClick={() => open(m.id, "/reports")}>Report</button>
                      <button className={`${btn} !px-2.5 !py-1 text-xs`} onClick={() => open(m.id, "/inventory")}>Open cards</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden">
        <div className="border-b border-stone-100 px-4 py-3 text-sm font-semibold">Recent requests across the portfolio</div>
        <ul className="divide-y divide-stone-100">
          {state.requests.slice(0, 6).map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <span className="font-mono text-xs font-semibold">{r.id}</span>
              <span>{merchantName(r.merchantId)}</span>
              <span className="text-xs capitalize text-stone-500">{r.mode} · {r.recordIds.length} card{r.recordIds.length > 1 ? "s" : ""}</span>
              <span className="ml-auto"><StatusChip status={r.status} /></span>
              <button
                className="text-xs font-semibold text-indigo-800 hover:underline"
                onClick={() => {
                  dispatch({ type: "MERCHANT", merchantId: r.merchantId });
                  dispatch({ type: "CURRENT", requestId: r.id });
                  router.push(r.status === "COMPLETED" ? "/results" : "/processing");
                }}
              >
                View
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <p className="mt-3 text-xs text-stone-400">
        Multi-merchant access and permissions shown here are illustrative. <Link href="/" className="underline">About this demo</Link>
      </p>
    </div>
  );
}
