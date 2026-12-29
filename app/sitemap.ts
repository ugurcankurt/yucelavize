import { MetadataRoute } from "next";
import { publicSupabase } from "@/lib/services/public-data";
import {
  extractInlineImagesFromHtml,
  getBlogCoverSeoImage,
  getCategorySeoImage,
  getCollectionSeoImage,
  getPageSeoImageUrl,
  getProductSeoImage,
  getVitrinSeoImage,
} from "@/lib/seo-images";

const URL_LIMIT = 50000;
const BASE_URL = "https://www.yucelavize.com";

export async function generateSitemaps() {
  const supabase = publicSupabase;

  const { count: productCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true });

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
    .select("name, slug, updated_at, images, category:categories(name, slug)")
    .range(start, end);

  const productUrls = (products || []).map((product) => {
    const categoryObj = product.category
      ? Array.isArray(product.category)
        ? (product.category as any)[0]
        : (product.category as any)
      : null;
    const categorySlug = categoryObj?.slug || "kategorisiz";
    const categoryName = categoryObj?.name;

    const seoImages = Array.isArray(product.images)
      ? product.images
          .filter(Boolean)
          .map((_, idx) => getProductSeoImage(product, idx, { categoryName }).url)
      : [];

    return {
      url: `${BASE_URL}/kategori/${categorySlug}/${product.slug}`,
      lastModified: new Date(product.updated_at || Date.now()),
      changeFrequency: "daily" as const,
      priority: 0.8,
      ...(seoImages.length > 0 ? { images: seoImages } : {}),
    };
  });

  if (id === 0) {
    const [
      { data: categories },
      { data: collections },
      { data: blogs },
      { data: slides },
      { data: banners },
    ] = await Promise.all([
      supabase.from("categories").select("name, slug, created_at, image_url"),
      supabase
        .from("collections")
        .select("name, slug, description, updated_at, image_url")
        .eq("is_active", true),
      supabase
        .from("blog_posts")
        .select("title, slug, updated_at, cover_image_url, content")
        .eq("is_published", true),
      supabase
        .from("hero_slides")
        .select("title, subtitle, image_url")
        .eq("is_active", true),
      supabase
        .from("home_banners")
        .select("title, pre_title, subtitle, image_url")
        .eq("is_active", true),
    ]);

    const categoryUrls = (categories || []).map((category) => ({
      url: `${BASE_URL}/kategori/${category.slug}`,
      ...(category.created_at
        ? { lastModified: new Date(category.created_at) }
        : {}),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      ...(category.image_url
        ? { images: [getCategorySeoImage(category.slug, category.name).url] }
        : {}),
    }));

    const collectionUrls = (collections || []).map((collection) => ({
      url: `${BASE_URL}/collections/${collection.slug}`,
      lastModified: new Date(collection.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      ...(collection.image_url
        ? {
            images: [
              getCollectionSeoImage(
                collection.slug,
                collection.name,
                collection.description
              ).url,
            ],
          }
        : {}),
    }));

    const blogUrls = (blogs || []).map((blog) => {
      const imageSet = new Set<string>();
      if (blog.cover_image_url) {
        imageSet.add(getBlogCoverSeoImage(blog.slug, blog.title).url);
      }
      for (const inlineImg of extractInlineImagesFromHtml(blog.content)) {
        imageSet.add(inlineImg.src);
      }
      const allBlogImages = Array.from(imageSet);

      return {
        url: `${BASE_URL}/blog/${blog.slug}`,
        lastModified: new Date(blog.updated_at || Date.now()),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...(allBlogImages.length > 0 ? { images: allBlogImages } : {}),
      };
    });

    const homeImages = Array.from(
      new Set([
        ...(slides || [])
          .filter((s) => s.image_url)
          .map((s) => getVitrinSeoImage(s.title, s.subtitle).url),
        ...(banners || [])
          .filter((b) => b.image_url)
          .map((b) => getVitrinSeoImage(b.title, b.pre_title || b.subtitle).url),
        getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp"),
      ])
    );

    const staticUrls = [
      {
        url: BASE_URL,
        changeFrequency: "daily" as const,
        priority: 1.0,
        images: homeImages,
      },
      {
        url: `${BASE_URL}/ozel-tasarim-avize`,
        changeFrequency: "weekly" as const,
        priority: 0.95,
        images: [
          getPageSeoImageUrl("ozel-tasarim-mimari-galeri-boslugu-avizesi.webp"),
          getPageSeoImageUrl("yuksek-tavan-bakir-bronz-yaprakli-mimari-avize.webp"),
          getPageSeoImageUrl(
            "otel-balo-salonu-dokulu-cam-diskli-5-katli-mimari-avize.webp"
          ),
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
        images: (categories || [])
          .filter((c) => c.image_url)
          .map((c) => getCategorySeoImage(c.slug, c.name).url),
      },
      {
        url: `${BASE_URL}/collections`,
        changeFrequency: "weekly" as const,
        priority: 0.9,
        images: (collections || [])
          .filter((c) => c.image_url)
          .map((c) => getCollectionSeoImage(c.slug, c.name, c.description).url),
      },
      {
        url: `${BASE_URL}/blog`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: (blogs || [])
          .filter((b) => b.cover_image_url)
          .map((b) => getBlogCoverSeoImage(b.slug, b.title).url),
      },
      {
        url: `${BASE_URL}/about`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
        images: [
          getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp"),
        ],
      },
      {
        url: `${BASE_URL}/contact`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
        images: [
          getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp"),
        ],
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
      },
    ];

    return [
      ...staticUrls,
      ...categoryUrls,
      ...collectionUrls,
      ...blogUrls,
      ...productUrls,
    ];
  }

  return productUrls;
}
