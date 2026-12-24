"use server";

import { createClient } from "@/lib/supabase/server";
import { resend } from "@/lib/resend";

export interface ReturnRequestInput {
  orderId: string;
  requestType: "return" | "exchange" | "broken_part";
  reason: string;
  details: string;
  iban?: string;
}

const REQUEST_TYPE_LABELS: Record<string, string> = {
  return: "İade Talebi",
  exchange: "Değişim Talebi",
  broken_part: "Kırık / Hasarlı Parça Yenileme",
};

export async function submitReturnRequest(input: ReturnRequestInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Bu işlem için giriş yapmanız gerekir." };
  }

  if (!input.reason?.trim() || !input.details?.trim() || input.details.trim().length < 10) {
    return { error: "Lütfen talep nedeninizi ve en az 10 karakterlik açıklamayı girin." };
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      user_id,
      status,
      customer_name,
      customer_email,
      customer_phone,
      total_amount,
      created_at,
      order_items (
        quantity,
        unit_price,
        product:products (name, sku)
      )
    `
    )
    .eq("id", input.orderId)
    .eq("user_id", user.id)
    .single();

  if (error || !order) {
    return { error: "Sipariş bulunamadı." };
  }

  if (order.status !== "delivered") {
    return { error: "İade veya değişim talebi yalnızca teslim edilen siparişler için oluşturulabilir." };
  }

  const shortOrderId = order.id.split("-")[0].toUpperCase();
  const typeLabel = REQUEST_TYPE_LABELS[input.requestType] || "İade / Değişim Talebi";
  const itemsText = (order.order_items || [])
    .map((item: any) => `- ${item.product?.name || "Ürün"} (SKU: ${item.product?.sku || "-"}) x${item.quantity}`)
    .join("\n");

  try {
    await Promise.allSettled([
      resend.emails.send({
        from: "Yücel Avize İade Sistemi <siparis@yucelavize.com>",
        to: ["siparis@yucelavize.com", "info@yucelavize.com"],
        replyTo: order.customer_email || user.email || undefined,
        subject: `${typeLabel} — Sipariş #${shortOrderId}`,
        text: [
          `Yeni ${typeLabel}`,
          `==========================`,
          `Sipariş No: #${shortOrderId}`,
          `Müşteri: ${order.customer_name}`,
          `E-posta: ${order.customer_email || user.email}`,
          `Telefon: ${order.customer_phone}`,
          `Toplam Tutar: ₺${Number(order.total_amount).toLocaleString("tr-TR")}`,
          ``,
          `Talep Tipi: ${typeLabel}`,
          `Neden: ${input.reason}`,
          ...(input.iban?.trim() ? [`İade IBAN: ${input.iban.trim()}`] : []),
          ``,
          `Açıklama:`,
          input.details.trim(),
          ``,
          `Sipariş Ürünleri:`,
          itemsText,
        ].join("\n"),
      }),
      ...(order.customer_email
        ? [
            resend.emails.send({
              from: "Yücel Avize <siparis@yucelavize.com>",
              to: [order.customer_email],
              subject: `${typeLabel} Alındı (#${shortOrderId})`,
              text: [
                `Merhaba ${order.customer_name},`,
                ``,
                `#${shortOrderId} numaralı siparişiniz için oluşturduğunuz "${typeLabel}" bize ulaştı.`,
                `Ekibimiz talebinizi inceleyip en kısa sürede sizinle iletişime geçecektir.`,
                ``,
                `Hızlı destek için WhatsApp: +90 543 154 34 57`,
                `Yücel Avize`,
              ].join("\n"),
            }),
          ]
        : []),
    ]);

    return { success: true };
  } catch (err) {
    console.error("Return request email error:", err);
    return { error: "Talebiniz gönderilirken bir hata oluştu. Lütfen WhatsApp üzerinden ulaşın." };
  }
}
