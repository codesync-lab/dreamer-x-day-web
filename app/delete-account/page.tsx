import type { Metadata } from 'next';
import { LegalPage, LegalSection, LegalTodo } from '../components/site/LegalPage';
import { CONTACT_EMAIL } from '../helpers/constants';

/**
 * /delete-account: the web-reachable account and data deletion route Google
 * Play requires. It describes the app's real flow:
 *  - entry: Settings > Delete Account (lib/views/account/menu.dart:506);
 *  - the sheet's warning and confirmation checkbox
 *    (lib/views/auth/delete_account_screen.dart:138, :164);
 *  - what deleteAccount() does (lib/providers/firebase_provider.dart:1621-1661):
 *    marks the profile inactive, replaces email / name / username with
 *    "deleted" placeholders, removes phone, profile photo and payout account,
 *    deletes the sign-in account, and asks for a fresh login if Firebase
 *    requires one (:1651).
 * The "what is kept" wording is the app's own privacy policy
 * (privacy_policy.dart:92). The email route for people without the app is
 * the one operational promise here that the app does not implement; it is
 * flagged as a TODO for the owner to confirm.
 */
export const metadata: Metadata = {
  title: 'Delete your account | DreamerxDay',
  description: 'How to delete your DreamerxDay (DxD) account and what happens to your data.',
  alternates: { canonical: '/delete-account' },
};

export default function DeleteAccountPage() {
  return (
    <LegalPage
      title="Delete your DreamerxDay account"
      updated="23 December 2026"
      intro={<p>You can delete your account at any time, from inside the app or by email.</p>}
    >
      <LegalSection title="Delete it in the app">
        <ol className="ml-5 list-decimal space-y-2 pl-1">
          <li>Open DreamerxDay and sign in.</li>
          <li>Go to <strong className="font-semibold text-fg">Settings</strong> and tap <strong className="font-semibold text-fg">Delete Account</strong>.</li>
          <li>Tick <strong className="font-semibold text-fg">I understand this action cannot be undone</strong>, then tap <strong className="font-semibold text-fg">Delete</strong>.</li>
          <li>If the app asks you to log in again first, do so (it is a security check), then repeat the steps.</li>
        </ol>
        <p>
          This permanently removes your ability to sign in. Any pending rewards or claims will be
          forfeited, so redeem points you want to keep before you delete.
        </p>
      </LegalSection>

      <LegalSection title="Can't open the app?">
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}?subject=Account%20deletion%20request`}>{CONTACT_EMAIL}</a> from
          the email address registered on your account, with the subject &quot;Account deletion request&quot;
          and the phone number on the account, and we will delete it for you.
        </p>
        <LegalTodo>
          confirm someone handles these emails, and state how long a request takes. The app has no
          server-side deletion path today; support would have to delete the account manually.
        </LegalTodo>
      </LegalSection>

      <LegalSection title="What is deleted">
        <ul>
          <li>Your sign-in account (email, Google or phone login).</li>
          <li>Your name, username, email address and phone number on your profile.</li>
          <li>Your profile photo link and the payout account details saved on your profile.</li>
        </ul>
        <p>Your profile is deactivated, and personal identifiers are cleared from active systems.</p>
      </LegalSection>

      <LegalSection title="What is kept">
        <p>
          Records needed for legal retention requirements for financial records, such as payout
          requests and points transactions, are kept as required.
        </p>
        <LegalTodo>
          the app&apos;s delete flow does not remove uploaded CNIC images (the cnicFrontImageUrl /
          cnicBackImageUrl fields and the files in Firebase Storage) or the account details stored on
          past payout requests, and no retention period is defined. Decide what is kept and for how
          long, fix the app if CNIC images should go, then update this list.
        </LegalTodo>
      </LegalSection>
    </LegalPage>
  );
}
