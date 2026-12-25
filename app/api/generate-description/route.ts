import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface ProductBrief {
  productName: string;
  categoryName: string;
  width?: string | number;
  height?: string | number;
  depth?: string | number;
}

function buildSmartLightingDescription({
  productName,
  categoryName,
  width,
  height,
  depth,
}: ProductBrief): string {
  const lower = `${productName} ${categoryName}`.toLocaleLowerCase("tr-TR");

  // 1. Detect finish / color
  const finishes: string[] = [];
  if (lower.includes("gold") || lower.includes("altın")) finishes.push("fırçalanmış gold kaplama");
  if (lower.includes("siyah")) finishes.push("mat siyah elektrostatik boyalı gövde");
  if (lower.includes("amber")) finishes.push("amber cam detaylar");
  if (lower.includes("zümrüt") || lower.includes("yeşil")) finishes.push("zümrüt yeşili cam detaylar");
  if (lower.includes("krom") || lower.includes("gümüş")) finishes.push("parlak krom gövde");
  const finishText =
    finishes.length > 0 ? finishes.join(" ve ") : "dayanıklı metal gövde ve özenli yüzey işçiliği";

  // 2. Detect glass / lighting type
  const isLed = lower.includes("led");
  const isTexturedGlass = lower.includes("dokulu cam") || lower.includes("çatlak cam");
  const isCrystal = lower.includes("kristal") || lower.includes("çakıl taş");
  const isGlobe = lower.includes("küre");

  let lightFeature =
    "E27/E14 standart duy uyumluluğu sayesinde dilediğiniz Kelvin değerinde (2700K–3000K gün ışığı veya beyaz) LED ampul kullanabilirsiniz.";
  if (isLed) {
    lightFeature =
      "Entegre LED aydınlatma sistemi düşük enerji tüketimiyle yüksek ışık verimi sunar ve odaya homojen aydınlatma sağlar.";
  } else if (isGlobe) {
    lightFeature =
      "Küre başlık formu ışığı yumuşatarak dağıtır; doğrudan göz almasını engeller ve konforlu bir ortam ışığı oluşturur.";
  } else if (isTexturedGlass) {
    lightFeature =
      "Dokulu cam başlıklar ışığı kırarak duvar ve tavanda sıcak, derinlikli yansımalar oluşturur.";
  } else if (isCrystal) {
    lightFeature =
      "Kristal ve taş detaylı cam yapısı ışığı çok yönlü kırarak mekanda belirgin bir odak noktası yaratır.";
  }

  // 3. Detect room / usage & matching internal link
  let roomUsage = "salon, oturma odası ve yemek alanları";
  let internalLinkHref = "/products";
  let internalLinkText = "tüm avize modelleri";

  if (lower.includes("galeri") || lower.includes("şelale") || lower.includes("proje") || lower.includes("dubleks")) {
    roomUsage = "yüksek tavanlı villalar, dubleks galeri boşlukları, otel lobileri ve restoran projeleri";
    internalLinkHref = "/kategori/proje-aydinlatma-urunleri";
    internalLinkText = "proje aydınlatma ve galeri boşluğu avizeleri";
  } else if (lower.includes("yemek") || lower.includes("sıralı") || lower.includes("çizgisel") || lower.includes("dikdörtgen")) {
    roomUsage = "yemek masası üstü, mutfak adası ve uzun masa düzenleri";
    internalLinkHref = "/collections/yemek-masasi-avizeleri";
    internalLinkText = "yemek masası avizeleri";
  } else if (lower.includes("aplik") || lower.includes("duvar")) {
    roomUsage = "yatak odası başucu, salon duvarları, antre ve koridorlar";
    internalLinkHref = "/kategori/aplik";
    internalLinkText = "modern duvar aplik modelleri";
  } else if (lower.includes("plafonyer")) {
    roomUsage = "alçak tavanlı salonlar, yatak odaları, mutfaklar ve antreler";
    internalLinkHref = "/kategori/plafonyer";
    internalLinkText = "plafonyer avize modelleri";
  } else if (lower.includes("lambader")) {
    roomUsage = "salon koltuk yanları, okuma köşeleri ve çalışma alanları";
    internalLinkHref = "/kategori/lambader";
    internalLinkText = "modern lambader modelleri";
  } else if (lower.includes("yatak") || lower.includes("tekli")) {
    roomUsage = "yatak odası komodin üstü, antre ve daha kompakt yaşam alanları";
    internalLinkHref = "/collections/yatak-odasi-avizeleri";
    internalLinkText = "yatak odası avizeleri";
  } else if (lower.includes("salon") || lower.includes("yuvarlak") || lower.includes("katlı") || lower.includes("çember")) {
    roomUsage = "geniş salonlar, oturma odaları ve modern yaşam alanları";
    internalLinkHref = "/collections/salon-avizeleri";
    internalLinkText = "salon avize modelleri";
  }

  // 4. Dimensions text
  const dimParts: string[] = [];
  if (width && String(width).trim() && String(width) !== "?") dimParts.push(`${width} cm en`);
  if (height && String(height).trim() && String(height) !== "?") dimParts.push(`${height} cm yükseklik`);
  if (depth && String(depth).trim() && String(depth) !== "?") dimParts.push(`${depth} cm derinlik`);

  const dimensionSentence =
    dimParts.length > 0
      ? `<strong>${dimParts.join(", ")}</strong> ölçülerindeki gövdesi mekan oranıyla dengeli bir duruş sağlar.`
      : `Orantılı gövde ölçüleri sayesinde standart ve yüksek tavanlı mekanlarda dengeli bir görünüm sunar.`;

  const cableFeature =
    lower.includes("aplik") || lower.includes("plafonyer") || lower.includes("lambader")
      ? `<li><strong>Kolay Kurulum:</strong> Standart elektrik tesisatına uyumlu bağlantı aparatlarıyla pratik montaj imkanı.</li>`
      : `<li><strong>Ayarlanabilir Askı Boyu:</strong> Kablo veya askı yüksekliği tavan ve masa mesafenize göre montaj sırasında kolayca ayarlanabilir.</li>`;

  return [
    `<p><strong>${productName}</strong>, ${roomUsage} için tasarlanmış modern bir ${categoryName.toLocaleLowerCase("tr-TR")} modelidir. ${finishText.charAt(0).toUpperCase() + finishText.slice(1)} ile üretilen tasarım, mekanda net ve dengeli bir ışık dağılımı sağlar. ${dimensionSentence}</p>`,
    `<h2>${productName} Teknik ve Kullanım Özellikleri</h2>`,
    `<ul>`,
    `  <li><strong>Malzeme ve Yüzey:</strong> Uzun ömürlü kullanım için seçilmiş ${finishText}.</li>`,
    `  <li><strong>Işık Performansı:</strong> ${lightFeature}</li>`,
    `  ${cableFeature}`,
    `  <li><strong>Kullanım Alanı:</strong> ${roomUsage.charAt(0).toUpperCase() + roomUsage.slice(1)} için uyumlu ölçek ve form.</li>`,
    `</ul>`,
    `<p>İstanbul Sefaköy ve İstoç showroom güvencesiyle sunulan <strong>${productName}</strong>, özel korumalı ambalajla tüm Türkiye&apos;ye <strong>ücretsiz kargo</strong> avantajıyla 1–4 iş günü içinde gönderilir. Benzer tasarımları karşılaştırmak için <a href="${internalLinkHref}">${internalLinkText}</a> sayfamızı inceleyebilirsiniz.</p>`,
  ].join("\n");
}

async function tryGroqGeneration(prompt: string): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
        max_tokens: 700,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim().length > 40 ? text : null;
  } catch {
    return null;
  }
}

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
      return NextResponse.json(
        { error: "Bu işlem için yönetici yetkisi gereklidir." },
        { status: 403 }
      );
    }

    const { productName, categoryName, width, height, depth } = await req.json();

    if (!productName || !categoryName) {
      return NextResponse.json(
        { error: "Ürün adı ve kategori zorunludur." },
        { status: 400 }
      );
    }

    // 1. Optional fast free Groq LLM (if GROQ_API_KEY is configured, 8s timeout)
    if (process.env.GROQ_API_KEY) {
      const prompt = `Sen İstanbul Sefaköy ve İstoç showroomları bulunan Yücel Avize'nin kıdemli e-ticaret metin yazarısın.
Aşağıdaki ürün için sade, somut, müşterinin karar vermesini kolaylaştıran ve yapay zeka klişelerinden tamamen arınmış bir ürün açıklaması yaz.

Ürün Adı: ${productName}
Kategori: ${categoryName}
Ölçüler: En: ${width || "?"} cm, Boy/Yükseklik: ${height || "?"} cm, Derinlik: ${depth || "?"} cm

Kurallar:
1. Çıktı sadece HTML formatında olsun (markdown kod bloğu kullanma, <p> ile başla).
2. 140-200 kelime olsun.
3. En az 1 adet <h2> ve 3-4 maddelik <ul><li> listesi içersin.
4. Son paragrafta <a href="/products">tüm avize modelleri</a> linki olsun.
5. Şunları ASLA kullanma: "hazır mısınız", "sadece X değil", "kusursuz", "benzersiz", "eşsiz", "mükemmel", ünlem (!).`;

      const aiText = await tryGroqGeneration(prompt);
      if (aiText) {
        const cleaned = aiText.replace(/```html\n?/g, "").replace(/```\n?/g, "").trim();
        return NextResponse.json({ description: cleaned, provider: "groq" });
      }
    }

    // 2. Instant, 100% free, zero-API-key, zero-timeout Yücel Avize Smart Template Engine
    const description = buildSmartLightingDescription({
      productName,
      categoryName,
      width,
      height,
      depth,
    });

    return NextResponse.json({ description, provider: "local-smart" });
  } catch (error) {
    console.error("Description Generation Error:", error);
    return NextResponse.json(
      { error: "Açıklama üretilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
