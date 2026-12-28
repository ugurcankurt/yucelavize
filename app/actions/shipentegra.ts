"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  calculateShipEntegraRates,
  createShipEntegraLabel,
  createShipEntegraOrder,
  getShipEntegraCarriers,
  getShipEntegraCargoActivities,
  getShipEntegraExchangeRates,
  isShipEntegraConfigured,
  markShipEntegraOrderEtgb,
} from "@/lib/shipentegra";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, error: "Yetkisiz işlem: Giriş yapmalısınız." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { supabase, error: "Yetkisiz işlem: Yönetici yetkisi gereklidir." };
  }

  return { supabase, error: null };
}

export async function adminCalculateShipEntegraRates(input: {
  country: string;
  width: number;
  height: number;
  length: number;
  weight: number;
}) {
  const { error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  if (!isShipEntegraConfigured()) {
    return {
      error:
        "ShipEntegra API anahtarları (.env) tanımlı değil. SHIPENTEGRA_CLIENT_ID ve SHIPENTEGRA_CLIENT_SECRET ekleyin.",
    };
  }

  try {
    const volumetric = (input.width * input.height * input.length) / 5000;
    const kgDesi = Math.max(
      0.1,
      Math.round(Math.max(input.weight, volumetric) * 100) / 100
    );
    const result = await calculateShipEntegraRates(input.country, kgDesi);
    return {
      success: true,
      kgDesi,
      volumetric: Math.round(volumetric * 100) / 100,
      ...result,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "ShipEntegra fiyatları hesaplanamadı.";
    return { error: message };
  }
}

export async function adminCreateShipEntegraOrder(input: {
  orderId: string;
  currency: "EUR" | "USD" | "GBP" | "TRY";
  shippingType: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  hsCode: string;
  vatNumber?: string;
  description?: string;
  shipTo: {
    name: string;
    address1: string;
    address2?: string;
    city: string;
    state?: string;
    zipCode: string;
    country: string;
    phone?: string;
    email?: string;
  };
  packageInfo: {
    width: number;
    height: number;
    length: number;
    weight: number;
    packageQuantity: number;
  };
}) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  if (!isShipEntegraConfigured()) {
    return { error: "ShipEntegra API anahtarları yapılandırılmamış." };
  }

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (
        id,
        quantity,
        unit_price,
        variation,
        product:products (
          id,
          name,
          sku,
          images,
          features
        )
      )
    `
    )
    .eq("id", input.orderId)
    .single();

  if (orderErr || !order) {
    return { error: "Sipariş bulunamadı." };
  }

  try {
    const rates = await getShipEntegraExchangeRates();
    const targetRate = rates[input.currency] || 1;

    const items = (order.order_items || []) as any[];
    if (items.length === 0) {
      return { error: "Siparişte ürün kalemi bulunamadı." };
    }

    const products = items.map((item, idx) => {
      const product = Array.isArray(item.product) ? item.product[0] : item.product;
      const itemTryPrice = Number(item.unit_price) || 1;
      const convertedUnitPrice =
        input.currency === "TRY"
          ? itemTryPrice
          : Math.max(0.01, Math.round((itemTryPrice / targetRate) * 100) / 100);
      const itemHs =
        product?.features?.shipping?.hsCode || input.hsCode || "940511";

      return {
        name: item.variation
          ? `${product?.name || "Chandelier"} (${item.variation})`
          : product?.name || "Chandelier Lighting Fixture",
        quantity: Number(item.quantity) || 1,
        unitPrice: convertedUnitPrice,
        hsCode: String(itemHs),
        sku: product?.sku || `YCL-${idx + 1}`,
        imageUrl: product?.images?.[0] || undefined,
        lineItemKey: `OI-${item.id?.slice(0, 12) || idx + 1}`,
      };
    });

    const shortOrderId = order.id.split("-")[0].toUpperCase();
    const created = await createShipEntegraOrder({
      orderNumber: `YCL-${shortOrderId}`,
      currency: input.currency,
      description:
        input.description?.trim() ||
        products.map((p) => p.name).join(", ").slice(0, 50) ||
        "Chandelier Lighting Fixture",
      shippingType: input.shippingType,
      vatNumber: input.vatNumber,
      reference: `Yucel Avize #${shortOrderId}`,
      shipTo: input.shipTo,
      products,
      packages: [input.packageInfo],
    });

    const prevMeta = (order.shipping_metadata || {}) as Record<string, any>;
    const updatedMeta = {
      ...prevMeta,
      recipient: input.shipTo,
      packageEstimate: {
        ...input.packageInfo,
        volumetricWeight:
          Math.round(
            ((input.packageInfo.width *
              input.packageInfo.height *
              input.packageInfo.length) /
              5000) *
              100
          ) / 100,
        kgDesi: Math.max(
          input.packageInfo.weight,
          Math.round(
            ((input.packageInfo.width *
              input.packageInfo.height *
              input.packageInfo.length) /
              5000) *
              100
          ) / 100
        ),
      },
      shippingType: input.shippingType,
      hsCode: input.hsCode,
      currency: input.currency,
    };

    const { error: saveErr } = await supabase
      .from("orders")
      .update({
        shipentegra_order_id: created.id,
        shipping_country: input.shipTo.country.toUpperCase(),
        shipping_metadata: updatedMeta,
      })
      .eq("id", input.orderId);

    if (saveErr) {
      console.error("Failed to save shipentegra_order_id:", saveErr);
    }

    revalidatePath(`/admin/orders/${input.orderId}`);
    revalidatePath("/admin/orders");
    return { success: true, shipEntegraOrder: created };
  } catch (err: any) {
    console.error("ShipEntegra createOrder failed:", err);
    return {
      error: err?.message || "ShipEntegra siparişi oluşturulamadı.",
    };
  }
}

export async function adminCreateShipEntegraLabel(input: {
  orderId: string;
  shipEntegraOrderId: number;
  carrierValue: string;
  country: string;
  verpackg?: -1 | 1 | 2;
  insurance?: boolean;
  currency?: string;
  weight?: number;
  content?: string;
  iossNumber?: string;
}) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  try {
    const carriers = await getShipEntegraCarriers();
    const matchedCarrier = carriers.find((c) => c.value === input.carrierValue);
    const labelResult = await createShipEntegraLabel({
      shipEntegraOrderId: input.shipEntegraOrderId,
      carrierValue: input.carrierValue,
      country: input.country,
      verpackg: input.verpackg,
      insurance: input.insurance,
      currency: input.currency,
      weight: input.weight,
      content: input.content,
      iossNumber: input.iossNumber,
    });

    const companyLabel = matchedCarrier
      ? matchedCarrier.title
      : `ShipEntegra (${input.carrierValue})`;
    const trackingNumber = labelResult.trackingNumber || null;

    await supabase
      .from("orders")
      .update({
        shipping_company: companyLabel,
        shipping_service: input.carrierValue,
        ...(trackingNumber ? { tracking_number: trackingNumber } : {}),
        shipentegra_label_url:
          labelResult.label || labelResult.shipEntegraLabel || null,
        shipentegra_invoice_url: labelResult.invoice || null,
      })
      .eq("id", input.orderId);

    revalidatePath(`/admin/orders/${input.orderId}`);
    revalidatePath("/admin/orders");
    return { success: true, labelResult };
  } catch (err: any) {
    console.error("ShipEntegra createLabel failed:", err);
    return { error: err?.message || "Kargo etiketi oluşturulamadı." };
  }
}

export async function adminFetchShipEntegraTracking(trackingNumber: string) {
  const { error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  if (!trackingNumber?.trim()) {
    return { error: "Takip numarası bulunamadı." };
  }

  try {
    const tracking = await getShipEntegraCargoActivities(trackingNumber);
    if (!tracking) {
      return { error: "Bu takip numarası için henüz kargo hareketi bulunamadı." };
    }
    return { success: true, tracking };
  } catch (err: any) {
    return { error: err?.message || "Kargo hareketleri alınamadı." };
  }
}

export async function adminMarkShipEntegraEtgb(input: {
  orderId: string;
  shipEntegraOrderId: number;
  mark: boolean;
  invoiceNumber?: string;
  invoiceDate?: string;
  title?: string;
  taxId?: string;
}) {
  const { error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  try {
    const res = await markShipEntegraOrderEtgb({
      shipEntegraOrderId: input.shipEntegraOrderId,
      mark: input.mark,
      invoiceNumber: input.invoiceNumber,
      invoiceDate: input.invoiceDate,
      title: input.title,
      taxId: input.taxId,
      origin: "TR",
    });

    if (!res.success) {
      return { error: res.description || res.message || "ETGB işaretleme başarısız." };
    }

    revalidatePath(`/admin/orders/${input.orderId}`);
    return { success: true, message: res.description || "ETGB güncellendi." };
  } catch (err: any) {
    return { error: err?.message || "ETGB işlemi sırasında hata oluştu." };
  }
}
