import { PLAY_STORE_URL } from '../helpers/constants';
import { CONTAINER, ButtonLink, DeviceFrame } from './site/ui';
import { POINTS_PER_AD, POINTS_PER_PKR, MIN_REDEEM_POINTS, fmt } from '../helpers/economy';

/**
 * Home hero, built around real app screenshots.
 *
 * Replaces HeroSlider (kept in the repo, unreferenced), whose stock slides
 * carried baked-in "WIN PRIZES" / "SPECIAL GIVEAWAY / ENTER TO WIN" artwork:
 * the exact wording the app avoids for Play review. The images it used
 * (public/images/hero1-3.png, 2.6 MB together) are kept too.
 *
 * Screenshot choice: the app repo's store_assets/raw shots are from an older
 * build (home and wallet show "100 points = Rs. 1", tasks show a 30-ad
 * Starter Task, the earn hub shows "+5 pts / win" and "Spin & Win up to
 * 50x!", the spin screen shows prize slices). Only Memory Match (+50 pts,
 * 28 moves, 18 pairs) is accurate as a whole screen, so it is the hero
 * phone. Accurate crops of the wallet and home screen appear further down as
 * <ScreenSnippet>s.
 */
export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-primary-softer to-canvas pt-28 pb-16 md:pt-36 md:pb-24"
    >
      <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2`}>
        <div className="text-center lg:text-left">
          <p className="mb-4 inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-fg-soft">
            Free Android app · DreamerxDay (DxD)
          </p>
          <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-bold leading-tight text-fg hyphens-none text-balance">
            Earn points for your time. Redeem them to your wallet.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted max-w-xl mx-auto lg:mx-0">
            Watch ads in task packages and play skill games to collect points. {fmt(POINTS_PER_PKR)} points
            are worth Rs. 1, and once you have {fmt(MIN_REDEEM_POINTS)} points you can request a payout to
            your mobile wallet or bank.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <ButtonLink href={PLAY_STORE_URL} external>
              Get it on Google Play
            </ButtonLink>
            <ButtonLink href="#how-it-works" variant="secondary">
              How earning works
            </ButtonLink>
          </div>
          <p className="mt-5 text-sm text-subtle">
            Optional in-app purchases. Earnings depend on your activity and are not guaranteed.
          </p>
        </div>

        {/* One real, full-height screen in the Android frame, with the numbers
            beside it. A single phone, not a group: Memory Match is the only
            store screenshot whose every visible number is still current (see
            the note at the top), and a stale or cropped screen in a phone
            body is exactly what looked wrong. More current screenshots slot
            in as more <DeviceFrame>s at the same width. */}
        <div className="relative mx-auto flex w-full max-w-[36rem] justify-center lg:justify-end">
          <DeviceFrame
            base="./images/app/memory"
            alt="Memory Match game in DreamerxDay: 18 pairs to match within 28 moves for a 50 point bonus"
            width={600}
            height={1219}
            sizes="(min-width: 1280px) 330px, 300px"
            priority
            className="w-[17rem] sm:w-[19rem] xl:w-[20.5rem]"
          />
          <dl className="absolute bottom-12 left-0 hidden w-60 rounded-2xl border border-line bg-surface p-5 shadow-xl sm:block">
            {[
              ['Per ad', `${POINTS_PER_AD} points`],
              ['Exchange rate', `${fmt(POINTS_PER_PKR)} pts = Rs. 1`],
              ['Payouts from', `${fmt(MIN_REDEEM_POINTS)} pts`],
            ].map(([k, v]) => (
              <div key={k} className="py-1.5 first:pt-0 last:pb-0">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="text-lg font-bold text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
