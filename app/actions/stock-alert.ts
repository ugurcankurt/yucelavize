"use server";

import { resend } from "@/lib/resend";

export interface StockAlertState {
  success?: boolean;
  suppressed?: boolean;
  error?: string;
}

export async function requestStockAlert(
  _prevState: StockAlertState,
  formData: FormData
): Promise<StockAlertState> {
  const contact = (formData.get("contact") as string || "").trim();
  const productName = (formData.get("productName") as string || "").trim();
  const productSlug = (formData.get("productSlug") as string || "").trim();
  const honeypot = (formData.get("hp") as string || "").trim();

  if (honeypot) return { success: true, suppressed: true };

  if (!contact || contact.length < 5) {
    return { error: "Lütfen geçerli bir e-posta adresi veya telefon numarası girin." };
  }

  try {
    const { error } = await resend.emails.send({
      from: "Yücel Avize Stok Bildirimi <siparis@yucelavize.com>",
      to: ["info@yucelavize.com", "siparis@yucelavize.com"],
      subject: `Stok Bildirim Talebi: ${productName}`,
      text: [
        `Bir müşteri tükenen ürün için stok bildirimi talep etti:`,
        ``,
        `Ürün: ${productName}`,
        `Link: https://www.yucelavize.com/products/${productSlug}`,
        `Müşteri İletişim (E-posta / Tel): ${contact}`,
        `Tarih: ${new Date().toLocaleString("tr-TR")}`,
      ].join("\n"),
    });

    if (error) {
      console.error("Stock alert email error:", error);
      return { error: "Talebiniz kaydedilemedi. Lütfen tekrar deneyin." };
    }

    return { success: true };
  } catch (err) {
    console.error("Stock alert error:", err);
    return { error: "Beklenmeyen bir hata oluştu." };
  }
}
