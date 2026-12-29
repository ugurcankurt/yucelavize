import { PageHero } from "@/components/storefront/page-hero";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Truck, Gem, MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  STATIC_PAGE_IMAGES,
  getPageSeoImagePath,
  getPageSeoImageUrl,
} from "@/lib/seo-images";

const SHOWROOM_KEY = "yucel-avize-istanbul-sefakoy-showroom.webp" as const;
const SHOWROOM_SEO_URL = getPageSeoImageUrl(SHOWROOM_KEY);

export const metadata = {
  title: "Hakkımızda — İstanbul Sefaköy & İstoç Showroom | Yücel Avize",
  description: "Yücel Avize'nin kuruluş hikayesi, vizyonu ve İstanbul Sefaköy & İstoç showroom lokasyonları hakkında bilgi alın.",
  alternates: {
    canonical: "https://www.yucelavize.com/about",
  },
  openGraph: {
    title: "Hakkımızda — İstanbul Sefaköy & İstoç Showroom | Yücel Avize",
    description:
      "Yücel Avize'nin kuruluş hikayesi, modern aydınlatma koleksiyonları ve İstanbul Sefaköy & İstoç showroom mağazaları.",
    url: "https://www.yucelavize.com/about",
    type: "website",
    images: [
      {
        url: SHOWROOM_SEO_URL,
        width: 1200,
        height: 800,
        alt: STATIC_PAGE_IMAGES[SHOWROOM_KEY].alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hakkımızda — İstanbul Sefaköy & İstoç Showroom | Yücel Avize",
    description:
      "Yücel Avize'nin kuruluş hikayesi, modern aydınlatma koleksiyonları ve İstanbul Sefaköy & İstoç showroom mağazaları.",
    images: [SHOWROOM_SEO_URL],
  },
};

export default function AboutPage() {
  return (
    <div className="w-full bg-background font-sans min-h-screen pb-16">
      <PageHero
        title="Hakkımızda"
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Hakkımızda" },
        ]}
      />

      <div className="container mx-auto px-4 mt-6 md:mt-12">

        {/* Story Section */}
        <section className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-center mb-20 md:mb-32">
          <figure className="w-full lg:w-1/2 relative aspect-[4/5] md:aspect-[3/2] lg:aspect-[4/5] rounded-2xl overflow-hidden">
            <Image
              src="/yucel_avize_sefakoy.webp"
              overrideSrc={getPageSeoImagePath(SHOWROOM_KEY)}
              alt={STATIC_PAGE_IMAGES[SHOWROOM_KEY].alt}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <figcaption className="sr-only">
              {STATIC_PAGE_IMAGES[SHOWROOM_KEY].caption}
            </figcaption>
          </figure>
          <div className="w-full lg:w-1/2 flex flex-col justify-center">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 leading-tight">
              İstanbul&apos;daki İki Showroom&apos;umuzdan Tüm Türkiye&apos;ye Modern Aydınlatma
            </h2>
            <div className="space-y-5 text-muted-foreground leading-relaxed text-base md:text-lg">
              <p>
                İstanbul Sefaköy ve İstoç Toptancılar Çarşısı&apos;ndaki mağazalarımızda hem ev kullanıcılarına hem de mimari projelere aydınlatma çözümleri sunuyoruz. Modern LED sarkıtlardan dokulu cam salon avizelerine, yatak odası apliklerinden yüksek tavanlı galeri boşluğu projelerine kadar her ürünü ölçü, tavan yüksekliği ve oda metrekaresine göre öneriyoruz.
              </p>
              <p>
                İstanbul&apos;da yaşıyorsanız modelleri showroomlarımızda canlı görüp ışık rengini yerinde test edebilir; Türkiye&apos;nin diğer şehirlerindeyseniz ücretsiz ve korumalı kargo ile güvenle sipariş verebilirsiniz.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-10 border-t border-border pt-10">
              <div className="flex flex-col">
                <span className="text-4xl font-bold text-foreground mb-2">2</span>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">İstanbul Showroom (Sefaköy &amp; İstoç)</span>
              </div>
              <div className="flex flex-col">
                <span className="text-4xl font-bold text-foreground mb-2">1–4 Gün</span>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Tüm Türkiye&apos;ye Ücretsiz Kargo</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features / Why Us */}
        <section className="py-16 md:py-24 bg-secondary/50 rounded-3xl px-6 md:px-12 mb-20 md:mb-32">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Yücel Avize Farkı
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center mb-6 shadow-sm border border-border">
                <Gem className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-3">Seçilmiş Malzeme &amp; İşçilik</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Fırçalanmış gold kaplama, dokulu cam başlık ve ayarlanabilir kablo detaylarıyla uzun ömürlü kullanım.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center mb-6 shadow-sm border border-border">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-3">Özel Ölçü &amp; Proje Desteği</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Villa, dubleks galeri boşluğu, otel ve restoran projeleri için tavan yüksekliğinize özel ölçü ve proje danışmanlığı.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center mb-6 shadow-sm border border-border">
                <Truck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-3">Ücretsiz &amp; Korumalı Kargo</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Özel korumalı ambalajla hazırlanan siparişler 1–4 iş günü içinde Türkiye&apos;nin her yerine ücretsiz gönderilir.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center mb-6 shadow-sm border border-border">
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-3">Showroom &amp; WhatsApp Desteği</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sipariş öncesi ölçü, kablo kısaltma ve oda uyumu için WhatsApp hattımızdan doğrudan bilgi alabilirsiniz.
              </p>
            </div>
          </div>
        </section>

        {/* Showrooms */}
        <section className="mb-16">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Showroom&apos;larımızı Ziyaret Edin
            </h2>
            <p className="text-muted-foreground">
              Modelleri yakından görmek, ışık tonlarını karşılaştırmak veya özel ölçü proje görüşmesi yapmak için Sefaköy ve İstoç mağazalarımıza uğrayabilirsiniz.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
            {/* Showroom 1 */}
            <div className="bg-background border border-border rounded-2xl p-8 hover:border-primary/50 transition-colors shadow-sm group">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <MapPin className="w-6 h-6" />
                </div>
                <h4 className="text-2xl font-bold text-foreground">Sefaköy Showroom</h4>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="leading-relaxed">
                  Kartaltepe, Belediye Cd. No:3, 34295<br />
                  Küçükçekmece / İstanbul
                </p>
                <div className="pt-4 border-t border-border">
                  <a
                    href="https://maps.google.com/?q=Kartaltepe,+Belediye+Cd.+No:3,+34295+Küçükçekmece/İstanbul"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm font-bold text-foreground underline underline-offset-4 decoration-border hover:decoration-primary transition-colors"
                  >
                    Google Haritalar'da Aç
                  </a>
                </div>
              </div>
            </div>

            {/* Showroom 2 */}
            <div className="bg-background border border-border rounded-2xl p-8 hover:border-primary/50 transition-colors shadow-sm group">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <MapPin className="w-6 h-6" />
                </div>
                <h4 className="text-2xl font-bold text-foreground">İstoç Showroom</h4>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="leading-relaxed">
                  Mahmutbey Mah. İstoç Toptancılar Çarşısı 2421. Sok,<br />
                  5. Yol Sk. 4.Ada No:131, 34100 Bağcılar / İstanbul
                </p>
                <div className="pt-4 border-t border-border">
                  <a
                    href="https://maps.google.com/?q=Mahmutbey+Mah.+İstoç+Toptancılar+Çarşısı+2421.+Sok,+5.+Yol+Sk.+4.Ada+No:131,+34100+Bağcılar/İstanbul"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm font-bold text-foreground underline underline-offset-4 decoration-border hover:decoration-primary transition-colors"
                  >
                    Google Haritalar&apos;da Aç
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="rounded-3xl border border-border bg-muted/40 p-8 md:p-12 text-center max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Odanıza Uygun Avizeyi Birlikte Seçelim
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto mb-6">
            Online kataloğumuzu inceleyin veya odanızın ölçüsünü WhatsApp&apos;tan paylaşın; tavan yüksekliğinize uygun modelleri önerelim.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/products"
              className={buttonVariants({ size: "lg", className: "rounded-full px-8 h-12 font-bold" })}
            >
              Modelleri İncele <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
            <a
              href="https://wa.me/905431543457"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-full px-8 h-12 font-bold" })}
            >
              <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp&apos;tan Ölçü &amp; Proje Sor
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}
