"use client";

import { useDemo } from "@/lib/state";

/** Lets the presenter switch between this merchant's requests. */
export default function RequestPicker() {
  const { state, dispatch } = useDemo();
  const mine = state.requests.filter((r) => r.merchantId === state.merchantId);
  if (mine.length < 2) return null;
  return (
    <label className="flex items-center gap-2 text-xs text-stone-500">
      Request
      <select
        className="rounded border border-stone-300 bg-white px-2 py-1 font-mono text-xs text-stone-800"
        value={state.currentRequestId ?? ""}
        onChange={(e) => dispatch({ type: "CURRENT", requestId: e.target.value })}
      >
        {mine.map((r) => (
          <option key={r.id} value={r.id}>
            {r.id} · {r.mode} · {r.recordIds.length} card{r.recordIds.length > 1 ? "s" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

export function useCurrentRequest() {
  const { state } = useDemo();
  const mine = state.requests.filter((r) => r.merchantId === state.merchantId);
  return mine.find((r) => r.id === state.currentRequestId) ?? mine[0] ?? null;
}
