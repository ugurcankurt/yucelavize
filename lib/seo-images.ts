import { slugifySeoFilename } from "@/lib/utils/image";

export const SITE_URL = "https://www.yucelavize.com";

export const STATIC_PAGE_IMAGES: Record<
  string,
  {
    source: string;
    isLocalPublic?: boolean;
    alt: string;
    caption: string;
    name: string;
  }
> = {
  "yucel-avize-istanbul-sefakoy-showroom.webp": {
    source: "yucel_avize_sefakoy.webp",
    isLocalPublic: true,
    name: "Yücel Avize İstanbul Sefaköy Showroom",
    alt: "Yücel Avize İstanbul Sefaköy Showroom — 2027 modern salon, yemek masası ve LED avize modelleri",
    caption:
      "Yücel Avize İstanbul Sefaköy showroom vitrininde 2027 modern salon, yemek masası ve LED avize koleksiyonu.",
  },
  "ozel-tasarim-mimari-galeri-boslugu-avizesi.webp": {
    source:
      "https://jzqhcopfzejewhqjaisp.supabase.co/storage/v1/object/public/product-images/-zel-tasar-m-elale-model-ye-il-galeri-bo-lu-u-avize-1334-1786969961334-8yl3x8.webp",
    name: "Özel Tasarım Şelale Model Mimari Galeri Boşluğu Avizesi",
    alt: "Özel tasarım şelale model yeşil cam galeri boşluğu ve otel lobisi mimari avizesi — Yücel Avize",
    caption:
      "Yüksek tavanlı villalar, dubleks galeri boşlukları ve otel lobileri için özel ölçü üretilen şelale model mimari avize.",
  },
  "yuksek-tavan-bakir-bronz-yaprakli-mimari-avize.webp": {
    source:
      "https://jzqhcopfzejewhqjaisp.supabase.co/storage/v1/object/public/product-images/bakir-bronz-yaprakli-yuksek-tavan-sarkit-avize-7439-1798283607439-ki84o5.webp",
    name: "Bakır-Bronz Yapraklı Yüksek Tavan Mimari Avize",
    alt: "Yüksek tavanlı villa ve galeri boşlukları için bakır-bronz yapraklı özel tasarım mimari sarkıt avize — Yücel Avize",
    caption:
      "Villa ve merdiven boşlukları için tasarlanan bakır-bronz yapraklı yüksek tavan özel imalat sarkıt avize.",
  },
  "otel-balo-salonu-dokulu-cam-diskli-5-katli-mimari-avize.webp": {
    source:
      "https://jzqhcopfzejewhqjaisp.supabase.co/storage/v1/object/public/product-images/modern-l-ks-dokulu-cam-diskli-5-katl-sark-t-avize-1995-1786972843682-9ljvq.webp",
    name: "Otel ve Balo Salonu Dokulu Cam Diskli 5 Katlı Mimari Avize",
    alt: "Otel lobisi, düğün ve balo salonları için modern lüks dokulu cam diskli 5 katlı mimari avize — Yücel Avize",
    caption:
      "Geniş otel lobileri ve balo salonları için gerçek dokulu cam disklerle üretilen 5 katlı lüks mimari avize.",
  },
};

export const CATEGORY_IMAGE_SEO: Record<
  string,
  { filename: string; alt: string; caption: string }
> = {
  sarkit: {
    filename: "sarkit-avize-modelleri.webp",
    alt: "Modern gold, mat siyah LED ve dokulu cam sarkıt avize modelleri — Yücel Avize",
    caption:
      "Salon, yemek masası ve mutfak adaları için 2027 modern sarkıt avize modelleri.",
  },
  aplik: {
    filename: "modern-duvar-aplik-modelleri.webp",
    alt: "Yatak odası başucu, salon ve koridor için modern gold ve siyah LED duvar aplik modelleri — Yücel Avize",
    caption:
      "Kristal dokulu cam, opal küre ve gold detaylı modern duvar aplik koleksiyonu.",
  },
  plafonyer: {
    filename: "alcak-tavan-plafonyer-avize-modelleri.webp",
    alt: "Alçak tavanlı salon, yatak odası ve antreler için modern LED plafonyer avize modelleri — Yücel Avize",
    caption:
      "Alçak tavanları ferah gösteren tavana yakın modern LED ve cam plafonyer avizeler.",
  },
  lambader: {
    filename: "modern-lambader-modelleri.webp",
    alt: "Salon ve okuma köşeleri için şık metal ve cam detaylı modern lambader modelleri — Yücel Avize",
    caption:
      "Oturma alanlarına sıcak destek ışığı katan modern tasarım lambader modelleri.",
  },
  "proje-aydinlatma-urunleri": {
    filename: "proje-aydinlatma-galeri-boslugu-avizeleri.webp",
    alt: "Villa, dubleks galeri boşluğu, otel lobisi ve restoranlar için özel tasarım proje aydınlatma avizeleri — Yücel Avize",
    caption:
      "Yüksek tavanlı villa, otel, restoran ve düğün salonları için özel ölçü mimari proje aydınlatma ürünleri.",
  },
  "spot-armaturler": {
    filename: "modern-spot-armatur-avize-modelleri.webp",
    alt: "Mutfak, salon ve ticari alanlar için yönlendirilebilir modern krom ve LED spot armatür avize modelleri — Yücel Avize",
    caption:
      "Yüksek ışık verimli, yönlendirilebilir modern spot armatür ve tavan spot avizeleri.",
  },
};

export const COLLECTION_IMAGE_SEO: Record<
  string,
  { filename: string; alt: string; caption: string }
> = {
  "salon-avizeleri": {
    filename: "2027-salon-avize-modelleri-modern-gold-led.webp",
    alt: "2027 salon avize modelleri — modern gold, kristal dokulu cam ve LED salon avizeleri | Yücel Avize",
    caption:
      "Salon dekorasyonunun odak noktası olacak 2027 modern gold, kristal cam ve LED salon avizeleri.",
  },
  "yemek-masasi-avizeleri": {
    filename: "yemek-masasi-ustu-sarkit-avize-modelleri.webp",
    alt: "Yemek masası üstü sıralı LED, dokulu cam ve gold sarkıt avize modelleri — Yücel Avize",
    caption:
      "Dikdörtgen ve yuvarlak yemek masaları için ideal ölçüde sıralı LED ve cam sarkıt avize modelleri.",
  },
  "yatak-odasi-avizeleri": {
    filename: "yatak-odasi-avize-ve-basucu-sarkit-modelleri.webp",
    alt: "Göz yormayan sıcak ışıklı modern yatak odası avizeleri ve komodin üstü sarkıt modelleri — Yücel Avize",
    caption:
      "Yatak odasında huzurlu ve göz yormayan atmosfer yaratan modern avize ve komodin sarkıtları.",
  },
  "merdiven-galeri-avizeleri": {
    filename: "merdiven-ve-galeri-boslugu-avize-modelleri.webp",
    alt: "Yüksek tavanlı villa ve dubleksler için modern merdiven ve galeri boşluğu avize modelleri — Yücel Avize",
    caption:
      "Dubleks merdiven boşlukları ve yüksek tavanlı villalar için şelale ve çok katlı galeri avizeleri.",
  },
  "2027-mimari-modern-serisi": {
    filename: "2027-mimari-modern-led-avize-serisi.webp",
    alt: "2027 Mimari Modern Serisi — geometrik ve sade tasarımlı modern LED avize modelleri | Yücel Avize",
    caption:
      "Çağdaş mimari mekanlar için sade, geometrik ve yüksek verimli 2027 modern LED aydınlatma serisi.",
  },
};

export const VITRIN_SEO_SLUG_MAP: Record<string, { filename: string; alt: string }> = {
  "duvar-aplikleri": {
    filename: "duvar-aplikleri-2027-koleksiyonu.webp",
    alt: "2027 modern duvar aplik modelleri — gold, kristal cam ve siyah LED aplikler | Yücel Avize",
  },
  "yatak-odasi-avizeleri": {
    filename: "yatak-odasi-avizeleri-modern-tasarimlar.webp",
    alt: "Göz yormayan sıcak ışıklı modern yatak odası avize tasarımları — Yücel Avize",
  },
  "2027-mimari-modern-serisi": {
    filename: "2027-mimari-modern-led-avize-serisi.webp",
    alt: "2027 Mimari Modern Serisi — geometrik tasarımlı modern LED aydınlatma koleksiyonu | Yücel Avize",
  },
  "modern-led-avizeler": {
    filename: "modern-led-sarkit-avize-koleksiyonu-2027.webp",
    alt: "2027 modern LED sarkıt avize koleksiyonu — salon ve yemek masası aydınlatma modelleri | Yücel Avize",
  },
  "yemek-masasi-sarkitlari": {
    filename: "yemek-masasi-sarkit-avize-modelleri.webp",
    alt: "Yemek masası üstü modern sarkıt avize ve sıralı LED modelleri — Yücel Avize",
  },
  "proje-urunler": {
    filename: "mimarlara-ozel-proje-aydinlatma-avizeleri.webp",
    alt: "Mimarlara ve yüksek tavanlı mekanlara özel tasarım proje aydınlatma avizeleri — Yücel Avize",
  },
  lambaderler: {
    filename: "modern-tamamlayici-lambader-modelleri.webp",
    alt: "Salon ve oturma odaları için tamamlayıcı modern lambader modelleri — Yücel Avize",
  },
  "ozmer-aydinlatma": {
    filename: "ozmer-aydinlatma-is-ortagi-yucel-avize.webp",
    alt: "Özmer Aydınlatma iş ortağı logosu — Yücel Avize",
  },
};

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${SITE_URL}/gorsel/sayfa/yucel-avize-istanbul-sefakoy-showroom.webp`;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export function getPageSeoImagePath(filename: keyof typeof STATIC_PAGE_IMAGES): string {
  return `/gorsel/sayfa/${filename}`;
}

export function getPageSeoImageUrl(filename: keyof typeof STATIC_PAGE_IMAGES): string {
  return `${SITE_URL}/gorsel/sayfa/${filename}`;
}

export function getCategorySeoImage(
  slug: string,
  name: string
): { path: string; url: string; alt: string; caption: string } {
  const mapped = CATEGORY_IMAGE_SEO[slug];
  const filename = mapped?.filename || `${slugifySeoFilename(slug || name, "avize-kategorisi")}-avize-modelleri.webp`;
  const alt =
    mapped?.alt ||
    `${name} modelleri ve modern aydınlatma seçenekleri — Yücel Avize`;
  const caption =
    mapped?.caption || `${name} kategorisindeki 2027 modern avize ve aydınlatma modelleri.`;
  return {
    path: `/gorsel/kategori/${filename}`,
    url: `${SITE_URL}/gorsel/kategori/${filename}`,
    alt,
    caption,
  };
}

export function getCollectionSeoImage(
  slug: string,
  name: string,
  description?: string | null
): { path: string; url: string; alt: string; caption: string } {
  const mapped = COLLECTION_IMAGE_SEO[slug];
  const filename =
    mapped?.filename || `${slugifySeoFilename(slug || name, "avize-koleksiyonu")}.webp`;
  const alt =
    mapped?.alt ||
    (description
      ? `${name} — ${description} | Yücel Avize`
      : `${name} koleksiyonu modern avize modelleri — Yücel Avize`);
  const caption = mapped?.caption || description || `${name} — Yücel Avize`;
  return {
    path: `/gorsel/koleksiyon/${filename}`,
    url: `${SITE_URL}/gorsel/koleksiyon/${filename}`,
    alt,
    caption,
  };
}

export function getBlogCoverSeoImage(
  slug: string,
  title: string,
  seoTitle?: string | null
): { path: string; url: string; alt: string; caption: string } {
  const cleanSlug = slugifySeoFilename(slug || title, "yucel-avize-blog");
  const filename = `${cleanSlug}.webp`;
  const cleanTitle = (title || seoTitle || "Aydınlatma Rehberi").trim();
  return {
    path: `/gorsel/blog/${filename}`,
    url: `${SITE_URL}/gorsel/blog/${filename}`,
    alt: `${cleanTitle} — Yücel Avize Aydınlatma Rehberi`,
    caption: cleanTitle,
  };
}

export function getVitrinSeoImage(
  rawTitle: string | null | undefined,
  subtitle?: string | null,
  fallbackLabel = "Yücel Avize 2027 Modern Aydınlatma Koleksiyonu"
): { path: string; url: string; alt: string } {
  const cleanTitle = (rawTitle || "").replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
  const key = slugifySeoFilename(cleanTitle, "yucel-avize-vitrin");
  const mapped = VITRIN_SEO_SLUG_MAP[key];
  const filename = mapped?.filename || `${key}.webp`;
  const alt =
    mapped?.alt ||
    (cleanTitle
      ? subtitle
        ? `${cleanTitle} — ${subtitle} | Yücel Avize`
        : `${cleanTitle} — 2027 Avize Modelleri | Yücel Avize`
      : fallbackLabel);
  return {
    path: `/gorsel/vitrin/${filename}`,
    url: `${SITE_URL}/gorsel/vitrin/${filename}`,
    alt,
  };
}

/**
 * Produces a clean Turkish-ASCII SEO base slug for a product image, preserving
 * the unique trailing 4-digit suffix from `product.slug` when present.
 */
export function getProductSeoBaseSlug(name: string, slug: string): string {
  const suffixMatch = (slug || "").match(/-(\d{4})$/);
  const cleanName = slugifySeoFilename(name, slugifySeoFilename(slug, "avize-modeli"), 76);
  if (suffixMatch && !cleanName.endsWith(`-${suffixMatch[1]}`)) {
    return `${cleanName}-${suffixMatch[1]}`;
  }
  return cleanName;
}

export function getProductSeoImage(
  product: { name: string; slug: string },
  index: number,
  options?: { categoryName?: string; variationName?: string }
): { path: string; url: string; alt: string } {
  const baseSlug = getProductSeoBaseSlug(product.name, product.slug);
  const oneBased = Math.max(1, index + 1);
  const filename = `${baseSlug}-${oneBased}.webp`;
  const categoryPart = options?.categoryName ? ` — ${options.categoryName}` : "";
  const variationPart = options?.variationName ? ` (${options.variationName})` : "";

  let alt: string;
  if (index === 0) {
    alt = `${product.name}${variationPart}${categoryPart} | Yücel Avize`;
  } else if (options?.variationName) {
    alt = `${product.name} ${options.variationName} görünüm ${oneBased}${categoryPart} | Yücel Avize`;
  } else {
    alt = `${product.name} detaylı görünüm ${oneBased}${categoryPart} | Yücel Avize`;
  }

  return {
    path: `/gorsel/urun/${filename}`,
    url: `${SITE_URL}/gorsel/urun/${filename}`,
    alt,
  };
}

/**
 * Extracts all `<img ...>` entries (src + alt) from HTML content for
 * sitemap image indexing and BlogPosting ImageObject structured data.
 */
export function extractInlineImagesFromHtml(
  html: string | null | undefined
): Array<{ src: string; alt: string }> {
  if (!html) return [];
  const results: Array<{ src: string; alt: string }> = [];
  const imgTagRegex = /<img\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = imgTagRegex.exec(html)) !== null) {
    const tag = match[0];
    const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i);
    if (!srcMatch?.[1]) continue;
    const altMatch = tag.match(/\balt=["']([^"']*)["']/i);
    results.push({
      src: toAbsoluteUrl(srcMatch[1]),
      alt: (altMatch?.[1] || "").trim(),
    });
  }
  return results;
}

export function buildImageObject(params: {
  url: string;
  name: string;
  caption?: string;
  width?: number;
  height?: number;
  representativeOfPage?: boolean;
}) {
  return {
    "@type": "ImageObject",
    url: toAbsoluteUrl(params.url),
    contentUrl: toAbsoluteUrl(params.url),
    name: params.name,
    caption: params.caption || params.name,
    creditText: "Yücel Avize",
    creator: {
      "@type": "Organization",
      name: "Yücel Avize",
    },
    ...(params.width ? { width: params.width } : {}),
    ...(params.height ? { height: params.height } : {}),
    ...(params.representativeOfPage ? { representativeOfPage: true } : {}),
  };
}
