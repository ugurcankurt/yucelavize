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

  // Preserve all tracking query params (gclid, gbraid, wbraid, fbclid, utm_*)
  // while normalizing legacy `color` param to `variation`.
  const forwardParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (key === "color") continue;
    if (Array.isArray(value)) {
      value.forEach((v) => forwardParams.append(key, v));
    } else if (typeof value === "string") {
      forwardParams.set(key, value);
    }
  }
  if (
    !forwardParams.has("variation") &&
    typeof resolvedSearchParams.color === "string"
  ) {
    forwardParams.set("variation", resolvedSearchParams.color);
  }

  const queryString = forwardParams.toString();
  const targetUrl = queryString
    ? `/kategori/${categorySlug}/${product.slug}?${queryString}`
    : `/kategori/${categorySlug}/${product.slug}`;

  // SEO 301 Permanent Redirect to programmatic SEO URL
  permanentRedirect(targetUrl);
}
