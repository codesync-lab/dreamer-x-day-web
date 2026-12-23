import type { Metadata } from 'next';
import { LegalPage, LegalSection, LegalTodo } from '../components/site/LegalPage';
import { CONTACT_EMAIL } from '../helpers/constants';

/**
 * /terms: the app's Terms and Conditions, ported from
 * lib/views/info/terms_and_conditions.dart (app commit 36aef33), sections
 * 1-10 plus its closing "Privacy Policy / Data Collection" note. Text is
 * the app's, with spelling and grammar fixed only ("adds" -> "ads",
 * "it's" -> "its"); meaning unchanged. Two adaptations, both marked:
 *  - §6 linked to the in-app "privacy section below"; here it links /privacypolicy.
 *  - §7 has a literal "[link to refund policy]" placeholder in the app; it is
 *    shown as a visible TODO, not filled in.
 * Do not add legal text here that the app does not have; raise a TODO instead.
 */
export const metadata: Metadata = {
  title: 'Terms and Conditions | DreamerxDay',
  description: 'The terms that apply when you use the DreamerxDay (DxD) rewards app and website.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      updated="23 December 2026"
      intro={<p>These are the same terms you accept in the DreamerxDay app. By using the app or this website you agree to them.</p>}
    >
      <LegalSection title="1. Introduction">
        <p>
          Terms and conditions are a legal agreement between the mobile application and website and
          its legitimate users, also known as terms of use or terms of service, that state what user
          behaviour is acceptable. Many mobile apps and websites require users to agree to their terms
          and conditions to protect their business in a legal dispute. They cover the use of our mobile
          app and website content, the reasons and process for terminating a user, and a list of
          prohibited activities. This platform offers rewards to users in exchange for watching
          advertisements. By using our platform, you agree to these terms and conditions.
        </p>
      </LegalSection>

      <LegalSection title="2. Legitimacy and Transparency">
        <p>
          We are committed to transparency and legitimacy in our operations. Our company information,
          including contact details and business registration, is available upon request. The company
          should operate with integrity and adhere to relevant laws and regulations, which are closely
          tied to ethical behaviour.
        </p>
        <LegalTodo>
          the app says business registration details are &quot;available upon request&quot; but names no
          legal entity or registration number. Consider stating the registered company name here.
        </LegalTodo>
      </LegalSection>

      <LegalSection title="3. User Agreement">
        <p>
          By using our platform, you agree to watch advertisements and provide feedback as required.
          You understand that rewards are earned based on your engagement with our platform. Your
          engagement is measured by the precious time you spend watching ads or by subscribing to our
          different types of packages.
        </p>
      </LegalSection>

      <LegalSection title="4. Rewards">
        <p>
          DreamerxDay is a revolutionary and thriving platform that gives users interesting and
          exciting rewards for their time and attention. To create a win-win situation
          for both our advertisers and users, our model is based on zero registration cost, and no
          other hidden charges are applied to our legitimate users. Rewards are earned based on the
          number of advertisements watched in different categories online. The type and amount of
          rewards varies across all packages and will be determined by the platform.
        </p>
      </LegalSection>

      <LegalSection title="5. Terms of Use">
        <p>
          You agree to use our platform for legitimate purposes only. Manipulating the data, or
          misusing or exploiting any other information contained in the platform, will result in
          account termination.
        </p>
      </LegalSection>

      <LegalSection title="6. Privacy Policy">
        <p>
          We respect your privacy and protect your personal data. DreamerxDay is committed to
          protecting the privacy of our prestige users. This privacy policy outlines how we collect, use and
          safeguard your personal information. Read it at <a href="/privacypolicy">Privacy Policy</a>.
        </p>
      </LegalSection>

      <LegalSection title="7. Refund Policy">
        <p>
          If you&apos;re not satisfied with our services, you can request a refund according to our
          refund policy.
        </p>
        <LegalTodo>
          the app&apos;s text reads &quot;Our refund policy is available [link to refund policy]&quot;. No
          refund policy exists yet. Purchases are made through Google Play Billing, so it should state how
          refunds for package skips, the All-Access Pass, spin wheel unlocks and extra game plays are
          handled (and how Google Play&apos;s own refund rules apply).
        </LegalTodo>
      </LegalSection>

      <LegalSection title="8. Fraud Prevention">
        <p>
          We have implemented controls to prevent fraud and ensure fair use of our platform.
          DreamerxDay never calls or texts its users about rewards; users are only notified through our
          platform (the mobile app and website). We never ask our users to pay any amount to claim
          their reward, and we will not be responsible for any scam by text or call.
        </p>
      </LegalSection>

      <LegalSection title="9. Disclaimer">
        <p>
          Reward announcements appear in the app under Top Earners and Approvals. We do not contact
          users by phone or SMS to claim rewards. If you experience technical issues, try refreshing the
          app or clearing its cache, and contact support for help. The platform is not responsible for
          losses from misuse of the service.
        </p>
      </LegalSection>

      <LegalSection title="10. Governing Law">
        <p>
          These terms and conditions are governed by the laws in force in the Islamic Republic of
          Pakistan. For all matters concerning the interpretation of, or questions related to, these
          terms and conditions, both parties are bound by the relevant laws of the Islamic Republic of
          Pakistan.
        </p>
      </LegalSection>

      <LegalSection title="Data Collection">
        <p>
          We collect personal data for login, where you enter basic information. When you sign up for
          our application, we collect your name, email address, contact number and other relevant
          details. You can also sign in with Google instead. A National Identity Card (NIC) is required
          for users claiming rewards. The full details are in the <a href="/privacypolicy">Privacy Policy</a>.
        </p>
        <LegalTodo>
          the app&apos;s terms set no minimum age, and the website previously claimed an 18+ rule that
          the app never stated. Decide whether there is a minimum age and add it here and in the app.
        </LegalTodo>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about these terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
