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

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: category } = await supabase
    .from("categories")
    .select("name")
    .eq("slug", slug)
    .single();

  if (!category) {
    return { title: "Kategori Bulunamadı" };
  }

  const title = `${category.name} | Yücel Avize`;
  const description = `${category.name} kategorisindeki en şık ürünleri keşfedin.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: `https://www.yucelavize.com/kategori/${slug}`,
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
        description={`${category.name} kategorisindeki ürünler`}
        url={`https://www.yucelavize.com/kategori/${slug}`}
        imageUrl={category.image_url}
        products={safeProducts.map(p => ({
          name: p.name,
          url: `https://www.yucelavize.com/kategori/${slug}/${p.slug}`
        }))}
      />

      <PageHero
        title={category.name}
        description={`${category.name} kategorimize ait ürünler`}
        imageUrl={category.image_url}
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
          </div>
        </div>
      </div>
    </div>
  );
}
