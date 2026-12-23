import { Section, SectionHeading, CARD } from '../components/site/ui';
import { BONUS_LADDER, BONUS_PAYOUT, BONUS_REMINDERS, fmt } from '../helpers/economy';

/**
 * #daily-bonus: the 7-day ladder from lib/services/streak_service.dart:353-361.
 *
 * Rules mirrored from the app:
 *  - only package ads tick the ladder (AdKind.package, streak_service.dart:49;
 *    spin-unlock ads are AdKind.nonPackage, :54; app commit 08856ee);
 *  - missing a day restarts at Day 1, finishing Day 7 starts a new cycle
 *    (streak_service.dart:173-175);
 *  - reminders at 6 PM and 10 PM local (notification_service.dart:105).
 *
 * Payout wording is NOT written here: it comes from BONUS_PAYOUT, driven by
 * BONUS_PAYOUT_MODE in economy.ts, because the app currently only accrues
 * these points (kBonusPayoutMode = deferred). Never write "paid daily" here.
 */
export default function DailyBonusSection() {
  return (
    <Section id="daily-bonus" tone="canvas">
      <SectionHeading
        eyebrow="Daily bonus"
        title="A 7-day ladder that rewards showing up"
        intro={
          <p>
            Each day has an ad target. Reach it with the package ads you already watch to complete
            that day and earn its bonus points. {BONUS_PAYOUT.long}
          </p>
        }
      />

      {/* Table, not cards: seven rows of two numbers read best as a table, and
          it stays one scrollable block on a phone instead of seven cards. */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_1fr]">
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[20rem] text-left">
          <caption className="sr-only">Daily bonus ladder: ads to watch and bonus points per day</caption>
          <thead>
            <tr className="border-b border-line text-sm text-muted">
              <th scope="col" className="px-5 py-3 font-medium">Day</th>
              <th scope="col" className="px-5 py-3 font-medium">Package ads that day</th>
              <th scope="col" className="px-5 py-3 font-medium text-right">Bonus points</th>
            </tr>
          </thead>
          <tbody>
            {BONUS_LADDER.map((t) => (
              <tr key={t.day} className="border-b border-line-soft last:border-0">
                <th scope="row" className="px-5 py-3 font-semibold text-fg">Day {t.day}</th>
                <td className="px-5 py-3 text-fg-soft">{t.ads} ads</td>
                <td className="px-5 py-3 text-right font-semibold text-fg">{fmt(t.points)} pts</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
        <li className={CARD}>
          <h3 className="text-lg font-semibold text-fg">Only package ads count</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            There is no separate bonus ad. The ads inside your task packages, which already earn
            their own points, also move the ladder. Ads watched to unlock the spin wheel do not.
          </p>
        </li>
        <li className={CARD}>
          <h3 className="text-lg font-semibold text-fg">Keep the streak</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Missing a day&apos;s target restarts the ladder at Day 1. Finishing Day 7 starts a new
            cycle from Day 1.
          </p>
        </li>
        <li className={CARD}>
          <h3 className="text-lg font-semibold text-fg">Reminders</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            If you allow notifications, the app reminds you at {BONUS_REMINDERS.join(' and ')} your
            time while that day&apos;s target is still open.
          </p>
        </li>
      </ul>
      </div>
    </Section>
  );
}
