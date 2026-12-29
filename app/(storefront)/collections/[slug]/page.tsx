import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/storefront/product-card";
import { PageHero } from "@/components/storefront/page-hero";
import { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { CollectionJsonLd } from "@/components/seo/collection-jsonld";
import { publicSupabase, getCachedActiveCampaign } from "@/lib/services/public-data";
import {
  getCollectionSeoImage,
  getPageSeoImageUrl,
  getProductSeoImage,
} from "@/lib/seo-images";

export const revalidate = 3600;

const COLLECTION_META: Record<
  string,
  {
    title: string;
    description: string;
    seoHeading: string;
    seoBody: string;
    guideHref: string;
    guideLabel: string;
  }
> = {
  "yemek-masasi-avizeleri": {
    title: "Yemek Masası Üstü Sarkıt Avize Modelleri | Yücel Avize",
    description:
      "Yemek masası üstü sıralı LED, dokulu cam ve gold sarkıt avize modelleri. Masa boyuna uygun modern tasarımlar tüm Türkiye'ye ücretsiz kargo ile Yücel Avize'de.",
    seoHeading: "Yemek Masası Üstü Avize Seçimi ve İdeal Asma Yüksekliği",
    seoBody:
      "Yemek masası avizesi seçerken avize uzunluğunun masa boyunun yaklaşık yarısı ile üçte ikisi arasında olması dengeli bir görünüm sağlar. Masa yüzeyinden 75–85 cm yükseklikte konumlandırılan sıralı LED ve dokulu cam sarkıt avizeler gözü almadan masayı homojen biçimde aydınlatır.",
    guideHref: "/blog/yemek-masasi-avize-modelleri-ve-asma-yuksekligi",
    guideLabel: "Yemek Masası Avize ve Ölçü Rehberi",
  },
  "salon-avizeleri": {
    title: "2027 Salon Avize Modelleri: Modern & Gold | Yücel Avize",
    description:
      "Salonunuza zarafet katan 2027 modern gold, kristal dokulu cam ve çember LED salon avize modelleri. Sefaköy & İstoç showroom güvencesi ve ücretsiz kargo.",
    seoHeading: "Modern Salon Avize Modelleri ile Mekanın Odak Noktasını Belirleyin",
    seoBody:
      "Salon avize modelleri seçilirken oda metrekaresi ve tavan yüksekliği birlikte değerlendirilmelidir. Geniş salonlarda çoklu sarkıt ve yuvarlak gold tasarımlar, alçak tavanlı salonlarda ise LED ve kısa gövdeli modern avizeler ferah bir atmosfer sunar.",
    guideHref: "/blog/salon-avize-modelleri-2027-modern-gold-kristal",
    guideLabel: "2027 Salon Avize Modelleri Rehberi",
  },
  "yatak-odasi-avizeleri": {
    title: "Yatak Odası Avize ve Başucu Sarkıt Modelleri | Yücel Avize",
    description:
      "Yatak odasında göz yormayan, sıcak ve huzurlu bir atmosfer için modern yatak odası avizeleri, komodin üstü sarkıtlar ve şık duvar aplikleri ücretsiz kargo ile.",
    seoHeading: "Yatak Odası İçin Göz Yormayan Sıcak Aydınlatma Seçenekleri",
    seoBody:
      "Yatak odası avizelerinde 2700K–3000K gün ışığı tonları dinlendirici bir ambiyans oluşturur. Tavan avizesini komodin üstü tekli sarkıt veya duvar aplikleriyle destekleyerek hem okuma ışığı hem de katmanlı dekorasyon elde edebilirsiniz.",
    guideHref: "/blog/yatak-odasi-avize-ve-aplik-modelleri-aydinlatma-fikirleri",
    guideLabel: "Yatak Odası Avize ve Aplik Fikirleri",
  },
};

export async function generateStaticParams() {
  const { data: collections } = await publicSupabase
    .from("collections")
    .select("slug")
    .eq("is_active", true);

  return (collections || []).map((c) => ({ slug: c.slug }));
}

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = publicSupabase;
  const { data: collection } = await supabase
    .from("collections")
    .select("name, description, image_url")
    .eq("slug", slug)
    .single();

  if (!collection) {
    return { title: "Koleksiyon Bulunamadı" };
  }

  const custom = COLLECTION_META[slug];
  const title = custom?.title || `${collection.name} Modelleri | Yücel Avize`;
  const desc =
    custom?.description ||
    (collection.description && collection.description.length >= 90
      ? collection.description
      : `${collection.name} koleksiyonundaki modern ve lüks avize modellerini ücretsiz kargo avantajıyla Yücel Avize'de keşfedin.`);
  const canonicalUrl = `https://www.yucelavize.com/collections/${slug}`;
  const colSeo = getCollectionSeoImage(slug, collection.name, collection.description);
  const ogImg = collection.image_url
    ? colSeo.url
    : getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");

  return {
    title,
    description: desc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description: desc,
      url: canonicalUrl,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 800,
          alt: colSeo.alt,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [ogImg],
    },
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const supabase = publicSupabase;

  // 1. Fetch collection details
  const { data: collection, error: colError } = await supabase
    .from("collections")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (colError || !collection) {
    notFound();
  }

  const activeCampaign = await getCachedActiveCampaign();

  // 2. Fetch products in this collection
  // Since we have a many-to-many relationship, we need to join collection_products with products
  const { data: collectionProducts, error: prodError } = await supabase
    .from("collection_products")
    .select(`
      product_id,
      product:products (
        id,
        name,
        slug,
        price,
        discounted_price,
        images,
        is_featured,
        category:categories(name, slug)
      )
    `)
    .eq("collection_id", collection.id);

  const products = collectionProducts 
    ? collectionProducts.map((cp) => cp.product).filter(Boolean) 
    : [];

  const collectionSeoImage = getCollectionSeoImage(
    slug,
    collection.name,
    collection.description
  );

  return (
    <div className="w-full">
      <BreadcrumbJsonLd 
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Koleksiyonlar", url: "https://www.yucelavize.com/collections" },
          { name: collection.name, url: `https://www.yucelavize.com/collections/${slug}` }
        ]} 
      />
      <CollectionJsonLd
        name={collection.name}
        description={COLLECTION_META[slug]?.description || collection.description || `${collection.name} koleksiyonumuza ait ürünler`}
        url={`https://www.yucelavize.com/collections/${slug}`}
        imageUrl={collection.image_url ? collectionSeoImage.url : undefined}
        imageAlt={collectionSeoImage.alt}
        products={products.map((p: any) => {
          const catSlug = p.category
            ? Array.isArray(p.category)
              ? p.category[0]?.slug
              : p.category.slug
            : "kategorisiz";
          const catName = p.category
            ? Array.isArray(p.category)
              ? p.category[0]?.name
              : p.category.name
            : undefined;
          return {
            name: p.name,
            url: `https://www.yucelavize.com/kategori/${catSlug}/${p.slug}`,
            imageUrl:
              Array.isArray(p.images) && p.images[0]
                ? getProductSeoImage(p, 0, { categoryName: catName }).url
                : undefined,
          };
        })}
      />
      <PageHero
        title={collection.name}
        description={collection.description || `${collection.name} koleksiyonumuza ait ürünler`}
        imageUrl={collection.image_url}
        imageOverrideSrc={collection.image_url ? collectionSeoImage.path : undefined}
        imageAlt={collectionSeoImage.alt}
        breadcrumbs={[
          { label: "Koleksiyonlar", href: "/collections" },
          { label: collection.name }
        ]}
      />

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Main Content Area */}
          <div className="flex-1 w-full max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">
                Koleksiyondaki Ürünler <span className="text-muted-foreground text-sm font-normal">({products.length})</span>
              </h2>
            </div>
            
            {products.length === 0 ? (
              <div className="text-center py-20 bg-muted/30 rounded-3xl border border-border/50">
                <p className="text-muted-foreground text-lg">Bu koleksiyonda henüz ürün bulunmuyor.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} activeCampaign={activeCampaign} />
                ))}
              </div>
            )}

            {COLLECTION_META[slug] && (
              <section className="mt-16 pt-10 border-t border-border/60 max-w-4xl space-y-3">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  {COLLECTION_META[slug].seoHeading}
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {COLLECTION_META[slug].seoBody}
                </p>
                <p className="text-sm text-muted-foreground">
                  Detaylı seçim ipuçları için{" "}
                  <Link
                    href={COLLECTION_META[slug].guideHref}
                    className="text-primary font-semibold hover:underline"
                  >
                    {COLLECTION_META[slug].guideLabel}
                  </Link>{" "}
                  yazımıza göz atabilir veya{" "}
                  <Link
                    href="/contact"
                    className="text-primary font-semibold hover:underline"
                  >
                    Sefaköy &amp; İstoç showroomlarımızdan
                  </Link>{" "}
                  destek alabilirsiniz.
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
