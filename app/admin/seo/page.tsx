import { createClient } from "@/lib/supabase/server";
import { runSeoAnalysis } from "@/lib/seo-analyzer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  SearchCheck,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ExternalLink,
  Edit,
} from "lucide-react";
import Link from "next/link";

interface AnalyzedPage {
  id: string;
  type: "product" | "blog";
  name: string;
  editHref: string;
  publicHref: string;
  percentage: number;
  grade: "good" | "ok" | "poor";
  poorCount: number;
  okCount: number;
  topIssue: string;
}

export default async function AdminSeoDashboard() {
  const supabase = await createClient();

  const [{ data: products }, { data: blogs }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, slug, description, images, category:categories(slug)")
      .order("created_at", { ascending: false }),
    supabase
      .from("blog_posts")
      .select("id, title, slug, excerpt, content, seo_title, seo_description, cover_image_url")
      .order("created_at", { ascending: false }),
  ]);

  const analyzedProducts: AnalyzedPage[] = (products || []).map((product: any) => {
    const catSlug = product.category
      ? Array.isArray(product.category)
        ? product.category[0]?.slug || "kategorisiz"
        : product.category.slug || "kategorisiz"
      : "kategorisiz";
    const publicHref = `/kategori/${catSlug}/${product.slug}`;

    const res = runSeoAnalysis({
      title: product.name || "",
      metaDescription: product.description || "",
      content: product.description || "",
      slug: product.slug || "",
      canonicalPath: publicHref,
      images: (product.images || []).map((src: string) => ({
        src,
        alt: product.name || "",
      })),
      contentType: "product",
    });

    return {
      id: product.id,
      type: "product",
      name: product.name,
      editHref: `/admin/products/${product.id}`,
      publicHref,
      percentage: res.percentage,
      grade: res.grade,
      poorCount: res.poor.length,
      okCount: res.ok.length,
      topIssue:
        res.poor[0]?.title ||
        res.ok[0]?.title ||
        "Tüm temel kontroller başarılı",
    };
  });

  const analyzedBlogs: AnalyzedPage[] = (blogs || []).map((post: any) => {
    const publicHref = `/blog/${post.slug}`;
    const res = runSeoAnalysis({
      title: post.seo_title || post.title || "",
      metaDescription: post.seo_description || post.excerpt || "",
      content: post.content || "",
      slug: post.slug || "",
      canonicalPath: publicHref,
      images: post.cover_image_url
        ? [{ src: post.cover_image_url, alt: post.title || "" }]
        : [],
      contentType: "blog",
    });

    return {
      id: post.id,
      type: "blog",
      name: post.title,
      editHref: `/admin/blog/${post.id}`,
      publicHref,
      percentage: res.percentage,
      grade: res.grade,
      poorCount: res.poor.length,
      okCount: res.ok.length,
      topIssue:
        res.poor[0]?.title ||
        res.ok[0]?.title ||
        "Tüm temel kontroller başarılı",
    };
  });

  // Sort weakest SEO scores first so admin sees priorities immediately
  const allPages = [...analyzedProducts, ...analyzedBlogs].sort(
    (a, b) => a.percentage - b.percentage
  );

  const avgScore =
    allPages.length > 0
      ? Math.round(
          allPages.reduce((sum, p) => sum + p.percentage, 0) / allPages.length
        )
      : 0;
  const goodCount = allPages.filter((p) => p.grade === "good").length;
  const okCount = allPages.filter((p) => p.grade === "ok").length;
  const poorCount = allPages.filter((p) => p.grade === "poor").length;

  const renderBadge = (page: AnalyzedPage) => {
    if (page.grade === "good") {
      return (
        <Badge
          variant="secondary"
          className="font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
        >
          {page.percentage}/100
        </Badge>
      );
    }
    if (page.grade === "ok") {
      return (
        <Badge
          variant="secondary"
          className="font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
        >
          {page.percentage}/100
        </Badge>
      );
    }
    return (
      <Badge variant="destructive" className="font-bold">
        {page.percentage}/100
      </Badge>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
          <SearchCheck className="w-8 h-8 text-primary" /> SEO Takip Merkezi
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Tüm ürün ve blog sayfalarınız <code className="text-xs bg-muted px-1.5 py-0.5 rounded">@power-seo/content-analysis</code> motoru ile analiz edilir. En düşük puanlı sayfalar en üstte listelenir.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ortalama SEO Skoru</CardTitle>
            <SearchCheck className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{avgScore}/100</div>
            <p className="text-xs text-muted-foreground mt-1">
              {allPages.length} sayfa tarandı
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">İyi (70+)</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
              {goodCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Yeşil skorlu sayfalar</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Geliştirilebilir (45-69)</CardTitle>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-amber-600 dark:text-amber-400">
              {okCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Sarı skorlu sayfalar</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Kritik (&lt;45)</CardTitle>
            <AlertCircle className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-destructive">{poorCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Öncelikli düzeltme gerekir</p>
          </CardContent>
        </Card>
      </div>

      {/* Pages Table */}
      <Card className="overflow-hidden border-border/60 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead>Sayfa</TableHead>
                <TableHead>Tür</TableHead>
                <TableHead>SEO Skoru</TableHead>
                <TableHead>Öncelikli Bulgu</TableHead>
                <TableHead className="text-right">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    Analiz edilecek ürün veya blog yazısı bulunamadı.
                  </TableCell>
                </TableRow>
              ) : (
                allPages.map((page) => (
                  <TableRow key={`${page.type}-${page.id}`}>
                    <TableCell className="font-semibold max-w-[260px] truncate">
                      {page.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px]">
                        {page.type === "product" ? "Ürün" : "Blog"}
                      </Badge>
                    </TableCell>
                    <TableCell>{renderBadge(page)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[280px] truncate">
                      {page.topIssue}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          nativeButton={false}
                          className="h-8 w-8"
                          title="Canlı Sayfayı Aç"
                          render={<Link href={page.publicHref} target="_blank" />}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          className="h-8 text-xs font-semibold"
                          render={<Link href={page.editHref} />}
                        >
                          <Edit className="w-3.5 h-3.5 mr-1" /> Düzenle
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
