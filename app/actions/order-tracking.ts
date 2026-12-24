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

  // Fetch orders matching the email, then match by full UUID or 8-char prefix
  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      status,
      created_at,
      total_amount,
      discount_total,
      coupon_code,
      shipping_company,
      tracking_number,
      tracking_url,
      customer_email,
      order_items (
        quantity,
        unit_price,
        product:products (
          name,
          images
        )
      )
    `
    )
    .ilike("customer_email", email)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Order tracking query error:", error);
    return { error: "Sipariş sorgulanırken bir hata oluştu." };
  }

  const matched = (orders || []).find(
    (o) =>
      o.id.toLowerCase() === rawCode ||
      o.id.toLowerCase().startsWith(rawCode)
  );

  if (!matched) {
    return {
      error:
        "Bu sipariş numarası ve e-posta adresiyle eşleşen bir sipariş bulunamadı. Lütfen bilgilerinizi kontrol edin.",
    };
  }

  return {
    order: {
      shortId: matched.id.split("-")[0].toUpperCase(),
      status: matched.status,
      createdAt: matched.created_at,
      totalAmount: Number(matched.total_amount || 0),
      discountTotal: Number(matched.discount_total || 0),
      couponCode: matched.coupon_code || null,
      shippingCompany: matched.shipping_company || null,
      trackingNumber: matched.tracking_number || null,
      trackingUrl: matched.tracking_url || null,
      items: (matched.order_items || []).map((item: any) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unit_price || 0),
        name: item.product?.name || "Ürün",
        image: item.product?.images?.[0] || null,
      })),
    },
  };
}
