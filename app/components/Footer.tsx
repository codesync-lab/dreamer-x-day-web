import Link from 'next/link';
import Image from 'next/image';
import { FaFacebook, FaInstagram, FaQuora } from 'react-icons/fa';
import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  PLAY_STORE_URL,
  SOCIAL_LINKS,
} from '../helpers/constants';
import { CONTAINER } from './site/ui';

/**
 * Site footer. Token colours only, so it follows the theme like every other
 * surface (it used to be a fixed black-to-gray-900 gradient with gray-300
 * text in both themes).
 *
 * The Terms and Cookies modals are retired: Terms is now a crawlable page at
 * /terms (Play Console needs a URL, not a modal), and the old modals printed
 * `new Date()` as "Last updated", i.e. claimed an update every day. The
 * cookie modal described advertising cookies this website does not set; what
 * the site does store is described in /privacypolicy.
 *
 * Links use "/#id" so they work from /terms, /privacypolicy and blog posts.
 */
const EXPLORE = [
  { name: 'About', href: '/#about' },
  { name: 'How earning works', href: '/#how-it-works' },
  { name: 'Packages', href: '/#packages' },
  { name: 'Daily bonus', href: '/#daily-bonus' },
  { name: 'Top Earners', href: '/#winners' },
  { name: 'FAQ', href: '/#faq' },
];

const HELP = [
  { name: 'Contact support', href: '/#contact' },
  { name: 'Blog', href: '/allblogs' },
  { name: 'Terms and Conditions', href: '/terms' },
  { name: 'Privacy Policy', href: '/privacypolicy' },
  { name: 'Delete your account', href: '/delete-account' },
];

const SOCIAL = [
  { Icon: FaFacebook, url: SOCIAL_LINKS.facebook, label: 'DreamerxDay on Facebook' },
  { Icon: FaInstagram, url: SOCIAL_LINKS.instagram, label: 'DreamerxDay on Instagram' },
  { Icon: FaQuora, url: SOCIAL_LINKS.quora, label: 'DreamerxDay on Quora' },
];

const linkClass = 'inline-flex min-h-[36px] items-center text-sm text-muted hover:text-fg';
const headClass = 'mb-3 text-sm font-semibold text-fg';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-surface-alt">
      <div className={`${CONTAINER} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]`}>
        <div>
          <Link href="/" className="inline-flex items-center gap-2" aria-label="DreamerxDay home">
            <Image src="/assets/logo.svg" alt="" width={32} height={32} className="h-8 w-8" />
            <span className="text-lg font-bold text-fg">DreamerxDay</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            A free Android rewards app: earn points from task packages and games, and redeem them
            through payout requests. Earnings are not guaranteed.
          </p>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-cta-ink hover:bg-primary-hover"
          >
            Get it on Google Play
          </a>
        </div>

        <nav aria-label="Explore">
          <h2 className={headClass}>Explore</h2>
          <ul>
            {EXPLORE.map((l) => (
              // Plain <a>, not <Link>: Next's client navigation to "/#id" from
              // another route lands at the top of the home page instead of the
              // section. A full load lands, and AnchorSettle holds it in place.
              <li key={l.href}><a href={l.href} className={linkClass}>{l.name}</a></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help and legal">
          <h2 className={headClass}>Help and legal</h2>
          <ul>
            {HELP.map((l) => (
              <li key={l.href}>
                {l.href.includes('#')
                  ? <a href={l.href} className={linkClass}>{l.name}</a>
                  : <Link href={l.href} className={linkClass}>{l.name}</Link>}
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={headClass}>Contact</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-fg">{CONTACT_EMAIL}</a></li>
            <li>{CONTACT_PHONE}</li>
            <li className="leading-relaxed">{CONTACT_ADDRESS}</li>
          </ul>
          <div className="mt-4 flex gap-2">
            {SOCIAL.map(({ Icon, url, label }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-fg-soft hover:bg-raised hover:text-primary-ink"
              >
                <Icon aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <p className={`${CONTAINER} py-5 text-sm text-subtle`}>
          &copy; {year} DreamerxDay (DxD). All rights reserved.
        </p>
      </div>
    </footer>
  );
}
