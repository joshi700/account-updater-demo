import { OUTCOMES, type Outcome } from "@/lib/data";

const FILL: Record<Outcome, string> = {
  UPDATE_AVAILABLE: "bg-emerald-500",
  NO_CHANGE: "bg-stone-400",
  NO_MATCH: "bg-amber-400",
  CLOSED: "bg-rose-500",
};

/** Share of each outcome, labelled with counts so it doesn't rely on colour. */
export default function OutcomeBar({ counts }: { counts: Record<Outcome, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const keys = Object.keys(OUTCOMES) as Outcome[];
  return (
    <div>
      <div className="flex h-4 overflow-hidden rounded-full bg-stone-100" role="img" aria-label="Outcome distribution">
        {total > 0 && keys.map((k) => (counts[k] ? <div key={k} className={FILL[k]} style={{ width: `${(counts[k] / total) * 100}%` }} /> : null))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {keys.map((k) => (
          <li key={k} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-sm ${FILL[k]}`} aria-hidden />
            <span className="text-stone-600">{OUTCOMES[k].label}</span>
            <b className="ml-auto tabular-nums">{counts[k]}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
