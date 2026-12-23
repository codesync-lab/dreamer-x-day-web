'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAllAnnoucements } from '../firebase/getAnnoucementCollections';
import { getAllBlogs } from '../firebase/getAllBlogs';
import { getAllUpcommingEvents } from '../firebase/getAllUpcommingEvents';
import { Section, SectionHeading, CARD } from '../components/site/ui';

/**
 * #updates: one compact, below-the-fold block for the Firestore-fed content
 * left over from the conference-era site (read-only reads).
 *
 * Why one block: Announcements, Events, Blog, Gallery and Sponsors each used
 * to be a full-height home section. Measured against production Firestore on
 * 2026-12-23: Gallery rendered "No events found.", Sponsors rendered "No
 * sponsors found / No partners found", Events held one event dated 30 Oct 2026
 * (already past) under "upcoming events". Only Announcements and Blog had
 * real content. So:
 *   - Announcements: latest 3, here.
 *   - Blog: latest 3 titles, here, linking to /allblogs. No cover images:
 *     they are full-size Firebase Storage uploads (up to 187 KB each).
 *   - Events: shown here only if dated today or later; none are right now.
 *   - Gallery, Sponsors: off the home page (components and admin screens
 *     untouched; re-add <GallerySection/> / <SponsorsSection/> in page.tsx).
 * If all three lists are empty the block renders nothing at all.
 */

type Item = { id: string; title: string; text: string; date: Date | null; href?: string };

const toDate = (v: unknown): Date | null => {
  if (!v) return null;
  const maybe = v as { toDate?: () => Date };
  const d = typeof maybe.toDate === 'function' ? maybe.toDate() : new Date(v as string);
  return isNaN(d.getTime()) ? null : d;
};
const byNewest = (a: Item, b: Item) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0);
const fmtDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const clip = (t: string, n = 140) => {
  const s = String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > n ? `${s.slice(0, n).trimEnd()}…` : s;
};

export default function UpdatesSection() {
  const [news, setNews] = useState<Item[]>([]);
  const [posts, setPosts] = useState<Item[]>([]);
  const [events, setEvents] = useState<Item[]>([]);

  useEffect(() => {
    let live = true;
    // Three independent reads in parallel; one failing does not hide the others.
    Promise.allSettled([getAllAnnoucements(), getAllBlogs(), getAllUpcommingEvents()]).then(([a, b, e]) => {
      if (!live) return;
      if (a.status === 'fulfilled') {
        setNews(
          a.value
            .map((x: any, i: number) => ({ id: x.docId || `a${i}`, title: x.title || '', text: clip(x.announcement || x.content || ''), date: toDate(x.date) }))
            .filter((x) => x.title)
            .sort(byNewest)
            .slice(0, 3),
        );
      }
      if (b.status === 'fulfilled') {
        setPosts(
          b.value
            .map((x: any, i: number) => ({ id: x.docId || `b${i}`, title: x.title || '', text: clip(x.description || ''), date: toDate(x.date), href: x.docId ? `/blog/${x.docId}` : undefined }))
            .filter((x) => x.title)
            .sort(byNewest)
            .slice(0, 3),
        );
      }
      if (e.status === 'fulfilled') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setEvents(
          e.value
            .map((x: any, i: number) => ({ id: x.docId || `e${i}`, title: x.title || '', text: clip(x.description || ''), date: toDate(x.date) }))
            .filter((x) => x.title && x.date && x.date >= today)
            .sort((x, y) => (x.date!.getTime() - y.date!.getTime()))
            .slice(0, 3),
        );
      }
    });
    return () => { live = false; };
  }, []);

  if (news.length + posts.length + events.length === 0) return null;

  const columns = [
    { key: 'events', title: 'Upcoming', items: events },
    { key: 'news', title: 'Announcements', items: news },
    { key: 'posts', title: 'From the blog', items: posts, more: { href: '/allblogs', label: 'All posts' } },
  ].filter((c) => c.items.length > 0);

  return (
    <Section id="updates" tone="section">
      <SectionHeading eyebrow="Updates" title="News from the DreamerxDay team" />
      <div className={`grid gap-8 ${columns.length > 1 ? 'lg:grid-cols-2' : ''}`}>
        {columns.map((col) => (
          <div key={col.key}>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h3 className="text-lg font-semibold text-fg">{col.title}</h3>
              {col.more && (
                <Link href={col.more.href} className="text-sm font-semibold text-primary-ink hover:text-primary-ink-strong">
                  {col.more.label}
                </Link>
              )}
            </div>
            <ul className="grid gap-3">
              {col.items.map((it) => {
                const body = (
                  <>
                    <p className="text-sm text-subtle">{fmtDate(it.date)}</p>
                    <h4 className="mt-1 text-base font-semibold text-fg">{it.title}</h4>
                    {it.text && <p className="mt-1 text-sm leading-relaxed text-muted line-clamp-2">{it.text}</p>}
                  </>
                );
                return (
                  <li key={it.id}>
                    {it.href ? (
                      <Link href={it.href} className={`${CARD} block hover:border-line-strong`}>{body}</Link>
                    ) : (
                      <div className={CARD}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
