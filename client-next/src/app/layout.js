import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./Providers";
import JsonLd from "@/components/JsonLd";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Global metadata - can be overridden by individual pages
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://sagawalk.com'),
  title: {
    default: "SagaWalk - Transform Ideas into Apps with AI",
    template: "%s | SagaWalk",
  },
  description: "Build stunning mobile apps by just describing them. SagaWalk uses AI to transform your ideas into fully functional applications - no coding required.",
  keywords: ['AI app builder', 'no code', 'mobile app generator', 'AI development', 'React Native', 'app creator'],
  authors: [{ name: 'SagaWalk' }],
  creator: 'SagaWalk',
  publisher: 'SagaWalk',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'SagaWalk',
    title: 'SagaWalk - Transform Ideas into Apps with AI',
    description: 'Build stunning mobile apps by just describing them. No coding required.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SagaWalk - AI Mobile App Builder',
    description: 'Build stunning mobile apps by just describing them.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your verification codes when ready
    // google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* JSON-LD Structured Data for rich search results */}
        <JsonLd />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
