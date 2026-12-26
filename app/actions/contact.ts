"use server";

import { resend } from "@/lib/resend";

export interface ContactFormState {
  success?: boolean;
  suppressed?: boolean;
  error?: string;
}

export async function submitContactForm(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = (formData.get("name") as string || "").trim();
  const email = (formData.get("email") as string || "").trim();
  const phone = (formData.get("phone") as string || "").trim();
  const orderNo = (formData.get("orderNo") as string || "").trim();
  const message = (formData.get("message") as string || "").trim();
  const honeypot = (formData.get("website") as string || "").trim();

  // Bot trap (show success UI to bot, suppress conversion tracking on client)
  if (honeypot) {
    return { success: true, suppressed: true };
  }

  if (!email || !phone || !message) {
    return { error: "Lütfen e-posta, telefon ve mesaj alanlarını eksiksiz doldurun." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { error: "Lütfen geçerli bir e-posta adresi girin." };
  }

  if (message.length < 10) {
    return { error: "Mesajınız en az 10 karakter olmalıdır." };
  }

  try {
    const { error } = await resend.emails.send({
      from: "Yücel Avize İletişim <siparis@yucelavize.com>",
      to: ["info@yucelavize.com", "siparis@yucelavize.com"],
      replyTo: email,
      subject: `İletişim Formu: ${name || email}${orderNo ? ` (Sipariş #${orderNo})` : ""}`,
      text: [
        `Yeni İletişim Formu Mesajı`,
        `--------------------------`,
        `Ad Soyad: ${name || "Belirtilmedi"}`,
        `E-posta: ${email}`,
        `Telefon: ${phone}`,
        `Sipariş No: ${orderNo || "Yok"}`,
        ``,
        `Mesaj:`,
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Contact email send error:", error);
      return { error: "Mesajınız gönderilirken bir hata oluştu. Lütfen WhatsApp veya telefon üzerinden ulaşın." };
    }

    return { success: true };
  } catch (err) {
    console.error("Contact form error:", err);
    return { error: "Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin." };
  }
}
