"use client";

import Link from "next/link";
import { useState } from "react";
import { merchantName } from "@/lib/data";
import { useDemo } from "@/lib/state";
import RequestPicker, { useCurrentRequest } from "@/components/RequestPicker";
import { Card, Empty, PageHeader, StatusChip, btn } from "@/components/ui";

const STAGES = ["Request submitted", "Processing simulated", "Results available"];

export default function Processing() {
  const { dispatch } = useDemo();
  const req = useCurrentRequest();
  const [running, setRunning] = useState(false);

  if (!req) {
    return (
      <div>
        <PageHeader step="Stage 3" title="Simulate processing" />
        <Empty>
          There is no request yet. <Link href="/inventory" className="font-semibold text-indigo-800 underline">Select cards</Link> and submit one first.
        </Empty>
      </div>
    );
  }

  const done = req.status === "COMPLETED";
  const reached = done ? 3 : running ? 2 : 1;

  function run() {
    setRunning(true);
    // A short pause so the audience sees the request move; the outcomes are predefined.
    setTimeout(() => {
      dispatch({ type: "PROCESS", requestId: req!.id });
      setRunning(false);
    }, 1600);
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader step="Stage 3" title="Simulate processing">
          The request moves through the workflow. In this demo the results come from predefined scenario data, and no
          external service is called.
        </PageHeader>
        <RequestPicker />
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
          <div><div className="text-xs text-stone-500">Reference</div><div className="font-mono font-semibold">{req.id}</div></div>
          <div><div className="text-xs text-stone-500">Merchant</div><div>{merchantName(req.merchantId)}</div></div>
          <div><div className="text-xs text-stone-500">Mode</div><div className="capitalize">{req.mode}</div></div>
          <div><div className="text-xs text-stone-500">Cards submitted</div><div className="font-semibold tabular-nums">{req.recordIds.length}</div></div>
          <div><div className="text-xs text-stone-500">Submitted</div><div>{req.submittedAt}</div></div>
          <div className="ml-auto"><StatusChip status={req.status} /></div>
        </div>

        <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Processing progress">
          {STAGES.map((s, i) => {
            const state = i + 1 < reached ? "done" : i + 1 === reached ? (running && i === 1 ? "active" : "done") : "todo";
            return (
              <li key={s} className="flex flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <span className={`h-1 flex-1 ${i === 0 ? "invisible" : i < reached ? "bg-indigo-700" : "bg-stone-200"}`} />
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                      state === "done" ? "bg-indigo-900 text-white" : state === "active" ? "bg-white text-indigo-900 ring-2 ring-indigo-700" : "bg-stone-100 text-stone-400"
                    }`}
                  >
                    {state === "active" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-900 border-t-transparent" /> : state === "done" ? "✓" : i + 1}
                  </span>
                  <span className={`h-1 flex-1 ${i === STAGES.length - 1 ? "invisible" : i + 1 < reached ? "bg-indigo-700" : "bg-stone-200"}`} />
                </div>
                <span className={`mt-2 text-sm ${state === "todo" ? "text-stone-400" : "font-medium"}`}>{s}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {done ? (
            <>
              <span className="text-sm text-stone-600">Completed {req.completedAt}. Results are available for every card.</span>
              <Link href="/results" className={btn}>View outcomes →</Link>
            </>
          ) : (
            <button className={btn} onClick={run} disabled={running}>
              {running ? "Processing (simulated)…" : "Simulate processing"}
            </button>
          )}
        </div>
        <p className="mt-4 text-center text-[11px] font-semibold uppercase tracking-wider text-amber-700">Simulated · no live service call</p>
      </Card>
    </div>
  );
}
