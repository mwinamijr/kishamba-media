import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import StoreProvider from "@/lib/StoreProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";
import { JsonLd, siteJsonLd } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });

export const viewport = { themeColor: "#101342" };

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  openGraph: { siteName: "Kishamba Media", locale: "sw_TZ", type: "website", images: ["/og-default.png"] },
  title: {
    default: "Kishamba Media",
    template: "%s | Kishamba Media",
  },
  description: "Kishamba Media — habari, michezo na burudani kutoka Tanzania.",
  applicationName: "Kishamba Media",
  keywords: ["habari", "Tanzania", "michezo", "Simba", "Yanga", "Ligi Kuu", "burudani", "Kishamba Media"],
  // Big image previews in Google Search/Discover; unlimited snippets.
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  twitter: { card: "summary_large_image", images: ["/og-default.png"] },
  // Search Console / Bing ownership tokens, set per deployment.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sw">
      <body className={`${inter.variable} ${sourceSerif.variable} font-sans`}>
        <a href="#main-content" className="skip-link">
          Ruka moja kwa moja kwenye maudhui
        </a>
        <JsonLd data={siteJsonLd()} />
        <StoreProvider>
          <Header />
          <main id="main-content" className="mx-auto min-h-[60vh] max-w-container px-4 py-6">
            {children}
          </main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
