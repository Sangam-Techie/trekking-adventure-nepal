import type { Metadata } from "next";
import { DM_Serif_Display, Manrope } from "next/font/google";

import { PublicLayoutWrapper } from "@/components/PublicLayoutWrapper";

import "./globals.css";

const dmSerif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://trekkingadventurenepal.com"),
  title: {
    default: "Trekking Adventure Nepal | Premier Himalayan Expeditions & Guided Treks",
    template: "%s | Trekking Adventure Nepal",
  },
  description:
    "Curated trekking itineraries into Annapurna Sanctuary, Thorong La Pass, Mardi Himal, and Khopra Danda, guided by licensed local Sherpa leaders from Lakeside Pokhara.",
  keywords: [
    "Annapurna Base Camp trek",
    "Annapurna Circuit",
    "Pokhara trekking agency",
    "Mardi Himal trek",
    "Trekking Adventure Nepal",
    "Nepal trekking permits ACAP TIMS",
    "Sherpa guides Pokhara",
  ],
  authors: [{ name: "Trekking Adventure Nepal" }],
  creator: "Trekking Adventure Nepal",
  publisher: "Trekking Adventure Nepal",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Trekking Adventure Nepal | Premier Himalayan Expeditions",
    description: "Ethical, community-first mountain trekking in the Annapurna range from Lakeside Pokhara, Nepal.",
    url: "https://trekkingadventurenepal.com",
    siteName: "Trekking Adventure Nepal",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trekking Adventure Nepal | Premier Himalayan Expeditions",
    description: "Ethical, locally guided mountain trekking in the Annapurna range from Lakeside Pokhara, Nepal.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Trekking Adventure Nepal",
    description:
      "Locally guided, certified Sherpa-led trekking expeditions in the Annapurna Sanctuary and Himalayas from Lakeside Pokhara, Nepal.",
    url: "https://trekkingadventurenepal.com",
    telephone: "+9779815238021",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Lakeside-6, Baidam Road",
      addressLocality: "Pokhara",
      addressRegion: "Gandaki Province",
      postalCode: "33700",
      addressCountry: "NP",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 28.2096,
      longitude: 83.9595,
    },
    openingHoursSpecification: {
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
      opens: "07:00",
      closes: "20:00",
    },
  };

  return (
    <html lang="en" className={`${dmSerif.variable} ${manrope.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen text-slate bg-ivory flex flex-col antialiased selection:bg-forest/15 selection:text-forest relative overflow-x-hidden font-sans">
        <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
      </body>
    </html>
  );
}
