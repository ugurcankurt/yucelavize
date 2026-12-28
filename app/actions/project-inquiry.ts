"use server";

import { resend } from "@/lib/resend";

export interface ProjectInquiryState {
  success?: boolean;
  suppressed?: boolean;
  error?: string;
}

export async function submitProjectInquiry(
  _prevState: ProjectInquiryState,
  formData: FormData
): Promise<ProjectInquiryState> {
  const name = ((formData.get("name") as string) || "").trim();
  const company = ((formData.get("company") as string) || "").trim();
  const email = ((formData.get("email") as string) || "").trim();
  const phone = ((formData.get("phone") as string) || "").trim();
  const projectType = ((formData.get("projectType") as string) || "").trim();
  const dimensions = ((formData.get("dimensions") as string) || "").trim();
  const city = ((formData.get("city") as string) || "").trim();
  const message = ((formData.get("message") as string) || "").trim();
  const honeypot = ((formData.get("website") as string) || "").trim();

  if (honeypot) {
    return { success: true, suppressed: true };
  }

  if (!name || !phone || !email || !message) {
    return {
      error:
        "Lütfen ad soyad, telefon, e-posta ve proje detayları alanlarını eksiksiz doldurun.",
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { error: "Lütfen geçerli bir e-posta adresi girin." };
  }

  if (message.length < 15) {
    return {
      error:
        "Projeniz hakkında en az birkaç kelimelik (15+ karakter) bilgi paylaşın.",
    };
  }

  try {
    const { error } = await resend.emails.send({
      from: "Yücel Avize Proje Ekibi <siparis@yucelavize.com>",
      to: ["info@yucelavize.com", "siparis@yucelavize.com"],
      replyTo: email,
      subject: `Özel Tasarım & Mimari Proje Talebi: ${projectType || "Genel"} — ${name}`,
      text: [
        `Yeni Özel Tasarım Avize / Aydınlatma Proje Talebi`,
        `=================================================`,
        `Ad Soyad: ${name}`,
        `Firma / Mimarlık Ofisi: ${company || "Bireysel / Belirtilmedi"}`,
        `Telefon: ${phone}`,
        `E-posta: ${email}`,
        `Şehir / Ülke: ${city || "Belirtilmedi"}`,
        `Proje Türü: ${projectType || "Belirtilmedi"}`,
        `Tavan Yüksekliği & Alan Ölçüsü: ${dimensions || "Belirtilmedi"}`,
        ``,
        `Proje Detayları & Talepler:`,
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Project inquiry email send error:", error);
      return {
        error:
          "Talebiniz gönderilirken bir hata oluştu. Lütfen WhatsApp proje hattımızdan (+90 543 154 34 57) doğrudan ulaşın.",
      };
    }

    return { success: true };
  } catch (err) {
    console.error("Project inquiry error:", err);
    return {
      error: "Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
    };
  }
}
