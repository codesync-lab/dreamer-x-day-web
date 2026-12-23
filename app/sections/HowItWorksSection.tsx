import { Section, SectionHeading, CARD, ScreenSnippet, PROSE } from '../components/site/ui';
import {
  POINTS_PER_AD,
  POINTS_PER_PKR,
  MIN_REDEEM_POINTS,
  MIN_REDEEM_PKR,
  ADS_PER_PKR,
  ADS_TO_MIN_REDEEM,
  PAYOUT_METHODS,
  fmt,
  pkr,
} from '../helpers/economy';

/**
 * #how-it-works: the biggest gap on the old site, which said "redeem for PKR"
 * six times and never stated a rate. Every number comes from
 * app/helpers/economy.ts, which cites the Dart line it mirrors.
 *
 * Payout flow (lib/providers/firebase_provider.dart, submitRedeemRequest):
 * the request is created as `pending` (:1933) and the points leave the
 * balance at once (:1939, note "Pending payout" :1946); the team then moves
 * it to approved / paid, or rejected (lib/models/redeem_request.dart:3).
 *
 * Identity: the app's privacy policy says CNIC images are collected "when
 * required for first-time payout verification" (privacy_policy.dart:42) and
 * its FAQ asks for the NIC when claiming (faq_screen.dart:26). The redeem
 * code itself no longer gates on CNIC (firebase_provider.dart:1934), so the
 * copy says "may ask", matching the policy, rather than "must upload".
 */
const STEPS = [
  {
    title: 'Watch ads in a task package',
    text: `Each ad you finish adds ${POINTS_PER_AD} points. Packages differ in how many ads they hold and how often they refresh.`,
  },
  {
    title: 'Build up your balance',
    text: `Your wallet shows your points and their rupee value: ${fmt(POINTS_PER_PKR)} points = Rs. 1. Games and the daily bonus add to it too.`,
  },
  {
    title: 'Request a payout',
    text: `From ${fmt(MIN_REDEEM_POINTS)} points (${pkr(MIN_REDEEM_PKR)}), choose a method, enter the account holder name and number, and submit.`,
  },
  {
    title: 'Track it to paid',
    text: 'Requests are reviewed by the DreamerxDay team. You can follow each one in your redemption history.',
  },
];

const STATUSES = [
  { label: 'Pending', text: 'Submitted. The points leave your balance and the request waits for review.' },
  { label: 'Approved', text: 'Checked and accepted by the team.' },
  { label: 'Paid', text: 'Sent to the account you entered.' },
];

export default function HowItWorksSection() {
  return (
    <Section id="how-it-works" tone="canvas">
      <SectionHeading
        eyebrow="How earning works"
        title="Points in, payouts out"
        intro={<p>The whole loop, with the real numbers from the app.</p>}
      />

      {/* The rate card: the numbers people actually look for. */}
      <dl className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: 'Per ad', v: `${POINTS_PER_AD} points` },
          { k: 'Exchange rate', v: `${fmt(POINTS_PER_PKR)} pts = Rs. 1` },
          { k: 'Minimum payout', v: `${fmt(MIN_REDEEM_POINTS)} pts` },
          { k: 'Minimum in rupees', v: pkr(MIN_REDEEM_PKR) },
        ].map(({ k, v }) => (
          <div key={k} className={CARD}>
            <dt className="text-sm font-medium text-muted">{k}</dt>
            <dd className="mt-1 text-2xl font-bold text-fg">{v}</dd>
          </div>
        ))}
      </dl>

      <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className={CARD}>
            <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-ink">
              {i + 1}
            </span>
            <h3 className="text-lg font-semibold text-fg">{s.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,19rem)_1fr_1fr]">
        {/* Real wallet, cropped below its balance card (that card still shows the
            old 100-points rate in the store screenshot). */}
        <ScreenSnippet
          base="./images/app/wallet"
          alt="DreamerxDay wallet: Redeem Points, minimum redemption 5000 points, and +10 point rewards for watched ads"
          width={600}
          height={793}
          sizes="(min-width: 1280px) 304px, (min-width: 768px) 45vw, 92vw"
          className="mx-auto w-full max-w-sm md:row-span-2 xl:row-span-1"
        />
        <div className={CARD}>
          <h3 className="text-lg font-semibold text-fg">Payout methods</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PAYOUT_METHODS.map((m) => (
              <li key={m} className="rounded-full border border-line bg-raised px-3 py-1 text-sm font-medium text-fg-soft">
                {m}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            We may ask you to verify your identity with your CNIC and registered phone number,
            usually before your first payout. DreamerxDay never asks you to pay anything to receive
            a payout.
          </p>
        </div>
        <div className={CARD}>
          <h3 className="text-lg font-semibold text-fg">What a request goes through</h3>
          <ol className="mt-3 space-y-3">
            {STATUSES.map((s, i) => (
              <li key={s.label} className="flex gap-3">
                <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded-full bg-raised px-2.5 text-xs font-semibold text-fg-soft">
                  {i + 1}. {s.label}
                </span>
                <span className="text-sm leading-relaxed text-muted">{s.text}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-subtle">
            A request can also be rejected instead. If that happens, contact support.
          </p>
        </div>
      </div>

      <p className={`mt-8 mx-auto text-center text-sm text-subtle ${PROSE}`}>
        For scale: at {POINTS_PER_AD} points an ad, Rs. 1 takes {ADS_PER_PKR} ads and the minimum
        payout takes {fmt(ADS_TO_MIN_REDEEM)} ads, before any bonus or game points.
      </p>
    </Section>
  );
}
