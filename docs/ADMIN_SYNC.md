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

## Admin login

The live admin email, password and UID used to be written out here in full
(two duplicate blocks) and hardcoded in `scripts/create-admin.mjs`. They have
been removed, and git history was rewritten to scrub them. **The password was
still public for as long as it sat in the repo, and clones or forks made before
the rewrite still carry it, so it must be treated as compromised and rotated in
the Firebase console.**

Credentials are not kept in this repo. To create or promote an admin:

```sh
DXD_ADMIN_EMAIL=<email> DXD_ADMIN_PASSWORD=<password> node scripts/create-admin.mjs
```

The account needs an Auth user plus a Firestore document at `users/{uid}`
(document id = the Auth UID) with the field `isAdmin` set to boolean `true`
(not the string `"true"`). That is exactly what the `/admin` gate checks.

## Still TODO (checklist Phase 5–6)

- [x] Packages editor (`packages`)
- [x] Points transaction history sub-view per user
- [x] Gate `/admin` behind the auth + `isAdmin` check (was fully unauthenticated)
- [ ] Rotate the admin password (was committed; old clones still have it)
- [ ] Hero banners / settings / live analytics (replace mocks)
- [ ] Firestore rules: only admins write admin collections — **no `firestore.rules`
      exists in this repo, so the deployed rules are unknown and unreviewed.
      The `/admin` gate is client-side only (static export); rules are the only
      real enforcement.**
