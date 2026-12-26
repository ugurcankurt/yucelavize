"use server";

import { createClient } from "@/lib/supabase/server";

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
    items: {
      quantity: number;
      unitPrice: number;
      variation?: string | null;
      name: string;
      image: string | null;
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

  return {
    order: data as TrackedOrderResult["order"],
  };
}
