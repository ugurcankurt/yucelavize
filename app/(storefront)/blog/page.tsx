import { publicSupabase } from "@/lib/services/public-data";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import { StorefrontPagination } from "@/components/storefront/storefront-pagination";
import { Badge } from "@/components/ui/badge";
import { Clock, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog & Aydınlatma Rehberi | Yücel Avize",
  description:
    "Avize modelleri, aydınlatma trendleri, dekorasyon fikirleri ve evinizi güzelleştirecek ipuçları Yücel Avize blogunda.",
  alternates: {
    canonical: "https://www.yucelavize.com/blog",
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
    <div className="container mx-auto px-4 py-12 md:py-20">
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Blog", url: "https://www.yucelavize.com/blog" },
        ]}
      />
      <div className="max-w-3xl mx-auto text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Blog &amp; İlham</h1>
        <p className="text-lg text-muted-foreground">
          Aydınlatma trendleri, dekorasyon fikirleri ve Yücel Avize&apos;den en güncel rehberler.
        </p>
      </div>

      {/* Search & Category Filters */}
      <div className="max-w-5xl mx-auto mb-10 space-y-5">
        <form
          action="/blog"
          method="get"
          className="relative max-w-md mx-auto"
        >
          {activeCategorySlug && (
            <input type="hidden" name="category" value={activeCategorySlug} />
          )}
          <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Blog yazılarında ara..."
            className="w-full h-11 pl-11 pr-4 rounded-full border border-border bg-muted/40 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </form>

        {categories && categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              href={searchQuery ? `/blog?q=${encodeURIComponent(searchQuery)}` : "/blog"}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                !activeCategorySlug
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary/50"
              }`}
            >
              Tümü
            </Link>
            {categories.map((cat) => {
              const isActive = cat.slug === activeCategorySlug;
              const href = searchQuery
                ? `/blog?category=${cat.slug}&q=${encodeURIComponent(searchQuery)}`
                : `/blog?category=${cat.slug}`;
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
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
        )}
      </div>

      {!posts || posts.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground bg-muted/20 rounded-3xl border border-dashed border-border">
          {searchQuery || activeCategorySlug
            ? "Aradığınız kriterlere uygun blog yazısı bulunamadı."
            : "Henüz blog yazısı bulunmamaktadır. Yakında yeni içeriklerle karşınızda olacağız."}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {posts.map((post: any) => {
              const cat = Array.isArray(post.category)
                ? post.category[0]
                : post.category;
              const readMinutes = estimateReadingMinutes(post.content);

              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col h-full bg-card rounded-2xl overflow-hidden border hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                    {post.cover_image_url ? (
                      <Image
                        src={post.cover_image_url}
                        alt={post.title}
                        fill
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
                        className="absolute top-3 left-3 bg-background/90 backdrop-blur-sm text-foreground font-semibold text-xs"
                      >
                        {cat.name}
                      </Badge>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center justify-between gap-2 mb-3 text-xs text-muted-foreground">
                      <time dateTime={post.published_at}>
                        {new Date(post.published_at).toLocaleDateString("tr-TR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </time>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {readMinutes} dk okuma
                      </span>
                    </div>
                    <h2 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-muted-foreground line-clamp-3 mb-4 flex-grow text-sm">
                      {post.excerpt}
                    </p>
                    <div className="text-primary font-medium text-sm flex items-center">
                      Devamını Oku
                      <svg
                        className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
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
  );
}
