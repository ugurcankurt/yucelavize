import { createClient } from "@/lib/supabase/server";
import { runSeoAnalysis } from "@/lib/seo-analyzer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SearchCheck,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";
import {
  SeoPagesTable,
  type AnalyzedSeoPage,
} from "@/components/admin/seo-pages-table";

const STATIC_SITE_PAGES = [
  {
    id: "home",
    name: "Ana Sayfa",
    publicHref: "/",
    title: "Avize Modelleri 2027 | Modern & Lüks Avize Çeşitleri — Yücel Avize",
    description:
      "2027 avize modelleri ile evinize modern ve lüks bir dokunuş katın. Salon, yemek masası, yatak odası sarkıt, LED, gold ve kristal avize çeşitleri ücretsiz kargo ile Yücel Avize'de.",
    focusKeyphrase: "2027 avize modelleri",
    content:
      "<h1>2027 Avize Modelleri ve Modern Aydınlatma Koleksiyonu</h1><p>Yücel Avize olarak 2027 avize modelleri, salon avizeleri, yemek masası avizeleri, yatak odası avizeleri, sarkıt, aplik ve plafonyer çeşitlerini Türkiye'nin her yerine ücretsiz kargo ile sunuyoruz.</p>",
  },
  {
    id: "custom-architectural-lighting",
    name: "Özel Tasarım & Mimari Avize",
    publicHref: "/ozel-tasarim-avize",
    title: "Özel Tasarım Avize, Mimari İmalat & Proje | Yücel Avize",
    description:
      "Otel, villa, galeri boşluğu, restoran ve düğün salonları için özel tasarım avize, mimari avize ve özel imalat aydınlatma proje çözümleri. İstanbul & global.",
    focusKeyphrase: "özel tasarım avize",
    content:
      "<h1>Özel Tasarım Avize, Mimari Avize ve Aydınlatma Proje İmalatı</h1><p>Yücel Avize olarak yüksek tavanlı villalar, otel lobileri, restoranlar, düğün salonları ve iç mimarlık projeleri için ölçüye özel tasarım avize, mimari avize ve özel imalat aydınlatma proje çözümleri üretiyoruz.</p><h2>Mekan Türüne Göre Özel Tasarım Avize ve Aydınlatma Proje Çözümlerimiz</h2><p>Villa galeri boşluğu, otel lobisi, restoran, düğün salonu ve ofis projeleri için <a href=\"/kategori/proje-aydinlatma-urunleri\">proje aydınlatma ürünleri</a> ve <a href=\"/collections/merdiven-galeri-avizeleri\">merdiven galeri avizeleri</a> sunuyoruz.</p>",
  },
  {
    id: "products-index",
    name: "Tüm Ürünler",
    publicHref: "/products",
    title: "Tüm Ürünler | Yücel Avize",
    description:
      "Yücel Avize'nin lüks ve modern 2027 aydınlatma ve avize modelleri koleksiyonunu keşfedin.",
    focusKeyphrase: "avize modelleri",
    content:
      "<h1>Tüm Avize Modelleri</h1><p>Modern sarkıt, LED, gold, siyah, plafonyer ve duvar aplik modellerimizi filtreleyerek keşfedin.</p>",
  },
  {
    id: "categories-index",
    name: "Tüm Kategoriler",
    publicHref: "/kategori",
    title: "Kategoriler | Yücel Avize",
    description:
      "Sarkıt, aplik, plafonyer, lambader ve proje aydınlatma kategorilerimizi inceleyin.",
    focusKeyphrase: "avize kategorileri",
    content:
      "<h1>Aydınlatma ve Avize Kategorileri</h1><p>Sarkıt avize, duvar apliği, plafonyer, lambader ve proje aydınlatma kategorilerimizi keşfedin.</p>",
  },
  {
    id: "collections-index",
    name: "Tüm Koleksiyonlar",
    publicHref: "/collections",
    title: "Tüm Koleksiyonlar | Yücel Avize",
    description:
      "Salon avizeleri, yemek masası avizeleri ve yatak odası avizeleri koleksiyonlarımızı keşfedin.",
    focusKeyphrase: "avize koleksiyonları",
    content:
      "<h1>Avize Koleksiyonları</h1><p>Evinizin her köşesi için özenle tasarlanmış salon, yemek masası ve yatak odası aydınlatma koleksiyonlarımızı keşfedin.</p>",
  },
  {
    id: "blog-index",
    name: "Blog & Aydınlatma Rehberi",
    publicHref: "/blog",
    title: "Blog & Aydınlatma Rehberi | Yücel Avize",
    description:
      "Avize modelleri, 2027 aydınlatma trendleri, dekorasyon fikirleri ve evinizi güzelleştirecek ipuçları Yücel Avize blogunda.",
    focusKeyphrase: "avize blog",
    content:
      "<h1>Blog & Aydınlatma Rehberi</h1><p>2027 avize modelleri, doğru avize seçimi, ölçü rehberleri ve dekorasyon ilhamları.</p>",
  },
  {
    id: "about",
    name: "Hakkımızda",
    publicHref: "/about",
    title: "Hakkımızda | Yücel Avize",
    description:
      "Yücel Avize'nin kuruluş hikayesi, vizyonu ve İstanbul Sefaköy & İstoç showroom lokasyonları hakkında bilgi alın.",
    focusKeyphrase: "yücel avize",
    content:
      "<h1>Hakkımızda — Yücel Avize</h1><p>İstanbul Sefaköy ve İstoç showroomlarımızla tüm Türkiye'ye modern ve lüks avize modelleri sunuyoruz.</p>",
  },
  {
    id: "contact",
    name: "İletişim",
    publicHref: "/contact",
    title: "İletişim | Yücel Avize",
    description:
      "Yücel Avize ile iletişime geçin. Sefaköy ve İstoç mağaza adresleri, telefon, WhatsApp ve iletişim formu.",
    focusKeyphrase: "yücel avize iletişim",
    content:
      "<h1>Yücel Avize İletişim</h1><p>Soru, görüş, sipariş ve proje talepleriniz için iletişim formumuzdan veya WhatsApp hattımızdan bize ulaşabilirsiniz.</p>",
  },
  {
    id: "faq",
    name: "Sıkça Sorulan Sorular (SSS)",
    publicHref: "/faq",
    title: "Sıkça Sorulan Sorular (SSS) | Yücel Avize",
    description:
      "Yücel Avize sipariş, Havale/EFT ödeme, kargo, montaj ve iade süreçleri hakkında sıkça sorulan sorular.",
    focusKeyphrase: "sıkça sorulan sorular",
    content:
      "<h1>Sıkça Sorulan Sorular</h1><p>Ödeme, ücretsiz kargo, teslimat süresi, ampul uyumu, boy ayarlama ve showroom destek süreçleri hakkında tüm cevaplar.</p>",
  },
  {
    id: "order-tracking",
    name: "Sipariş Takibi",
    publicHref: "/siparis-takip",
    title: "Sipariş Takibi | Yücel Avize",
    description:
      "Yücel Avize sipariş numaranız ve e-posta adresiniz ile sipariş ve kargo durumunuzu anında sorgulayın.",
    focusKeyphrase: "sipariş takibi",
    content:
      "<h1>Sipariş Takibi</h1><p>Üye girişi yapmadan sipariş numaranız ve e-posta adresiniz ile kargo durumunuzu sorgulayabilirsiniz.</p>",
  },
  {
    id: "privacy-policy",
    name: "Gizlilik Politikası",
    publicHref: "/privacy-policy",
    title: "Gizlilik Politikası | Yücel Avize",
    description: "Yücel Avize gizlilik politikası ve kişisel verilerin korunması esasları.",
    focusKeyphrase: "gizlilik politikası",
    content: "<h1>Gizlilik Politikası</h1><p>Yücel Avize kullanıcı verilerinin gizliliği ve güvenliği ilkeleri.</p>",
  },
  {
    id: "terms-of-service",
    name: "Koşullar ve Şartlar",
    publicHref: "/terms-of-service",
    title: "Koşullar ve Şartlar | Yücel Avize",
    description: "Yücel Avize kullanım koşulları ve mesafeli satış sözleşmesi şartları.",
    focusKeyphrase: "mesafeli satış sözleşmesi",
    content: "<h1>Koşullar ve Şartlar</h1><p>Yücel Avize e-ticaret kullanım koşulları ve mesafeli satış sözleşmesi detayları.</p>",
  },
  {
    id: "refund-policy",
    name: "İade & Değişim Politikası",
    publicHref: "/refund-policy",
    title: "İade ve Değişim Politikası | Yücel Avize",
    description: "Yücel Avize iade ve değişim koşulları hakkında bilgilendirme.",
    focusKeyphrase: "iade ve değişim",
    content: "<h1>İade ve Değişim Politikası</h1><p>İade ve değişim süreçlerimiz, hasarlı teslimat ve koşullar hakkında detaylı bilgiler.</p>",
  },
  {
    id: "shipping-policy",
    name: "Kargo Politikası",
    publicHref: "/shipping-policy",
    title: "Kargo Politikası | Yücel Avize",
    description: "Yücel Avize ücretsiz kargo, paketleme ve teslimat süreleri hakkında bilgi.",
    focusKeyphrase: "kargo politikası",
    content: "<h1>Kargo Politikası</h1><p>Tüm Türkiye'ye ücretsiz kargo ve 1-4 iş günü içinde gönderim detayları.</p>",
  },
  {
    id: "legal-notice",
    name: "Yasal Bilgilendirme (KVKK)",
    publicHref: "/legal-notice",
    title: "Yasal Bilgilendirme (KVKK) | Yücel Avize",
    description: "Yücel Avize 6698 sayılı KVKK aydınlatma metni ve yasal bilgilendirme.",
    focusKeyphrase: "kvkk aydınlatma metni",
    content: "<h1>Yasal Bilgilendirme (KVKK)</h1><p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında aydınlatma metni.</p>",
  },
];

export default async function AdminSeoDashboard() {
  const supabase = await createClient();

  const [
    { data: products },
    { data: blogs },
    { data: categories },
    { data: collections },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, slug, description, images, category:categories(slug)")
      .order("created_at", { ascending: false }),
    supabase
      .from("blog_posts")
      .select(
        "id, title, slug, excerpt, content, seo_title, seo_description, cover_image_url"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("id, name, slug, image_url")
      .order("name", { ascending: true }),
    supabase
      .from("collections")
      .select("id, name, slug, description, image_url")
      .order("created_at", { ascending: false }),
  ]);

  const analyzedStatic: AnalyzedSeoPage[] = STATIC_SITE_PAGES.map((page) => {
    const res = runSeoAnalysis({
      title: page.title,
      metaDescription: page.description,
      content: page.content,
      slug: page.publicHref.replace(/^\//, ""),
      canonicalPath: page.publicHref,
      focusKeyphrase: page.focusKeyphrase,
      contentType: "blog",
    });
    return {
      id: page.id,
      type: "static",
      name: page.name,
      publicHref: page.publicHref,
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

  const analyzedCategories: AnalyzedSeoPage[] = (categories || []).map(
    (cat: any) => {
      const publicHref = `/kategori/${cat.slug}`;
      const desc = `${cat.name} kategorisindeki en şık 2027 avize ve aydınlatma modellerini ücretsiz kargo ile Yücel Avize'de keşfedin.`;
      const res = runSeoAnalysis({
        title: `${cat.name} | Yücel Avize`,
        metaDescription: desc,
        content: `<h1>${cat.name}</h1><p>${desc}</p>`,
        slug: cat.slug,
        canonicalPath: publicHref,
        focusKeyphrase: cat.name,
        images: cat.image_url ? [{ src: cat.image_url, alt: cat.name }] : [],
        contentType: "product",
      });
      return {
        id: cat.id,
        type: "category",
        name: cat.name,
        publicHref,
        editHref: `/admin/categories/${cat.id}`,
        percentage: res.percentage,
        grade: res.grade,
        poorCount: res.poor.length,
        okCount: res.ok.length,
        topIssue:
          res.poor[0]?.title ||
          res.ok[0]?.title ||
          "Tüm temel kontroller başarılı",
      };
    }
  );

  const analyzedCollections: AnalyzedSeoPage[] = (collections || []).map(
    (col: any) => {
      const publicHref = `/collections/${col.slug}`;
      const desc =
        col.description ||
        `${col.name} koleksiyonundaki özel 2027 avize modellerini Yücel Avize'de keşfedin.`;
      const res = runSeoAnalysis({
        title: `${col.name} | Yücel Avize`,
        metaDescription: desc,
        content: `<h1>${col.name}</h1><p>${desc}</p>`,
        slug: col.slug,
        canonicalPath: publicHref,
        focusKeyphrase: col.name,
        images: col.image_url ? [{ src: col.image_url, alt: col.name }] : [],
        contentType: "product",
      });
      return {
        id: col.id,
        type: "collection",
        name: col.name,
        publicHref,
        editHref: `/admin/collections/${col.id}`,
        percentage: res.percentage,
        grade: res.grade,
        poorCount: res.poor.length,
        okCount: res.ok.length,
        topIssue:
          res.poor[0]?.title ||
          res.ok[0]?.title ||
          "Tüm temel kontroller başarılı",
      };
    }
  );

  const analyzedProducts: AnalyzedSeoPage[] = (products || []).map(
    (product: any) => {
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
    }
  );

  const analyzedBlogs: AnalyzedSeoPage[] = (blogs || []).map((post: any) => {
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
  const allPages = [
    ...analyzedStatic,
    ...analyzedCategories,
    ...analyzedCollections,
    ...analyzedProducts,
    ...analyzedBlogs,
  ].sort((a, b) => a.percentage - b.percentage);

  const avgScore =
    allPages.length > 0
      ? Math.round(
          allPages.reduce((sum, p) => sum + p.percentage, 0) / allPages.length
        )
      : 0;
  const goodCount = allPages.filter((p) => p.grade === "good").length;
  const okCount = allPages.filter((p) => p.grade === "ok").length;
  const poorCount = allPages.filter((p) => p.grade === "poor").length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
          <SearchCheck className="w-8 h-8 text-primary" /> SEO Takip Merkezi
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Web sitenizdeki tüm sabit sayfalar, kategoriler, koleksiyonlar, ürünler ve blog yazıları{" "}
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
            @power-seo/content-analysis
          </code>{" "}
          motoru ile analiz edilir.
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

      {/* Filterable Full Site Pages Table */}
      <SeoPagesTable pages={allPages} />
    </div>
  );
}
