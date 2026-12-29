import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductsFilter } from "@/components/storefront/products-filter";
import { StorefrontPagination } from "@/components/storefront/storefront-pagination";
import { PageHero } from "@/components/storefront/page-hero";
import { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { CollectionJsonLd } from "@/components/seo/collection-jsonld";
import { getCachedActiveCampaign } from "@/lib/services/public-data";
import Link from "next/link";
import {
  getCategorySeoImage,
  getPageSeoImageUrl,
  getProductSeoImage,
} from "@/lib/seo-images";

const CATEGORY_META: Record<string, { title: string; description: string }> = {
  sarkit: {
    title: "Sarkıt Avize Modelleri ve Fiyatları | Yücel Avize",
    description:
      "Salon, yemek masası ve mutfak adaları için modern gold, siyah LED ve dokulu cam sarkıt avize modelleri. Tüm Türkiye'ye ücretsiz kargo ile Yücel Avize'de.",
  },
  aplik: {
    title: "Modern Duvar Aplik Modelleri | Yücel Avize",
    description:
      "Yatak odası başucu, salon duvarları ve koridorlar için modern gold, siyah ve kristal cam duvar aplik modelleri. Ücretsiz kargo avantajıyla inceleyin.",
  },
  plafonyer: {
    title: "Plafonyer Avize Modelleri (Alçak Tavan) | Yücel Avize",
    description:
      "Alçak tavanlı salon, yatak odası, mutfak ve antreler için ferah ve şık modern LED plafonyer avize modelleri. Ücretsiz kargo ile hemen keşfedin.",
  },
  lambader: {
    title: "Modern Lambader Modelleri ve Fiyatları | Yücel Avize",
    description:
      "Salon ve okuma köşelerine sıcak atmosfer katan modern metal ve cam detaylı lambader modelleri. İstanbul showroom güvencesi ve ücretsiz kargo ile sipariş verin.",
  },
  "proje-aydinlatma-urunleri": {
    title: "Proje Aydınlatma & Galeri Boşluğu Avizeleri | Yücel Avize",
    description:
      "Villa, dubleks galeri boşluğu, otel ve restoranlar için özel ölçü şelale ve dikdörtgen proje aydınlatma avizeleri. İstoç ve Sefaköy showroom desteğiyle.",
  },
};

const CATEGORY_SEO_TEXT: Record<string, { heading: string; body: string }> = {
  sarkit: {
    heading: "2027 Sarkıt Avize Modelleri ve Modern Tasarımlar",
    body: "Sarkıt avize modelleri; salon, yemek masası ve mutfak adalarında mekanın odak noktasını belirleyen modern aydınlatma çözümleridir. Yücel Avize koleksiyonunda yer alan gold dokulu cam, mat siyah LED ve çoklu sıralı sarkıt avizeler ayarlanabilir kablo boylarıyla farklı tavan yüksekliklerine kolayca uyum sağlar.",
  },
  aplik: {
    heading: "Modern Duvar Aplik Modelleri ile Katmanlı Aydınlatma",
    body: "Duvar aplikleri; yatak odası başucu, salon duvarları ve koridorlarda göz yormayan sıcak bir ambiyans oluşturur. Fırçalanmış gold, kristal dokulu cam ve mat siyah küre başlıklı 2027 aplik modelleriyle tavan avizenizle uyumlu bir ışık katmanı oluşturabilirsiniz.",
  },
  plafonyer: {
    heading: "Alçak Tavanlar İçin Şık Plafonyer Avize Modelleri",
    body: "Plafonyer avize modelleri, tavana yakın yapısıyla özellikle alçak tavanlı salon, yatak odası, mutfak ve antrelerde alanı daraltmadan yüksek ışık verimi sunar. Modern LED ve cam detaylı plafonyer tasarımlarıyla ferah mekanlar yaratabilirsiniz.",
  },
  lambader: {
    heading: "Salon ve Okuma Köşeleri İçin Modern Lambader Modelleri",
    body: "Lambader modelleri, koltuk yanlarında ve dinlenme köşelerinde sıcak destek ışığı sağlayarak evinize otel konforu katar. Yücel Avize'nin zarif metal ve cam detaylı lambader seçenekleriyle dekorasyonunuzu tamamlayın.",
  },
  "proje-aydinlatma-urunleri": {
    heading: "Galeri Boşluğu, Villa ve Otel Proje Aydınlatma Avizeleri",
    body: "Yüksek tavanlı villalar, dubleks merdiven boşlukları, restoran ve otel lobileri için özel ölçü üretilen şelale ve dikdörtgen proje avize modelleriyle mimari mekanlara imza dokunuşu katıyoruz.",
  },
};

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: category } = await supabase
    .from("categories")
    .select("name, image_url")
    .eq("slug", slug)
    .single();

  if (!category) {
    return { title: "Kategori Bulunamadı" };
  }

  const customMeta = CATEGORY_META[slug];
  const title = customMeta?.title || `${category.name} Modelleri ve Fiyatları | Yücel Avize`;
  const description =
    customMeta?.description ||
    `${category.name} kategorisindeki modern ve lüks avize modellerini ücretsiz kargo avantajıyla Yücel Avize'de inceleyin.`;
  const canonicalUrl = `https://www.yucelavize.com/kategori/${slug}`;
  const catSeo = getCategorySeoImage(slug, category.name);
  const ogImg = category.image_url
    ? catSeo.url
    : getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 800,
          alt: catSeo.alt,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
    alternates: {
      canonical: canonicalUrl,
    }
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();

  // 1. Fetch category details
  const { data: category, error: catError } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .single();

  if (catError || !category) {
    notFound();
  }

  const activeCampaign = await getCachedActiveCampaign();

  const PAGE_SIZE = 24;
  const currentPage = Math.max(1, Number(resolvedSearchParams.page) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // 2. Fetch products in this category with filters & pagination
  let query = supabase
    .from("products")
    .select(
      `
      id,
      name,
      slug,
      price,
      discounted_price,
      images,
      stock,
      is_featured,
      category:categories(name, slug),
      reviews(rating, status)
    `,
      { count: "exact" }
    )
    .eq("category_id", category.id);

  if (resolvedSearchParams.min_price) {
    query = query.gte("price", Number(resolvedSearchParams.min_price));
  }
  if (resolvedSearchParams.max_price) {
    query = query.lte("price", Number(resolvedSearchParams.max_price));
  }
  if (resolvedSearchParams.in_stock === "true") {
    query = query.gt("stock", 0);
  }
  if (resolvedSearchParams.discounted === "true") {
    query = query.not("discounted_price", "is", null);
  }

  const sort = resolvedSearchParams.sort as string;
  if (sort === "price-asc") {
    query = query.order("price", { ascending: true });
  } else if (sort === "price-desc") {
    query = query.order("price", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data: products, count } = await query.range(from, to);

  const safeProducts = products || [];
  const totalCount = count || safeProducts.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const categorySeoImage = getCategorySeoImage(slug, category.name);

  return (
    <div className="w-full">
      <BreadcrumbJsonLd 
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Kategoriler", url: "https://www.yucelavize.com/kategori" },
          { name: category.name, url: `https://www.yucelavize.com/kategori/${slug}` }
        ]} 
      />
      <CollectionJsonLd
        name={category.name}
        description={CATEGORY_META[slug]?.description || `${category.name} kategorisindeki ürünler`}
        url={`https://www.yucelavize.com/kategori/${slug}`}
        imageUrl={category.image_url ? categorySeoImage.url : undefined}
        imageAlt={categorySeoImage.alt}
        products={safeProducts.map((p: any) => ({
          name: p.name,
          url: `https://www.yucelavize.com/kategori/${slug}/${p.slug}`,
          imageUrl:
            Array.isArray(p.images) && p.images[0]
              ? getProductSeoImage(p, 0, { categoryName: category.name }).url
              : undefined,
        }))}
      />

      <PageHero
        title={category.name}
        description={`${category.name} kategorimize ait ürünler`}
        imageUrl={category.image_url}
        imageOverrideSrc={category.image_url ? categorySeoImage.path : undefined}
        imageAlt={categorySeoImage.alt}
        breadcrumbs={[
          { label: "Kategoriler", href: "/kategori" },
          { label: category.name }
        ]}
      />

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Main Content Area */}
          <div className="flex-1 w-full max-w-7xl mx-auto">
            <ProductsFilter count={totalCount} />
            
            {safeProducts.length === 0 ? (
              <div className="text-center py-20 bg-muted/30 rounded-3xl border border-border/50">
                <p className="text-muted-foreground text-lg">Seçili kriterlere uygun ürün bulunamadı.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {safeProducts.map((product: any, index: number) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={index < 8}
                      activeCampaign={activeCampaign}
                    />
                  ))}
                </div>
                <StorefrontPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  basePath={`/kategori/${slug}`}
                  searchParams={resolvedSearchParams}
                />
              </>
            )}

            {/* Category SEO Content Block */}
            <section className="mt-16 pt-10 border-t border-border/60 max-w-4xl space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                {CATEGORY_SEO_TEXT[slug]?.heading || `${category.name} Modelleri 2027 — Yücel Avize`}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {CATEGORY_SEO_TEXT[slug]?.body ||
                  `${category.name} kategorisindeki modern ve lüks 2027 avize modellerini ücretsiz kargo avantajıyla Yücel Avize'de inceleyebilirsiniz.`}
              </p>
              {slug === "proje-aydinlatma-urunleri" ? (
                <p className="text-sm text-muted-foreground">
                  Ölçüye özel üretim ve mimari danışmanlık için{" "}
                  <Link
                    href="/ozel-tasarim-avize"
                    className="text-primary font-semibold hover:underline"
                  >
                    özel tasarım avize ve mimari aydınlatma proje sayfamızı
                  </Link>{" "}
                  inceleyebilir; sektörel teknik detaylar için{" "}
                  <Link
                    href="/blog/otel-avizesi-ve-otel-lobisi-avize-modelleri"
                    className="text-primary font-semibold hover:underline"
                  >
                    Otel Avizesi Rehberi
                  </Link>
                  ,{" "}
                  <Link
                    href="/blog/dugun-salonu-avizesi-ve-balo-salonu-avize-modelleri"
                    className="text-primary font-semibold hover:underline"
                  >
                    Düğün Salonu Avizesi Rehberi
                  </Link>{" "}
                  ve{" "}
                  <Link
                    href="/blog/cafe-ve-restoran-avize-modelleri-aydinlatma-rehberi"
                    className="text-primary font-semibold hover:underline"
                  >
                    Cafe ve Restoran Avize Modelleri
                  </Link>{" "}
                  yazılarımıza göz atabilir veya{" "}
                  <Link
                    href="/"
                    className="text-primary font-semibold hover:underline"
                  >
                    Yücel Avize 2027 avize modelleri
                  </Link>{" "}
                  ana sayfamızı inceleyebilirsiniz.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Doğru ölçü ve stil seçimi için{" "}
                  <Link
                    href="/blog/2027-avize-modelleri-yeni-sezon-trendleri"
                    className="text-primary font-semibold hover:underline"
                  >
                    2027 Avize Modelleri
                  </Link>{" "}
                  ve{" "}
                  <Link
                    href="/blog/avize-modelleri-rehberi-dogru-avize-secimi"
                    className="text-primary font-semibold hover:underline"
                  >
                    Avize Seçim Rehberi
                  </Link>{" "}
                  yazılarımıza göz atabilir, tüm koleksiyon için{" "}
                  <Link
                    href="/"
                    className="text-primary font-semibold hover:underline"
                  >
                    Yücel Avize ana sayfamızı
                  </Link>{" "}
                  ziyaret edebilirsiniz.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
