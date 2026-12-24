import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  return `"${str.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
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

  return NextResponse.json(
    { error: "Invalid export type. Use ?type=products or ?type=orders" },
    { status: 400 }
  );
}
