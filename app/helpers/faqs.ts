// FAQ content, shared by the on-page FAQ (sections/FAQSection.tsx) and the
// FAQPage JSON-LD in app/layout.tsx. Google requires FAQPage structured data to
// match questions visible on the page, so both read this one list.
//
// Sources:
//  - `source: 'app'` entries are the five in the app's own FAQ
//    (lib/views/info/faq_screen.dart:16-49). The app titles them with labels
//    ("My rewards", "Tax and charges"...); here each is phrased as a question
//    for search, and the answers keep the app's meaning, with spelling fixed.
//    The "Activities" answer (:42-46) is the store-review framing for the
//    games and spin wheel: keep it in meaning, word for word where possible.
//  - `source: 'site'` entries explain mechanics. Every number is interpolated
//    from helpers/economy.ts, which cites the Dart line it mirrors, so an
//    answer cannot drift from the section that shows the same number.

import {
  POINTS_PER_AD,
  POINTS_PER_PKR,
  MIN_REDEEM_POINTS,
  MIN_REDEEM_PKR,
  PAYOUT_METHODS_TEXT,
  BONUS_LADDER,
  BONUS_PAYOUT,
  BONUS_REMINDERS,
  MEMORY_MATCH_POINTS,
  MEMORY_MATCH_PAIRS,
  MEMORY_MATCH_MAX_MOVES,
  MATH_SECONDS,
  SPIN_UNLOCK_ADS,
  SPIN_UNLOCK_PKR,
  REFERRAL_BONUS_PKR,
  fmt,
  pkr,
} from './economy';

export type FAQCategory = 'general' | 'earning' | 'bonus' | 'games' | 'safety';

export type FAQ = {
  id: string;
  question: string;
  answer: string;
  category: FAQCategory;
  source: 'app' | 'site';
};

export const FAQ_CATEGORIES: { id: FAQCategory; name: string }[] = [
  { id: 'general', name: 'Getting started' },
  { id: 'earning', name: 'Points and payouts' },
  { id: 'bonus', name: 'Daily bonus and referrals' },
  { id: 'games', name: 'Games and spin wheel' },
  { id: 'safety', name: 'Safety and support' },
];

const day1 = BONUS_LADDER[0];
const day7 = BONUS_LADDER[BONUS_LADDER.length - 1];

export const faqs: FAQ[] = [
  // ── Getting started ──────────────────────────────────────────────────────
  {
    id: 'what-is',
    source: 'site',
    category: 'general',
    question: 'What is DreamerxDay?',
    answer:
      'DreamerxDay (DxD) is a free Android app that rewards your time. You earn points by watching ads in task packages and by playing short skill games, and you can redeem those points through a payout request. It is a rewards app, not a get-rich-quick scheme, and it does not guarantee income: what you earn depends on your activity and on which tasks are available.',
  },
  {
    id: 'where',
    source: 'site',
    category: 'general',
    question: 'Where can I get DreamerxDay?',
    answer:
      'DreamerxDay is available for Android on Google Play. An iOS version is not released yet. You sign up inside the app; this website is for information and support.',
  },
  {
    id: 'purchases',
    source: 'site',
    category: 'general',
    question: 'Do I have to pay anything?',
    answer:
      'No. The app is free and you can earn by watching ads. Purchases are optional and go through Google Play: you can pay to skip a package’s ads, unlock all packages at once, or unlock the spin wheel instead of watching its ads.',
  },

  // ── Points and payouts ───────────────────────────────────────────────────
  {
    id: 'rate',
    source: 'site',
    category: 'earning',
    question: 'How many points do I get, and what are they worth?',
    answer: `Each ad you finish in a task package adds ${POINTS_PER_AD} points. ${fmt(POINTS_PER_PKR)} points are worth Rs. 1. Games, the daily bonus and referrals can add more.`,
  },
  {
    id: 'payout',
    source: 'site',
    category: 'earning',
    question: 'When and how can I get paid?',
    answer: `Once you have at least ${fmt(MIN_REDEEM_POINTS)} points (${pkr(MIN_REDEEM_PKR)}), open the wallet, choose ${PAYOUT_METHODS_TEXT}, and enter the account holder name and number. The request starts as Pending and the points leave your balance; the team then marks it Approved and Paid. You can follow every request in your redemption history.`,
  },
  {
    id: 'app-my-rewards',
    source: 'app',
    category: 'earning',
    question: 'Where can I see my rewards?',
    answer:
      'Reward updates are shown in the app under Top Earners and Approvals/Rewards. Check these sections after completing tasks.',
  },
  {
    id: 'app-claiming',
    source: 'app',
    category: 'earning',
    question: 'What do I need to claim a reward?',
    answer:
      'In case of any issue, or when claiming rewards, you are required to share your National Identity Card (NIC) and your registered number (the same one you gave the app) for verification.',
  },
  {
    id: 'app-tax',
    source: 'app',
    category: 'earning',
    question: 'Are there taxes or charges when I claim?',
    answer:
      'We do not ask for any hidden charges or tax. All taxes and charges are paid by DreamerxDay, so you do not pay any amount after you claim your reward.',
  },

  // ── Daily bonus and referrals ────────────────────────────────────────────
  {
    id: 'bonus-how',
    source: 'site',
    category: 'bonus',
    question: 'How does the daily bonus work?',
    answer: `It is a 7-day ladder. Each day has an ad target, from ${day1.ads} ads for ${fmt(day1.points)} points on Day 1 to ${day7.ads} ads for ${fmt(day7.points)} points on Day 7. Only the ads you watch inside task packages count, and they still earn their own points as usual. Missing a day restarts the ladder at Day 1, and finishing Day 7 starts a new cycle. The app reminds you at ${BONUS_REMINDERS.join(' and ')} while the day’s target is still open.`,
  },
  {
    id: 'bonus-paid',
    source: 'site',
    category: 'bonus',
    question: 'When are daily bonus points added to my wallet?',
    answer: BONUS_PAYOUT.long,
  },
  {
    id: 'referral',
    source: 'site',
    category: 'bonus',
    question: 'How do referrals work?',
    answer: `Share your invite code; your friend enters it while signing up. You get ${pkr(REFERRAL_BONUS_PKR)} once that friend buys a Spin Wheel unlock or the All-Access Pass. A sign-up on its own does not earn the bonus, and it is paid once per friend.`,
  },

  // ── Games and spin wheel ─────────────────────────────────────────────────
  {
    id: 'games',
    source: 'site',
    category: 'games',
    question: 'Which games are there?',
    answer: `Memory Match: match all ${MEMORY_MATCH_PAIRS} pairs within ${MEMORY_MATCH_MAX_MOVES} moves for ${MEMORY_MATCH_POINTS} points. Math Tournament: solve equations against a ${MATH_SECONDS}-second clock, and your score is credited as points.`,
  },
  {
    id: 'spin',
    source: 'site',
    category: 'games',
    question: 'How do I unlock the spin wheel?',
    answer: `Watch ${SPIN_UNLOCK_ADS} ads in the spin wheel’s unlock flow, or make an optional ${pkr(SPIN_UNLOCK_PKR)} in-app purchase. Those unlock ads do not count toward the daily bonus.`,
  },
  {
    id: 'app-activities',
    source: 'app',
    category: 'games',
    question: 'Is DreamerxDay a gambling app?',
    answer:
      'No. DreamerxDay (DxD) does not involve betting money, wagering on games of chance, or supporting any form of gambling. DxD offers subscriptions, in-app purchases, and various rewards earned by watching ads in each category, giving users full control over whether to buy a subscription or watch free ads. These features do not make the app a gambling app.',
  },

  // ── Safety and support ───────────────────────────────────────────────────
  {
    id: 'app-scam',
    source: 'app',
    category: 'safety',
    question: 'Someone called or texted me about a reward. Is it really DreamerxDay?',
    answer:
      'No. DreamerxDay never calls or texts its users about rewards; you are only notified through our own platforms (the app and this website). We never ask users to pay any amount to claim a reward, and we are not responsible for any scam by text or call.',
  },
  {
    id: 'support',
    source: 'site',
    category: 'safety',
    question: 'The app is not working. What should I do?',
    answer:
      'Make sure you have the latest version from Google Play and a working connection. If the problem continues, contact support through the form on this page with your registered email so we can find your account.',
  },
  {
    id: 'delete',
    source: 'site',
    category: 'safety',
    question: 'How do I delete my account?',
    answer:
      'In the app, open Settings and choose Delete Account, then confirm. If you cannot open the app, email support from your registered address. The Delete your account page on this site explains what is removed.',
  },
];
