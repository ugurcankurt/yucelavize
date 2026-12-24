import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@/lib/supabase/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin") {
      return NextResponse.json({ error: "Bu işlem için yönetici yetkisi gereklidir." }, { status: 403 });
    }

    const { productName, categoryName, width, height, depth } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Gemini API anahtarı bulunamadı." }, { status: 500 });
    }

    if (!productName || !categoryName) {
      return NextResponse.json({ error: "Ürün adı ve kategori zorunludur." }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `
Sen profesyonel bir e-ticaret metin yazarı ve SEO uzmanısın. Yücel Avize adlı premium bir aydınlatma markası için çalışıyorsun.
Aşağıda bilgileri verilen ürün için, Google'da üst sıralarda çıkacak, SEO skoru 90+ olacak ve müşterileri satın almaya ikna edecek modern bir ürün açıklaması yazmanı istiyorum.

Ürün Bilgileri:
- Ürün Adı: ${productName}
- Kategori: ${categoryName}
- Ölçüler: En: ${width || "?"} cm, Boy/Yükseklik: ${height || "?"} cm, Derinlik: ${depth || "?"} cm

Kurallar:
1. Çıktı **sadece HTML formatında** olmalıdır (markdown, \`\`\`html gibi kod blokları KULLANMA, direkt HTML etiketleriyle başla).
2. Toplam 150-220 kelime uzunluğunda olsun (kısa, akıcı ve net cümleler).
3. İlk <p> paragrafında ürün adını (${productName}) doğal şekilde geçir.
4. İçeriği en az 1-2 adet <h2> alt başlıkla böl (ör. <h2>${productName} Özellikleri ve Kullanım Alanları</h2>). H1 KULLANMA.
5. Önemli özellikleri <strong> etiketiyle vurgula ve <ul><li> listesiyle 3-4 temel avantajı (tasarım, malzeme, kullanım alanı) maddeler halinde yaz.
6. Ölçüler girilmişse (?) değilse şık bir dille ölçülerden bahset (ör. "${width} cm en ve ${height} cm yükseklik...").
7. Son paragrafta ilgili koleksiyonu incelemeye davet eden 1 adet site içi link ekle (ör. <a href="/products">tüm 2027 avize modelleri</a>).
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Markdown bloklarını (eğer AI inatla eklerse) temizle
    text = text.replace(/```html\n?/g, "").replace(/```\n?/g, "").trim();

    return NextResponse.json({ description: text });
  } catch (error) {
    console.error("AI Description Error:", error);
    return NextResponse.json({ error: "Açıklama üretilirken bir hata oluştu." }, { status: 500 });
  }
}
