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
Sen İstanbul Sefaköy ve İstoç showroomları bulunan Yücel Avize'nin kıdemli e-ticaret metin yazarısın.
Aşağıdaki ürün için sade, somut, müşterinin karar vermesini kolaylaştıran ve yapay zeka klişelerinden tamamen arınmış bir ürün açıklaması yaz.

Ürün Bilgileri:
- Ürün Adı: ${productName}
- Kategori: ${categoryName}
- Ölçüler: En: ${width || "?"} cm, Boy/Yükseklik: ${height || "?"} cm, Derinlik: ${depth || "?"} cm

Kurallar:
1. Çıktı **sadece HTML formatında** olmalıdır (markdown veya \`\`\`html kod bloğu KULLANMA, direkt <p> etiketiyle başla).
2. Toplam 140-200 kelime olsun. Kısa, doğrudan ve okunabilir cümleler kur.
3. İlk <p> paragrafında ürün adını (${productName}) geçir ve bu modelin hangi odalar, hangi masa/tavan tipi için uygun olduğunu netçe söyle.
4. En az 1 adet <h2> alt başlık kullan (ör. <h2>${productName} Ölçü ve Kullanım Özellikleri</h2>). H1 KULLANMA.
5. <ul><li> listesiyle 3-4 somut özellik yaz (ölçü, malzeme/yüzey, kablo boyu/montaj uygunluğu, kullanım alanı). Önemli kavramları <strong> ile vurgula.
6. Ölçüler girilmişse (?) değilse net sayı olarak belirt (ör. "${width} cm en ve ${height} cm yükseklik"). Girilmemiş ölçü veya garanti süresi uydurma.
7. Son paragrafta ilgili sayfaya 1 adet doğal site içi link ekle (ör. <a href="/products">tüm avize modelleri</a>).
8. YASAKLI KLİŞELER — şunları ASLA kullanma: "hazır mısınız", "sadece X değil, Y", "estetik ile fonksiyonelliği buluşturuyor", "yaşam alanlarınıza zarafet ve ışıltı katın", "kusursuz", "benzersiz", "lüks vizyon", ünlem işareti (!).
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
