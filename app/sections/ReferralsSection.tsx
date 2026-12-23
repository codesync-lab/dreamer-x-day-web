import { Section, SectionHeading, CARD } from '../components/site/ui';
import { REFERRAL_BONUS_PKR, REFERRAL_BONUS_POINTS, fmt, pkr } from '../helpers/economy';

/**
 * #referrals. Steps are the app's own "How it works" card
 * (lib/views/account/invite_a_friend.dart:348-355). The bonus is paid only
 * when the invited friend buys a Spin Wheel unlock or the All-Access Pass,
 * once per friend (firebase_provider.dart:3014 sets referralBonusGranted),
 * credited as points (app_config.dart:22: Rs. 300 x 250). It never pays per
 * sign-up, so the copy says so plainly.
 */
const STEPS = [
  'Share your invite code with a friend.',
  'They sign up and enter your code during onboarding.',
  `You get ${pkr(REFERRAL_BONUS_PKR)} once they buy a Spin Wheel unlock or the All-Access Pass.`,
];

export default function ReferralsSection() {
  return (
    <Section id="referrals" tone="canvas">
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <SectionHeading
          align="left"
          eyebrow="Invite friends"
          title={`${pkr(REFERRAL_BONUS_PKR)} when a friend you invite makes a qualifying purchase`}
          intro={
            <p>
              The bonus is for a purchase, not a sign-up: a friend who joins with your code but never
              buys a Spin Wheel unlock or the All-Access Pass does not earn you the bonus. It is
              credited to your wallet as {fmt(REFERRAL_BONUS_POINTS)} points, once per friend.
            </p>
          }
        />
        <ol className="grid gap-4">
          {STEPS.map((s, i) => (
            <li key={s} className={`${CARD} flex items-start gap-4`}>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-ink">
                {i + 1}
              </span>
              <p className="text-base leading-relaxed text-fg-soft">{s}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
