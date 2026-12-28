import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  estimateOrderPackage,
  getCheapestShipEntegraQuote,
  getShipEntegraExchangeRates,
  isShipEntegraConfigured,
  type ShipEntegraRateQuote,
} from "@/lib/shipentegra";
import {
  FALLBACK_TRY_RATES,
  SHIPPING_COUNTRIES,
} from "@/lib/data/countries";

export const revalidate = 21600; // Cache for 6 hours
export const maxDuration = 60;

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

// All international shipping countries supported at checkout & synced with Google Merchant Center
const GMC_INTERNATIONAL_COUNTRIES = SHIPPING_COUNTRIES.filter(
  (c) => c.code !== "TR"
).map((c) => c.code);

// Primary 7 core countries get 3 live anchor weights (5, 12, 26 kg);
// remaining 22 countries get 2 live anchor weights (5, 15 kg) -> 65 total API calls
// (well under ShipEntegra's ~120 req/min rate limit, zero 429 drops).
const CORE_GMC_COUNTRIES = new Set(["GB", "DE", "NL", "FR", "BE", "AT", "CH"]);
const CORE_ANCHOR_KGS = [5, 12, 26];
const STANDARD_ANCHOR_KGS = [5, 15];

// Fallback baseline USD rates (5 kg / per-kg slope) only used if ShipEntegra has a transient outage
const FALLBACK_USD_BASELINE: Record<string, { base5: number; perKg: number; title: string; serviceType: ShipEntegraRateQuote["serviceType"] }> = {
  US: { base5: 36, perKg: 5.5, title: "ShipEntegra Amerika Eko Plus", serviceType: "ECO" },
  CA: { base5: 66, perKg: 8.5, title: "ShipEntegra Widect", serviceType: "ECO" },
  AU: { base5: 74, perKg: 10, title: "ShipEntegra Widect", serviceType: "ECO" },
  GB: { base5: 45, perKg: 4.5, title: "ShipEntegra Karayolu", serviceType: "ROAD" },
  CH: { base5: 45, perKg: 4.5, title: "ShipEntegra Karayolu", serviceType: "ROAD" },
  DEFAULT_EU: { base5: 38, perKg: 4.0, title: "ShipEntegra Karayolu", serviceType: "ROAD" },
};

function interpolateCountryQuote(
  country: string,
  kgDesi: number,
  anchors: Array<{ kg: number; quote: ShipEntegraRateQuote }>,
  usdToTry: number
): ShipEntegraRateQuote {
  const sorted = [...anchors].sort((a, b) => a.kg - b.kg);
  const targetKg = Math.max(1, kgDesi);

  if (sorted.length === 0) {
    const fb = FALLBACK_USD_BASELINE[country] || FALLBACK_USD_BASELINE.DEFAULT_EU;
    const estUsd = fb.base5 + Math.max(0, targetKg - 5) * fb.perKg;
    const estTry = Math.round(estUsd * usdToTry);
    return {
      carrier: "shipentegra-karayolu",
      title: fb.title,
      serviceType: fb.serviceType,
      priceUsd: estUsd,
      fuelUsd: 0,
      additionalFeeUsd: 0,
      totalUsd: estUsd,
      totalTry: estTry,
      totalEur: estUsd,
      totalGbp: estUsd,
      localAmount: estUsd,
      localCurrency: "USD",
      localSymbol: "$",
      estimatedDays: fb.serviceType === "ROAD" ? "6-10 İş Günü" : "4-8 İş Günü",
    };
  }

  if (sorted.length === 1 || targetKg <= sorted[0].kg) {
    return sorted[0].quote;
  }

  // Find bracketing anchor segment or extrapolate from top segment
  let low = sorted[0];
  let high = sorted[sorted.length - 1];
  for (let i = 0; i < sorted.length - 1; i++) {
    if (targetKg >= sorted[i].kg && targetKg <= sorted[i + 1].kg) {
      low = sorted[i];
      high = sorted[i + 1];
      break;
    }
    if (targetKg > sorted[i + 1].kg) {
      low = sorted[i];
      high = sorted[i + 1];
    }
  }

  const span = Math.max(1, high.kg - low.kg);
  const perKgTry = Math.max(
    Math.round(3.5 * usdToTry),
    (high.quote.totalTry - low.quote.totalTry) / span
  );
  const interpolatedTry = Math.max(
    low.quote.totalTry,
    Math.round(low.quote.totalTry + (targetKg - low.kg) * perKgTry)
  );

  return {
    ...high.quote,
    totalTry: interpolatedTry,
  };
}

function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeCdata(value: string): string {
  return value.replace(/\]\]>/g, "]]]]><![CDATA[>");
}

function getTransitWindowDays(serviceType: ShipEntegraRateQuote["serviceType"]): {
  minTransit: number;
  maxTransit: number;
} {
  if (serviceType === "EXPRESS") return { minTransit: 2, maxTransit: 4 };
  if (serviceType === "ROAD") return { minTransit: 6, maxTransit: 10 };
  return { minTransit: 4, maxTransit: 8 };
}

export async function GET() {
  const baseUrl = "https://www.yucelavize.com";

  // Fetch all active products that are in stock
  const { data: products, error } = await supabase
    .from("products")
    .select("*, category:categories(name, slug)")
    .gt("stock", 0);

  if (error) {
    console.error("Error fetching products for XML feed:", error);
    return new NextResponse("Error generating feed", { status: 500 });
  }

  if (!products) {
    return new NextResponse("No products found", { status: 404 });
  }

  // Fetch active campaigns for dynamic pricing if applicable
  const { data: activeCampaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  // Pre-compute package estimate per product
  const productPackages = new Map<string, ReturnType<typeof estimateOrderPackage>>();
  for (const product of products) {
    const pkg = estimateOrderPackage([
      { quantity: 1, features: product.features || null },
    ]);
    productPackages.set(product.id, pkg);
  }

  // Fetch live ShipEntegra anchor rates per country (65 total calls — stays well under ~120 req/min limit)
  const countryAnchors = new Map<
    string,
    Array<{ kg: number; quote: ShipEntegraRateQuote }>
  >();
  let currencyRates: Record<string, number> = { ...FALLBACK_TRY_RATES };
  if (isShipEntegraConfigured()) {
    try {
      const liveRates = await getShipEntegraExchangeRates();
      currencyRates = { ...FALLBACK_TRY_RATES, ...liveRates };
    } catch {
      // Fallback rates already initialized
    }
    const pairs: Array<{ country: string; kg: number }> = [];
    for (const country of GMC_INTERNATIONAL_COUNTRIES) {
      const anchors = CORE_GMC_COUNTRIES.has(country)
        ? CORE_ANCHOR_KGS
        : STANDARD_ANCHOR_KGS;
      for (const kg of anchors) {
        pairs.push({ country, kg });
      }
    }

    const CONCURRENCY = 5;
    for (let i = 0; i < pairs.length; i += CONCURRENCY) {
      const batch = pairs.slice(i, i + CONCURRENCY);
      const settled = await Promise.allSettled(
        batch.map(async ({ country, kg }) => {
          const quote = await getCheapestShipEntegraQuote(
            country,
            kg,
            currencyRates
          );
          return { country, kg, quote };
        })
      );
      for (const res of settled) {
        if (res.status === "fulfilled" && res.value.quote) {
          const list = countryAnchors.get(res.value.country) || [];
          list.push({ kg: res.value.kg, quote: res.value.quote });
          countryAnchors.set(res.value.country, list);
        }
      }
    }
  }

  const xmlItems = products
    .map((product) => {
      const hasProductDiscount =
        product.discounted_price && product.discounted_price < product.price;
      let finalPrice = Number(product.price);
      let hasDiscount = false;

      if (hasProductDiscount) {
        finalPrice = Number(product.discounted_price);
        hasDiscount = true;
      } else if (activeCampaign) {
        hasDiscount = true;
        if (activeCampaign.discount_type === "percentage") {
          finalPrice =
            Number(product.price) -
            (Number(product.price) * Number(activeCampaign.discount_amount)) / 100;
        } else {
          finalPrice = Math.max(
            0,
            Number(product.price) - Number(activeCampaign.discount_amount)
          );
        }
      }

      // Prepare description (strip HTML tags if any, limit length)
      let description = (product.description || "")
        .replace(/<[^>]*>?/gm, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (!description) {
        description = `${product.name} — Yücel Avize güvencesi ile Türkiye'ye ücretsiz kargo, İngiltere ve Avrupa'ya DDP takipli gönderim.`;
      }
      if (description.length > 5000) {
        description = description.substring(0, 4997) + "...";
      }

      // Determine category
      const categoryObj = product.category
        ? Array.isArray(product.category)
          ? product.category[0]
          : product.category
        : null;

      const productType =
        categoryObj?.name || "Ev ve Yaşam > Aydınlatma > Avizeler";
      const categorySlug = categoryObj?.slug || "kategorisiz";
      const productId = product.sku || product.id;

      const googleProductCategoryMap: Record<string, string> = {
        sarkit: "594",
        plafonyer: "594",
        "proje-aydinlatma-urunleri": "594",
        aplik: "2954",
        lambader: "4636",
      };
      const googleProductCategory =
        googleProductCategoryMap[categorySlug] || "594";

      const features = (product.features || {}) as Record<string, unknown>;
      const rawColor =
        typeof features.color === "string"
          ? features.color
          : Array.isArray(features.colors) &&
              typeof features.colors[0] === "string"
            ? features.colors[0]
            : "";
      const rawMaterial =
        typeof features.material === "string" ? features.material : "";

      const primaryImage =
        product.images && product.images[0]
          ? product.images[0]
          : "https://www.yucelavize.com/yucel_avize_sefakoy.webp";

      const additionalImages =
        product.images && product.images.length > 1
          ? product.images
              .slice(1, 11)
              .map(
                (img: string) =>
                  `<g:additional_image_link><![CDATA[${img}]]></g:additional_image_link>`
              )
              .join("\n      ")
          : "";

      const pkg = productPackages.get(product.id)!;
      const usdToTry = currencyRates.USD || FALLBACK_TRY_RATES.USD;

      // Build per-country shipping blocks (TR free + all 29 international ShipEntegra DDP quotes)
      const shippingBlocks: string[] = [
        `<g:shipping>
        <g:country>TR</g:country>
        <g:service>Ücretsiz Kargo</g:service>
        <g:price>0.00 TRY</g:price>
        <g:min_handling_time>0</g:min_handling_time>
        <g:max_handling_time>2</g:max_handling_time>
        <g:min_transit_time>1</g:min_transit_time>
        <g:max_transit_time>4</g:max_transit_time>
      </g:shipping>`,
      ];

      for (const country of GMC_INTERNATIONAL_COUNTRIES) {
        const anchors = countryAnchors.get(country) || [];
        const quote = interpolateCountryQuote(
          country,
          pkg.kgDesi,
          anchors,
          usdToTry
        );

        // Google Merchant Center enforces a strict 5,000 TRY maximum ceiling on
        // the shipping[price] sub-attribute in TRY feeds, and requires customs/import
        // VAT to be disclosed on the site/checkout rather than inflated into shipping.
        const gmcShippingTry = Math.min(4999, Math.max(0, Math.round(quote.totalTry)));
        const { minTransit, maxTransit } = getTransitWindowDays(
          quote.serviceType
        );

        shippingBlocks.push(`<g:shipping>
        <g:country>${country}</g:country>
        <g:service><![CDATA[${safeCdata(quote.title)}]]></g:service>
        <g:price>${gmcShippingTry.toFixed(2)} TRY</g:price>
        <g:min_handling_time>1</g:min_handling_time>
        <g:max_handling_time>3</g:max_handling_time>
        <g:min_transit_time>${minTransit}</g:min_transit_time>
        <g:max_transit_time>${maxTransit}</g:max_transit_time>
      </g:shipping>`);
      }

      return `
    <item>
      <g:id>${escapeXmlText(productId)}</g:id>
      <g:mpn><![CDATA[${safeCdata(productId)}]]></g:mpn>
      <g:title><![CDATA[${safeCdata(product.name)}]]></g:title>
      <g:description><![CDATA[${safeCdata(description)}]]></g:description>
      <g:link>${baseUrl}/kategori/${categorySlug}/${product.slug}</g:link>
      <g:image_link><![CDATA[${primaryImage}]]></g:image_link>
      ${additionalImages}
      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${Number(product.price).toFixed(2)} TRY</g:price>
      ${hasDiscount ? `<g:sale_price>${finalPrice.toFixed(2)} TRY</g:sale_price>` : ""}
      <g:brand><![CDATA[Yücel Avize]]></g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>${googleProductCategory}</g:google_product_category>
      <g:product_type><![CDATA[${productType}]]></g:product_type>
      ${rawColor ? `<g:color><![CDATA[${rawColor}]]></g:color>` : ""}
      ${rawMaterial ? `<g:material><![CDATA[${rawMaterial}]]></g:material>` : ""}
      <g:shipping_weight>${pkg.weight.toFixed(2)} kg</g:shipping_weight>
      <g:shipping_length>${pkg.length} cm</g:shipping_length>
      <g:shipping_width>${pkg.width} cm</g:shipping_width>
      <g:shipping_height>${pkg.height} cm</g:shipping_height>
      ${shippingBlocks.join("\n      ")}
    </item>
  `;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Yücel Avize Ürün Kataloğu</title>
    <link>${baseUrl}</link>
    <description>Türkiye'nin Premium Avize Mağazası</description>
    ${xmlItems}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600",
    },
  });
}
