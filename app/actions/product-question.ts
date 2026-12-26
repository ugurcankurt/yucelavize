"use server";

import { resend } from "@/lib/resend";

export interface ProductQuestionState {
  success?: boolean;
  suppressed?: boolean;
  error?: string;
}

export async function submitProductQuestion(
  _prevState: ProductQuestionState,
  formData: FormData
): Promise<ProductQuestionState> {
  const productName = (formData.get("productName") as string || "").trim();
  const productUrl = (formData.get("productUrl") as string || "").trim();
  const productSku = (formData.get("productSku") as string || "").trim();
  const name = (formData.get("name") as string || "").trim();
  const contact = (formData.get("contact") as string || "").trim();
  const question = (formData.get("question") as string || "").trim();
  const honeypot = (formData.get("hp") as string || "").trim();

  if (honeypot) return { success: true, suppressed: true };

  if (!contact || !question) {
    return { error: "Lütfen iletişim bilginizi ve sorunuzu yazın." };
  }

  if (question.length < 6) {
    return { error: "Lütfen sorunuzu biraz daha detaylı yazın." };
  }

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);

  try {
    const { error } = await resend.emails.send({
      from: "Yücel Avize Ürün Sorusu <siparis@yucelavize.com>",
      to: ["info@yucelavize.com", "siparis@yucelavize.com"],
      ...(isEmail ? { replyTo: contact } : {}),
      subject: `Ürün Sorusu: ${productName}`,
      text: [
        `Yeni Ürün Sorusu`,
        `----------------`,
        `Ürün: ${productName}`,
        `SKU: ${productSku || "-"}`,
        `Link: ${productUrl}`,
        ``,
        `Müşteri: ${name || "Belirtilmedi"}`,
        `İletişim: ${contact}`,
        ``,
        `Soru:`,
        question,
      ].join("\n"),
    });

    if (error) {
      console.error("Product question email error:", error);
      return { error: "Sorunuz iletilirken bir hata oluştu. Lütfen WhatsApp üzerinden yazın." };
    }

    return { success: true };
  } catch (err) {
    console.error("Product question error:", err);
    return { error: "Beklenmeyen bir hata oluştu." };
  }
}
