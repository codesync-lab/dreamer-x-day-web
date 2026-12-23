import Header from './components/Header';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import AboutSection from './sections/AboutSection';
import HowItWorksSection from './sections/HowItWorksSection';
import PackagesSection from './sections/PackagesSection';
import DailyBonusSection from './sections/DailyBonusSection';
import GamesSection from './sections/GamesSection';
import ReferralsSection from './sections/ReferralsSection';
import WinnersSection from './sections/WinnersSection';
import DownloadSection from './sections/DownloadSection';
import FAQSection from './sections/FAQSection';
import UpdatesSection from './sections/UpdatesSection';
import ContactSection from './sections/ContactSection';
import ScrollToTop from './components/ScrollToTop';
import AnchorSettle from './components/AnchorSettle';

/**
 * Home page order, as one story about the real product:
 *
 *  1. Hero            what it is + the Play download (main action)
 *  2. #about          what the app is, in four parts
 *  3. #how-it-works   the earning loop and the real rate / minimum payout
 *  4. #packages       where the ads live. Placed BEFORE the daily bonus
 *                     (the brief listed it after referrals) because the bonus
 *                     is counted in package ads: a reader has to know what a
 *                     package is before "15 package ads on Day 1" means anything.
 *  5. #daily-bonus    the 7-day ladder built on those package ads
 *  6. #games          optional extras: games and the spin wheel, with the
 *                     not-gambling note
 *  7. #referrals      the purchase-conditioned invite bonus
 *  8. #winners        social proof, after the mechanics it is proof of
 *  9. #download       the second call to action, once the reader knows the deal
 * 10. #faq            the leftovers and the app's own FAQ
 * 11. #contact        support
 * 12. #updates        Firestore news, hidden when empty. Last on purpose: it
 *                     loads after first paint, and anywhere above #contact it
 *                     pushed the Contact anchor down after the header had
 *                     already scrolled to it (measured: landed 943px off).
 *
 * Off the home page (components kept): HeroSlider, GallerySection,
 * SponsorsSection, EventsSection, AnnouncementsSection, BlogSection. See
 * UpdatesSection for why.
 */
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <AboutSection />
        <HowItWorksSection />
        <PackagesSection />
        <DailyBonusSection />
        <GamesSection />
        <ReferralsSection />
        <WinnersSection />
        <DownloadSection />
        <FAQSection />
        <ContactSection />
        <UpdatesSection />
      </main>
      <Footer />
      <ScrollToTop />
      <AnchorSettle />
    </>
  );
}
