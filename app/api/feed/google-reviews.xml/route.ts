import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 3600; // Cache for 1 hour

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

const BASE_URL = "https://www.yucelavize.com";

function escapeXml(value: string): string {
  return value
    // Strip invalid XML 1.0 control characters
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function maskReviewerName(name: string | null | undefined): string {
  const trimmed = (name || "").trim();
  if (!trimmed) return "Müşteri";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return trimmed;
  const firstName = parts.slice(0, -1).join(" ");
  const lastName = parts[parts.length - 1];
  return `${firstName} ${lastName.charAt(0)}***`;
}

interface ReviewProductRow {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  category:
    | { slug: string }
    | { slug: string }[]
    | null;
}

interface ReviewRow {
  id: string;
  user_id: string | null;
  user_name: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
  images: string[] | null;
  product: ReviewProductRow | ReviewProductRow[] | null;
}

export async function GET() {
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select(
      `
      id,
      user_id,
      user_name,
      rating,
      comment,
      created_at,
      images,
      product:products!inner (
        id,
        name,
        slug,
        sku,
        category:categories (
          slug
        )
      )
    `
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching reviews for Google XML feed:", error);
    return new NextResponse("Error generating product reviews feed", {
      status: 500,
    });
  }

  const rows = (reviews || []) as unknown as ReviewRow[];

  const reviewNodes = rows
    .map((review) => {
      const product = Array.isArray(review.product)
        ? review.product[0]
        : review.product;

      if (!product || !review.comment?.trim()) {
        return "";
      }

      const categorySlug = product.category
        ? Array.isArray(product.category)
          ? product.category[0]?.slug || "kategorisiz"
          : product.category.slug || "kategorisiz"
        : "kategorisiz";

      const productUrl = `${BASE_URL}/kategori/${categorySlug}/${product.slug}`;
      const reviewUrl = `${productUrl}#reviews`;
      const productSku = product.sku || product.id;
      const reviewerName = maskReviewerName(review.user_name);
      const isAnonymous = !review.user_name?.trim();
      const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5)));
      const timestamp = new Date(review.created_at).toISOString();

      const validImages = (review.images || []).filter(
        (img) => typeof img === "string" && img.startsWith("http")
      );

      const reviewerImagesXml =
        validImages.length > 0
          ? `
      <reviewer_images>
        ${validImages
          .map(
            (imgUrl) => `<reviewer_image>
          <url>${escapeXml(imgUrl)}</url>
        </reviewer_image>`
          )
          .join("\n        ")}
      </reviewer_images>`
          : "";

      return `
    <review>
      <review_id>${escapeXml(review.id)}</review_id>
      <reviewer>
        <name is_anonymous="${isAnonymous ? "true" : "false"}">${escapeXml(reviewerName)}</name>${
          review.user_id
            ? `\n        <reviewer_id>${escapeXml(review.user_id)}</reviewer_id>`
            : ""
        }
      </reviewer>
      <review_timestamp>${timestamp}</review_timestamp>
      <content>${escapeXml(review.comment.trim())}</content>
      <review_url type="group">${escapeXml(reviewUrl)}</review_url>${reviewerImagesXml}
      <ratings>
        <overall min="1" max="5">${rating}</overall>
      </ratings>
      <products>
        <product>
          <product_ids>
            <mpns>
              <mpn>${escapeXml(productSku)}</mpn>
            </mpns>
            <skus>
              <sku>${escapeXml(productSku)}</sku>
            </skus>
            <brands>
              <brand>Yücel Avize</brand>
            </brands>
          </product_ids>
          <product_name>${escapeXml(product.name)}</product_name>
          <product_url>${escapeXml(productUrl)}</product_url>
        </product>
      </products>
      <is_spam>false</is_spam>
      <collection_method>post_fulfillment</collection_method>
    </review>`;
    })
    .filter(Boolean)
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:vc="http://www.w3.org/2007/XMLSchema-versioning"
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
      xsi:noNamespaceSchemaLocation="http://www.google.com/shopping/reviews/schema/product/2.5/product_reviews.xsd">
  <version>2.5</version>
  <publisher>
    <name>Yücel Avize</name>
    <favicon>${BASE_URL}/favicon.ico</favicon>
  </publisher>
  <reviews>${reviewNodes}
  </reviews>
</feed>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}
