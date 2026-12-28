import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  estimateOrderPackage,
  getCheapestShipEntegraQuote,
  getShipEntegraExchangeRates,
  isShipEntegraConfigured,
  type ShipEntegraRateQuote,
} from "@/lib/shipentegra";
import { calculateCustomsVat, FALLBACK_TRY_RATES } from "@/lib/data/countries";

export const revalidate = 21600; // Cache for 6 hours
export const maxDuration = 30;

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

// Primary European target countries synced with Google Merchant Center
const GMC_INTERNATIONAL_COUNTRIES = [
  "DE",
  "NL",
  "FR",
  "BE",
  "AT",
  "CH",
  "GB",
] as const;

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

  // Pre-compute package estimate per product and deduplicate ShipEntegra lookups
  const productPackages = new Map<string, ReturnType<typeof estimateOrderPackage>>();
  const uniqueKgBuckets = new Set<number>();

  for (const product of products) {
    const pkg = estimateOrderPackage([
      { quantity: 1, features: product.features || null },
    ]);
    productPackages.set(product.id, pkg);
    uniqueKgBuckets.add(Math.max(1, Math.ceil(pkg.kgDesi * 2) / 2));
  }

  // Fetch live ShipEntegra rates per unique (country, kgDesi bucket) in parallel batches
  const quoteMatrix = new Map<string, ShipEntegraRateQuote | null>();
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
      for (const kg of uniqueKgBuckets) {
        pairs.push({ country, kg });
      }
    }

    const BATCH_SIZE = 12;
    for (let i = 0; i < pairs.length; i += BATCH_SIZE) {
      const batch = pairs.slice(i, i + BATCH_SIZE);
      const settled = await Promise.allSettled(
        batch.map(async ({ country, kg }) => {
          const quote = await getCheapestShipEntegraQuote(country, kg);
          return { key: `${country}:${kg}`, quote };
        })
      );
      for (const res of settled) {
        if (res.status === "fulfilled") {
          quoteMatrix.set(res.value.key, res.value.quote);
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
      const kgBucket = Math.max(1, Math.ceil(pkg.kgDesi * 2) / 2);

      // Build per-country shipping blocks (TR free + European ShipEntegra DDP quotes)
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
        const quote = quoteMatrix.get(`${country}:${kgBucket}`);
        if (!quote) continue;

        const { customsTax } = calculateCustomsVat({
          countryCode: country,
          itemsNetTotal: finalPrice,
          shippingCost: quote.totalTry,
          currencyRates,
          distinctHsCount: 1,
        });
        // Include DDP customs/VAT in shipping cost so Google's checkout check matches exact payable total
        const totalDdpShippingTry = quote.totalTry + customsTax;
        const { minTransit, maxTransit } = getTransitWindowDays(
          quote.serviceType
        );

        shippingBlocks.push(`<g:shipping>
        <g:country>${country}</g:country>
        <g:service><![CDATA[${quote.title} (DDP)]]></g:service>
        <g:price>${totalDdpShippingTry.toFixed(2)} TRY</g:price>
        <g:min_handling_time>1</g:min_handling_time>
        <g:max_handling_time>3</g:max_handling_time>
        <g:min_transit_time>${minTransit}</g:min_transit_time>
        <g:max_transit_time>${maxTransit}</g:max_transit_time>
      </g:shipping>`);
      }

      return `
    <item>
      <g:id>${productId}</g:id>
      <g:mpn><![CDATA[${productId}]]></g:mpn>
      <g:title><![CDATA[${product.name}]]></g:title>
      <g:description><![CDATA[${description}]]></g:description>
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
