/**
 * Every product number the public site publishes, in one place.
 *
 * Why this file exists: the site used to say "redeem for PKR" six times and
 * never state a rate, because nobody had copied the numbers out of the app.
 * The Flutter app (repo `dreamer-x-day`, branch `main`) is the source of
 * truth. Each constant cites the Dart line it mirrors (line numbers as of app
 * commit 36aef33). If the app changes a value, change it here and every
 * section, the FAQ and the FAQPage JSON-LD follow, because they all read
 * from this file instead of hardcoding the number.
 *
 * Tone rule (from the app's own store-safe copy, app_config.dart and
 * docs/PLAY_STORE_LISTING.txt): describe mechanics plainly, never promise
 * income, never say "win"/"lottery"/"prize". The spin wheel's prize pool and
 * odds (streak_service.dart spinRewards) are deliberately NOT mirrored here.
 */

/** Points credited per package ad. lib/views/package/ads_view.dart:40 */
export const POINTS_PER_AD = 10;

/** 250 points = Rs. 1. lib/constants/app_config.dart:15 */
export const POINTS_PER_PKR = 250;

/** Minimum points per payout request. lib/constants/app_config.dart:18 */
export const MIN_REDEEM_POINTS = 5000;

/** Payout methods offered in the redeem form. lib/constants/app_config.dart:85-91 */
export const PAYOUT_METHODS = ['Easypaisa', 'JazzCash', 'SadaPay', 'NayaPay', 'Bank'] as const;

/** Referrer bonus in rupees. lib/constants/app_config.dart:21 */
export const REFERRAL_BONUS_PKR = 300;

/** Memory Match: points for clearing the board. lib/views/earn/memory_game_screen.dart:234 */
export const MEMORY_MATCH_POINTS = 50;
/** Memory Match board: 18 pairs (:205) within 28 moves (:26). */
export const MEMORY_MATCH_PAIRS = 18;
export const MEMORY_MATCH_MAX_MOVES = 28;

/** Math Tournament clock in seconds. lib/views/earn/math_game_screen.dart:28 */
export const MATH_SECONDS = 15;
/** Points per correct answer: Easy 1, Medium 2, Speed 1. math_game_screen.dart:47-55; score credited at :362 */
export const MATH_POINTS_PER_CORRECT = { easy: 1, medium: 2, speed: 1 } as const;

/** Spin wheel unlock: ads to watch. lib/views/earn/spin_wheel_ads_screen.dart:27 */
export const SPIN_UNLOCK_ADS = 90;
/** Spin wheel unlock: optional purchase. lib/constants/iap_constants.dart:17, spin_wheel_screen.dart:652 */
export const SPIN_UNLOCK_PKR = 600;

/** Daily-bonus reminder times, local clock. lib/services/notification_service.dart:105 ([18, 22]) */
export const BONUS_REMINDERS = ['6 PM', '10 PM'] as const;

/**
 * The 7-day daily-bonus ladder. lib/services/streak_service.dart:353-361.
 * Day 6 = 57 ads and Day 7 = 59 ads are the product owner's numbers
 * (streak_service.dart:351-352), not typos.
 */
export const BONUS_LADDER = [
  { day: 1, points: 500, ads: 15 },
  { day: 2, points: 700, ads: 25 },
  { day: 3, points: 900, ads: 35 },
  { day: 4, points: 1100, ads: 45 },
  { day: 5, points: 1300, ads: 55 },
  { day: 6, points: 1500, ads: 57 },
  { day: 7, points: 1700, ads: 59 },
] as const;

/**
 * How completed bonus days are paid. Mirrors `kBonusPayoutMode` in
 * lib/services/streak_service.dart:25, which is currently `deferred`:
 * bonus points only ACCRUE in the tracker and nothing is credited to the
 * wallet yet. When the app flips that constant, flip this ONE line; every
 * sentence below that depends on it comes from BONUS_PAYOUT_COPY.
 */
export type BonusPayoutMode = 'deferred' | 'daily' | 'endOfWeek';
export const BONUS_PAYOUT_MODE: BonusPayoutMode = 'deferred';

const BONUS_PAYOUT_COPY: Record<BonusPayoutMode, { short: string; long: string }> = {
  deferred: {
    short: 'Bonus points accrue in your tracker',
    long:
      'Bonus points accrue in the daily-bonus tracker on your home screen as you complete each day. They are tracked, not paid out daily: they are not added to your wallet balance yet, and the app will show when they are.',
  },
  daily: {
    short: 'Bonus points are added when you finish a day',
    long:
      "Each day's bonus points are added to your wallet as soon as you reach that day's ad target.",
  },
  endOfWeek: {
    short: 'Bonus points are added when you finish all 7 days',
    long:
      'Bonus points are tracked through the week and added to your wallet together once you complete all 7 days.',
  },
};

export const BONUS_PAYOUT = BONUS_PAYOUT_COPY[BONUS_PAYOUT_MODE];

// ── Derived values (computed, so they cannot drift from the constants) ──────

/** Rs. value of the minimum payout: 5000 / 250 = Rs. 20. */
export const MIN_REDEEM_PKR = MIN_REDEEM_POINTS / POINTS_PER_PKR;
/** Ads needed for one rupee: 250 / 10 = 25. */
export const ADS_PER_PKR = POINTS_PER_PKR / POINTS_PER_AD;
/** Package ads to reach the minimum payout: 5000 / 10 = 500. */
export const ADS_TO_MIN_REDEEM = MIN_REDEEM_POINTS / POINTS_PER_AD;
/** Referral bonus as points: 300 x 250 = 75,000 (app_config.dart:22). */
export const REFERRAL_BONUS_POINTS = REFERRAL_BONUS_PKR * POINTS_PER_PKR;

export const fmt = (n: number) => n.toLocaleString('en-US');
export const pkr = (n: number) => `Rs. ${fmt(n)}`;

/** "Easypaisa, JazzCash, SadaPay, NayaPay or Bank" */
export const PAYOUT_METHODS_TEXT = `${PAYOUT_METHODS.slice(0, -1).join(', ')} or ${PAYOUT_METHODS[PAYOUT_METHODS.length - 1]}`;
