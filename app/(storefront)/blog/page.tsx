import { publicSupabase } from "@/lib/services/public-data";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { PageHero } from "@/components/storefront/page-hero";
import { StorefrontPagination } from "@/components/storefront/storefront-pagination";
import { Badge } from "@/components/ui/badge";
import { Clock, Search, ArrowRight, FileText } from "lucide-react";
import { getBlogCoverSeoImage, getPageSeoImageUrl } from "@/lib/seo-images";

const BLOG_INDEX_OG_IMAGE = getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");

export const metadata: Metadata = {
  title: "Blog & Aydınlatma Rehberi | Yücel Avize",
  description:
    "Avize modelleri, aydınlatma trendleri, dekorasyon fikirleri ve evinizi güzelleştirecek ipuçları Yücel Avize blogunda.",
  alternates: {
    canonical: "https://www.yucelavize.com/blog",
  },
  openGraph: {
    title: "Blog & Aydınlatma Rehberi | Yücel Avize",
    description:
      "2027 avize modelleri, aydınlatma trendleri, ölçü rehberleri ve dekorasyon ilhamları Yücel Avize blogunda.",
    url: "https://www.yucelavize.com/blog",
    type: "website",
    images: [
      {
        url: BLOG_INDEX_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Yücel Avize Blog & Aydınlatma Rehberi — 2027 Avize Modelleri",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog & Aydınlatma Rehberi | Yücel Avize",
    description:
      "2027 avize modelleri, aydınlatma trendleri, ölçü rehberleri ve dekorasyon ilhamları Yücel Avize blogunda.",
    images: [BLOG_INDEX_OG_IMAGE],
  },
};

export const revalidate = 3600;

function estimateReadingMinutes(html: string | null | undefined): number {
  const words = (html || "")
    .replace(/<[^>]*>?/gm, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;
  const activeCategorySlug =
    typeof resolvedParams.category === "string" ? resolvedParams.category : "";
  const searchQuery =
    typeof resolvedParams.q === "string" ? resolvedParams.q.trim() : "";
  const PAGE_SIZE = 12;
  const currentPage = Math.max(1, Number(resolvedParams.page) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data: categories } = await publicSupabase
    .from("blog_categories")
    .select("id, name, slug")
    .order("name", { ascending: true });

  const matchedCategory = (categories || []).find(
    (c) => c.slug === activeCategorySlug
  );

  let query = publicSupabase
    .from("blog_posts")
    .select(
      "id, title, slug, excerpt, content, cover_image_url, published_at, category:category_id(name, slug)",
      { count: "exact" }
    )
    .eq("is_published", true);

  if (matchedCategory) {
    query = query.eq("category_id", matchedCategory.id);
  }
  if (searchQuery) {
    query = query.or(
      `title.ilike.%${searchQuery}%,excerpt.ilike.%${searchQuery}%`
    );
  }

  const { data: posts, count, error } = await query
    .order("published_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching published blogs:", error);
  }

  const totalCount = count || posts?.length || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="w-full bg-background font-sans min-h-screen pb-16">
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Blog", url: "https://www.yucelavize.com/blog" },
        ]}
      />

      <PageHero
        title={matchedCategory ? matchedCategory.name : "Blog & Aydınlatma Rehberi"}
        description="2027 avize modelleri, aydınlatma trendleri, ölçü rehberleri ve dekorasyon ilhamları."
        breadcrumbs={
          matchedCategory
            ? [
                { label: "Blog", href: "/blog" },
                { label: matchedCategory.name },
              ]
            : [{ label: "Blog" }]
        }
      />

      <div className="container mx-auto px-4 py-12">
        {/* Filter & Search Bar — matches ProductsFilter style */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-10 border-b border-border/60">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={
                searchQuery
                  ? `/blog?q=${encodeURIComponent(searchQuery)}`
                  : "/blog"
              }
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                !activeCategorySlug
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary/50"
              }`}
            >
              Tümü ({totalCount})
            </Link>
            {(categories || []).map((cat) => {
              const isActive = cat.slug === activeCategorySlug;
              const href = searchQuery
                ? `/blog?category=${cat.slug}&q=${encodeURIComponent(searchQuery)}`
                : `/blog?category=${cat.slug}`;
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border hover:border-primary/50"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          <form
            action="/blog"
            method="get"
            className="relative w-full lg:w-72 shrink-0"
          >
            {activeCategorySlug && (
              <input type="hidden" name="category" value={activeCategorySlug} />
            )}
            <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Yazılarda ara..."
              className="w-full h-10 pl-10 pr-4 rounded-full border border-border bg-muted/40 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </form>
        </div>

        {!posts || posts.length === 0 ? (
          <div className="text-center py-24 bg-muted/20 rounded-3xl border border-border/50">
            <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">
              Yazı Bulunamadı
            </h2>
            <p className="text-sm text-muted-foreground">
              {searchQuery || activeCategorySlug
                ? "Aradığınız kriterlere uygun blog yazısı bulunamadı."
                : "Henüz blog yazısı bulunmamaktadır."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post: any, index: number) => {
                const cat = Array.isArray(post.category)
                  ? post.category[0]
                  : post.category;
                const readMinutes = estimateReadingMinutes(post.content);
                const coverSeo = getBlogCoverSeoImage(post.slug, post.title);

                return (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col h-full bg-card rounded-[20px] overflow-hidden border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      {post.cover_image_url ? (
                        <Image
                          src={post.cover_image_url}
                          overrideSrc={coverSeo.path}
                          alt={coverSeo.alt}
                          fill
                          priority={index < 3}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-secondary/50">
                          Görsel Yok
                        </div>
                      )}
                      {cat?.name && (
                        <Badge
                          variant="secondary"
                          className="absolute top-3 left-3 rounded-full bg-background/90 backdrop-blur-sm text-foreground font-semibold text-[11px] px-3 py-1 shadow-sm"
                        >
                          {cat.name}
                        </Badge>
                      )}
                    </div>
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 mb-3 text-xs text-muted-foreground font-medium">
                        <time dateTime={post.published_at}>
                          {new Date(post.published_at).toLocaleDateString(
                            "tr-TR",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </time>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {readMinutes} dk
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-foreground mb-2.5 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-muted-foreground line-clamp-3 mb-5 flex-1 text-sm leading-relaxed">
                        {post.excerpt}
                      </p>
                      <div className="pt-4 border-t border-border/50 text-primary font-semibold text-sm flex items-center justify-between">
                        <span>Devamını Oku</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <StorefrontPagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath="/blog"
              searchParams={resolvedParams}
            />
          </>
        )}
      </div>
    </div>
  );
}
