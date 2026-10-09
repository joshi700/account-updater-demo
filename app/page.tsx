"use client";

import Link from "next/link";
import { useState } from "react";
import { HOME_MERCHANT, PARTNER, merchantName } from "@/lib/data";
import { useDemo } from "@/lib/state";
import { ScenarioPicker } from "@/components/Shell";
import { Card, btn, btnGhost } from "@/components/ui";

const STAGES = [
  ["Identify eligible cards", "Find stored cards that have expired, expire soon or may have changed."],
  ["Submit update request", "Send one card, or a batch, for an account update check."],
  ["Simulate processing", "The request moves from submitted to results available."],
  ["Display outcomes", "Each card gets its own result: update available, no change, no match or closed."],
  ["Apply updates", "Review the returned details side by side and apply them to the stored card."],
  ["Review reports", "See totals, exceptions and a full history, per merchant or across a portfolio."],
];

export default function Overview() {
  const { state, dispatch } = useDemo();
  const [picker, setPicker] = useState(false);

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Mastercard Gateway · demo</div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Keep stored cards up to date</h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            Cards on file change: they expire, get replaced or are closed. Account Updater services help businesses get
            eligible updates to stored card details, so recurring and card-on-file payments keep working. This demo walks
            through that experience from start to finish with fictional data.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className={btn} onClick={() => setPicker(true)}>
              ▶ Start guided demo
            </button>
            <Link href="/inventory" className={btnGhost}>
              Explore on my own →
            </Link>
          </div>
        </div>

        <Card className="p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold">Choose a perspective</h2>
          <div className="mt-3 space-y-3">
            {(
              [
                ["merchant", "Merchant", `One merchant (${merchantName(HOME_MERCHANT)}) managing its own stored cards.`],
                ["partner", "Partner / acquirer", `${PARTNER.name} looking across several merchants, with drill-down.`],
              ] as const
            ).map(([id, title, body]) => (
              <button
                key={id}
                onClick={() => dispatch({ type: "PERSPECTIVE", perspective: id })}
                aria-pressed={state.perspective === id}
                className={`w-full rounded-lg border p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  state.perspective === id ? "border-indigo-900 ring-1 ring-indigo-900" : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span
                    className={`h-3 w-3 rounded-full border ${state.perspective === id ? "border-indigo-900 bg-indigo-900" : "border-stone-300"}`}
                  />
                  {title}
                </div>
                <p className="mt-1 text-xs text-stone-500">{body}</p>
              </button>
            ))}
          </div>
        </Card>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">The workflow</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {STAGES.map(([t, b], i) => (
            <li key={t} className="relative rounded-xl border border-stone-200 bg-white p-4">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-900 text-xs font-bold text-white">{i + 1}</span>
              <div className="mt-2 text-sm font-semibold">{t}</div>
              <p className="mt-1 text-xs text-stone-500">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-sm font-semibold">Why it matters to merchants</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-stone-600">
            <li>• See which stored cards need attention, and why</li>
            <li>• A clear process for reviewing updated details</li>
            <li>• Potentially less manual upkeep of stored cards</li>
            <li>• Exceptions surfaced so the right customers are contacted</li>
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold">Why it matters to partners</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-stone-600">
            <li>• An easy way to explain the service to merchants</li>
            <li>• Activity across every merchant in one view</li>
            <li>• Request and response handling that is simple to follow</li>
            <li>• Consolidated results and exceptions</li>
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold">How it works (conceptually)</h2>
          <ol className="mt-2 space-y-1.5 text-sm text-stone-600">
            <li>1. Merchant or partner selects stored cards to check</li>
            <li>2. An update request is submitted</li>
            <li>3. The service returns a result for each card</li>
            <li>4. Eligible updates are reviewed and applied to the card on file</li>
          </ol>
          <p className="mt-3 text-xs text-stone-400">
            The real request model, response codes and delivery of updates depend on the supported production integration.
          </p>
        </Card>
      </section>

      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
        <b>About this demo.</b> Everything runs in your browser with fictional merchants, cards and outcomes. No real payment
        credentials are collected, nothing is sent to Mastercard Gateway or any Account Updater service, and no real account
        is changed. Eligibility rules, outcome labels and workflows are illustrative and must be validated with the product
        owner before they are presented as Mastercard Gateway capabilities.
      </p>

      {picker && <ScenarioPicker onClose={() => setPicker(false)} />}
    </div>
  );
}
