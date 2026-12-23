'use client';
import { FaCheck, FaAd, FaClock, FaCalendarAlt, FaLock, FaTrophy } from 'react-icons/fa';
import { PLAY_STORE_URL } from '../helpers/constants';
import { Section, SectionHeading, CARD, ButtonLink } from '../components/site/ui';

type Package = {
  id: string;
  name: string;
  description: string;
  refreshRate: string;
  adCount: number;
  features: {
    title: string;
    included: boolean;
  }[];
  color: string;
  icon: React.ReactNode;
  disabled?: boolean;
  buttonText?: string;
  special?: boolean;
  isEnabled?: boolean;
};

const PackagesSection = () => {
  // The grid is authored from the mobile defaults, not fetched: the app's
  // PackageProvider writes its own code defaults over the `packages` collection
  // on launch, so Firestore is not the source of truth and there is nothing to
  // read.
  // Match mobile `PackageProvider.initializeDefaultPackages()` (source of truth).
  const getDefaultPackages = (): any[] => {
    return [
      {
        id: 'package1',
        name: 'Starter Task',
        description: 'Watch 75 ads to earn points, or skip by paying the package amount.',
        refreshRate: 'Every 15 days',
        adCount: 75,
        features: [
          { title: '75 ads per cycle · 10 points per ad', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Amount Rs 1', included: true },
        ],
        color: '#4CAF50',
        icon: <FaAd />,
      },
      {
        id: 'package2',
        name: 'Daily Task',
        description: 'Watch 60 ads to earn points, or skip by paying the package amount.',
        refreshRate: 'Daily',
        adCount: 60,
        features: [
          { title: '60 ads per cycle · 10 points per ad', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Amount Rs 11', included: true },
        ],
        color: '#FF9800',
        icon: <FaCalendarAlt />,
      },
      {
        id: 'package3',
        name: 'Biweekly Task',
        description: 'Watch 169 ads to earn points, or skip by paying the package amount.',
        refreshRate: 'Every 15 days',
        adCount: 169,
        features: [
          { title: '169 ads per cycle · 10 points per ad', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Amount Rs 111', included: true },
        ],
        color: '#9C27B0',
        icon: <FaClock />,
      },
      {
        id: 'package4',
        name: 'Premium Task',
        description: 'Watch 199 ads to earn points, or skip by paying the package amount.',
        refreshRate: 'Tuesday and Friday',
        adCount: 199,
        features: [
          { title: '199 ads per cycle · 10 points per ad', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Amount Rs 511', included: true },
        ],
        color: '#FF5722',
        icon: <FaCalendarAlt />,
      },
      {
        id: 'package5',
        name: 'Bonus Task',
        description: 'Pay the package amount to get the points instantly. No watching ads.',
        refreshRate: '25th of every month',
        adCount: 0,
        features: [
          { title: 'No ads required · unlock by payment', included: true },
          { title: '200 subscription points', included: true },
          { title: 'Amount Rs 711', included: true },
        ],
        color: '#2196F3',
        icon: <FaLock />,
      },
      {
        id: 'package6',
        name: 'Ultra Task',
        description: 'Watch 999 ads to earn points, or skip by paying the package amount.',
        refreshRate: 'Weekly',
        adCount: 999,
        features: [
          { title: '999 ads per cycle · 10 points per ad', included: true },
          { title: 'Watch ads to earn maximum points', included: true },
          { title: 'Amount Rs 1111', included: true },
        ],
        color: '#607D8B',
        icon: <FaCalendarAlt />,
      },
      {
        id: 'package7',
        name: 'Elite Task',
        description: 'Watch 5959 ads to earn points, or skip by paying the package amount.',
        refreshRate: 'Every 75 days',
        adCount: 5959,
        features: [
          { title: '5959 ads per cycle · 10 points per ad', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Amount Rs 2525', included: true },
        ],
        color: '#D32F2F',
        icon: <FaTrophy />,
        special: true,
      },
    ];
  };

  // Computed during render (not in an effect) so the grid is in the static
  // HTML: crawlers see it, and the sections below do not jump when it hydrates.
  const packages: Package[] = getDefaultPackages();

  // Restyled onto the shared section/card/button kit. The data above is
  // untouched (it mirrors lib/providers/package_provider.dart:19-132); the
  // per-package `color` stays in the data but is no longer painted as a
  // full-bleed header, which clashed with the token palette in both themes.
  return (
    <Section id="packages" tone="section">
      <SectionHeading
        eyebrow="Task packages"
        title="Seven packages, each on its own schedule"
        intro={
          <p>
            A package holds a set number of ads that refresh on a schedule. Watch them for points, or
            pay the package amount in the app to skip the ads and get the points. Paying is optional.
          </p>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {packages.map((pkg) => (
          <li key={pkg.id} className={`${CARD} flex flex-col ${pkg.special ? 'border-primary' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
                {pkg.icon}
              </span>
              {pkg.special && (
                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-ink">
                  Special
                </span>
              )}
            </div>
            <h3 className="mt-3 text-lg font-semibold text-fg">{pkg.name}</h3>
            <p className="text-sm text-muted">Refreshes: {pkg.refreshRate}</p>

            <p className="mt-4">
              {pkg.adCount > 0 ? (
                <>
                  <span className="text-3xl font-bold text-fg">{pkg.adCount.toLocaleString('en-US')}</span>
                  <span className="ml-2 text-sm text-muted">ads per cycle</span>
                </>
              ) : (
                <span className="text-base font-semibold text-fg">No ads · unlock by payment</span>
              )}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-muted">{pkg.description}</p>

            <ul className="mt-4 mb-6 space-y-2">
              {pkg.features.map((feature, idx) => (
                <li key={idx} className="flex items-start text-sm">
                  <FaCheck className="mt-1 mr-2 shrink-0 text-success-ink" aria-hidden />
                  <span className="text-fg-soft">{feature.title}</span>
                </li>
              ))}
            </ul>

            <ButtonLink href={PLAY_STORE_URL} external variant="secondary" className="mt-auto w-full">
              {pkg.buttonText || 'Open in the app'}
            </ButtonLink>
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default PackagesSection;
