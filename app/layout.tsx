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
  description: "Earn points by watching ads and win amazing rewards with DreamerX. Join our community today!",
  keywords: ["ad-watching", "rewards", "mobile app", "earn points", "DreamerX", "win prizes"],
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
    url: 'https://dreamx.com/',
    siteName: 'DreamerX',
    title: 'DreamerX - Ad-Watching Rewards Platform',
    description: 'Earn points by watching ads and win amazing rewards with DreamerX',
    images: [
      {
        url: '/images/og-image.jpg', // Replace with actual image
        width: 1200,
        height: 630,
        alt: 'DreamerX Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DreamerX - Ad-Watching Rewards Platform',
    description: 'Earn points by watching ads and win amazing rewards with DreamerX',
    images: ['/images/twitter-image.jpg'], // Replace with actual image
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
      </head>
      <body
        className={`${poppins.variable} font-poppins bg-gray-50 text-gray-900 antialiased overflow-x-hidden w-full`}
      >
        {children}
      </body>
    </html>
  );
}
