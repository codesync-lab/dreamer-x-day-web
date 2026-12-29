import Header from './components/Header';
import Footer from './components/Footer';
import HeroSlider from './components/HeroSlider';
import AboutSection from './sections/AboutSection';
import HowItWorksSection from './sections/HowItWorksSection';
import WinnersSection from './sections/WinnersSection';
import PackagesSection from './sections/PackagesSection';
import DailyBonusSection from './sections/DailyBonusSection';
import GamesSection from './sections/GamesSection';
import ReferralsSection from './sections/ReferralsSection';
import GallerySection from './sections/GallerySection';
import AnnouncementsSection from './sections/AnnouncementsSection';
import EventsSection from './sections/EventsSection';
import SponsorsSection from './sections/SponsorsSection';
import FAQSection from './sections/FAQSection';
import DownloadSection from './sections/DownloadSection';
import BlogSection from './sections/BlogSection';
import ContactSection from './sections/ContactSection';
import ScrollToTop from './components/ScrollToTop';
import AnchorSettle from './components/AnchorSettle';

/**
 * The original home page and design, kept at the owner's request, with four
 * added sections that explain how the app earns:
 *   - How it works, right after About;
 *   - Daily bonus, Games and Referrals after Packages, because the bonus is
 *     counted in package ads.
 * Gallery, Events and Sponsors render nothing until the admin adds content.
 */
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroSlider />
        <AboutSection />
        <HowItWorksSection />
        <WinnersSection />
        <PackagesSection />
        <DailyBonusSection />
        <GamesSection />
        <ReferralsSection />
        <GallerySection />
        <AnnouncementsSection />
        <EventsSection />
        <SponsorsSection />
        <FAQSection />
        <DownloadSection />
        <BlogSection />
        <ContactSection />
      </main>
      <Footer />
      <ScrollToTop />
      <AnchorSettle />
    </>
  );
}
