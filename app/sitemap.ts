import { MetadataRoute } from "next";
import { publicSupabase } from "@/lib/services/public-data";

const URL_LIMIT = 50000;
const BASE_URL = "https://www.yucelavize.com";

export async function generateSitemaps() {
  const supabase = publicSupabase;
  
  // Calculate how many sitemap chunks we need based on total products
  const { count: productCount } = await supabase
    .from("products")
    .select("*", { count: 'exact', head: true });

  const totalProducts = productCount || 0;
  const productChunks = Math.ceil(totalProducts / URL_LIMIT) || 1;

  const sitemaps = [];
  for (let i = 0; i < productChunks; i++) {
    sitemaps.push({ id: i.toString() });
  }

  return sitemaps;
}

export default async function sitemap(props: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  const id = parseInt(await props.id, 10);
  const supabase = publicSupabase;

  const start = id * URL_LIMIT;
  const end = start + URL_LIMIT - 1;

  const { data: products } = await supabase
    .from("products")
    .select("slug, updated_at, images, category:categories(slug)")
    .range(start, end);

  const productUrls = (products || []).map((product) => {
    const categorySlug = product.category
      ? Array.isArray(product.category)
        ? (product.category as any)[0]?.slug
        : (product.category as any).slug
      : "kategorisiz";

    return {
      url: `${BASE_URL}/kategori/${categorySlug}/${product.slug}`,
      lastModified: new Date(product.updated_at || Date.now()),
      changeFrequency: "daily" as const,
      priority: 0.8,
      ...(product.images && product.images[0] ? { images: [product.images[0]] } : {})
    };
  });

  // Only add static routes and categories/collections to the first sitemap (id = 0)
  if (id === 0) {
    const { data: categories } = await supabase
      .from("categories")
      .select("slug, created_at, image_url");

    const { data: collections } = await supabase
      .from("collections")
      .select("slug, updated_at, image_url")
      .eq("is_active", true);

    const { data: blogs } = await supabase
      .from("blog_posts")
      .select("slug, updated_at, cover_image_url")
      .eq("is_published", true);

    const categoryUrls = (categories || []).map((category) => ({
      url: `${BASE_URL}/kategori/${category.slug}`,
      ...(category.created_at ? { lastModified: new Date(category.created_at) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      ...(category.image_url ? { images: [category.image_url] } : {})
    }));

    const collectionUrls = (collections || []).map((collection) => ({
      url: `${BASE_URL}/collections/${collection.slug}`,
      lastModified: new Date(collection.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      ...(collection.image_url ? { images: [collection.image_url] } : {})
    }));

    const blogUrls = (blogs || []).map((blog) => ({
      url: `${BASE_URL}/blog/${blog.slug}`,
      lastModified: new Date(blog.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(blog.cover_image_url ? { images: [blog.cover_image_url] } : {})
    }));

    const staticUrls = [
      {
        url: BASE_URL,
        changeFrequency: "daily" as const,
        priority: 1.0,
      },
      {
        url: `${BASE_URL}/ozel-tasarim-avize`,
        changeFrequency: "weekly" as const,
        priority: 0.95,
        images: [
          "https://jzqhcopfzejewhqjaisp.supabase.co/storage/v1/object/public/product-images/-zel-tasar-m-elale-model-ye-il-galeri-bo-lu-u-avize-1334-1786969961334-8yl3x8.webp",
        ],
      },
      {
        url: `${BASE_URL}/products`,
        changeFrequency: "daily" as const,
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/kategori`,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/collections`,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/blog`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      },
      {
        url: `${BASE_URL}/about`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
      {
        url: `${BASE_URL}/contact`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
      {
        url: `${BASE_URL}/faq`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
      {
        url: `${BASE_URL}/siparis-takip`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      },
      {
        url: `${BASE_URL}/privacy-policy`,
        changeFrequency: "yearly" as const,
        priority: 0.3,
      },
      {
        url: `${BASE_URL}/terms-of-service`,
        changeFrequency: "yearly" as const,
        priority: 0.3,
      },
      {
        url: `${BASE_URL}/refund-policy`,
        changeFrequency: "yearly" as const,
        priority: 0.3,
      },
      {
        url: `${BASE_URL}/shipping-policy`,
        changeFrequency: "yearly" as const,
        priority: 0.3,
      },
      {
        url: `${BASE_URL}/legal-notice`,
        changeFrequency: "yearly" as const,
        priority: 0.3,
      }
    ];

    return [
      ...staticUrls,
      ...categoryUrls,
      ...collectionUrls,
      ...blogUrls,
      ...productUrls,
    ];
  }

  // If id > 0, just return the products for that chunk
  return productUrls;
}

