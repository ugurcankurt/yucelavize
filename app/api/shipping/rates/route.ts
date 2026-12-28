import { NextResponse } from "next/server";
import { publicSupabase } from "@/lib/services/public-data";
import {
  calculateShipEntegraRates,
  estimateOrderPackage,
  isShipEntegraConfigured,
} from "@/lib/shipentegra";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const country = String(body?.country || "TR").trim().toUpperCase();
    const items = Array.isArray(body?.items) ? body.items : [];

    if (!/^[A-Z]{2}$/.test(country)) {
      return NextResponse.json(
        { error: "Geçersiz ülke kodu." },
        { status: 400 }
      );
    }

    if (country === "TR") {
      return NextResponse.json({
        country: "TR",
        freeShipping: true,
        quotes: [],
        usdToTry: 0,
        eurToTry: 0,
      });
    }

    if (!isShipEntegraConfigured()) {
      return NextResponse.json(
        { error: "Yurt dışı kargo servisi henüz yapılandırılmamış." },
        { status: 503 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Kargo hesaplamak için sepetinizde ürün olmalıdır." },
        { status: 400 }
      );
    }

    const productIds = [
      ...new Set(
        items
          .map((i: any) => i?.productId)
          .filter((id: unknown): id is string => typeof id === "string" && id.length > 0)
      ),
    ];

    const { data: products, error: dbError } = await publicSupabase
      .from("products")
      .select("id, features")
      .in("id", productIds);

    if (dbError || !products) {
      return NextResponse.json(
        { error: "Ürün ölçü bilgileri alınamadı." },
        { status: 500 }
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    const packageItems = items.map((i: any) => ({
      quantity: Math.max(1, Number(i?.quantity) || 1),
      features: productMap.get(i?.productId)?.features || null,
    }));

    const pkg = estimateOrderPackage(packageItems);
    const { quotes, usdToTry, eurToTry } = await calculateShipEntegraRates(
      country,
      pkg.kgDesi
    );

    return NextResponse.json({
      country,
      freeShipping: false,
      packageEstimate: pkg,
      quotes,
      usdToTry,
      eurToTry,
    });
  } catch (error: any) {
    console.error("ShipEntegra rate calculation error:", error);
    return NextResponse.json(
      {
        error:
          error?.message ||
          "Yurt dışı kargo fiyatları şu an hesaplanamadı. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}
