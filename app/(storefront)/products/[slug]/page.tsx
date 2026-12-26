import { publicSupabase } from "@/lib/services/public-data";
import { notFound, permanentRedirect } from "next/navigation";

export async function generateStaticParams() {
  const { data: products } = await publicSupabase
    .from("products")
    .select("slug");
  
  if (!products) return [];
  return products.map((product) => ({ slug: product.slug }));
}

export default async function RedirectOldProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [resolvedParams, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const supabase = publicSupabase;

  const { data: product } = await supabase
    .from("products")
    .select("slug, category:categories(slug)")
    .eq("slug", resolvedParams.slug)
    .single();

  if (!product) {
    notFound();
  }

  const categorySlug = product.category
    ? Array.isArray(product.category)
      ? (product.category as any)[0]?.slug
      : (product.category as any).slug
    : "kategorisiz";

  const variationParam =
    typeof resolvedSearchParams.variation === "string"
      ? resolvedSearchParams.variation
      : typeof resolvedSearchParams.color === "string"
        ? resolvedSearchParams.color
        : null;

  const targetUrl = variationParam
    ? `/kategori/${categorySlug}/${product.slug}?variation=${encodeURIComponent(variationParam)}`
    : `/kategori/${categorySlug}/${product.slug}`;

  // SEO 301 Permanent Redirect to programmatic SEO URL
  permanentRedirect(targetUrl);
}
