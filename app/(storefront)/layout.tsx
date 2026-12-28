import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { MobileBottomNav } from "@/components/storefront/mobile-bottom-nav";
import { Suspense } from "react";
import { ScrollToTop } from "@/components/storefront/scroll-to-top";
import { getCachedCategories, getCachedCollections } from "@/lib/services/public-data";
import { FavoritesInitializer } from "@/components/storefront/favorites-initializer";
import Link from "next/link";
import Script from "next/script";
import { Truck } from "lucide-react";
import { TrackingProvider } from "@/components/storefront/tracking-provider";
import { CookieConsent } from "@/components/storefront/cookie-consent";
import { GoogleCustomerReviewsBadge } from "@/components/storefront/google-customer-reviews-badge";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, collections] = await Promise.all([
    getCachedCategories(),
    getCachedCollections()
  ]);
  
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Google Tag (GA4 + Google Ads with Enhanced Conversions) — Storefront only (excludes /admin) */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-BWR4LR7D1T"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          if (!window.gtag) {
            window.gtag = function(){window.dataLayer.push(arguments);};
          }
          window.gtag('js', new Date());
          window.gtag('config', 'G-BWR4LR7D1T');
          window.gtag('config', 'AW-18395561367', { allow_enhanced_conversions: true });
        `}
      </Script>
      <TrackingProvider />
      <CookieConsent />
      <GoogleCustomerReviewsBadge />
      <ScrollToTop />
      <FavoritesInitializer />

      {/* Top Announcement Bar */}
      <div className="relative z-50 w-full bg-foreground text-background text-[11px] sm:text-xs py-2 px-4">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 mx-auto sm:mx-0">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Truck className="w-3.5 h-3.5" /> Tüm Türkiye&apos;ye Ücretsiz Kargo · İngiltere &amp; Avrupa&apos;ya Gönderim
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 font-semibold">
            <Link href="/ozel-tasarim-avize" className="hover:underline underline-offset-4">
              Özel Tasarım &amp; Proje
            </Link>
            <Link href="/blog" className="hover:underline underline-offset-4">
              Blog
            </Link>
            <Link href="/siparis-takip" className="hover:underline underline-offset-4">
              Sipariş Takibi
            </Link>
            <Link href="/faq" className="hover:underline underline-offset-4">
              SSS
            </Link>
          </div>
        </div>
      </div>
      
      <Suspense fallback={<div className="h-20 w-full border-b border-border bg-background" />}>
        <Navbar categories={categories || []} collections={collections || []} />
      </Suspense>
      
      <main className="flex-1 flex flex-col mb-16 lg:mb-0">{children}</main>
      <Footer />
      
      <Suspense 
        fallback={
          <div className="lg:hidden fixed left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-zinc-900 rounded-[24px] shadow-2xl z-[60] bottom-6 h-16 pointer-events-none opacity-50" />
        }
      >
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
