import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: 'swap',
});

export const metadata: Metadata = {
  title: "DreamerX - Ad-Watching Rewards Platform",
  description: "Earn points by watching ads and redeem them for PKR with DreamerX. Join our community today!",
  keywords: ["ad-watching", "rewards", "mobile app", "earn points", "DreamerX", "redeem points"],
  authors: [{ name: "DreamerX Team" }],
  creator: "DreamerX",
  publisher: "DreamerX",
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' }
    ],
    apple: [
      { url: '/assets/logo.svg' }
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
    siteName: 'DreamerX',
    title: 'DreamerX - Ad-Watching Rewards Platform',
    description: 'Earn points by watching ads and redeem them for PKR with DreamerX',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'DreamerX Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DreamerX - Ad-Watching Rewards Platform',
    description: 'Earn points by watching ads and redeem them for PKR with DreamerX',
    images: ['/images/twitter-image.jpg'],
    creator: '@dreamx',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    minimumScale: 1,
    userScalable: true,
    viewportFit: 'cover',
  },
  manifest: '/site.webmanifest',
  themeColor: '#FF6C08',
  verification: {
    google: "sZ4_6fVQHvVtLJclAuoVifAAgBYcGgDExhwT6f0KyYM",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/assets/logo.svg" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="color-scheme" content="light dark" />
        
        {/* Google Site Verification */}
        <meta name="google-site-verification" content="sZ4_6fVQHvVtLJclAuoVifAAgBYcGgDExhwT6f0KyYM" />
        
        {/* JSON-LD Schema */}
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
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": "https://dreamerxday.com/?s={search_term_string}"
                    },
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
      </head>
      <body
        className={`${poppins.variable} font-poppins bg-gray-50 text-gray-900 antialiased overflow-x-hidden w-full`}
      >
        {children}
      </body>
    </html>
  );
}