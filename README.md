# Account Updater demo

A clickable, simulation-only demo of the Account Updater experience for Mastercard Gateway merchants and
partners, built from the Account Updater BRD (v1.1).

**Everything is fictional and runs in the browser.** There are no API calls, no real card or cardholder data,
and no real account is changed. Eligibility rules, outcome labels and workflows are illustrative and must be
validated with the product owner before being presented as product capabilities.

## Workflow

1. **Identify** eligible stored cards (expired, expiring, details changed, requires review)
2. **Submit** an individual or batch update request
3. **Simulate processing** (submitted → processing → results available)
4. **Outcomes** per card: update available, no change, no match, closed/unavailable
5. **Review and apply** simulated updates with a before/after comparison
6. **Reports and history** with filters and CSV export (labelled as simulated)

Both **merchant** (Lumen Fitness) and **partner/acquirer** (Northbridge Acquiring, three merchants) perspectives
use the same underlying data.

## Guided scenarios

| | Scenario | Perspective |
|---|---|---|
| A | Single card update | Merchant |
| B | No change required | Merchant |
| C | No match found | Merchant |
| D | Closed or unavailable | Merchant |
| E | Mixed batch | Merchant |
| F | Partner managing multiple merchants | Partner |

Each guided run starts from fresh data, so it plays the same way every time. **Reset** restores the starting data.

## How it's built

Next.js 14 + Tailwind, client-side only. Fictional data is in `lib/data.ts`; all state changes are pure functions
in `lib/state.tsx` (saved in `localStorage` so a reload keeps your place); report figures come from
`lib/metrics.ts`, so every screen agrees.

```bash
npm install
npm run dev
```
