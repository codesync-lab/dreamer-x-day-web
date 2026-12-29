import type { ReactNode } from 'react';
import Header from '../Header';
import Footer from '../Footer';
import { CONTAINER } from './ui';

/**
 * Shared shell for /terms, /privacypolicy and /delete-account: real,
 * crawlable pages (Play Console needs URLs for all three).
 *
 * `updated` is a fixed string written when the text last changed. Never
 * compute it: the old footer modals printed `new Date()`, so they claimed to
 * have been updated on whatever day you looked.
 */
export function LegalPage({ title, updated, intro, children }: {
  title: string;
  updated: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="bg-canvas pt-28 pb-16 md:pt-32 md:pb-24">
        <div className={CONTAINER}>
        <article className="mx-auto max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-ink">DreamerxDay (DxD)</p>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight text-fg">{title}</h1>
          <p className="mt-3 text-sm text-subtle">Last updated: {updated}</p>
          {intro && <div className="mt-6 text-base md:text-lg leading-relaxed text-fg-soft">{intro}</div>}
          <div className="mt-10 space-y-10">{children}</div>
        </article>
        </div>
      </main>
      <Footer />
    </>
  );
}

/** One numbered or titled block of legal text. */
export function LegalSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-3 text-xl md:text-2xl font-semibold leading-snug text-fg">{title}</h2>
      <div className="space-y-4 text-base leading-relaxed text-fg-soft [&_ul]:ml-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_li]:pl-1 [&_a]:font-semibold [&_a]:text-primary-ink hover:[&_a]:text-primary-ink-strong">
        {children}
      </div>
    </section>
  );
}

/**
 * A gap the site cannot fill on its own: a placeholder in the app's text, or
 * a topic the app's policy does not cover yet. Deliberately loud, so it is
 * not mistaken for finished legal text. Remove once the owner (or a lawyer)
 * supplies the wording. Shown only with `next dev`: these are internal notes,
 * so the published build leaves them out.
 */
export function LegalTodo({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === 'production') return null;
  return (
    <div role="note" className="rounded-2xl border-2 border-dashed border-danger bg-danger-soft p-4 text-sm leading-relaxed text-danger-ink">
      <strong className="font-semibold">TODO (needs owner or lawyer input): </strong>
      {children}
    </div>
  );
}
