import { MapPin, Phone, Mail } from "lucide-react";
import { PageHero } from "@/components/storefront/page-hero";
import { ContactForm } from "@/components/storefront/contact-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { STATIC_PAGE_IMAGES, getPageSeoImageUrl } from "@/lib/seo-images";

const CONTACT_OG_IMAGE = getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");

export const metadata = {
  title: "İletişim — Mağazalarımız & WhatsApp Destek | Yücel Avize",
  description: "Yücel Avize ile iletişime geçin. Sefaköy ve İstoç mağaza adresleri, telefon, WhatsApp hattı ve iletişim formu.",
  alternates: {
    canonical: "https://www.yucelavize.com/contact",
  },
  openGraph: {
    title: "İletişim — Mağazalarımız & WhatsApp Destek | Yücel Avize",
    description:
      "Yücel Avize Sefaköy ve İstoç İstanbul showroom adresleri, telefon ve WhatsApp proje destek hattı.",
    url: "https://www.yucelavize.com/contact",
    type: "website",
    images: [
      {
        url: CONTACT_OG_IMAGE,
        width: 1200,
        height: 800,
        alt: STATIC_PAGE_IMAGES["yucel-avize-istanbul-sefakoy-showroom.webp"].alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "İletişim — Mağazalarımız & WhatsApp Destek | Yücel Avize",
    description:
      "Yücel Avize Sefaköy ve İstoç İstanbul showroom adresleri, telefon ve WhatsApp destek hattı.",
    images: [CONTACT_OG_IMAGE],
  },
};

export default function ContactPage() {
  return (
    <div className="w-full bg-background min-h-screen pb-16 font-sans">
      <PageHero
        title="İletişim"
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "İletişim" },
        ]}
      />
      <div className="container mx-auto px-4 mt-6 md:mt-12">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-2xl">Ölçü, Proje veya Sipariş Hakkında Yazın</CardTitle>
                <CardDescription>
                  Odanızın metrekaresini, tavan yüksekliğini veya incelediğiniz ürün kodunu yazın; en uygun modeli birlikte belirleyelim.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactForm />
              </CardContent>
            </Card>
          </div>

          {/* Contact Info Section */}
          <div className="lg:col-span-1">
            <Card className="h-full bg-secondary/20">
              <CardHeader>
                <CardTitle className="text-xl">İletişim Bilgileri</CardTitle>
                <CardDescription>Yardıma mı ihtiyacınız var? Bize aşağıdaki kanallardan ulaşabilirsiniz.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 mt-4">
                <div className="flex gap-4 items-start">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col space-y-2.5">
                    <p className="text-sm font-semibold text-foreground">Mağaza Adreslerimiz</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      <span className="font-semibold text-foreground">Sefaköy Showroom:</span> Kartaltepe, Belediye Cd. No:3, 34295 Küçükçekmece / İstanbul
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      <span className="font-semibold text-foreground">İstoç Showroom:</span> Mahmutbey Mah. İstoç Toptancılar Çarşısı 2421. Sok, 5. Yol Sk. 4. Ada No:131, 34100 Bağcılar / İstanbul
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <h4 className="text-sm font-medium text-foreground mb-1">Telefon</h4>
                    <a
                      href="tel:+905431543457"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors leading-relaxed"
                    >
                      +90 543 154 34 57
                    </a>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <h4 className="text-sm font-medium text-foreground mb-1">E-Posta</h4>
                    <a
                      href="mailto:info@yucelavize.com"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors leading-relaxed"
                    >
                      info@yucelavize.com
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Maps Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground mb-8 text-center">Mağazalarımız</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="overflow-hidden border-border/50 p-0 gap-0">
              <CardHeader className="bg-secondary/20 border-b border-border/50 py-4">
                <CardTitle className="text-lg text-center">Sefaköy Showroom</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="w-full h-[350px] relative">
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    scrolling="no"
                    marginHeight={0}
                    marginWidth={0}
                    src="https://maps.google.com/maps?q=Yücel%20Avize,%20Kartaltepe,%20Belediye%20Cd.%20No:3,%20Küçükçekmece/İstanbul&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    className="absolute inset-0 block border-0"
                  ></iframe>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-border/50 p-0 gap-0">
              <CardHeader className="bg-secondary/20 border-b border-border/50 py-4">
                <CardTitle className="text-lg text-center">İstoç Showroom</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="w-full h-[350px] relative">
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    scrolling="no"
                    marginHeight={0}
                    marginWidth={0}
                    src="https://maps.google.com/maps?q=Yücel%20Avize,%20İstoç%20Toptancılar%20Çarşısı,%20Bağcılar/İstanbul&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    className="absolute inset-0 block border-0"
                  ></iframe>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </div>
  );
}
