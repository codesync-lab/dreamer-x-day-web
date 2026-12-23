import type { Metadata } from 'next';
import { LegalPage, LegalSection, LegalTodo } from '../components/site/LegalPage';
import { CONTACT_EMAIL } from '../helpers/constants';

/**
 * /privacypolicy (the URL Play Console already points at, so it is kept).
 *
 * Ported from the app's own policy, lib/views/info/privacy_policy.dart:26-120
 * (app commit 36aef33): intro, Information We Collect, How We Use
 * Information, Data Sharing, Account Deletion, Contact. That text is kept as
 * written. The previous page here was a generic 7-line policy that matched
 * nothing in the app.
 *
 * Two blocks are NOT in the app's policy and are marked as such:
 *  - "Services and permissions the app uses": factual, from the app's code
 *    and pubspec.yaml (Unity Ads, Firebase, Google Sign-In, Google Play
 *    Billing, local notifications, biometrics). Shown under a TODO banner
 *    because the in-app policy should say the same thing; it needs review.
 *  - "This website": what this site itself stores (theme choice, contact
 *    form). Written for the web page; also flagged for review.
 */
export const metadata: Metadata = {
  title: 'Privacy Policy | DreamerxDay',
  description: 'How the DreamerxDay (DxD) rewards app collects, uses and protects your information.',
  alternates: { canonical: '/privacypolicy' },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="23 December 2026"
      intro={
        <p>
          DreamerxDay (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) is committed to protecting your privacy.
          This policy explains how we collect, use, and safeguard information when you use our rewards
          application.
        </p>
      }
    >
      <LegalSection title="Information We Collect">
        <ul>
          <li>Account details: name, email, phone number, username, and profile photo.</li>
          <li>
            Payout details: wallet/account information you provide for redemptions (such as Easypaisa,
            JazzCash, SadaPay, NayaPay, or Bank Payment).
          </li>
          <li>Identity documents: CNIC images when required for first-time payout verification.</li>
          <li>Usage data: tasks completed, ads watched, points earned, and redemption history.</li>
        </ul>
      </LegalSection>

      <LegalSection title="How We Use Information">
        <ul>
          <li>Rewards operations: to track task completion and credit points.</li>
          <li>Payouts: to process redemptions to your chosen payment method.</li>
          <li>Security &amp; compliance: to verify identity for payouts and prevent fraud.</li>
          <li>Communication: to send account, payout, and product updates.</li>
          <li>Improvement: to analyze usage and improve the app experience.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Data Sharing">
        <p>We do not sell personal information. We may share limited data with:</p>
        <ul>
          <li>Payment processors needed to complete payouts.</li>
          <li>Service providers that host or operate parts of the app (for example Firebase).</li>
          <li>Authorities when required by law.</li>
        </ul>
      </LegalSection>

      <LegalSection id="services" title="Services and permissions the app uses">
        <LegalTodo>
          this section is not in the app&apos;s in-app privacy policy yet. It describes what the app&apos;s
          code does today so the published policy is complete; please review it, add it to the in-app
          policy too, and remove this note.
        </LegalTodo>
        <ul>
          <li>
            Google Firebase (a Google service) stores your account, points, payout requests and uploaded
            images (profile photo and, if provided, CNIC images), handles sign-in, and protects the app
            from abuse (Firebase Authentication, Cloud Firestore, Cloud Storage and App Check).
          </li>
          <li>You can sign in with Google (Google Sign-In) or with your phone number and a one-time code.</li>
          <li>
            Ads are rewarded video ads served by Unity Ads. Unity&apos;s own privacy policy applies to the
            information it collects to show and measure those ads.
          </li>
          <li>
            In-app purchases are processed by Google Play Billing. Your payment card details are handled
            by Google; DreamerxDay does not receive them.
          </li>
          <li>
            Notifications: if you allow them, the app shows local reminders for the daily bonus at 6 PM
            and 10 PM on your phone&apos;s clock.
          </li>
          <li>
            Biometrics: you can choose to sign in with your phone&apos;s fingerprint or face unlock. The
            check happens in your phone&apos;s operating system; the app only learns whether it succeeded
            and never receives your biometric data.
          </li>
        </ul>
        <LegalTodo>
          no retention periods are stated anywhere (for CNIC images, payout records or usage data). The
          app also includes the Firebase Analytics, Tapjoy and inBrain SDKs in its build although no
          screen uses them today; confirm they are inactive or disclose them.
        </LegalTodo>
      </LegalSection>

      <LegalSection id="account-deletion" title="Account Deletion">
        <p>
          You can delete your account from Settings. When you delete your account, we deactivate your
          profile and remove personal identifiers from active systems subject to legal retention
          requirements for financial records.
        </p>
        <p>
          Step-by-step instructions, and how to ask for deletion if you cannot open the app, are on
          the <a href="/delete-account">Delete your account</a> page.
        </p>
      </LegalSection>

      <LegalSection id="website" title="This website">
        <LegalTodo>
          written for the web version of this policy (the app&apos;s text does not cover the website).
          Please review.
        </LegalTodo>
        <ul>
          <li>
            This website does not use advertising or analytics cookies. It remembers your light or dark
            theme choice in your browser&apos;s local storage, which stays on your device.
          </li>
          <li>
            If you send a message through the contact form, your name, email, subject and message are
            stored in our Firebase database so the support team can reply.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
