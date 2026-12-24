import {
  publicSupabase,
  getCachedActiveCampaign,
  getCachedNewArrivals,
} from "@/lib/services/public-data";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Clock, List, ArrowRight } from "lucide-react";
import { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductShareButton } from "@/components/storefront/product-share-button";
import { Badge } from "@/components/ui/badge";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { data: posts } = await publicSupabase
    .from("blog_posts")
    .select("slug")
    .eq("is_published", true);

  if (!posts) return [];
  return posts.map((post) => ({ slug: post.slug }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function injectHeadingAnchorsAndExtractToc(html: string) {
  const toc: { id: string; text: string; level: 2 | 3 }[] = [];
  const usedIds = new Set<string>();

  const processedHtml = (html || "").replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, levelStr, attrs, inner) => {
      const plainText = inner.replace(/<[^>]*>?/gm, "").trim();
      if (!plainText) return _match;

      let id = slugifyHeading(plainText) || `bolum-${toc.length + 1}`;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${slugifyHeading(plainText)}-${suffix++}`;
      }
      usedIds.add(id);

      toc.push({
        id,
        text: plainText,
        level: Number(levelStr) as 2 | 3,
      });

      const hasId = /\bid=/.test(attrs);
      const updatedAttrs = hasId ? attrs : `${attrs} id="${id}"`;
      return `<h${levelStr}${updatedAttrs} class="scroll-mt-24">${inner}</h${levelStr}>`;
    }
  );

  return { processedHtml, toc };
}

function estimateReadingMinutes(html: string | null | undefined): number {
  const words = (html || "")
    .replace(/<[^>]*>?/gm, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = publicSupabase;

  const { data: post } = await supabase
    .from("blog_posts")
    .select(
      "title, excerpt, cover_image_url, seo_title, seo_description, published_at, updated_at"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!post) {
    return {
      title: "Blog Yazısı Bulunamadı | Yücel Avize",
    };
  }

  const title = post.seo_title || `${post.title} | Yücel Avize Blog`;
  const description = post.seo_description || post.excerpt || "";
  const canonicalUrl = `https://www.yucelavize.com/blog/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: post.cover_image_url ? [post.cover_image_url] : [],
      type: "article",
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.cover_image_url ? [post.cover_image_url] : [],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const supabase = publicSupabase;

  const { data: post, error } = await supabase
    .from("blog_posts")
    .select("*, category:category_id(name, slug)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !post) {
    notFound();
  }

  const [{ data: relatedPosts }, featuredProducts, activeCampaign] =
    await Promise.all([
      supabase
        .from("blog_posts")
        .select("id, title, slug, excerpt, cover_image_url, published_at")
        .eq("is_published", true)
        .neq("id", post.id)
        .order("published_at", { ascending: false })
        .limit(3),
      getCachedNewArrivals(4),
      getCachedActiveCampaign(),
    ]);

  const canonicalUrl = `https://www.yucelavize.com/blog/${post.slug}`;
  const readMinutes = estimateReadingMinutes(post.content);
  const { processedHtml, toc } = injectHeadingAnchorsAndExtractToc(post.content);
  const category = Array.isArray(post.category)
    ? post.category[0]
    : post.category;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || "",
    image: post.cover_image_url ? [post.cover_image_url] : [],
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Organization",
      name: "Yücel Avize",
      url: "https://www.yucelavize.com/about",
    },
    publisher: {
      "@type": "Organization",
      name: "Yücel Avize",
      logo: {
        "@type": "ImageObject",
        url: "https://www.yucelavize.com/yucel_avize_logo.webp",
      },
    },
  };

  return (
    <div className="bg-background min-h-screen pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Blog", url: "https://www.yucelavize.com/blog" },
          { name: post.title, url: canonicalUrl },
        ]}
      />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link
            href="/blog"
            className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Tüm Yazılara Dön
          </Link>
          <ProductShareButton title={post.title} url={canonicalUrl} />
        </div>

        <article>
          <header className="mb-10 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground mb-4">
              {category?.name && (
                <Link href={`/blog?category=${category.slug}`}>
                  <Badge variant="secondary" className="font-semibold">
                    {category.name}
                  </Badge>
                </Link>
              )}
              <time dateTime={post.published_at}>
                {new Date(post.published_at).toLocaleDateString("tr-TR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-4 h-4" /> {readMinutes} dk okuma
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground mb-6 leading-tight">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {post.excerpt}
              </p>
            )}
          </header>

          {post.cover_image_url && (
            <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden mb-10 shadow-md">
              <Image
                src={post.cover_image_url}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 1200px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          )}

          {/* Auto-generated Table of Contents */}
          {toc.length >= 2 && (
            <nav
              aria-label="İçindekiler"
              className="mb-10 p-5 sm:p-6 rounded-2xl bg-muted/40 border border-border"
            >
              <p className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                <List className="w-4 h-4 text-primary" /> İçindekiler
              </p>
              <ul className="space-y-2 text-sm">
                {toc.map((item) => (
                  <li
                    key={item.id}
                    className={item.level === 3 ? "pl-4" : ""}
                  >
                    <a
                      href={`#${item.id}`}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div
            className="prose prose-lg sm:prose-xl dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl prose-img:shadow-md mx-auto"
            dangerouslySetInnerHTML={{ __html: processedHtml }}
          />
        </article>
      </div>

      {/* Storefront Product CTA */}
      {featuredProducts && featuredProducts.length > 0 && (
        <div className="container mx-auto px-4 mt-16 pt-12 border-t border-border max-w-7xl">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Öne Çıkan Aydınlatma Modelleri
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Eviniz için en yeni Yücel Avize tasarımlarını keşfedin.
              </p>
            </div>
            <Link
              href="/products"
              className="text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Tüm Ürünler <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product: any) => (
              <ProductCard
                key={product.id}
                product={product}
                activeCampaign={activeCampaign}
              />
            ))}
          </div>
        </div>
      )}

      {/* Related Blog Posts */}
      {relatedPosts && relatedPosts.length > 0 && (
        <div className="container mx-auto px-4 mt-16 pt-12 border-t border-border max-w-7xl">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
            Diğer Blog Yazılarımız
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.id}
                href={`/blog/${rel.slug}`}
                className="group flex flex-col bg-card rounded-2xl overflow-hidden border hover:shadow-md transition-all"
              >
                <div className="relative aspect-[16/9] bg-muted overflow-hidden">
                  {rel.cover_image_url ? (
                    <Image
                      src={rel.cover_image_url}
                      alt={rel.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                      Görsel Yok
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <time className="text-xs text-muted-foreground mb-2">
                    {new Date(rel.published_at).toLocaleDateString("tr-TR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                  <h3 className="font-bold text-base line-clamp-2 group-hover:text-primary transition-colors mb-2">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-auto">
                    {rel.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
