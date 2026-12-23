

import Head from 'next/head';
import Header from './components/Header';
import Footer from './components/Footer';
import HeroSlider from './components/HeroSlider';
import AboutSection from './sections/AboutSection';
import PackagesSection from './sections/PackagesSection';
import WinnersSection from './sections/WinnersSection';
import GallerySection from './sections/GallerySection';
import ContactSection from './sections/ContactSection';
import DownloadSection from './sections/DownloadSection';
import SponsorsSection from './sections/SponsorsSection';
import EventsSection from './sections/EventsSection';
import FAQSection from './sections/FAQSection';
import TestimonialsSection from './sections/TestimonialsSection';
import AnnouncementsSection from './sections/AnnouncementsSection';
import ScrollToTop from './components/ScrollToTop';
import Admin from './admin/page';
import BlogSection from './sections/BlogSection';

export default function Home() {
  return (
    <>
     
      <main>
        <>
          <Header />
          <HeroSlider />
          <AboutSection />
          <WinnersSection />
          <PackagesSection />
          <GallerySection />
          <AnnouncementsSection />
          <EventsSection />
          <TestimonialsSection />
          <SponsorsSection />
          <FAQSection />
          <DownloadSection />
          <BlogSection />
          <ContactSection />
          <Footer />
          <ScrollToTop />
        </>
      </main>
    </>
  );
}