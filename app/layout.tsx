import type { Metadata, Viewport } from "next";
import { faqs } from "./helpers/faqs";
import { SOCIAL_LINKS } from "./helpers/constants";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: 'swap',
});

const SITE_URL = "https://dreamerxday.com";
const TITLE = "DreamerxDay - Ad-Watching Rewards App";
const DESCRIPTION = "Earn points by watching ads in the DreamerxDay Android app and redeem them for PKR.";

export const metadata: Metadata = {
  // Resolves the relative OG/Twitter image paths below to absolute URLs, which
  // social crawlers require. Without it Next falls back to localhost and warns.
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["ad-watching", "rewards", "mobile app", "earn points", "DreamerxDay", "DxD", "redeem points"],
  authors: [{ name: "DreamerxDay" }],
  creator: "DreamerxDay",
  publisher: "DreamerxDay",
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' }
    ],
    // iOS ignores SVG touch icons; this must be a 180x180 PNG.
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
    ],
    other: [
      {
        rel: 'mask-icon',
        url: '/favicon.svg',
      }
    ]
  },
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://dreamerxday.com/',
    siteName: 'DreamerxDay',
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'DreamerxDay',
      },
    ],
  },
  twitter: {
    // No `creator`: the previous "@dreamx" handle belongs to a different brand,
    // and DreamerxDay has no X/Twitter account.
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/images/og-image.jpg'],
  },
  manifest: '/site.webmanifest',
  verification: {
    google: "sZ4_6fVQHvVtLJclAuoVifAAgBYcGgDExhwT6f0KyYM",
  },
};

// Next 15 ignores `viewport` and `themeColor` inside `metadata` (they were
// being dropped, so no theme-color tag was emitted at all); they belong here.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  minimumScale: 1,
  userScalable: true,
  viewportFit: 'cover',
  themeColor: '#FF6C08',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="color-scheme" content="light dark" />
        
        
        {/* JSON-LD Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "name": "DreamerxDay",
                  "alternateName": "DxD",
                  "url": "https://dreamerxday.com/",
                  "logo": "https://dreamerxday.com/logo.png",
                  "description": "DreamerxDay is a platform where users can earn money online by watching ads and completing simple tasks without investment.",
                  "sameAs": Object.values(SOCIAL_LINKS)
                },
                {
                  "@type": "WebSite",
                  "name": "DreamerxDay",
                  "url": "https://dreamerxday.com/",
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": "https://dreamerxday.com/?s={search_term_string}"
                    },
                    "query-input": "required name=search_term_string"
                  }
                },
                {
                  "@type": "WebPage",
                  "name": "DreamerxDay - Earn Money Online",
                  "url": "https://dreamerxday.com/",
                  "description": "Earn money online in Pakistan by watching ads and completing tasks with DreamerxDay. No investment required.",
                  "isPartOf": {
                    "@type": "WebSite",
                    "name": "DreamerxDay",
                    "url": "https://dreamerxday.com/"
                  }
                },
                {
                  "@type": "FAQPage",
                  "mainEntity": faqs.map((faq) => ({
                    "@type": "Question",
                    "name": faq.question,
                    "acceptedAnswer": { "@type": "Answer", "text": faq.answer }
                  }))
                }
              ]
            })
          }}
        />
      </head>
      <body
        className={`${poppins.variable} font-poppins bg-gray-50 text-gray-900 antialiased overflow-x-hidden w-full`}
      >
        {children}
      </body>
    </html>
  );
}