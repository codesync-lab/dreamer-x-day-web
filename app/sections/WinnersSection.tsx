'use client';
import { useState, useEffect } from 'react';
import { FaTimes, FaSearch } from 'react-icons/fa';
import { Section, SectionHeading, CARD } from '../components/site/ui';
import { getAllWinners } from "@/app/firebase/getAllWinners";
import { storeSafePackageName } from '../helpers/packageDisplay';

/** Same rewrites as the app's AppConfig.sanitizeDescription
 *  (lib/constants/app_config.dart:69-83): admin-written text can still say
 *  "winner" or "lottery", which the app never shows. */
const storeSafeText = (t: string) =>
  String(t ?? '')
    .replace(/Try your luck with our lottery package!/gi, 'Complete ad tasks to earn points daily!')
    .replace(/Try your luck with our/gi, 'Complete tasks with our')
    .replace(/Try your luck/gi, 'Earn rewards')
    .replace(/lottery/gi, 'task')
    .replace(/winnings/gi, 'rewards')
    .replace(/mystery box/gi, 'bonus task')
    .replace(/winner/gi, 'top earner');

type Document = {
  docId: string;
  packageName: string;
  fullName: string;
  description: string;
  imageUrl: string;
  date: Date;
  uid: string;
  points: string;
  rewardStatus?: string;
};

const WinnersSection = () => {
  const [showAllWinners, setShowAllWinners] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWinnersData = async () => {
      try {
        const result = await getAllWinners();
        setData(result);
      } catch (error) {
        console.error("Error fetching winners data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWinnersData();
  }, []);

  const filteredWinners = data.filter(winner =>
    winner.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    winner.packageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    winner.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const latestWinners = data.slice(0, 4);

  // Lock page scroll behind the "all" dialog, and close it on Escape.
  useEffect(() => {
    if (!showAllWinners) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowAllWinners(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [showAllWinners]);

  const EarnerCard = ({ winner }: { winner: Document }) => (
    <article className={`${CARD} flex h-full flex-col`}>
      <div className="flex items-center gap-3">
        {winner.imageUrl ? (
          <img src={winner.imageUrl} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xl font-bold text-primary-ink" aria-hidden>
            {winner.fullName.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-fg">{winner.fullName}</h3>
          <p className="truncate text-sm text-muted">{storeSafePackageName(winner.packageName)}</p>
        </div>
      </div>
      {winner.description && <p className="mt-4 text-sm leading-relaxed text-fg-soft line-clamp-3">{storeSafeText(winner.description)}</p>}
      <p className="mt-auto pt-4 text-sm text-subtle">{new Date(winner.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
    </article>
  );

  // The heading always renders (the nav's "Top Earners" anchor must land),
  // and the grid area keeps a stable minimum height while Firestore answers.
  return (
    <Section id="winners" tone="section">
      <SectionHeading
        eyebrow="Top earners"
        title="Recently featured earners"
        intro={<p>Users featured by the DreamerxDay team. Individual results vary and are not a guarantee of what you will earn.</p>}
      />

      {loading ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className={`${CARD} h-40 animate-pulse bg-raised`} />
          ))}
        </ul>
      ) : data.length > 0 ? (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latestWinners.map((w) => (
              <li key={w.docId}><EarnerCard winner={w} /></li>
            ))}
          </ul>
          {data.length > latestWinners.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowAllWinners(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line-strong bg-surface px-5 py-3 text-base font-semibold text-fg hover:bg-raised"
              >
                See all {data.length} top earners
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="text-center text-muted">No featured earners yet. Check back soon.</p>
      )}

      {showAllWinners && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setShowAllWinners(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="all-earners-title"
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line p-4 sm:p-6">
              <h3 id="all-earners-title" className="text-xl font-bold text-fg">All top earners</h3>
              <button type="button" onClick={() => setShowAllWinners(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-raised hover:text-fg" aria-label="Close">
                <FaTimes size={20} />
              </button>
            </div>
            <div className="border-b border-line p-4 sm:px-6">
              <label className="relative block">
                <span className="sr-only">Search top earners</span>
                <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" aria-hidden />
                <input
                  type="search"
                  placeholder="Search by name or package"
                  className="w-full rounded-xl border border-field-line bg-field py-2.5 pl-10 pr-4 text-fg placeholder-subtle"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </label>
            </div>
            <div className="overflow-y-auto p-4 sm:p-6">
              {filteredWinners.length > 0 ? (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredWinners.map((w) => (
                    <li key={w.docId}><EarnerCard winner={w} /></li>
                  ))}
                </ul>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-muted">No top earners match your search.</p>
                  <button type="button" className="mt-3 font-semibold text-primary-ink hover:text-primary-ink-strong" onClick={() => setSearchTerm('')}>
                    Clear search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
};

export default WinnersSection;
