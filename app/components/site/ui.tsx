/**
 * Shared pieces for the sections added after the original design (How it works,
 * Daily bonus, Games, Referrals) and the legal pages.
 *
 * They reproduce the ORIGINAL site design (orange pill, title, orange bar,
 * white shadow cards, white-on-orange buttons) so the added sections look like
 * the older ones around them. The owner chose to keep that design over the
 * December 2026 redesign; do not restyle these on their own.
 * Colours are token classes only (app/globals.css), so both themes work.
 */
import FadeUp from './FadeUp';
import type { ReactNode } from 'react';

/** Same container as the header, footer and older sections. */
export const CONTAINER = 'container mx-auto px-4';

/** Readable measure for running prose inside the wide container (~70ch). */
export const PROSE = 'max-w-[42rem]';

/** White card with a shadow and the orange underline on hover. */
export const CARD =
  'rounded-xl bg-surface p-6 shadow-md hover:shadow-lg transition-all border-b-2 border-transparent hover:border-primary';

type SectionProps = {
  id?: string;
  /** Alternate canvas/section backgrounds to separate neighbours. */
  tone?: 'canvas' | 'section';
  className?: string;
  children: ReactNode;
};

/** Section padding as in the older sections. */
export function Section({ id, tone = 'canvas', className = '', children }: SectionProps) {
  return (
    <section
      id={id}
      className={`section py-20 ${tone === 'canvas' ? 'bg-canvas' : 'bg-section'} ${className}`}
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

/** Pill, title, orange bar, grey intro: the heading of every home section. */
export function SectionHeading({ eyebrow, title, intro, align = 'center', as = 'h2' }: HeadingProps) {
  const Tag = as;
  const centered = align === 'center';
  return (
    <FadeUp className={centered ? 'text-center mb-16' : 'mb-8'}>
      <div className="inline-block bg-primary-soft text-primary-ink px-4 py-1 rounded-full text-sm font-medium uppercase mb-4">
        {eyebrow}
      </div>
      <Tag className="text-3xl md:text-4xl font-bold mb-4 hyphens-none">{title}</Tag>
      <div className={`w-20 h-1 bg-primary mb-6 ${centered ? 'mx-auto' : ''}`}></div>
      {intro && <div className={`text-muted max-w-3xl ${centered ? 'mx-auto' : ''}`}>{intro}</div>}
    </FadeUp>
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
 * A cropped region of a real screen (not a whole phone): a rounded panel
 * with a soft shadow. Used for crops that leave out parts of a store
 * screenshot whose numbers are stale (the old 100-points rate).
 */
export function ScreenSnippet({ className = '', ...shot }: ShotProps & { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl bg-black shadow-xl ${className}`}>
      <ShotImg {...shot} />
    </div>
  );
}
