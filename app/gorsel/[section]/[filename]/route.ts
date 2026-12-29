import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { publicSupabase } from "@/lib/services/public-data";
import { slugifySeoFilename } from "@/lib/utils/image";
import {
  CATEGORY_IMAGE_SEO,
  COLLECTION_IMAGE_SEO,
  STATIC_PAGE_IMAGES,
  VITRIN_SEO_SLUG_MAP,
  getProductSeoBaseSlug,
} from "@/lib/seo-images";

const ALLOWED_SUPABASE_HOST = "jzqhcopfzejewhqjaisp.supabase.co";

const getCachedProductImageCatalog = unstable_cache(
  async () => {
    const { data } = await publicSupabase
      .from("products")
      .select("name, slug, images");
    return (data || []).map((p) => ({
      name: p.name as string,
      slug: p.slug as string,
      seoBaseSlug: getProductSeoBaseSlug(p.name, p.slug),
      images: (Array.isArray(p.images) ? p.images : []) as string[],
    }));
  },
  ["seo-image-product-catalog"],
  { revalidate: 3600, tags: ["products"] }
);

const getCachedVitrinCatalog = unstable_cache(
  async () => {
    const [slides, banners, brands] = await Promise.all([
      publicSupabase.from("hero_slides").select("title, image_url"),
      publicSupabase.from("home_banners").select("title, image_url"),
      publicSupabase.from("brands").select("name, image_url"),
    ]);

    const map: Record<string, string> = {};
    const register = (rawTitle: string | null | undefined, imageUrl: string | null | undefined) => {
      if (!rawTitle || !imageUrl) return;
      const cleanTitle = rawTitle.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
      const key = slugifySeoFilename(cleanTitle, "vitrin");
      map[`${key}.webp`] = imageUrl;
      const mapped = VITRIN_SEO_SLUG_MAP[key];
      if (mapped?.filename) {
        map[mapped.filename] = imageUrl;
      }
    };

    for (const s of slides.data || []) register(s.title, s.image_url);
    for (const b of banners.data || []) register(b.title, b.image_url);
    for (const br of brands.data || []) register(br.name, br.image_url);
    return map;
  },
  ["seo-image-vitrin-catalog"],
  { revalidate: 3600, tags: ["hero-slides", "banners", "brands"] }
);

async function resolveTargetSource(
  section: string,
  filename: string
): Promise<{ url?: string; localFile?: string } | null> {
  const normalizedFilename = decodeURIComponent(filename).toLowerCase();

  if (section === "sayfa") {
    const entry = STATIC_PAGE_IMAGES[normalizedFilename];
    if (!entry) return null;
    if (entry.isLocalPublic) {
      return { localFile: entry.source };
    }
    return { url: entry.source };
  }

  if (section === "vitrin") {
    const vitrinMap = await getCachedVitrinCatalog();
    const match = vitrinMap[normalizedFilename];
    return match ? { url: match } : null;
  }

  const slugWithoutExt = normalizedFilename.replace(/\.(webp|jpg|jpeg|png|avif)$/i, "");

  if (section === "blog") {
    const { data: post } = await publicSupabase
      .from("blog_posts")
      .select("cover_image_url")
      .eq("slug", slugWithoutExt)
      .maybeSingle();
    return post?.cover_image_url ? { url: post.cover_image_url } : null;
  }

  if (section === "kategori") {
    let targetSlug = slugWithoutExt.replace(/-avize-modelleri$/, "");
    for (const [catSlug, seo] of Object.entries(CATEGORY_IMAGE_SEO)) {
      if (seo.filename === normalizedFilename) {
        targetSlug = catSlug;
        break;
      }
    }
    const { data: category } = await publicSupabase
      .from("categories")
      .select("image_url")
      .eq("slug", targetSlug)
      .maybeSingle();
    return category?.image_url ? { url: category.image_url } : null;
  }

  if (section === "koleksiyon") {
    let targetSlug = slugWithoutExt;
    for (const [colSlug, seo] of Object.entries(COLLECTION_IMAGE_SEO)) {
      if (seo.filename === normalizedFilename) {
        targetSlug = colSlug;
        break;
      }
    }
    const { data: collection } = await publicSupabase
      .from("collections")
      .select("image_url")
      .eq("slug", targetSlug)
      .maybeSingle();
    return collection?.image_url ? { url: collection.image_url } : null;
  }

  if (section === "urun") {
    const indexMatch = slugWithoutExt.match(/^(.*)-(\d+)$/);
    if (!indexMatch) return null;
    const baseSlug = indexMatch[1];
    const imageIndex = Math.max(1, parseInt(indexMatch[2], 10)) - 1;

    const catalog = await getCachedProductImageCatalog();
    const matchedProduct =
      catalog.find((p) => p.seoBaseSlug === baseSlug) ||
      catalog.find((p) => p.slug === baseSlug) ||
      (() => {
        const fourDigit = baseSlug.match(/-(\d{4})$/)?.[1];
        if (!fourDigit) return undefined;
        return catalog.find((p) => p.slug.endsWith(`-${fourDigit}`));
      })();

    if (!matchedProduct || !matchedProduct.images[imageIndex]) {
      return null;
    }
    return { url: matchedProduct.images[imageIndex] };
  }

  return null;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ section: string; filename: string }> }
) {
  const { section, filename } = await context.params;
  const target = await resolveTargetSource(section, filename);

  if (!target) {
    return new NextResponse("Görsel bulunamadı", { status: 404 });
  }

  if (target.localFile) {
    try {
      const safeName = path.basename(target.localFile);
      const filePath = path.join(process.cwd(), "public", safeName);
      const buffer = await readFile(filePath);
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control":
            "public, max-age=31536000, s-maxage=31536000, immutable",
          "X-Robots-Tag": "all",
          "Content-Disposition": `inline; filename="${path.basename(filename)}"`,
        },
      });
    } catch {
      return new NextResponse("Yerel görsel okunamadı", { status: 404 });
    }
  }

  if (!target.url) {
    return new NextResponse("Görsel kaynağı bulunamadı", { status: 404 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(target.url);
  } catch {
    return new NextResponse("Geçersiz görsel URL", { status: 400 });
  }

  if (parsedUrl.hostname !== ALLOWED_SUPABASE_HOST) {
    return new NextResponse("İzin verilmeyen görsel kaynağı", { status: 403 });
  }

  try {
    const upstream = await fetch(parsedUrl.toString(), {
      cache: "no-store",
    });

    if (!upstream.ok) {
      return new NextResponse("Görsel getirilemedi", {
        status: upstream.status,
      });
    }

    const contentType = upstream.headers.get("content-type") || "image/webp";
    const body = await upstream.arrayBuffer();

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(body.byteLength),
        "Cache-Control":
          "public, max-age=31536000, s-maxage=31536000, stale-while-revalidate=86400, immutable",
        "X-Robots-Tag": "all",
        "Content-Disposition": `inline; filename="${path.basename(filename)}"`,
      },
    });
  } catch (err) {
    console.error("SEO image route error:", err);
    return new NextResponse("Görsel sunucu hatası", { status: 500 });
  }
}

export async function HEAD(
  req: NextRequest,
  context: { params: Promise<{ section: string; filename: string }> }
) {
  const res = await GET(req, context);
  return new NextResponse(null, {
    status: res.status,
    headers: res.headers,
  });
}
