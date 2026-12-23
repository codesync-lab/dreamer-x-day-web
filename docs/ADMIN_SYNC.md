# Admin / Web sync vs mobile (DxD Rewards)

**Mobile version reference:** `0.1.8+19` · Firebase `dreamerxday-7f9d9`  
**Economics:** 250 pts = Rs. 1 · min redeem 5,000 pts · referral bonus Rs. 300 (30,000 pts)

## Gaps (admin)

| Area | Mobile | Web (before sync) | Status |
| --- | --- | --- | --- |
| Payouts | `redeemRequests` (`pending`→`approved`→`paid` \| `rejected`) | Legacy `Payments` page only | **Redeem Claims**: approve only from pending, paid only from approved, note + CNIC |
| Reject refund | Atomic user.points + `pointsTransactions` | Missing | Wired on reject; refund uses claim doc points |
| Ledger | `pointsTransactions` | No viewer | Users menu **Point history** |
| Packages | `packages` collection | No editor | **Packages** admin editor |
| Users | `points`, CNIC URLs, `paymentAccount` | Points column only; payment account partial | Points + PKR + CNIC + adjust + username search |
| IAP receipts | `Payments` collection | Payments page | Keep as **IAP Payments** |

## Gaps (public marketing)

| File | Issue | Status |
| --- | --- | --- |
| `PackagesSection.tsx` | “Lottery”, “Mystery Box”, legacy package names | Store-safe task names |
| `FAQSection.tsx` | “monthly lottery winners” | Rewards / top-earner wording |
| About, hero, meta, testimonials | Prize / contest / chance-to-win copy | Points and PKR redemption wording |
| Winner and payment reads | Raw `packageName` | `storeSafePackageName()` on read |

## Display name map (store-safe)

- LOTTERY → Starter Task  
- DAILY → Daily Task  
- FORTNIGHTLY / FORTNIGHLY → Biweekly Task  
- PREMIUM / ULTRA / ELITE → Premium / Ultra / Elite Task  
- MYSTERY BOX → Bonus Task  

## Admin login (created/verified)

- **Email:** `admin@dreamerxday.com`
- **Password:** `<REDACTED-rotate-me>`
- **UID:** `V0vOlmLcVSbLgkxJMuQXCbWkoEm2`
- **Status:** Auth user existed; Firestore `isAdmin:true` confirmed
- Script: `node scripts/create-admin.mjs`

## Admin login

- **Email:** `admin@dreamerxday.com`
- **Password:** `<REDACTED-rotate-me>`
- **UID:** `V0vOlmLcVSbLgkxJMuQXCbWkoEm2` (Auth + `users/{uid}.isAdmin: true`)

## Still TODO (checklist Phase 5–6)

- [x] Packages editor (`packages`)
- [x] Points transaction history sub-view per user
- [ ] Hero banners / settings / live analytics (replace mocks)
- [ ] Firestore rules: only admins write admin collections
