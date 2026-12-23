/**
 * The public site's layout kit: ONE container width, ONE section rhythm,
 * ONE heading treatment, ONE card and ONE button style.
 *
 * Why: each home section used to carry its own padding (py-20 on top of the
 * .section py-24), its own heading (eyebrow pill + bar, sometimes a left
 * stripe), its own card shadows and its own button classes, so the page read
 * as a stack of unrelated templates. Everything public now composes these.
 * Colours are token classes only (app/globals.css), so both themes work.
 * House rule: no coloured left borders/stripes on anything.
 */
import type { ReactNode } from 'react';

/** The one content width and gutter, shared with the header and footer.
 *  1500px: max-w-6xl (1152px) + 30%, at the owner's request. Side padding
 *  never drops below 16px, so at 1440 the gutters stay (40px from xl). */
export const CONTAINER = 'mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-8 xl:px-10';

/** Readable measure for running prose inside the wide container (~70ch). */
export const PROSE = 'max-w-[42rem]';

/** The one card. Flat surface + hairline border; no accent stripes. */
export const CARD = 'rounded-2xl border border-line bg-surface p-5 sm:p-6';

type SectionProps = {
  id?: string;
  /** Alternate canvas/section backgrounds to separate neighbours. */
  tone?: 'canvas' | 'section';
  className?: string;
  children: ReactNode;
};

/** The one section rhythm: 64px top/bottom on phones, 96px from md. */
export function Section({ id, tone = 'canvas', className = '', children }: SectionProps) {
  return (
    <section
      id={id}
      className={`py-16 md:py-24 ${tone === 'canvas' ? 'bg-canvas' : 'bg-section'} ${className}`}
    >
      <div className={CONTAINER}>{children}</div>
    </section>
  );
}

type HeadingProps = {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  align?: 'center' | 'left';
  /** h1 on standalone pages, h2 in home sections. */
  as?: 'h1' | 'h2';
};

/** The one heading treatment: small orange eyebrow, bold title, muted intro. */
export function SectionHeading({ eyebrow, title, intro, align = 'center', as = 'h2' }: HeadingProps) {
  const Tag = as;
  const centered = align === 'center';
  return (
    <div className={`mb-10 md:mb-14 ${centered ? 'text-center mx-auto' : ''} max-w-3xl`}>
      <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-ink">{eyebrow}</p>
      <Tag className="text-3xl md:text-4xl font-bold leading-tight text-fg hyphens-none text-balance">{title}</Tag>
      {intro && (
        <div className={`mt-4 text-base md:text-lg leading-relaxed text-muted ${centered ? 'mx-auto' : ''} max-w-2xl`}>
          {intro}
        </div>
      )}
    </div>
  );
}

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  external?: boolean;
  className?: string;
};

const BTN_BASE =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors';
const BTN_VARIANT = {
  // Dark ink on the brand orange: 7.5:1 (white would be 2.8:1).
  primary: 'bg-primary text-cta-ink hover:bg-primary-hover',
  secondary: 'border border-line-strong bg-surface text-fg hover:bg-raised',
};

/** The one button. Every public CTA is a link (Play Store, an anchor or a page). */
export function ButtonLink({ href, children, variant = 'primary', external, className = '' }: ButtonProps) {
  return (
    <a
      href={href}
      className={`${BTN_BASE} ${BTN_VARIANT[variant]} ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

type ShotProps = {
  /** Base path without size suffix, e.g. "./images/app/memory". 360w and 600w WebP exist. */
  base: string;
  alt: string;
  /** Native pixel size of the 600w file; sets the exact aspect ratio. */
  width: number;
  height: number;
  sizes: string;
  priority?: boolean;
};

/** Plain <img> with srcset: next/image is unoptimized in this static export. */
function ShotImg({ base, alt, width, height, sizes, priority }: ShotProps) {
  return (
    <img
      src={`${base}-600.webp`}
      srcSet={`${base}-360.webp 360w, ${base}-600.webp 600w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      // Width-driven, height from the native ratio: the whole screenshot is
      // shown, never cropped or letterboxed (no object-fit needed).
      className="block h-auto w-full"
    />
  );
}

/**
 * The one phone mockup: a generic modern Android handset (the app is
 * Android-only), built in CSS. Graphite body with a bezel, punch-hole camera,
 * a status bar drawn above the screenshot (the store captures have none),
 * power + volume keys on the right edge, and a soft shadow plus a
 * theme-aware edge line so it reads on light and black canvases alike.
 *
 * The screen is sized BY the screenshot: status bar + the image at its
 * native aspect ratio, so nothing is cropped or hidden under the frame. Use
 * it only for full-height screenshots (today: Memory Match); partial crops
 * go in <ScreenSnippet>, because a cropped screen in a phone body reads as a
 * stubby, fake device.
 *
 * Width comes from the parent (`className`, e.g. w-64); everything inside
 * scales in % / em of that width, so a group of frames at the same width is
 * identical in construction.
 */
export function DeviceFrame({ className = '', ...shot }: ShotProps & { className?: string }) {
  return (
    // Outer box is the size container; the inner one sizes its em in cqw, so
    // the bezel, radii and status bar scale with the frame's width.
    <div className={className} style={{ containerType: 'inline-size' }}>
    <div className="relative" style={{ fontSize: '4cqw' }}>
      {/* Side keys: power, then volume, on the right edge like most Androids. */}
      <span aria-hidden className="absolute -right-[3px] top-[17%] h-[7%] w-[3px] rounded-r-sm bg-device-button" />
      <span aria-hidden className="absolute -right-[3px] top-[27%] h-[13%] w-[3px] rounded-r-sm bg-device-button" />
      <div className="relative rounded-[2.6em] bg-device p-[0.55em] shadow-2xl ring-1 ring-line-strong">
        {/* Screen. bg-black/text-white: the app's own UI is black-on-white-text in every theme. */}
        <div className="relative overflow-hidden rounded-[2.1em] bg-black">
          <div aria-hidden className="relative flex h-[2.4em] items-center justify-between px-[1.6em] text-[0.85em] font-semibold text-white">
            <span>9:41</span>
            {/* Punch-hole camera */}
            <span className="absolute left-1/2 top-1/2 h-[0.95em] w-[0.95em] -translate-x-1/2 -translate-y-1/2 rounded-full bg-device ring-1 ring-white/10" />
            <span className="flex items-center gap-[0.35em]">
              <svg viewBox="0 0 16 12" className="h-[0.9em] w-auto fill-current"><path d="M0 11h3v1H0zM4 8h3v4H4zM8 5h3v7H8zM12 1h3v11h-3z" /></svg>
              <svg viewBox="0 0 16 12" className="h-[0.9em] w-auto fill-current"><path d="M8 12 0 3.5a11.3 11.3 0 0 1 16 0z" /></svg>
              <svg viewBox="0 0 24 12" className="h-[0.9em] w-auto"><rect x="0.5" y="0.5" width="20" height="11" rx="2.5" fill="none" stroke="currentColor" /><rect x="2" y="2" width="14" height="8" rx="1.3" fill="currentColor" /><rect x="21.5" y="4" width="2" height="4" rx="1" fill="currentColor" /></svg>
            </span>
          </div>
          <ShotImg {...shot} />
        </div>
      </div>
    </div>
    </div>
  );
}

/**
 * A cropped region of a real screen (not a whole phone): a rounded panel
 * with the same edge treatment as DeviceFrame. Used for crops that leave out
 * parts of a screenshot whose numbers are stale (see HeroSection).
 */
export function ScreenSnippet({ className = '', ...shot }: ShotProps & { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-3xl bg-black shadow-xl ring-1 ring-line-strong ${className}`}>
      <ShotImg {...shot} />
    </div>
  );
}
