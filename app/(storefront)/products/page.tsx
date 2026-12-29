import { publicSupabase } from "@/lib/services/public-data";
import Image from "next/image";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductsFilter } from "@/components/storefront/products-filter";
import { StorefrontPagination } from "@/components/storefront/storefront-pagination";
import { PageHero } from "@/components/storefront/page-hero";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";

import { Metadata, ResolvingMetadata } from "next";
import {
  getCategorySeoImage,
  getPageSeoImageUrl,
  getProductSeoImage,
} from "@/lib/seo-images";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export async function generateMetadata(
  { searchParams }: { searchParams: SearchParams },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const categorySlug = resolvedSearchParams.category as string | undefined;

  let title = "Tüm Avize ve Aydınlatma Modelleri | Yücel Avize";
  let description =
    "Modern sarkıt, salon, yemek masası, LED, aplik ve proje avize modellerini ücretsiz kargo ve İstanbul showroom güvencesiyle Yücel Avize'de inceleyin.";

  if (categorySlug) {
    const supabase = publicSupabase;
    const { data: cat } = await supabase
      .from("categories")
      .select("name, description")
      .eq("slug", categorySlug)
      .single();

    if (cat) {
      title = `${cat.name} | Yücel Avize`;
      description = cat.description || `${cat.name} kategorisindeki özel koleksiyonumuzu keşfedin.`;
    }
  }

  const canonicalUrl = categorySlug
    ? `https://www.yucelavize.com/kategori/${categorySlug}`
    : `https://www.yucelavize.com/products`;
  const ogImg = getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");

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
          height: 630,
          alt: `${title} — Modern Salon, Yemek Masası ve LED Avize Modelleri`,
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
    },
  };
}
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const supabase = publicSupabase;
  let categoryData = null;
  const PAGE_SIZE = 24;
  const currentPage = Math.max(1, Number(resolvedSearchParams.page) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("products")
    .select(
      "id, name, slug, price, discounted_price, images, stock, category:categories!inner(name, slug), reviews(rating, status)",
      { count: "exact" }
    );
  if (
    resolvedSearchParams.search &&
    typeof resolvedSearchParams.search === "string"
  ) {
    const term = resolvedSearchParams.search;
    const { data: matchedCategories } = await supabase
      .from("categories")
      .select("id")
      .ilike("name", `%${term}%`);
      
    const categoryIds = matchedCategories?.map(c => c.id) || [];
    let orQuery = `name.ilike.%${term}%,description.ilike.%${term}%`;
    if (categoryIds.length > 0) {
      orQuery += `,category_id.in.(${categoryIds.join(",")})`;
    }
    
    query = query.or(orQuery);
  }
  if (
    resolvedSearchParams.category &&
    typeof resolvedSearchParams.category === "string"
  ) {
    query = query.eq("category.slug", resolvedSearchParams.category);
    const { data: cat } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", resolvedSearchParams.category)
      .single();
    if (cat) {
      categoryData = cat;
    }
  }
  // Filters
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
  // Sorting
  const sort = resolvedSearchParams.sort as string;
  if (sort === "price-asc") {
    query = query.order("price", { ascending: true });
  } else if (sort === "price-desc") {
    query = query.order("price", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  query = query.range(from, to);
  
  const [productsData, activeCampaignData] = await Promise.all([
    query,
    supabase.from("campaigns").select("*").eq("is_active", true).limit(1).maybeSingle()
  ]);
  
  const products = productsData.data;
  const totalCount = productsData.count || products?.length || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const activeCampaign = activeCampaignData.data;
  const pageTitle = categoryData
    ? categoryData.name
    : resolvedSearchParams.search
      ? `Arama Sonuçları:"${resolvedSearchParams.search}"`
      : "Tüm Ürünler";
  const pageDescription = categoryData
    ? `${categoryData.name} kategorisindeki özel koleksiyonumuzu keşfedin.`
    : "Evinizin ışıltısını ortaya çıkaracak premium aydınlatma koleksiyonumuzu keşfedin.";
  const breadcrumbs = categoryData
    ? [
        { label: "Koleksiyonlar", href: "/kategori" },
        { label: categoryData.name },
      ]
    : resolvedSearchParams.search
      ? [{ label: "Arama Sonuçları" }]
      : [{ label: "Tüm Ürünler" }];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": (products || []).map((product, index) => {
      const catSlug = product.category
        ? Array.isArray(product.category)
          ? (product.category as any)[0]?.slug
          : (product.category as any).slug
        : "kategorisiz";
      const catName = product.category
        ? Array.isArray(product.category)
          ? (product.category as any)[0]?.name
          : (product.category as any).name
        : undefined;
      return {
        "@type": "ListItem",
        "position": from + index + 1,
        "name": product.name,
        "url": `https://www.yucelavize.com/kategori/${catSlug}/${product.slug}`,
        ...(Array.isArray(product.images) && product.images[0]
          ? { "image": getProductSeoImage(product, 0, { categoryName: catName }).url }
          : {})
      };
    })
  };
  const catSeo = categoryData
    ? getCategorySeoImage(categoryData.slug, categoryData.name)
    : null;

  return (
    <div className="w-full bg-background font-sans min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <BreadcrumbJsonLd 
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Tüm Ürünler", url: "https://www.yucelavize.com/products" },
          ...(categoryData ? [{ name: categoryData.name, url: `https://www.yucelavize.com/kategori/${categoryData.slug}` }] : [])
        ]} 
      />
      <PageHero
        title={pageTitle}
        description={pageDescription}
        imageUrl={categoryData?.image_url}
        imageOverrideSrc={categoryData?.image_url && catSeo ? catSeo.path : undefined}
        imageAlt={catSeo?.alt}
        breadcrumbs={breadcrumbs}
      />
      <div className="container mx-auto px-4 py-12">
        <ProductsFilter count={totalCount} />
        {!products || products.length === 0 ? (
          <div className="text-center py-32 bg-muted rounded-[32px] border border-border">
            <p className="text-lg font-medium text-muted-foreground">
              Seçili kriterlere uygun ürün bulunamadı.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-10">
              {products.map((product, index) => (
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
              basePath="/products"
              searchParams={resolvedSearchParams}
            />
          </>
        )}{" "}
      </div>{" "}
    </div>
  );
}
