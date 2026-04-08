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
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "name": "Dreamerxday",
                  "url": "https://dreamerxday.com/",
                  "logo": "https://dreamerxday.com/logo.png",
                  "description": "Dreamerxday is a platform where users can earn money online by watching ads and completing simple tasks without investment.",
                  "sameAs": [
                    "https://www.facebook.com/share/1Cn4n96zaP/",
                    "https://www.instagram.com/dreamerxday_official?igsh=MTF5bW8yeDI5bmY0aA==",
                    "https://www.quora.com/profile/Dreamerxday"
                  ]
                },
                {
                  "@type": "WebSite",
                  "name": "Dreamerxday",
                  "url": "https://dreamerxday.com/",
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": "https://dreamerxday.com/?s={search_term_string}",
                    "query-input": "required name=search_term_string"
                  }
                },
                {
                  "@type": "WebPage",
                  "name": "Dreamerxday - Earn Money Online",
                  "url": "https://dreamerxday.com/",
                  "description": "Earn money online in Pakistan by watching ads and completing tasks with Dreamerxday. No investment required.",
                  "isPartOf": {
                    "@type": "WebSite",
                    "name": "Dreamerxday",
                    "url": "https://dreamerxday.com/"
                  }
                },
                {
                  "@type": "FAQPage",
                  "mainEntity": [
                    {
                      "@type": "Question",
                      "name": "Is Dreamerxday free to use?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, Dreamerxday is completely free and does not require any investment."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "How can I earn money on Dreamerxday?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "You can earn money by watching ads and completing simple online tasks."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "Is Dreamerxday available in Pakistan?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, Dreamerxday is specially designed for users in Pakistan."
                      }
                    }
                  ]
                }
              ]
            })
          }}
        />
      </Head>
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