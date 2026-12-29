import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Gem,
  Globe2,
  Hotel,
  Layers,
  Lightbulb,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";
import {
  publicSupabase,
  getCachedActiveCampaign,
} from "@/lib/services/public-data";
import { PageHero } from "@/components/storefront/page-hero";
import { ProductCard } from "@/components/storefront/product-card";
import { ProjectInquiryForm } from "@/components/storefront/project-inquiry-form";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import {
  STATIC_PAGE_IMAGES,
  buildImageObject,
  getPageSeoImagePath,
  getPageSeoImageUrl,
} from "@/lib/seo-images";

export const revalidate = 3600;

const CANONICAL_URL = "https://www.yucelavize.com/ozel-tasarim-avize";
const HERO_IMAGE_KEY = "ozel-tasarim-mimari-galeri-boslugu-avizesi.webp" as const;
const SHOWCASE_IMG_1_KEY = "yuksek-tavan-bakir-bronz-yaprakli-mimari-avize.webp" as const;
const SHOWCASE_IMG_2_KEY = "otel-balo-salonu-dokulu-cam-diskli-5-katli-mimari-avize.webp" as const;

const HERO_IMAGE_SOURCE = STATIC_PAGE_IMAGES[HERO_IMAGE_KEY].source;
const HERO_IMAGE_SEO_URL = getPageSeoImageUrl(HERO_IMAGE_KEY);
const HERO_IMAGE_SEO_PATH = getPageSeoImagePath(HERO_IMAGE_KEY);

export const metadata: Metadata = {
  title: "Özel Tasarım Avize, Mimari İmalat & Proje | Yücel Avize",
  description:
    "Otel, villa, galeri boşluğu, restoran ve düğün salonları için özel tasarım avize, mimari avize ve özel imalat aydınlatma proje çözümleri. İstanbul & global.",
  keywords:
    "özel tasarım avize, mimari avize, özel imalat avize, aydınlatma proje, özel ölçü avize, proje aydınlatma, otel avizesi imalat, galeri boşluğu avizesi, istanbul avize imalatı, yücel avize",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: "Özel Tasarım Avize, Mimari İmalat & Proje | Yücel Avize",
    description:
      "Yüksek tavanlı villalar, otel lobileri, restoranlar ve iç mimarlık projeleri için ölçüye özel tasarım avize ve mimari aydınlatma üretimi.",
    url: CANONICAL_URL,
    siteName: "Yücel Avize",
    locale: "tr_TR",
    type: "website",
    images: [
      {
        url: HERO_IMAGE_SEO_URL,
        width: 1200,
        height: 800,
        alt: STATIC_PAGE_IMAGES[HERO_IMAGE_KEY].alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Özel Tasarım Avize, Mimari İmalat & Proje | Yücel Avize",
    description:
      "Otel, villa, galeri boşluğu ve restoranlar için özel tasarım avize, mimari avize ve özel imalat aydınlatma proje çözümleri.",
    images: [HERO_IMAGE_SEO_URL],
  },
};

const SECTORS = [
  {
    code: "01",
    title: "Villa & Dubleks Galeri Boşluğu Avizeleri",
    description:
      "4 metre ile 9 metre arasındaki merdiven boşlukları ve çift kat yüksekliğindeki villa girişleri için tavan ölçüsüne birebir orantılanan şelale, helezon ve çok katlı mimari avize tasarımları.",
    specs: ["300–700+ cm sarkma boyu", "Özel çap & rozans ölçüsü", "2700K–3000K sıcak gün ışığı"],
    href: "/collections/merdiven-galeri-avizeleri",
    linkLabel: "Merdiven & Galeri Koleksiyonu",
    guideHref: "/blog/galeri-boslugu-ve-dubleks-merdiven-avizesi-rehberi",
    guideLabel: "Galeri Boşluğu Ölçü Rehberi",
    icon: Layers,
  },
  {
    code: "02",
    title: "Otel Lobisi & Konaklama Aydınlatma Projeleri",
    description:
      "5 yıldızlı otel lobileri, butik oteller, resepsiyon alanları, koridorlar ve süit odalar için 7/24 kesintisiz çalışmaya dayanıklı, erişilebilir sürücülü özel imalat avize ve aplik çözümleri.",
    specs: ["7/24 çalışma ömrü", "Dimmer & otomasyon uyumu", "Lobi + koridor + oda bütünlüğü"],
    href: "/kategori/proje-aydinlatma-urunleri",
    linkLabel: "Proje Aydınlatma Kataloğu",
    guideHref: "/blog/otel-avizesi-ve-otel-lobisi-avize-modelleri",
    guideLabel: "Otel Avizesi Proje Rehberi",
    icon: Hotel,
  },
  {
    code: "03",
    title: "Restoran, Cafe & Fine Dining Konseptleri",
    description:
      "Yemek ve kahve sunumlarını doğal renkleriyle öne çıkaran CRI 90+ sıcak ışık kaynaklı, buhar ve yoğun temizliğe dayanıklı gerçek cam ve metal gövdeli lineer, küme ve özel konsept sarkıtlar.",
    specs: ["CRI 90+ renk doğruluğu", "Kolay temizlenen gerçek cam", "Masa & bar aksına özel boy"],
    href: "/collections/yemek-masasi-avizeleri",
    linkLabel: "Masa Üstü & Lineer Sarkıtlar",
    guideHref: "/blog/cafe-ve-restoran-avize-modelleri-aydinlatma-rehberi",
    guideLabel: "Cafe & Restoran Rehberi",
    icon: UtensilsCrossed,
  },
  {
    code: "04",
    title: "Düğün Salonu & Balo Salonu Büyük Avizeleri",
    description:
      "Geniş metrekareli davet ve balo salonlarında fotoğraf ile video çekimlerinde titreme (flicker) oluşturmayan, çok kademeli ışık senaryolarına uyumlu yüksek gösterişli kristal ve dokulu cam avizeler.",
    specs: ["Flicker-free kamera dostu sürücü", "Çok kademeli dimmer desteği", "120–300+ cm büyük çaplar"],
    href: "/kategori/proje-aydinlatma-urunleri",
    linkLabel: "Büyük Ölçekli Proje Modelleri",
    guideHref: "/blog/dugun-salonu-avizesi-ve-balo-salonu-avize-modelleri",
    guideLabel: "Düğün Salonu Avize Rehberi",
    icon: Sparkles,
  },
  {
    code: "05",
    title: "Ofis, Showroom & Ticari Mekan Mimari Avizeleri",
    description:
      "Yönetici katları, toplantı odaları, lüks mağazalar ve galeri alanları için sade geometrik hatlı, göz kamaşmasını kesen opal difüzörlü lineer ve çember formlu mimari LED aydınlatma sistemleri.",
    specs: ["3000K / 4000K ofis konforu", "CNC alüminyum & mat siyah", "Homojen gölgesiz yayılım"],
    href: "/collections/2027-mimari-modern-serisi",
    linkLabel: "2027 Mimari Modern Serisi",
    guideHref: "/blog/led-avize-modelleri-2027-modern-tasarruflu-secenekler",
    guideLabel: "LEDli Avize Teknik Rehberi",
    icon: Building2,
  },
  {
    code: "06",
    title: "İç Mimarlık Ofisleri İçin Özel İmalat (Bespoke)",
    description:
      "Mimari kat planınız, 3D görseliniz veya konsept eskiziniz doğrultusunda; özel çap, sarkma yüksekliği, metal kaplama tonu ve cam dokusuyla projenize özel tekil veya seri özel tasarım avize üretimi.",
    specs: ["CAD / 3D görsele uygun imalat", "Renk & malzeme özelleştirme", "İstanbul showroom numune inceleme"],
    href: "#proje-teklif",
    linkLabel: "Projenizi Paylaşın",
    guideHref: "/blog/kaliteli-avize-nasil-anlasilir-pazaryeri-ucuz-avize-farki",
    guideLabel: "Malzeme & Kalite Standartlarımız",
    icon: Compass,
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Keşif, Ölçü ve Mimari Brifing",
    description:
      "Mekanın kat planı, tavan yüksekliği, fotoğrafı veya AutoCAD/3D çizimleri üzerinden ideal avize çapı, sarkma yüksekliği, geçiş mesafesi ve gerekli lümen değeri hesaplanır.",
  },
  {
    step: "02",
    title: "Konsept, Malzeme ve Teknik Onay",
    description:
      "Gerçek dokulu cam, kristal, opal cam veya metal yaprak formu; fırçalanmış gold, bakır-bronz ya da mat siyah kaplama, Kelvin ışık tonu ve dimmer (Triac / 0-10V / DALI uyumu) seçenekleri netleştirilir.",
  },
  {
    step: "03",
    title: "Özel Ölçü İmalat ve Kalite Kontrol",
    description:
      "Onaylanan teknik verilere göre CNC alüminyum veya kalın metal gövde, ısıya dayanıklı kablolama, sabit akımlı flicker-free LED sürücüler ve cam işçiliği tamamlanarak ön denge ve ışık testinden geçirilir.",
  },
  {
    step: "04",
    title: "Numaralandırılmış Korumalı Sevkiyat",
    description:
      "Büyük ölçekli mimari avizeler sahada hızlı kurulum için parça numaralarıyla özel korumalı paketlenir. Türkiye geneline ücretsiz kargo; İngiltere, Avrupa, ABD ve diğer ülkelere DDP takipli lojistik sağlanır.",
  },
  {
    step: "05",
    title: "Montaj Desteği ve Uzun Ömürlü Garanti",
    description:
      "Tavan taşıyıcı bağlantı şeması, elektrikçi teknik danışmanlığı, faturalı garantili satış ve İstanbul Sefaköy & İstoç showroomlarımız üzerinden yıllar boyu yedek parça ve sürücü desteği sunulur.",
  },
];

const SIZING_TABLE = [
  {
    space: "Yüksek Tavanlı Salon / Rezidans",
    ceiling: "3,0 – 3,8 m",
    diameter: "80 – 120 cm",
    drop: "70 – 120 cm",
    clearance: "Zeminden min. 220 cm",
    lightSpec: "2700K – 3000K · CRI 90+",
  },
  {
    space: "Dubleks Merdiven & Galeri Boşluğu",
    ceiling: "4,5 – 6,5 m",
    diameter: "70 – 120 cm (boşluğa göre)",
    drop: "180 – 320 cm",
    clearance: "Alt kat yürüme aksı 230+ cm",
    lightSpec: "3000K Gün Işığı · Dimmer Opsiyonlu",
  },
  {
    space: "Villa Atrium & Otel Lobisi",
    ceiling: "6,5 – 10,0+ m",
    diameter: "120 – 300+ cm",
    drop: "300 – 650 cm",
    clearance: "Zeminden min. 260 – 300 cm",
    lightSpec: "2700K – 3000K · DALI / 0-10V · 7/24",
  },
  {
    space: "Düğün & Balo Salonu (Çoklu / Merkez)",
    ceiling: "4,5 – 8,0 m",
    diameter: "150 – 350 cm (veya modüler)",
    drop: "150 – 350 cm",
    clearance: "Sahne / pist üstü 280+ cm",
    lightSpec: "3000K – 3500K · CRI 90+ · Flicker-Free",
  },
  {
    space: "Restoran / Toplantı & Uzun Yemek Masası",
    ceiling: "2,8 – 4,2 m",
    diameter: "Masa boyunun %55 – %70'i",
    drop: "Ayarlanabilir çelik halat",
    clearance: "Masa yüzeyinden 75 – 85 cm",
    lightSpec: "2700K – 3000K (Ofiste 4000K) · CRI 90+",
  },
];

const TECHNICAL_STANDARDS = [
  {
    title: "Gerçek Cam & Işık Kırılımı",
    description:
      "Ucuz plastik veya sararan akrilik baskılar yerine gerçek dokulu cam, kristal cam, çatlak cam ve üfleme opal cam başlıklar kullanıyoruz. Işık yıllar geçse de ilk günkü berraklığını korur.",
    icon: Gem,
  },
  {
    title: "CNC Alüminyum & Dayanıklı Kaplama",
    description:
      "Yüksek tavanlı mimari avizelerde eğilme yapmayan kalın metal konstrüksiyon, hassas CNC alüminyum, fırçalanmış şampanya gold, bakır-bronz ve elektrostatik mat siyah fırın boya standarttır.",
    icon: Wrench,
  },
  {
    title: "CRI 90+, Flicker-Free & Dimmer Altyapısı",
    description:
      "Göz yormayan, fotoğraf ve video çekimlerinde siyah şerit oluşturmayan sabit akımlı sürücüler; projeye göre 2700K–4000K renk sıcaklığı ve Triac / 0-10V / DALI otomasyon uyumu sağlanır.",
    icon: Lightbulb,
  },
  {
    title: "Güvenli Kablolama & Taşıyıcı Flanş",
    description:
      "Isıya dayanıklı doğru kesitli iç kablolama, sağlam klemens bağlantıları ve armatür ağırlığını elektrik kablosuna bindirmeyen çelik halatlı tavan taşıyıcı bağlantı sistemleri ile üretilir.",
    icon: ShieldCheck,
  },
];

const PROJECT_FAQS = [
  {
    question:
      "Özel tasarım avize ve özel imalat avize süreci kaç günde tamamlanır?",
    answer:
      "Üretim süresi seçilen modelin çapına, kat sayısına, cam işçiliğine ve özel kaplama detaylarına göre değişiklik gösterir. Stoklu proje modellerimiz 1–4 iş günü içinde sevk edilirken, ölçüsü veya tasarımı tamamen projeye özel hazırlanan mimari avize imalatları ortalama 2 ila 5 hafta aralığında tamamlanır. Projenizin teslim takvimine göre net termin süresini teklif aşamasında yazılı olarak paylaşıyoruz.",
  },
  {
    question:
      "Mevcut bir Yücel Avize modelinin çapını, sarkma boyunu veya rengini projemize göre değiştirebilir misiniz?",
    answer:
      "Evet. Kataloğumuzdaki şelale galeri avizeleri, dikdörtgen yemek masası ve lobi sarkıtları ile modern LED tasarımların büyük çoğunluğunda tavan yüksekliğinize özel kablo/halat boyu, özel çap veya en-boy ölçüsü ve fırçalanmış gold, bakır-bronz, mat siyah gibi gövde rengi uyarlamaları yapabiliyoruz.",
  },
  {
    question:
      "Kendi mimari çizimimizi (AutoCAD, 3D görsel veya referans fotoğraf) göndersek özel imalat yapıyor musunuz?",
    answer:
      "Evet. İç mimarlık ofislerinin, müteahhitlerin veya ev sahiplerinin paylaştığı 3D render, kat planı veya konsept görselleri teknik ekibimizle değerlendiriyoruz. Malzeme, ölçü, ışık gücü ve tavan bağlantı detaylarını netleştirerek projeye özel fiyat teklifi ve imalat planı oluşturuyoruz.",
  },
  {
    question:
      "Yüksek tavanlı galeri boşluğu veya otel lobisinde tavan taşıyıcı yükü nasıl planlanır?",
    answer:
      "Büyük ölçekli mimari avizelerde güvenli montaj için tavan tipinin (betonarme, çelik konstrüksiyon veya asma tavan arkası takviye) önceden bilinmesi kritik önem taşır. Teklif ve üretim aşamasında avizenin toplam ağırlığı, tavan rozansı ölçüleri ve ankraj noktalarına dair teknik yönlendirmeyi şantiye veya elektrik ekibinizle paylaşıyoruz.",
  },
  {
    question:
      "Özel üretim mimari avizelerde dimmer (DALI, 0-10V veya duvar dimmeri) ve ışık rengi seçilebilir mi?",
    answer:
      "Evet. Projenizin otomasyon altyapısına göre sabit 2700K/3000K sıcak gün ışığı, 4000K doğal beyaz ya da dimmer kontrollü (Triac, 0-10V veya DALI uyumlu) sürücü sistemleri entegre edilebilmektedir. Sipariş öncesinde mekanın otomasyon tipini belirtmeniz yeterlidir.",
  },
  {
    question:
      "İstanbul dışındaki şehirlere ve yurt dışındaki mimari projelere gönderim yapıyor musunuz?",
    answer:
      "Türkiye'nin 81 iline kırılmaya karşı özel korumalı ambalajla ücretsiz kargo gönderimi sağlıyoruz. Ayrıca İngiltere (Birleşik Krallık), Almanya, Hollanda, Fransa, Belçika, Avusturya, İsviçre, ABD, Kanada ve Avustralya dahil 30'a yakın ülkeye anlaşmalı lojistik partnerimiz ShipEntegra ile DDP (gümrük ve ithalat KDV dahil) takipli gönderim yapıyoruz.",
  },
  {
    question:
      "İç mimarlar ve toplu aydınlatma projeleri için showroom görüşmesi ve özel fiyatlandırma var mı?",
    answer:
      "Evet. İstanbul Sefaköy ve İstoç showroomlarımızda mimarlar, iç mimarlar ve proje yatırımcılarıyla birebir görüşme yapıyor; cam, metal kaplama ve ışık tonu incelemesi sağlıyoruz. Çoklu adetli otel, restoran, villa ve konut projeleri için özel proje fiyatlandırması sunuyoruz.",
  },
];

async function getArchitecturalShowcaseProducts() {
  const { data: projectCategory } = await publicSupabase
    .from("categories")
    .select("id")
    .eq("slug", "proje-aydinlatma-urunleri")
    .maybeSingle();

  const { data: projectCollections } = await publicSupabase
    .from("collections")
    .select("id")
    .in("slug", ["merdiven-galeri-avizeleri", "2027-mimari-modern-serisi"]);

  const collectionIds = (projectCollections || []).map((c) => c.id);
  let collectionProductIds: string[] = [];

  if (collectionIds.length > 0) {
    const { data: cpRows } = await publicSupabase
      .from("collection_products")
      .select("product_id")
      .in("collection_id", collectionIds);
    collectionProductIds = [
      ...new Set((cpRows || []).map((r) => r.product_id).filter(Boolean)),
    ];
  }

  let query = publicSupabase
    .from("products")
    .select(
      "id, name, slug, price, discounted_price, images, stock, is_featured, category:categories(name, slug), reviews(rating, status)"
    );

  if (projectCategory?.id && collectionProductIds.length > 0) {
    query = query.or(
      `category_id.eq.${projectCategory.id},id.in.(${collectionProductIds.join(",")})`
    );
  } else if (projectCategory?.id) {
    query = query.eq("category_id", projectCategory.id);
  } else if (collectionProductIds.length > 0) {
    query = query.in("id", collectionProductIds);
  }

  const { data } = await query
    .order("price", { ascending: false })
    .limit(8);

  return data || [];
}

export default async function CustomArchitecturalLightingPage() {
  const [showcaseProducts, activeCampaign] = await Promise.all([
    getArchitecturalShowcaseProducts(),
    getCachedActiveCampaign(),
  ]);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${CANONICAL_URL}#webpage`,
        url: CANONICAL_URL,
        name: "Özel Tasarım & Mimari Avize İmalatı, Aydınlatma Proje | Yücel Avize",
        description:
          "Otel, villa, galeri boşluğu, restoran ve düğün salonları için özel tasarım avize, mimari avize ve özel imalat aydınlatma proje çözümleri.",
        inLanguage: "tr-TR",
        isPartOf: { "@id": "https://www.yucelavize.com/#website" },
        about: { "@id": `${CANONICAL_URL}#service` },
      },
      {
        "@type": "Service",
        "@id": `${CANONICAL_URL}#service`,
        name: "Özel Tasarım Avize, Mimari Avize ve Özel İmalat Aydınlatma Proje Hizmeti",
        serviceType: "Özel Tasarım Avize ve Mimari Aydınlatma İmalatı",
        url: CANONICAL_URL,
        image: [
          buildImageObject({
            url: HERO_IMAGE_SEO_URL,
            name: STATIC_PAGE_IMAGES[HERO_IMAGE_KEY].name,
            caption: STATIC_PAGE_IMAGES[HERO_IMAGE_KEY].caption,
            representativeOfPage: true,
          }),
          buildImageObject({
            url: getPageSeoImageUrl(SHOWCASE_IMG_1_KEY),
            name: STATIC_PAGE_IMAGES[SHOWCASE_IMG_1_KEY].name,
            caption: STATIC_PAGE_IMAGES[SHOWCASE_IMG_1_KEY].caption,
          }),
          buildImageObject({
            url: getPageSeoImageUrl(SHOWCASE_IMG_2_KEY),
            name: STATIC_PAGE_IMAGES[SHOWCASE_IMG_2_KEY].name,
            caption: STATIC_PAGE_IMAGES[SHOWCASE_IMG_2_KEY].caption,
          }),
        ],
        description:
          "Yüksek tavanlı villa, dubleks galeri boşluğu, otel lobisi, restoran, düğün salonu ve iç mimarlık projeleri için ölçüye özel tasarım avize, mimari avize imalatı ve proje aydınlatma danışmanlığı.",
        provider: { "@id": "https://www.yucelavize.com/#organization" },
        areaServed: [
          "TR",
          "GB",
          "DE",
          "NL",
          "FR",
          "BE",
          "AT",
          "CH",
          "US",
          "CA",
          "AU",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Özel Tasarım & Mimari Aydınlatma Proje Çözümleri",
          itemListElement: SECTORS.map((sector) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: sector.title,
              description: sector.description,
            },
          })),
        },
      },
      ...(showcaseProducts.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${CANONICAL_URL}#showcase-list`,
              name: "Özel Tasarım & Proje Aydınlatma Modelleri",
              itemListElement: showcaseProducts.map((product: any, idx: number) => {
                const catSlug = product.category
                  ? Array.isArray(product.category)
                    ? product.category[0]?.slug
                    : product.category.slug
                  : "proje-aydinlatma-urunleri";
                return {
                  "@type": "ListItem",
                  position: idx + 1,
                  name: product.name,
                  url: `https://www.yucelavize.com/kategori/${catSlug}/${product.slug}`,
                };
              }),
            },
          ]
        : []),
      {
        "@type": "FAQPage",
        "@id": `${CANONICAL_URL}#faq`,
        mainEntity: PROJECT_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="w-full bg-background font-sans min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Özel Tasarım & Mimari Avize", url: CANONICAL_URL },
        ]}
      />

      {/* 1. Architectural Hero */}
      <PageHero
        title="Özel Tasarım Avize, Mimari Avize ve Aydınlatma Proje İmalatı"
        description="Yüksek tavanlı villalar, otel lobileri, restoranlar, düğün salonları ve iç mimarlık projeleri için ölçüye özel imalat avize ve mimari aydınlatma çözümleri üretiyoruz."
        imageUrl={HERO_IMAGE_SOURCE}
        imageOverrideSrc={HERO_IMAGE_SEO_PATH}
        imageAlt={STATIC_PAGE_IMAGES[HERO_IMAGE_KEY].alt}
        breadcrumbs={[{ label: "Özel Tasarım & Mimari Avize" }]}
      >
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mt-2 pb-4">
          <a
            href="#proje-teklif"
            className={buttonVariants({
              size: "lg",
              className: "rounded-full font-bold px-7 h-12 shadow-lg",
            })}
          >
            Ücretsiz Proje &amp; Teklif Al <ArrowRight className="w-4 h-4 ml-2" />
          </a>
          <a
            href="https://wa.me/905431543457?text=Merhaba%2C%20%C3%B6zel%20tasar%C4%B1m%20%2F%20mimari%20avize%20projem%20i%C3%A7in%20teklif%20almak%20istiyorum."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white font-bold px-6 h-12 text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Proje Hattı
          </a>
          <Link
            href="/kategori/proje-aydinlatma-urunleri"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/20 text-white/95 font-semibold px-5 h-12 text-sm transition-colors"
          >
            Proje Ürünleri <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </PageHero>

      {/* 1.5 Architectural Authority & Trust Bar */}
      <section className="w-full border-b border-border/60 bg-muted/35">
        <div className="container mx-auto px-4 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Ruler className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                  Özel Ölçü &amp; İmalat
                </p>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                  Tavan ve m²&apos;ye birebir üretim
                </p>
              </div>
            </div>
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Gem className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                  Gerçek Cam &amp; CNC Gövde
                </p>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                  Plastik değil, uzun ömürlü malzeme
                </p>
              </div>
            </div>
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                  2 İstanbul Showroom
                </p>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                  Sefaköy &amp; İstoç canlı inceleme
                </p>
              </div>
            </div>
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Globe2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                  Türkiye &amp; Global Lojistik
                </p>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                  Ücretsiz kargo &amp; Avrupa/UK DDP
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Executive Intro (Direct Answer for Search & AI Overviews) */}
      <section className="w-full py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-primary bg-primary/10 px-3 py-1 rounded-full">
                Yücel Avize · Mimari &amp; Proje Çözümleri
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight leading-tight">
                Standart Avizelerin Yetersiz Kaldığı Mekanlarda Ölçüye Özel Mimari Aydınlatma
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                <strong>Özel tasarım avize</strong> ve{" "}
                <strong>özel imalat avize</strong> projeleri; özellikle yüksek
                tavanlı villa galeri boşlukları, otel lobileri, restoranlar,
                düğün salonları ve kurumsal ofislerde mekanın mimari karakterini
                tanımlayan ana yapı taşıdır. Hazır katalog ölçülerinin küçük veya
                orantısız kaldığı hacimlerde, tavan yüksekliğine, kat planına ve
                taşıyıcı sisteme tam uyumlu{" "}
                <strong>mimari avize</strong> üretimi hem görsel denge hem de
                doğru ışık dağılımı sağlar.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                İstanbul Sefaköy ve İstoç showroomlarımızdan yürüttüğümüz{" "}
                <strong>aydınlatma proje</strong> hizmetlerimizde; gerçek
                dokulu ve kristal cam işçiliği, hassas CNC işlenmiş alüminyum ve
                metal gövdeler, CRI 90+ yüksek renk doğruluğuna sahip LED
                modüller ile uzun yıllar sorunsuz çalışan güvenli tesisat
                standartlarını bir araya getiriyoruz.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <figure className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-border/60 bg-muted">
                <Image
                  src={STATIC_PAGE_IMAGES[SHOWCASE_IMG_1_KEY].source}
                  overrideSrc={getPageSeoImagePath(SHOWCASE_IMG_1_KEY)}
                  alt={STATIC_PAGE_IMAGES[SHOWCASE_IMG_1_KEY].alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 22vw"
                  className="object-cover"
                />
                <figcaption className="sr-only">
                  {STATIC_PAGE_IMAGES[SHOWCASE_IMG_1_KEY].caption}
                </figcaption>
              </figure>
              <figure className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-border/60 bg-muted mt-6">
                <Image
                  src={STATIC_PAGE_IMAGES[SHOWCASE_IMG_2_KEY].source}
                  overrideSrc={getPageSeoImagePath(SHOWCASE_IMG_2_KEY)}
                  alt={STATIC_PAGE_IMAGES[SHOWCASE_IMG_2_KEY].alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 22vw"
                  className="object-cover"
                />
                <figcaption className="sr-only">
                  {STATIC_PAGE_IMAGES[SHOWCASE_IMG_2_KEY].caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Application Sectors */}
      <section className="w-full py-12 md:py-16 bg-muted/35 border-y border-border/60">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Uygulama Alanları
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2">
              Mekan Türüne Göre Özel Tasarım Avize ve Aydınlatma Proje Çözümlerimiz
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
              Her mekanın tavan yüksekliği, günlük çalışma süresi ve ışık
              senaryosu farklıdır. Konut ve ticari projelerde uzmanlaştığımız
              altı ana uygulama alanı:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SECTORS.map((sector) => {
              const Icon = sector.icon;
              return (
                <div
                  key={sector.code}
                  className="flex flex-col rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-sm hover:border-primary/40 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-black tracking-widest text-muted-foreground/70">
                      {sector.code}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2.5 leading-snug">
                    {sector.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                    {sector.description}
                  </p>
                  <ul className="space-y-1.5 mb-6 mt-auto">
                    {sector.specs.map((spec) => (
                      <li
                        key={spec}
                        className="text-xs font-medium text-foreground/90 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    {sector.href.startsWith("#") ? (
                      <a
                        href={sector.href}
                        className="text-primary hover:underline inline-flex items-center gap-1"
                      >
                        {sector.linkLabel} <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <Link
                        href={sector.href}
                        className="text-primary hover:underline inline-flex items-center gap-1"
                      >
                        {sector.linkLabel} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    <Link
                      href={sector.guideHref}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {sector.guideLabel}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Live Supabase Architectural & Custom Project Showcase */}
      {showcaseProducts.length > 0 && (
        <section className="w-full py-14 md:py-20">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Seçili Proje &amp; Mimari Koleksiyon
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2">
                  Özel Ölçüye Uyarlanabilen Mimari Avize Modellerimiz
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-2">
                  Aşağıdaki tasarımlarımız mevcut ölçülerinde sipariş verilebilir
                  veya projenizin tavan yüksekliği, çapı ve renk tonuna göre özel
                  ölçüde yeniden imal edilebilir.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/kategori/proje-aydinlatma-urunleri"
                  className={buttonVariants({
                    variant: "default",
                    className: "rounded-full font-bold",
                  })}
                >
                  Tüm Proje Ürünleri <ArrowRight className="w-4 h-4 ml-1.5" />
                </Link>
                <Link
                  href="/collections/merdiven-galeri-avizeleri"
                  className={buttonVariants({
                    variant: "outline",
                    className: "rounded-full font-semibold",
                  })}
                >
                  Galeri Avizeleri
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-10">
              {showcaseProducts.map((product: any) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  activeCampaign={activeCampaign}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Bespoke 5-Step Manufacturing Process */}
      <section className="w-full py-14 md:py-20 bg-muted/35 border-y border-border/60">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Konseptten Tavana Süreç
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2">
              5 Adımda Özel İmalat Avize ve Aydınlatma Proje Sürecimiz
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
              İç mimarlar, müteahhitler ve bireysel villa sahipleri için şeffaf,
              ölçülebilir ve teknik kontrollü bir özel üretim iş akışı
              yürütüyoruz.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-border bg-card p-6 flex flex-col shadow-sm"
              >
                <span className="text-3xl font-black text-primary/25 leading-none mb-4">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-foreground mb-2.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Architectural Sizing Table & Engineering Standards */}
      <section className="w-full py-14 md:py-20">
        <div className="container mx-auto px-4 space-y-14">
          <div>
            <div className="max-w-3xl mb-8">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Teknik Ölçü Referansı
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2">
                Tavan Yüksekliği ve Mekan Türüne Göre Mimari Avize Ölçü Tablosu
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
                Özel tasarım avize planlarken mekanın hacmine uygun çap, sarkma
                boyu ve ışık sıcaklığını belirlemek için kullandığımız temel
                mimari referans aralığı:
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-muted/60 border-b border-border text-xs uppercase tracking-wider text-foreground">
                      <th className="py-4 px-5 font-bold">Mekan / Proje Tipi</th>
                      <th className="py-4 px-5 font-bold">Tavan Yüksekliği</th>
                      <th className="py-4 px-5 font-bold">İdeal Çap / Uzunluk</th>
                      <th className="py-4 px-5 font-bold">Önerilen Sarkma Boyu</th>
                      <th className="py-4 px-5 font-bold">Geçiş Mesafesi</th>
                      <th className="py-4 px-5 font-bold">Işık &amp; Sürücü Standardı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {SIZING_TABLE.map((row) => (
                      <tr
                        key={row.space}
                        className="hover:bg-muted/25 transition-colors"
                      >
                        <td className="py-4 px-5 font-bold text-foreground">
                          {row.space}
                        </td>
                        <td className="py-4 px-5 text-muted-foreground">
                          {row.ceiling}
                        </td>
                        <td className="py-4 px-5 text-foreground font-medium">
                          {row.diameter}
                        </td>
                        <td className="py-4 px-5 text-muted-foreground">
                          {row.drop}
                        </td>
                        <td className="py-4 px-5 text-muted-foreground">
                          {row.clearance}
                        </td>
                        <td className="py-4 px-5 text-primary font-semibold">
                          {row.lightSpec}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Engineering & Material Standards */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Malzeme &amp; Mühendislik Kalitesi
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2">
                  Özel İmalat Avizelerimizde Uyguladığımız Teknik Standartlar
                </h2>
              </div>
              <Link
                href="/blog/kaliteli-avize-nasil-anlasilir-pazaryeri-ucuz-avize-farki"
                className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Kaliteli Avize vs. Ucuz Muadil Karşılaştırması{" "}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {TECHNICAL_STANDARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-border bg-card p-6 shadow-sm"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Dedicated Architectural Project Inquiry & Showroom Contact */}
      <section
        id="proje-teklif"
        className="w-full py-14 md:py-20 bg-muted/40 border-y border-border/60 scroll-mt-24"
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Ücretsiz Proje &amp; Ölçü Danışmanlığı
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2 mb-2">
                Mimari Projeniz İçin Özel Tasarım Avize Teklifi Alın
              </h2>
              <p className="text-sm text-muted-foreground mb-7 leading-relaxed">
                Odanızın veya ticari mekanınızın tavan yüksekliğini, ölçüsünü ve
                beklentinizi paylaşın; proje ekibimiz size özel ölçü, malzeme ve
                fiyat çalışmasını hızlıca iletsin.
              </p>
              <ProjectInquiryForm />
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-5">
                <h3 className="text-lg font-bold text-foreground">
                  İstanbul Sefaköy &amp; İstoç Proje Showroomları
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  İç mimarlar, müteahhitler ve ev sahipleri showroomlarımızda
                  cam dokularını, metal kaplamaları ve ışık renklerini canlı
                  olarak inceleyip proje görüşmesi gerçekleştirebilir.
                </p>

                <div className="space-y-4 pt-2 border-t border-border/60 text-sm">
                  <div className="flex gap-3 items-start">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-foreground">
                        Sefaköy Showroom
                      </p>
                      <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                        Kartaltepe, Belediye Cd. No:3, 34295 Küçükçekmece /
                        İstanbul
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-foreground">
                        İstoç Showroom (Toptan &amp; Proje)
                      </p>
                      <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                        Mahmutbey Mah. İstoç Toptancılar Çarşısı 2421. Sok, 5.
                        Yol Sk. 4. Ada No:131, 34100 Bağcılar / İstanbul
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-center">
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <a
                      href="tel:+905431543457"
                      className="font-bold text-foreground hover:text-primary transition-colors"
                    >
                      +90 543 154 34 57
                    </a>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2.5">
                  <Link
                    href="/contact"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "rounded-full font-semibold",
                    })}
                  >
                    Harita &amp; Yol Tarifi
                  </Link>
                  <Link
                    href="/about"
                    className={buttonVariants({
                      variant: "ghost",
                      size: "sm",
                      className: "rounded-full font-semibold",
                    })}
                  >
                    Hakkımızda
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-foreground">
                  İlgili Teknik Aydınlatma Proje Rehberleri
                </h3>
                <ul className="space-y-3 text-sm">
                  <li>
                    <Link
                      href="/blog/otel-avizesi-ve-otel-lobisi-avize-modelleri"
                      className="text-muted-foreground hover:text-primary font-medium flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Otel Avizesi ve Lobi Aydınlatma Rehberi</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/galeri-boslugu-ve-dubleks-merdiven-avizesi-rehberi"
                      className="text-muted-foreground hover:text-primary font-medium flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Galeri Boşluğu &amp; Dubleks Merdiven Avizesi</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/dugun-salonu-avizesi-ve-balo-salonu-avize-modelleri"
                      className="text-muted-foreground hover:text-primary font-medium flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Düğün &amp; Balo Salonu Avize Modelleri</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/cafe-ve-restoran-avize-modelleri-aydinlatma-rehberi"
                      className="text-muted-foreground hover:text-primary font-medium flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Cafe ve Restoran Aydınlatma Rehberi</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/kaliteli-avize-nasil-anlasilir-pazaryeri-ucuz-avize-farki"
                      className="text-muted-foreground hover:text-primary font-medium flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Kaliteli Avize Nasıl Anlaşılır? (Karşılaştırma)</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 8. FAQ Section (Matches FAQPage JSON-LD 1:1) */}
      <section className="w-full py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Sıkça Sorulan Sorular
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-2">
              Özel Tasarım Avize ve Mimari İmalat Hakkında Merak Edilenler
            </h2>
          </div>

          <div className="bg-card border border-border rounded-3xl p-6 sm:p-10 shadow-sm">
            <Accordion className="w-full space-y-2">
              {PROJECT_FAQS.map((faq, idx) => (
                <AccordionItem
                  key={idx}
                  value={`project-faq-${idx}`}
                  className="border-b border-border/60 last:border-b-0"
                >
                  <AccordionTrigger className="text-left font-bold text-base sm:text-lg text-foreground py-5 hover:no-underline hover:text-primary transition-colors">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm sm:text-base leading-relaxed pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </div>
  );
}
