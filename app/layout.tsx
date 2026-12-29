import type { Metadata } from "next";
import { Geist, Geist_Mono, Figtree, Raleway } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Script from "next/script";
import { STATIC_PAGE_IMAGES, buildImageObject, getPageSeoImageUrl } from "@/lib/seo-images";

const SHOWROOM_SEO_IMAGE = getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");
const SHOWROOM_META = STATIC_PAGE_IMAGES["yucel-avize-istanbul-sefakoy-showroom.webp"];
const ralewayHeading = Raleway({ subsets: ['latin'], variable: '--font-heading' });

const figtree = Figtree({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.yucelavize.com'),
  title: "2027 Avize Modelleri & Modern Aydınlatma | Yücel Avize",
  description:
    "2027 avize modelleri ile evinize modern bir dokunuş katın. Salon, yemek masası, yatak odası sarkıt, LED ve gold avizeler ücretsiz kargo ile Yücel Avize'de.",
  keywords:
    "avize, avize modelleri, 2027 avize modelleri, modern avize, salon avize modelleri, yemek masası avizesi, led avize, gold avize, sarkıt avize, yücel avize",
  openGraph: {
    title: "2027 Avize Modelleri & Modern Aydınlatma | Yücel Avize",
    description: "2027 avize modelleri, salon avizeleri, yemek masası sarkıtları ve modern LED aydınlatma tasarımları ücretsiz kargo ile Yücel Avize'de.",
    siteName: "Yücel Avize",
    images: [
      {
        url: SHOWROOM_SEO_IMAGE,
        width: 1200,
        height: 630,
        alt: SHOWROOM_META.alt,
      }
    ],
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "2027 Avize Modelleri & Modern Aydınlatma | Yücel Avize",
    description: "2027 avize modelleri, salon avizeleri, yemek masası sarkıtları ve modern LED aydınlatma tasarımları Yücel Avize'de.",
    images: [SHOWROOM_SEO_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={cn(
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans", figtree.variable, ralewayHeading.variable)}
    >
      <head>
        <link rel="preconnect" href="https://jzqhcopfzejewhqjaisp.supabase.co" />
        <link rel="dns-prefetch" href="https://jzqhcopfzejewhqjaisp.supabase.co" />
      </head>
      <body className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://www.yucelavize.com/#website",
                  "url": "https://www.yucelavize.com",
                  "name": "Yücel Avize",
                  "inLanguage": "tr-TR",
                  "publisher": { "@id": "https://www.yucelavize.com/#organization" },
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": "https://www.yucelavize.com/products?search={search_term_string}",
                    "query-input": "required name=search_term_string"
                  }
                },
                {
                  "@type": "Organization",
                  "@id": "https://www.yucelavize.com/#organization",
                  "name": "Yücel Avize",
                  "url": "https://www.yucelavize.com",
                  "logo": "https://www.yucelavize.com/yucel_avize_logo.webp",
                  "image": buildImageObject({
                    url: SHOWROOM_SEO_IMAGE,
                    name: SHOWROOM_META.name,
                    caption: SHOWROOM_META.caption,
                  }),
                  "email": "info@yucelavize.com",
                  "telephone": "+90-543-154-3457",
                  "contactPoint": {
                    "@type": "ContactPoint",
                    "telephone": "+90-543-154-3457",
                    "contactType": "customer service",
                    "areaServed": ["TR", "GB", "DE", "NL", "FR", "BE", "AT", "CH"],
                    "availableLanguage": "Turkish"
                  },
                  "sameAs": [
                    "https://instagram.com/yucelavizecom",
                    "https://facebook.com/yucelavize"
                  ]
                },
                {
                  "@type": "HomeGoodsStore",
                  "@id": "https://www.yucelavize.com/#sefakoy-showroom",
                  "name": "Yücel Avize — Sefaköy Showroom",
                  "url": "https://www.yucelavize.com/contact",
                  "image": SHOWROOM_SEO_IMAGE,
                  "description": "İstanbul Küçükçekmece Sefaköy avize ve modern aydınlatma showroomu.",
                  "priceRange": "$$",
                  "telephone": "+90-543-154-3457",
                  "email": "info@yucelavize.com",
                  "parentOrganization": { "@id": "https://www.yucelavize.com/#organization" },
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "Kartaltepe, Belediye Cd. No:3",
                    "addressLocality": "Küçükçekmece",
                    "addressRegion": "İstanbul",
                    "postalCode": "34295",
                    "addressCountry": "TR"
                  }
                },
                {
                  "@type": "HomeGoodsStore",
                  "@id": "https://www.yucelavize.com/#istoc-showroom",
                  "name": "Yücel Avize — İstoç Showroom",
                  "url": "https://www.yucelavize.com/contact",
                  "image": SHOWROOM_SEO_IMAGE,
                  "description": "İstanbul Bağcılar İstoç Toptancılar Çarşısı toptan ve perakende avize ve aydınlatma mağazası.",
                  "priceRange": "$$",
                  "telephone": "+90-543-154-3457",
                  "email": "info@yucelavize.com",
                  "parentOrganization": { "@id": "https://www.yucelavize.com/#organization" },
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "Mahmutbey Mah. İstoç Toptancılar Çarşısı 2421. Sok, 5. Yol Sk. 4. Ada No:131",
                    "addressLocality": "Bağcılar",
                    "addressRegion": "İstanbul",
                    "postalCode": "34100",
                    "addressCountry": "TR"
                  }
                }
              ]
            }).replace(/</g, '\\u003c')
          }}
        />
        {/* Google Consent Mode V2 Default State (runs in head before any storefront tags) */}
        <Script id="consent-mode-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;
            var savedConsent = null;
            try { savedConsent = localStorage.getItem('yucelavize-cookie-consent'); } catch (e) {}
            var defaultState = savedConsent === 'granted' ? 'granted' : 'denied';
            gtag('consent', 'default', {
              'ad_storage': defaultState,
              'ad_user_data': defaultState,
              'ad_personalization': defaultState,
              'analytics_storage': defaultState,
              'wait_for_update': 500
            });
            gtag('set', 'url_passthrough', true);
            gtag('set', 'ads_data_redaction', true);
          `}
        </Script>

        {children}
        <Toaster />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
