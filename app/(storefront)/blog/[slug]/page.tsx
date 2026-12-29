import {
  publicSupabase,
  getCachedActiveCampaign,
  getCachedNewArrivals,
} from "@/lib/services/public-data";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Clock, List, ArrowRight, Calendar } from "lucide-react";
import { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { PageHero } from "@/components/storefront/page-hero";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductShareButton } from "@/components/storefront/product-share-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildImageObject,
  extractInlineImagesFromHtml,
  getBlogCoverSeoImage,
} from "@/lib/seo-images";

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

function countWords(html: string | null | undefined): number {
  return (html || "")
    .replace(/<[^>]*>?/gm, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function estimateReadingMinutes(html: string | null | undefined): number {
  return Math.max(1, Math.ceil(countWords(html) / 200));
}

function extractFaqItems(html: string): { question: string; answer: string }[] {
  const faqSectionMatch = (html || "").match(
    /<h2[^>]*>[^<]*Sıkça Sorulan Sorular[^<]*<\/h2>([\s\S]*?)(?=<h2\b|$)/i
  );
  if (!faqSectionMatch) return [];

  const items: { question: string; answer: string }[] = [];
  const qaRegex = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = qaRegex.exec(faqSectionMatch[1])) !== null) {
    const question = match[1].replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
    const answer = match[2].replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
    if (question && answer) {
      items.push({ question, answer });
    }
  }
  return items;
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
  const coverSeo = post.cover_image_url
    ? getBlogCoverSeoImage(slug, post.title, post.seo_title)
    : null;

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
      images: coverSeo
        ? [
            {
              url: coverSeo.url,
              width: 1200,
              height: 630,
              alt: coverSeo.alt,
            },
          ]
        : [],
      type: "article",
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: coverSeo ? [coverSeo.url] : [],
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
  const wordCount = countWords(post.content);
  const readMinutes = estimateReadingMinutes(post.content);
  const { processedHtml, toc } = injectHeadingAnchorsAndExtractToc(post.content);
  const faqItems = extractFaqItems(post.content);
  const category = Array.isArray(post.category)
    ? post.category[0]
    : post.category;
  const coverSeo = post.cover_image_url
    ? getBlogCoverSeoImage(post.slug, post.title, post.seo_title)
    : null;
  const inlineImages = extractInlineImagesFromHtml(post.content);

  const schemaImages = [
    ...(coverSeo
      ? [
          buildImageObject({
            url: coverSeo.url,
            name: coverSeo.alt,
            caption: post.excerpt || post.title,
            representativeOfPage: true,
          }),
        ]
      : []),
    ...inlineImages.map((img, idx) =>
      buildImageObject({
        url: img.src,
        name: img.alt || `${post.title} — Görsel ${idx + 1}`,
        caption: img.alt || post.title,
      })
    ),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || "",
    inLanguage: "tr-TR",
    wordCount,
    ...(category?.name ? { articleSection: category.name } : {}),
    image: schemaImages,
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

  const faqJsonLd =
    faqItems.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqItems.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <div className="w-full bg-background font-sans min-h-screen pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Blog", url: "https://www.yucelavize.com/blog" },
          ...(category?.name
            ? [
                {
                  name: category.name,
                  url: `https://www.yucelavize.com/blog?category=${category.slug}`,
                },
              ]
            : []),
          { name: post.title, url: canonicalUrl },
        ]}
      />

      {/* Unified PageHero matching the rest of storefront */}
      <PageHero
        title={post.title}
        description={post.excerpt || undefined}
        imageUrl={post.cover_image_url}
        imageOverrideSrc={coverSeo?.path}
        imageAlt={coverSeo?.alt}
        breadcrumbs={[
          { label: "Blog", href: "/blog" },
          ...(category?.name
            ? [{ label: category.name, href: `/blog?category=${category.slug}` }]
            : []),
          { label: post.title },
        ]}
      >
        <div
          className={`flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium mt-1 ${
            post.cover_image_url ? "text-white/90" : "text-muted-foreground"
          }`}
        >
          {category?.name && (
            <Link href={`/blog?category=${category.slug}`}>
              <Badge
                variant="secondary"
                className="rounded-full font-semibold px-3 py-1"
              >
                {category.name}
              </Badge>
            </Link>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <time dateTime={post.published_at}>
              {new Date(post.published_at).toLocaleDateString("tr-TR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {readMinutes} dk okuma
          </span>
        </div>
      </PageHero>

      {/* Main Article + Sticky Sidebar */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Article Body */}
          <article className="lg:col-span-8 bg-card border border-border rounded-3xl p-6 sm:p-10 shadow-sm">
            <div
              className="prose prose-base sm:prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary prose-a:font-semibold prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-img:shadow-sm prose-img:mx-auto prose-figcaption:text-center prose-figcaption:text-xs sm:prose-figcaption:text-sm prose-figcaption:text-muted-foreground prose-figcaption:mt-2.5 prose-blockquote:border-primary prose-blockquote:bg-muted/40 prose-blockquote:py-1 prose-blockquote:px-5 prose-blockquote:rounded-r-2xl prose-table:text-sm prose-th:bg-muted/60 prose-th:px-3 prose-th:py-2.5 prose-th:text-left prose-td:px-3 prose-td:py-2.5 prose-tr:border-border"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />
          </article>

          {/* Sticky Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {toc.length >= 2 && (
              <nav
                aria-label="İçindekiler"
                className="rounded-3xl border border-border bg-muted/30 p-6"
              >
                <p className="text-sm font-bold text-foreground flex items-center gap-2 mb-4 pb-3 border-b border-border/60">
                  <List className="w-4 h-4 text-primary" /> İçindekiler
                </p>
                <ul className="space-y-2.5 text-sm">
                  {toc.map((item) => (
                    <li
                      key={item.id}
                      className={item.level === 3 ? "pl-4" : ""}
                    >
                      <a
                        href={`#${item.id}`}
                        className="text-muted-foreground hover:text-primary transition-colors leading-snug block"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {/* Share & Store CTA Card */}
            <div className="rounded-3xl border border-border bg-card p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-border/60">
                <div>
                  <p className="text-sm font-bold text-foreground">Yazıyı Paylaş</p>
                  <p className="text-xs text-muted-foreground">
                    Beğendiyseniz sevdiklerinizle paylaşın
                  </p>
                </div>
                <ProductShareButton title={post.title} url={canonicalUrl} />
              </div>

              <div className="space-y-3">
                <p className="text-sm font-bold text-foreground">
                  2027 Avize Koleksiyonunu Keşfedin
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Tüm Türkiye&apos;ye ücretsiz kargo avantajıyla modern, lüks ve proje avize modellerimizi inceleyin.
                </p>
                <Button
                  nativeButton={false}
                  className="w-full rounded-full font-bold h-11"
                  render={<Link href="/" />}
                >
                  2027 Avize Modelleri <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
                <Button
                  nativeButton={false}
                  variant="secondary"
                  className="w-full rounded-full font-semibold h-10"
                  render={
                    <Link
                      href={
                        category?.slug === "proje-aydinlatma"
                          ? "/kategori/proje-aydinlatma-urunleri"
                          : "/products"
                      }
                    />
                  }
                >
                  {category?.slug === "proje-aydinlatma"
                    ? "Proje Aydınlatma Modelleri"
                    : "Tüm Ürünleri Gör"}
                </Button>
                <Button
                  nativeButton={false}
                  variant="outline"
                  className="w-full rounded-full font-semibold h-10"
                  render={<Link href="/blog" />}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Tüm Blog Yazıları
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Storefront Product CTA */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="w-full py-12 md:py-16 bg-muted/40 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-[26px] font-bold text-foreground tracking-tight">
                  Öne Çıkan Aydınlatma Modelleri
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Eviniz için en yeni Yücel Avize tasarımlarını keşfedin.
                </p>
              </div>
              <Link
                href="/products"
                className="text-primary font-semibold text-sm hover:text-primary/80 transition-colors inline-flex items-center gap-1 shrink-0"
              >
                Tümünü Gör <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-10">
              {featuredProducts.map((product: any) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  activeCampaign={activeCampaign}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Blog Posts */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="w-full py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-[26px] font-bold text-foreground tracking-tight">
                Diğer Blog Yazılarımız
              </h2>
              <Link
                href="/blog"
                className="text-primary font-semibold text-sm hover:text-primary/80 transition-colors inline-flex items-center gap-1 shrink-0"
              >
                Tüm Yazılar <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.map((rel) => {
                const relCoverSeo = getBlogCoverSeoImage(rel.slug, rel.title);
                return (
                  <Link
                    key={rel.id}
                    href={`/blog/${rel.slug}`}
                    className="group flex flex-col bg-card rounded-[20px] overflow-hidden border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300"
                  >
                    <div className="relative aspect-[16/10] bg-muted overflow-hidden">
                      {rel.cover_image_url ? (
                        <Image
                          src={rel.cover_image_url}
                          overrideSrc={relCoverSeo.path}
                          alt={relCoverSeo.alt}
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
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <time className="text-xs text-muted-foreground mb-2 font-medium">
                        {new Date(rel.published_at).toLocaleDateString("tr-TR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </time>
                      <h3 className="font-bold text-lg line-clamp-2 group-hover:text-primary transition-colors mb-2 leading-snug">
                        {rel.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-auto">
                        {rel.excerpt}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
