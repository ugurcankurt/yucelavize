import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  return `"${str.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
}

function formatIstanbulTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  // Europe/Istanbul is permanently UTC+3 (no DST since 2016)
  const trDate = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  const yyyy = trDate.getUTCFullYear();
  const mm = String(trDate.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(trDate.getUTCDate()).padStart(2, "0");
  const hh = String(trDate.getUTCHours()).padStart(2, "0");
  const mi = String(trDate.getUTCMinutes()).padStart(2, "0");
  const ss = String(trDate.getUTCSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  // UTF-8 BOM for clean Turkish character rendering in Excel
  const BOM = "\uFEFF";

  if (type === "products") {
    const { data: products, error } = await supabase
      .from("products")
      .select("id, sku, name, slug, price, discounted_price, stock, category:categories(name), created_at")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }

    const header = [
      "ID",
      "SKU",
      "Ürün Adı",
      "Kategori",
      "Fiyat (TRY)",
      "İndirimli Fiyat (TRY)",
      "Stok",
      "URL",
      "Oluşturulma",
    ];

    const rows = (products || []).map((p: any) => {
      const catName = Array.isArray(p.category)
        ? p.category[0]?.name || ""
        : p.category?.name || "";
      return [
        csvCell(p.id),
        csvCell(p.sku || ""),
        csvCell(p.name),
        csvCell(catName),
        csvCell(p.price),
        csvCell(p.discounted_price ?? ""),
        csvCell(p.stock),
        csvCell(`https://www.yucelavize.com/products/${p.slug}`),
        csvCell(p.created_at),
      ].join(",");
    });

    const csv = BOM + [header.map(csvCell).join(","), ...rows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="yucel-avize-urunler.csv"`,
      },
    });
  }

  if (type === "orders") {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }

    const header = [
      "Sipariş Kodu",
      "Tarih",
      "Müşteri",
      "E-posta",
      "Telefon",
      "Durum",
      "Toplam Tutar (TRY)",
      "Kupon",
      "İndirim (TRY)",
      "Kargo Firması",
      "Takip No",
      "Teslimat Adresi",
      "Fatura Adresi",
    ];

    const rows = (orders || []).map((o: any) =>
      [
        csvCell(o.id.split("-")[0].toUpperCase()),
        csvCell(o.created_at),
        csvCell(o.customer_name),
        csvCell(o.customer_email || ""),
        csvCell(o.customer_phone || ""),
        csvCell(o.status),
        csvCell(o.total_amount),
        csvCell(o.coupon_code || ""),
        csvCell(o.discount_total || 0),
        csvCell(o.shipping_company || ""),
        csvCell(o.tracking_number || ""),
        csvCell(o.shipping_address || ""),
        csvCell(o.billing_address || ""),
      ].join(",")
    );

    const csv = BOM + [header.map(csvCell).join(","), ...rows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="yucel-avize-siparisler.csv"`,
      },
    });
  }

  if (type === "google-ads-offline") {
    const conversionName =
      searchParams.get("conversion_name")?.trim() || "WhatsApp Özel Sipariş";
    const ninetyDaysAgo = new Date(
      Date.now() - 90 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data: customOrders, error } = await supabase
      .from("custom_orders")
      .select(
        "id, order_code, gclid, total_amount, deposit_amount, status, created_at"
      )
      .not("gclid", "is", null)
      .neq("status", "cancelled")
      .neq("status", "draft")
      .gte("created_at", ninetyDaysAgo)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }

    // Only include confirmed / deposit-paid orders (skip deposit_pending with 0 deposit)
    const eligibleOrders = (customOrders || []).filter(
      (o: any) =>
        Boolean(o.gclid?.trim()) &&
        (o.status !== "deposit_pending" || Number(o.deposit_amount || 0) > 0)
    );

    if (eligibleOrders.length > 0) {
      const exportedIds = eligibleOrders.map((o: any) => o.id);
      await supabase
        .from("custom_orders")
        .update({ google_ads_exported_at: new Date().toISOString() })
        .in("id", exportedIds);
    }

    const lines = [
      "Parameters:TimeZone=+0300",
      "Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency,Order ID",
      ...eligibleOrders.map((o: any) =>
        [
          csvCell(o.gclid.trim()),
          csvCell(conversionName),
          csvCell(formatIstanbulTimestamp(o.created_at)),
          Number(o.total_amount || 0).toFixed(2),
          "TRY",
          csvCell(o.order_code),
        ].join(",")
      ),
    ];

    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="google-ads-whatsapp-offline-conversions.csv"`,
      },
    });
  }

  if (type === "google-ads-retractions") {
    const conversionName =
      searchParams.get("conversion_name")?.trim() || "Satın alma işlemi";
    const fiftyFourDaysAgo = new Date(
      Date.now() - 54 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data: cancelledOrders, error } = await supabase
      .from("orders")
      .select("id, updated_at, created_at")
      .eq("status", "cancelled")
      .gte("created_at", fiftyFourDaysAgo)
      .order("updated_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }

    const lines = [
      "Parameters:TimeZone=+0300",
      "Order ID,Conversion Name,Adjustment Time,Adjustment Type",
      ...(cancelledOrders || []).map((o: any) =>
        [
          csvCell(o.id),
          csvCell(conversionName),
          csvCell(formatIstanbulTimestamp(o.updated_at || o.created_at)),
          "RETRACT",
        ].join(",")
      ),
    ];

    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="google-ads-order-retractions.csv"`,
      },
    });
  }

  return NextResponse.json(
    {
      error:
        "Invalid export type. Use ?type=products, orders, google-ads-offline, or google-ads-retractions",
    },
    { status: 400 }
  );
}
