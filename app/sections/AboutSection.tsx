import { FaPlayCircle, FaCalendarCheck, FaPuzzlePiece, FaWallet } from 'react-icons/fa';
import { Section, SectionHeading, CARD, ScreenSnippet } from '../components/site/ui';
import { PAYOUT_METHODS_TEXT } from '../helpers/economy';

/**
 * #about: what the product is, in one screen. The old section told a
 * conference-era "Our Story" with stock photography and claimed "thousands of
 * satisfied users"; this states what the app does and links each part to the
 * section that explains it. Tone follows docs/PLAY_STORE_LISTING.txt
 * ("a rewards experience, not a get-rich-quick scheme").
 */
const PILLARS = [
  {
    icon: FaPlayCircle,
    title: 'Task packages',
    text: 'Watch short ads inside a task package. Every ad you finish adds points to your balance.',
    href: '#how-it-works',
  },
  {
    icon: FaCalendarCheck,
    title: 'Daily bonus',
    text: 'The package ads you already watch also count toward a 7-day bonus ladder.',
    href: '#daily-bonus',
  },
  {
    icon: FaPuzzlePiece,
    title: 'Skill games',
    text: 'Memory Match and Math Tournament add points for how well you play.',
    href: '#games',
  },
  {
    icon: FaWallet,
    title: 'Payouts',
    text: `Request a payout to ${PAYOUT_METHODS_TEXT} once you reach the minimum.`,
    href: '#how-it-works',
  },
];

export default function AboutSection() {
  return (
    <Section id="about" tone="section">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,22rem)]">
        <div>
          <SectionHeading
            align="left"
            eyebrow="What it is"
            title="A rewards app for the time you already spend on your phone"
            intro={
              <p>
                DreamerxDay (DxD) is a free Android app. You complete tasks, mostly watching ads, and
                play short skill games to earn points, then redeem those points through a payout
                request. It is a rewards app, not a get-rich-quick scheme: what you earn depends on
                how active you are and which tasks are available.
              </p>
            }
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {PILLARS.map(({ icon: Icon, title, text, href }) => (
              <li key={title}>
                <a href={href} className={`${CARD} group block h-full hover:border-line-strong`}>
                  <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
                    <Icon aria-hidden />
                  </span>
                  <h3 className="text-lg font-semibold text-fg">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ScreenSnippet
          base="./images/app/home-tasks"
          alt="DreamerxDay home screen: Watch and Earn, Play Games and Top Earners"
          width={600}
          height={496}
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 360px, 90vw"
          className="mx-auto w-full max-w-sm"
        />
      </div>
    </Section>
  );
}
