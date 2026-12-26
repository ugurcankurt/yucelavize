"use server";

import { resend } from "@/lib/resend";

export interface NewsletterState {
  success?: boolean;
  suppressed?: boolean;
  error?: string;
}

export async function subscribeNewsletter(
  _prevState: NewsletterState,
  formData: FormData
): Promise<NewsletterState> {
  const email = (formData.get("email") as string || "").trim().toLowerCase();
  const honeypot = (formData.get("company") as string || "").trim();

  if (honeypot) {
    return { success: true, suppressed: true };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return { error: "Lütfen geçerli bir e-posta adresi girin." };
  }

  try {
    const { error } = await resend.emails.send({
      from: "Yücel Avize Bülten <siparis@yucelavize.com>",
      to: ["info@yucelavize.com"],
      subject: `Yeni Bülten Abonesi: ${email}`,
      text: `Web sitesi bültenine yeni abone kaydı:\n\nE-posta: ${email}\nTarih: ${new Date().toLocaleString("tr-TR")}`,
    });

    if (error) {
      console.error("Newsletter notification error:", error);
      return { error: "Abonelik sırasında bir hata oluştu. Lütfen tekrar deneyin." };
    }

    return { success: true };
  } catch (err) {
    console.error("Newsletter error:", err);
    return { error: "Abonelik sırasında bir hata oluştu. Lütfen tekrar deneyin." };
  }
}
