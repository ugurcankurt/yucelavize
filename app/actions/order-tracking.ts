"use server";

import { createClient } from "@/lib/supabase/server";
import { buildProductReviewUrl } from "@/lib/review-token";
import {
  getShipEntegraCargoActivities,
  isShipEntegraConfigured,
  type ShipEntegraTrackingResult,
} from "@/lib/shipentegra";

export interface TrackedOrderResult {
  error?: string;
  order?: {
    shortId: string;
    status: string;
    createdAt: string;
    totalAmount: number;
    discountTotal: number;
    couponCode: string | null;
    shippingCompany: string | null;
    trackingNumber: string | null;
    trackingUrl: string | null;
    shippingCountry?: string;
    shippingCost?: number;
    shipEntegraTracking?: ShipEntegraTrackingResult | null;
    items: {
      quantity: number;
      unitPrice: number;
      variation?: string | null;
      name: string;
      image: string | null;
      reviewUrl?: string | null;
    }[];
  };
}

export async function trackOrder(
  _prevState: TrackedOrderResult,
  formData: FormData
): Promise<TrackedOrderResult> {
  const rawCode = (formData.get("orderCode") as string || "")
    .trim()
    .replace(/^#/, "")
    .toLowerCase();
  const email = (formData.get("email") as string || "").trim().toLowerCase();

  if (!rawCode || rawCode.length < 6) {
    return { error: "Lütfen geçerli bir sipariş numarası girin (ör. A1B2C3D4)." };
  }

  if (!email || !email.includes("@")) {
    return { error: "Lütfen siparişte kullandığınız e-posta adresini girin." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("track_guest_order", {
    p_order_prefix: rawCode,
    p_email: email,
  });

  if (error) {
    console.error("Order tracking RPC error:", error);
    return { error: "Sipariş sorgulanırken bir hata oluştu." };
  }

  if (!data) {
    return {
      error:
        "Bu sipariş numarası ve e-posta adresiyle eşleşen bir sipariş bulunamadı. Lütfen bilgilerinizi kontrol edin.",
    };
  }

  const rawOrder = data as {
    orderId?: string;
    shortId: string;
    status: string;
    createdAt: string;
    totalAmount: number;
    discountTotal: number;
    couponCode: string | null;
    shippingCompany: string | null;
    trackingNumber: string | null;
    trackingUrl: string | null;
    shippingCountry?: string | null;
    shippingCost?: number | null;
    shipentegraOrderId?: number | null;
    items: {
      productId?: string | null;
      productSlug?: string | null;
      categorySlug?: string | null;
      quantity: number;
      unitPrice: number;
      variation?: string | null;
      name: string;
      image: string | null;
    }[];
  };

  let shipEntegraTracking: ShipEntegraTrackingResult | null = null;
  const isInternationalOrSe =
    Boolean(rawOrder.shipentegraOrderId) ||
    (rawOrder.shippingCountry && rawOrder.shippingCountry !== "TR");
  if (
    isInternationalOrSe &&
    rawOrder.trackingNumber &&
    isShipEntegraConfigured()
  ) {
    shipEntegraTracking = await getShipEntegraCargoActivities(
      rawOrder.trackingNumber
    );
  }

  return {
    order: {
      shortId: rawOrder.shortId,
      status: rawOrder.status,
      createdAt: rawOrder.createdAt,
      totalAmount: rawOrder.totalAmount,
      discountTotal: rawOrder.discountTotal,
      couponCode: rawOrder.couponCode,
      shippingCompany: rawOrder.shippingCompany,
      trackingNumber: rawOrder.trackingNumber,
      trackingUrl: rawOrder.trackingUrl,
      shippingCountry: rawOrder.shippingCountry || "TR",
      shippingCost: Number(rawOrder.shippingCost || 0),
      shipEntegraTracking,
      items: (rawOrder.items || []).map((item) => ({
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        variation: item.variation,
        name: item.name,
        image: item.image,
        reviewUrl:
          rawOrder.status === "delivered" && rawOrder.orderId
            ? buildProductReviewUrl({
                categorySlug: item.categorySlug,
                productSlug: item.productSlug,
                orderId: rawOrder.orderId,
                productId: item.productId,
                email,
              })
            : null,
      })),
    },
  };
}
