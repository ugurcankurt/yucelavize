import { getCachedCategories } from "@/lib/services/public-data";
import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { Metadata } from "next";
import { PageHero } from "@/components/storefront/page-hero";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { getCategorySeoImage, getPageSeoImageUrl } from "@/lib/seo-images";

const KATEGORI_OG_IMAGE = getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");

export const metadata: Metadata = {
  title: "Aydınlatma ve Avize Kategorileri | Yücel Avize",
  description:
    "Sarkıt avize, duvar apliği, plafonyer, lambader ve proje aydınlatma kategorilerini keşfedin. Tüm Türkiye'ye ücretsiz kargo ile Yücel Avize'de.",
  openGraph: {
    title: "Aydınlatma ve Avize Kategorileri | Yücel Avize",
    description:
      "Sarkıt avize, duvar apliği, plafonyer, lambader ve proje aydınlatma kategorilerini keşfedin. Tüm Türkiye'ye ücretsiz kargo ile Yücel Avize'de.",
    url: "https://www.yucelavize.com/kategori",
    type: "website",
    images: [
      {
        url: KATEGORI_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Yücel Avize Sarkıt, Aplik, Plafonyer, Lambader ve Proje Aydınlatma Kategorileri",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aydınlatma ve Avize Kategorileri | Yücel Avize",
    description:
      "Sarkıt avize, duvar apliği, plafonyer, lambader ve proje aydınlatma kategorilerini keşfedin.",
    images: [KATEGORI_OG_IMAGE],
  },
  alternates: {
    canonical: "https://www.yucelavize.com/kategori",
  },
};

export default async function CategoriesPage() {
  const categories = await getCachedCategories();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": (categories || []).map((category, index) => {
      const catSeo = getCategorySeoImage(category.slug, category.name);
      return {
        "@type": "ListItem",
        "position": index + 1,
        "name": category.name,
        "url": `https://www.yucelavize.com/kategori/${category.slug}`,
        ...(category.image_url ? { "image": catSeo.url } : {})
      };
    })
  };

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BreadcrumbJsonLd 
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Tüm Kategoriler", url: "https://www.yucelavize.com/kategori" }
        ]} 
      />
      <PageHero
        title="Tüm Kategoriler"
        description="Evinizin her köşesi için özenle tasarlanmış aydınlatma ve aksesuar kategorilerimizi keşfedin."
        breadcrumbs={[{ label: "Tüm Kategoriler" }]}
      />

      {/* Categories Grid */}
      <div className="container mx-auto px-4 py-12">
        {!categories || categories.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border border-border/50">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Kategori Bulunamadı</h2>
            <p className="text-muted-foreground">Henüz eklenmiş bir kategori bulunmuyor.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => {
              const catSeo = getCategorySeoImage(category.slug, category.name);
              return (
                <Link 
                  key={category.id} 
                  href={`/kategori/${category.slug}`}
                  className="group relative flex flex-col bg-card border border-border/50 rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
                >
                  {/* Image Section */}
                  <div className="relative aspect-square w-full bg-muted overflow-hidden">
                    {category.image_url ? (
                      <Image
                        src={category.image_url}
                        overrideSrc={catSeo.path}
                        alt={catSeo.alt}
                        fill
                        priority={index < 4}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted/50">
                        <Package className="w-12 h-12 text-muted-foreground/30" />
                      </div>
                    )}
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  </div>

                  {/* Content Section */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end">
                    <h2 className="text-xl font-bold text-white mb-1 group-hover:-translate-y-1 transition-transform duration-300">
                      {category.name}
                    </h2>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
