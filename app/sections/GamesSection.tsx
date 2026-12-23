import { Section, SectionHeading, CARD, PROSE } from '../components/site/ui';
import {
  MEMORY_MATCH_POINTS,
  MEMORY_MATCH_PAIRS,
  MEMORY_MATCH_MAX_MOVES,
  MATH_SECONDS,
  MATH_POINTS_PER_CORRECT,
  SPIN_UNLOCK_ADS,
  SPIN_UNLOCK_PKR,
  pkr,
} from '../helpers/economy';

/**
 * #games: skill games and the spin wheel.
 *
 * This is the part a store reviewer reads for gambling signals, so:
 *  - games are described by skill and score, never luck;
 *  - the spin wheel is described only by how it unlocks. Its prize slices,
 *    pool and odds (streak_service.dart spinRewards / getNextSpinIndex) are
 *    deliberately not published, and the app's own "Spin & Win" headline is
 *    not repeated;
 *  - the closing note is the app's "Activities" FAQ answer
 *    (lib/views/info/faq_screen.dart:42-46), carried over in meaning.
 */
export default function GamesSection() {
  return (
    <Section id="games" tone="section">
      <SectionHeading
        eyebrow="Games and activities"
        title="Short skill games for extra points"
        intro={<p>Optional extras alongside your task packages. Your score decides the points.</p>}
      />

      {/* No screenshot here: the hero already shows Memory Match. */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <article className={CARD}>
            <h3 className="text-lg font-semibold text-fg">Memory Match</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Match all {MEMORY_MATCH_PAIRS} pairs within {MEMORY_MATCH_MAX_MOVES} moves to earn{' '}
              <strong className="font-semibold text-fg">+{MEMORY_MATCH_POINTS} points</strong>.
            </p>
          </article>
          <article className={CARD}>
            <h3 className="text-lg font-semibold text-fg">Math Tournament</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Solve equations against a {MATH_SECONDS}-second clock. Your score is credited as points:{' '}
              {MATH_POINTS_PER_CORRECT.easy} per correct answer on Easy and Speed,{' '}
              {MATH_POINTS_PER_CORRECT.medium} on Medium.
            </p>
          </article>
          <article className={`${CARD} md:col-span-2 lg:col-span-1`}>
            <h3 className="text-lg font-semibold text-fg">Spin wheel</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              A bonus activity you unlock in one of two ways: watch {SPIN_UNLOCK_ADS} ads in its unlock
              flow, or make an optional {pkr(SPIN_UNLOCK_PKR)} in-app purchase through Google Play.
              Watching the ads costs nothing. Ads watched to unlock the wheel do not count toward the
              daily bonus.
            </p>
          </article>
          <aside className="rounded-2xl border border-line bg-surface-alt p-5 sm:p-6 md:col-span-2 lg:col-span-3" aria-label="Is this gambling?">
            <h3 className="text-base font-semibold text-fg">Is any of this gambling?</h3>
            <p className={`mt-1 text-sm leading-relaxed text-muted ${PROSE}`}>
              No. DreamerxDay does not involve betting money, wagering on games of chance or any form
              of gambling. It offers subscriptions, in-app purchases and rewards earned by watching ads
              in each category, and you choose whether to buy or to watch free ads.
            </p>
          </aside>
      </div>
    </Section>
  );
}
