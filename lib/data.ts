// Fictional demonstration data. Nothing here is a real merchant, card or cardholder,
// and the eligibility rules and outcomes are demo rules, not product rules.

export type Perspective = "merchant" | "partner";

export type Merchant = { id: string; name: string; sector: string };

export type Eligibility = "EXPIRED" | "EXPIRING" | "CHANGED" | "REVIEW" | "NOT_ELIGIBLE" | "UPDATED";

export type Outcome = "UPDATE_AVAILABLE" | "NO_CHANGE" | "NO_MATCH" | "CLOSED";

export type CardValues = { last4: string; expMonth: string; expYear: string };

export type StoredAccount = {
  id: string; // demo record / account reference
  merchantId: string;
  customer: string;
  tokenRef: string;
  card: CardValues;
  eligibility: Eligibility;
  reason: string;
  lastReviewed: string;
  /** What the simulator returns for this record, every time. */
  outcome: Outcome;
  returned?: CardValues;
  lastOutcome?: Outcome;
};

export const PARTNER = { id: "P-900", name: "Northbridge Acquiring (demo)" };

export const MERCHANTS: Merchant[] = [
  { id: "M-100", name: "Lumen Fitness", sector: "Gym memberships" },
  { id: "M-200", name: "Harbor Streaming", sector: "Video subscriptions" },
  { id: "M-300", name: "Greenleaf Meal Kits", sector: "Weekly deliveries" },
];

/** The merchant the merchant perspective is signed in as. */
export const HOME_MERCHANT = "M-100";

export const ELIGIBILITY: Record<Eligibility, { label: string; icon: string; cls: string; eligible: boolean }> = {
  EXPIRED: { label: "Expired", icon: "⨯", cls: "bg-rose-100 text-rose-800", eligible: true },
  EXPIRING: { label: "Expiry approaching", icon: "◷", cls: "bg-amber-100 text-amber-800", eligible: true },
  CHANGED: { label: "Details may have changed", icon: "↻", cls: "bg-sky-100 text-sky-800", eligible: true },
  REVIEW: { label: "Requires review", icon: "!", cls: "bg-violet-100 text-violet-800", eligible: true },
  NOT_ELIGIBLE: { label: "Not eligible", icon: "–", cls: "bg-stone-100 text-stone-500", eligible: false },
  UPDATED: { label: "Updated in demo", icon: "✓", cls: "bg-emerald-100 text-emerald-800", eligible: false },
};

export const OUTCOMES: Record<Outcome, { label: string; icon: string; cls: string; message: string; next: string }> = {
  UPDATE_AVAILABLE: {
    label: "Update available",
    icon: "✓",
    cls: "bg-emerald-100 text-emerald-800",
    message: "New card details were returned for this stored card.",
    next: "Review and apply",
  },
  NO_CHANGE: {
    label: "No change required",
    icon: "=",
    cls: "bg-stone-100 text-stone-700",
    message: "The stored details are current. There is nothing new to apply.",
    next: "View result",
  },
  NO_MATCH: {
    label: "No match found",
    icon: "?",
    cls: "bg-amber-100 text-amber-800",
    message: "No matching account was found. Ask the customer to confirm their payment details.",
    next: "View result",
  },
  CLOSED: {
    label: "Closed or unavailable",
    icon: "⨯",
    cls: "bg-rose-100 text-rose-800",
    message: "The account is reported as closed or unavailable. Do not apply; ask the customer for a new payment method.",
    next: "Do not apply",
  },
};

const c = (last4: string, expMonth: string, expYear: string): CardValues => ({ last4, expMonth, expYear });

export const SEED_ACCOUNTS: StoredAccount[] = [
  // Lumen Fitness — the merchant perspective; starts with no history.
  { id: "DEMO-1001", merchantId: "M-100", customer: "Alex Morgan", tokenRef: "TKN-DEMO-A1F3", card: c("4821", "04", "2026"), eligibility: "EXPIRED", reason: "Card expired in April; next membership charge is due", lastReviewed: "12 Sep 2026", outcome: "UPDATE_AVAILABLE", returned: c("4821", "08", "2029") },
  { id: "DEMO-1002", merchantId: "M-100", customer: "Priya Nair", tokenRef: "TKN-DEMO-B7C2", card: c("3390", "11", "2026"), eligibility: "EXPIRING", reason: "Expires next month", lastReviewed: "12 Sep 2026", outcome: "NO_CHANGE" },
  { id: "DEMO-1003", merchantId: "M-100", customer: "Diego Alvarez", tokenRef: "TKN-DEMO-C4D9", card: c("7310", "02", "2027"), eligibility: "CHANGED", reason: "Last charge declined: card details may have changed", lastReviewed: "12 Sep 2026", outcome: "NO_MATCH" },
  { id: "DEMO-1004", merchantId: "M-100", customer: "Mei Tanaka", tokenRef: "TKN-DEMO-D2E8", card: c("2290", "06", "2027"), eligibility: "REVIEW", reason: "Flagged for review after repeated declines", lastReviewed: "12 Sep 2026", outcome: "CLOSED" },
  { id: "DEMO-1005", merchantId: "M-100", customer: "Sam Patel", tokenRef: "TKN-DEMO-E9F1", card: c("6604", "12", "2026"), eligibility: "EXPIRING", reason: "Expires in December", lastReviewed: "12 Sep 2026", outcome: "UPDATE_AVAILABLE", returned: c("9157", "12", "2030") },
  { id: "DEMO-1006", merchantId: "M-100", customer: "Jordan Lee", tokenRef: "TKN-DEMO-F3A7", card: c("1185", "07", "2026"), eligibility: "EXPIRED", reason: "Card expired in July", lastReviewed: "12 Sep 2026", outcome: "UPDATE_AVAILABLE", returned: c("1185", "07", "2029") },
  { id: "DEMO-1007", merchantId: "M-100", customer: "Chris Wong", tokenRef: "TKN-DEMO-G6B4", card: c("5532", "09", "2028"), eligibility: "NOT_ELIGIBLE", reason: "Valid until 2028; no review needed", lastReviewed: "12 Sep 2026", outcome: "NO_CHANGE" },
  { id: "DEMO-1008", merchantId: "M-100", customer: "Taylor Brooks", tokenRef: "TKN-DEMO-H8C5", card: c("4417", "10", "2026"), eligibility: "EXPIRING", reason: "Expires this month", lastReviewed: "12 Sep 2026", outcome: "NO_CHANGE" },

  // Harbor Streaming
  { id: "DEMO-2001", merchantId: "M-200", customer: "Riley Chen", tokenRef: "TKN-DEMO-J1D2", card: c("8842", "03", "2026"), eligibility: "EXPIRED", reason: "Card expired in March", lastReviewed: "1 Oct 2026", outcome: "UPDATE_AVAILABLE", returned: c("8842", "03", "2030") },
  { id: "DEMO-2002", merchantId: "M-200", customer: "Morgan Ellis", tokenRef: "TKN-DEMO-K5E6", card: c("1029", "11", "2026"), eligibility: "EXPIRING", reason: "Expires next month", lastReviewed: "1 Oct 2026", outcome: "UPDATE_AVAILABLE", returned: c("7765", "11", "2029") },
  { id: "DEMO-2003", merchantId: "M-200", customer: "Avery Singh", tokenRef: "TKN-DEMO-L2F9", card: c("6650", "05", "2027"), eligibility: "CHANGED", reason: "Last charge declined: card details may have changed", lastReviewed: "1 Oct 2026", outcome: "NO_MATCH" },
  { id: "DEMO-2004", merchantId: "M-200", customer: "Casey Novak", tokenRef: "TKN-DEMO-M7G3", card: c("3318", "12", "2026"), eligibility: "EXPIRING", reason: "Expires in December", lastReviewed: "1 Oct 2026", outcome: "NO_CHANGE" },
  { id: "DEMO-2005", merchantId: "M-200", customer: "Quinn Harper", tokenRef: "TKN-DEMO-N4H8", card: c("9071", "01", "2029"), eligibility: "NOT_ELIGIBLE", reason: "Valid until 2029; no review needed", lastReviewed: "1 Oct 2026", outcome: "NO_CHANGE" },

  // Greenleaf Meal Kits
  { id: "DEMO-3001", merchantId: "M-300", customer: "Jamie Ross", tokenRef: "TKN-DEMO-P3J5", card: c("2764", "08", "2026"), eligibility: "EXPIRED", reason: "Card expired in August", lastReviewed: "28 Sep 2026", outcome: "UPDATE_AVAILABLE", returned: c("2764", "08", "2029") },
  { id: "DEMO-3002", merchantId: "M-300", customer: "Drew Kim", tokenRef: "TKN-DEMO-Q8K1", card: c("5583", "02", "2027"), eligibility: "REVIEW", reason: "Flagged for review after repeated declines", lastReviewed: "28 Sep 2026", outcome: "CLOSED" },
  { id: "DEMO-3003", merchantId: "M-300", customer: "Robin Ortiz", tokenRef: "TKN-DEMO-R6L4", card: c("4108", "10", "2026"), eligibility: "EXPIRING", reason: "Expires this month", lastReviewed: "28 Sep 2026", outcome: "NO_CHANGE" },
  { id: "DEMO-3004", merchantId: "M-300", customer: "Sky Mendez", tokenRef: "TKN-DEMO-S1M7", card: c("7926", "12", "2026"), eligibility: "EXPIRING", reason: "Expires in December", lastReviewed: "28 Sep 2026", outcome: "UPDATE_AVAILABLE", returned: c("3380", "12", "2030") },
  { id: "DEMO-3005", merchantId: "M-300", customer: "Parker Hale", tokenRef: "TKN-DEMO-T9N2", card: c("6247", "04", "2028"), eligibility: "NOT_ELIGIBLE", reason: "Valid until 2028; no review needed", lastReviewed: "28 Sep 2026", outcome: "NO_CHANGE" },
];

export type ScenarioId = "A" | "B" | "C" | "D" | "E" | "F";

export type Scenario = {
  id: ScenarioId;
  title: string;
  summary: string;
  perspective: Perspective;
  merchantId: string;
  records: string[];
};

export const SCENARIOS: Scenario[] = [
  { id: "A", title: "Single card update", summary: "One expired card gets new details, which you review and apply.", perspective: "merchant", merchantId: "M-100", records: ["DEMO-1001"] },
  { id: "B", title: "No change required", summary: "The stored details are already current, so nothing changes.", perspective: "merchant", merchantId: "M-100", records: ["DEMO-1002"] },
  { id: "C", title: "No match found", summary: "No matching account is found, so no update can be applied.", perspective: "merchant", merchantId: "M-100", records: ["DEMO-1003"] },
  { id: "D", title: "Closed or unavailable", summary: "The account is closed, so the apply action is blocked.", perspective: "merchant", merchantId: "M-100", records: ["DEMO-1004"] },
  { id: "E", title: "Mixed batch", summary: "One batch of five cards comes back with every kind of outcome.", perspective: "merchant", merchantId: "M-100", records: ["DEMO-1005", "DEMO-1006", "DEMO-1008", "DEMO-1003", "DEMO-1004"] },
  { id: "F", title: "Partner managing merchants", summary: "An acquirer reviews its portfolio and runs a batch for one merchant.", perspective: "partner", merchantId: "M-200", records: ["DEMO-2001", "DEMO-2002", "DEMO-2003", "DEMO-2004"] },
];

export const merchantName = (id: string) => MERCHANTS.find((m) => m.id === id)?.name ?? id;

export const masked = (v: CardValues) => `•••• ${v.last4}`;
export const expiry = (v: CardValues) => `${v.expMonth}/${v.expYear}`;
