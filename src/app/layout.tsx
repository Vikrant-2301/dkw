import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { SiteShell } from "@/components/SiteShell";
import { SITE_CONFIG } from "@/config/site";

const siteUrl = SITE_CONFIG.url;

export const viewport: Viewport = {
  themeColor: "#5A0A10",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DKW - Delhi Kolhu Wale | 100% Pure Cold-Pressed Oils & Vedic Bilona Ghee",
    template: "%s | Delhi Kolhu Wale (DKW)",
  },
  description:
    "आँखों के सामने निकलता, भरोसे से बिकता है — Delhi Kolhu Wale (DKW), Krishna Nagar, Delhi. 100% Pure Cold-Pressed Kacchi Ghani Mustard Oils, Vedic A2 Gir Cow Bilona Desi Ghee, Badam Rogan & Seed Oils. Free same-day delivery in Delhi NCR.",
  keywords: [
    "Delhi Kolhu Wale",
    "DKW",
    "Kacchi Ghani",
    "Cold Pressed Mustard Oil",
    "Yellow Mustard Oil",
    "Black Mustard Oil",
    "White Mustard Oil",
    "Vedic Bilona Ghee",
    "A2 Gir Cow Ghee",
    "Badam Rogan",
    "Pure Cold Pressed Oil Delhi",
    "Krishna Nagar Cold Pressed Oil",
    "आँखों के सामने निकलता भरोसे से बिकता है",
  ],
  authors: [{ name: SITE_CONFIG.name, url: siteUrl }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  category: "Food & Grocery",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "DKW - Delhi Kolhu Wale | 100% Pure Cold-Pressed Oils & Desi Ghee",
    description:
      "Extracted live before your eyes in Krishna Nagar, Delhi. 100% Pure Kacchi Ghani Oils and Vedic Bilona Desi Ghee.",
    url: siteUrl,
    siteName: SITE_CONFIG.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/hero.jpg",
        width: 1200,
        height: 630,
        alt: "Delhi Kolhu Wale - Live Cold-Pressed Oils & Vedic Bilona Ghee",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DKW - Delhi Kolhu Wale | Pure Cold-Pressed Oils & Bilona Ghee",
    description:
      "आँखों के सामने निकलता, भरोसे से बिकता है — 100% Pure Kacchi Ghani Oils & A2 Bilona Ghee in Delhi NCR.",
    images: ["/images/hero.jpg"],
  },
};

const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "GroceryStore",
  name: SITE_CONFIG.name,
  alternateName: SITE_CONFIG.shortName,
  description: SITE_CONFIG.tagline,
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  image: `${siteUrl}/images/hero.jpg`,
  telephone: SITE_CONFIG.contact.phoneRaw,
  email: SITE_CONFIG.contact.email,
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: `${SITE_CONFIG.address.line1}, ${SITE_CONFIG.address.line2}`,
    addressLocality: SITE_CONFIG.address.city,
    addressRegion: "DL",
    postalCode: SITE_CONFIG.address.pincode,
    addressCountry: "IN",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "09:00",
      closes: "23:00",
    },
  ],
  areaServed: "Delhi NCR",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full scroll-smooth scroll-pt-28">
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900 font-sans antialiased selection:bg-amber-300 selection:text-stone-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }}
        />
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
