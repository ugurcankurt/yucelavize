import {
  analyzeContent,
  type AnalysisResult,
  type CheckId,
  type ContentAnalysisInput,
} from "@power-seo/content-analysis";

export interface SeoSummary {
  percentage: number;
  grade: "good" | "ok" | "poor";
  score: number;
  maxScore: number;
  poor: AnalysisResult[];
  ok: AnalysisResult[];
  good: AnalysisResult[];
  recommendations: string[];
}

const SITE_URL = "https://www.yucelavize.com";

// Disable English-only academic, YMYL, E-E-A-T, AEO, and noisy checks
// that don't apply to Turkish e-commerce & storefront pages.
const DISABLED_NOISY_CHECKS: CheckId[] = [
  "external-links",
  "transition-words",
  "word-complexity",
  "inclusive-language",
  "title-sentiment",
  "title-power-word",
  "title-number",
  "table-of-contents",
  "nofollow-links",
  "secondary-keyphrases",
  "previously-used-keyphrase",
  "keyphrase-even-distribution",
  "keyphrase-distribution",
  "keyphrase-title-position",
  "keyphrase-length",
  "image-keyphrase",
  "competing-links",
  "content-freshness",
  "keyphrase-markup",
  "headline-analyzer",
  "inbound-internal-links",
  "sentence-length",
  "subheading-distribution",
  "url-length",
  "text-presence",
  "single-h1",
  "eeat-experience-depth",
  "eeat-original-research",
  "eeat-specificity-depth",
  "eeat-multimedia-evidence",
  "eeat-case-study-patterns",
  "eeat-author-schema",
  "eeat-topical-authority",
  "eeat-technical-vocabulary",
  "eeat-expert-hedging",
  "eeat-methodology-transparency",
  "eeat-author-social",
  "eeat-organization",
  "eeat-published-works",
  "eeat-expert-sourcing",
  "eeat-editorial-review",
  "eeat-source-quality",
  "eeat-ymyl-compliance",
  "eeat-conflict-disclosure",
  "eeat-content-accuracy",
  "eeat-correction-policy",
  "eeat-privacy-safety",
  "eeat-overall-score",
  "eeat-ymyl-multiplier",
  "intent-keyword-classification",
  "intent-sub-type",
  "intent-modifier-analysis",
  "intent-multi-detection",
  "intent-content-alignment",
  "intent-title-match",
  "intent-meta-match",
  "intent-heading-match",
  "intent-opening-match",
  "intent-conclusion-match",
  "intent-informational-completeness",
  "intent-transactional-elements",
  "intent-commercial-elements",
  "intent-navigational-clarity",
  "intent-format-match",
  "intent-signal-density",
  "intent-signal-distribution",
  "intent-depth-match",
  "intent-mixed-warning",
  "intent-cta-alignment",
  "intent-snippet-readiness",
  "intent-schema-readiness",
  "intent-paa-coverage",
  "intent-satisfaction-score",
  "intent-funnel-position",
  "intent-related-coverage",
  "intent-engagement-signals",
  "aeo-direct-answer",
  "aeo-faq-section",
  "aeo-fact-density",
  "aeo-tldr-summary",
  "aeo-concise-answers",
  "aeo-structured-data-hints",
  "aeo-citation-readiness",
  "aeo-entity-coverage",
];

const TURKISH_TITLES: Record<string, string> = {
  "title-presence": "SEO Başlık Uzunluğu",
  "title-keyphrase": "Başlıkta Odak Kelime",
  "meta-description-presence": "Meta Açıklama Uzunluğu",
  "meta-description-keyphrase": "Meta Açıklamada Odak Kelime",
  "keyphrase-density": "Odak Kelime Yoğunluğu",
  "keyphrase-introduction": "Giriş Paragrafında Odak Kelime",
  "keyphrase-slug": "URL'de Odak Kelime",
  "heading-structure": "Alt Başlık Yapısı (H2/H3)",
  "heading-keyphrase": "Alt Başlıklarda Odak Kelime",
  "word-count": "İçerik Uzunluğu",
  "image-alt": "Görsel Alt Etiketleri",
  "media-count": "Görsel Kullanımı",
  "internal-links": "İç Linkleme",
  "canonical-url": "Canonical URL (HTTPS)",
  "paragraph-length": "Paragraf Uzunluğu",
};

function localizeResult(
  result: AnalysisResult,
  wordCount: number,
  contentType: "product" | "blog"
): AnalysisResult {
  const trTitle = TURKISH_TITLES[result.id] || result.title;

  // Calibrate word-count threshold for e-commerce product pages (120+ words is ideal)
  if (result.id === "word-count" && contentType === "product") {
    if (wordCount >= 120) {
      return {
        ...result,
        title: trTitle,
        status: "good",
        score: result.maxScore,
        description: `Ürün açıklaması ${wordCount} kelime ile e-ticaret SEO için ideal uzunlukta.`,
      };
    }
    if (wordCount >= 60) {
      return {
        ...result,
        title: trTitle,
        status: "ok",
        score: Math.round(result.maxScore * 0.6),
        description: `Ürün açıklaması ${wordCount} kelime. 120+ kelimeye çıkarmanız SEO performansını güçlendirir.`,
      };
    }
    return {
      ...result,
      title: trTitle,
      status: "poor",
      score: 0,
      description: `Ürün açıklaması çok kısa (${wordCount} kelime). En az 120 kelime yazmanız önerilir.`,
    };
  }

  // Provide clean Turkish guidance per check ID and status
  const trDescriptions: Record<string, Record<string, string>> = {
    "title-presence": {
      good: "SEO başlık uzunluğu Google arama sonuçları için ideal aralıkta.",
      ok: "SEO başlığı biraz kısa veya uzun; 45–60 karakter aralığı idealdir.",
      poor: "SEO başlığı eksik veya çok kısa. En az 30 karakterlik açıklayıcı bir başlık yazın.",
    },
    "title-keyphrase": {
      good: "Odak anahtar kelime SEO başlığında yer alıyor.",
      ok: "Odak anahtar kelimeyi başlığın daha başına taşıyabilirsiniz.",
      poor: "Odak anahtar kelime SEO başlığında birebir geçmiyor. Başlığa ekleyin.",
    },
    "meta-description-presence": {
      good: "Meta açıklama uzunluğu (120–160 karakter) ideal seviyede.",
      ok: "Meta açıklama uzunluğunu 120–160 karakter aralığına yaklaştırabilirsiniz.",
      poor: "Meta açıklama eksik veya çok kısa. Tıklama oranını artırmak için 120–160 karakter özet ekleyin.",
    },
    "meta-description-keyphrase": {
      good: "Odak anahtar kelime meta açıklamada yer alıyor.",
      ok: "Odak anahtar kelime meta açıklamada kısmen geçiyor.",
      poor: "Odak anahtar kelime meta açıklamada geçmiyor. İlk 160 karakterde kullanın.",
    },
    "keyphrase-density": {
      good: "Odak anahtar kelime metin içinde dengeli (%0.5–%2.5) kullanılmış.",
      ok: "Odak anahtar kelime yoğunluğu biraz düşük veya yüksek; doğal şekilde dengeleyin.",
      poor: "Odak anahtar kelime metin içinde birebir geçmiyor. Açıklamaya 1–3 kez doğal olarak ekleyin.",
    },
    "keyphrase-introduction": {
      good: "Odak anahtar kelime ilk paragrafta yer alıyor.",
      ok: "Odak anahtar kelimeyi ilk paragrafın daha başına alabilirsiniz.",
      poor: "Odak anahtar kelime ilk paragrafta geçmiyor. Giriş cümlesinde kullanın.",
    },
    "keyphrase-slug": {
      good: "Odak anahtar kelime sayfa URL'sinde yer alıyor.",
      ok: "Odak kelimenin bir kısmı URL'de yer alıyor.",
      poor: "Odak anahtar kelime URL (slug) içinde geçmiyor.",
    },
    "heading-structure": {
      good: "Başlık hiyerarşisi (H2/H3) SEO kurallarına uygun.",
      ok: "İçeriği H2/H3 alt başlıklarla bölümlere ayırabilirsiniz.",
      poor: "Alt başlık yapısı eksik. Metni en az 1–2 H2 alt başlıkla bölün.",
    },
    "heading-keyphrase": {
      good: "Odak anahtar kelime alt başlıklarda kullanılmış.",
      ok: "Alt başlıklardan birine odak anahtar kelimeyi ekleyebilirsiniz.",
      poor: "İçerikte H2/H3 alt başlık yok veya odak kelime alt başlıklarda geçmiyor.",
    },
    "word-count": {
      good: `İçerik ${wordCount} kelime ile SEO için güçlü bir uzunlukta.`,
      ok: `İçerik ${wordCount} kelime. 300+ kelimeye çıkarmanız önerilir.`,
      poor: `İçerik ${wordCount} kelime ile kısa kalıyor. En az 300 kelime hedefleyin.`,
    },
    "image-alt": {
      good: "Tüm görsellerde SEO alt etiketi tanımlı.",
      ok: "Bazı görsellerde alt etiketi eksik.",
      poor: "Görsellerde alt etiketi eksik. Her görsele açıklayıcı alt metni ekleyin.",
    },
    "media-count": {
      good: "Görsel kullanımı sayfa etkileşimi için yeterli.",
      ok: "Sayfaya ek görsel ekleyerek görsel zenginliği artırabilirsiniz.",
      poor: "Sayfada görsel bulunmuyor. En az 1 kaliteli görsel ekleyin.",
    },
    "internal-links": {
      good: "Site içi linkleme mevcut; Google tarama ve otorite aktarımı destekleniyor.",
      ok: "İlgili kategori veya ürünlere 1–2 iç link daha ekleyebilirsiniz.",
      poor: "İç link bulunamadı. İlgili kategori, koleksiyon veya ürün sayfalarına 1–2 link ekleyin.",
    },
    "canonical-url": {
      good: "HTTPS Canonical URL tanımlı.",
      ok: "Canonical URL ayarlarını kontrol edin.",
      poor: "Canonical URL eksik.",
    },
    "paragraph-length": {
      good: "Paragraf uzunlukları kolay okunabilir seviyede.",
      ok: "Bazı paragraflar biraz uzun; daha kısa paragraflara bölebilirsiniz.",
      poor: "Paragraflar çok uzun. Okunabilirlik için 2–3 cümlelik kısa paragraflar kullanın.",
    },
  };

  const localizedDesc =
    trDescriptions[result.id]?.[result.status] || result.description;

  return {
    ...result,
    title: trTitle,
    description: localizedDesc,
  };
}

export function stripHtml(html: string): string {
  return (html || "").replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
}

export function runSeoAnalysis(params: {
  title: string;
  metaDescription?: string;
  content: string;
  slug?: string;
  canonicalPath?: string;
  focusKeyphrase?: string;
  images?: { src: string; alt?: string }[];
  contentType?: "product" | "blog";
}): SeoSummary {
  const contentType = params.contentType || "product";
  const plainContent = stripHtml(params.content);
  const wordCount = plainContent
    ? plainContent.split(/\s+/).filter(Boolean).length
    : 0;
  const plainDesc = stripHtml(params.metaDescription || params.content).slice(0, 160);

  const fullTitle = params.title.trim()
    ? params.title.includes("Yücel Avize")
      ? params.title.trim()
      : `${params.title.trim()} | Yücel Avize`
    : "";

  const htmlContent = params.content.includes("<")
    ? params.content
    : params.content.trim()
      ? `<p>${params.content.trim()}</p>`
      : "";

  const input: ContentAnalysisInput = {
    title: fullTitle,
    metaDescription: plainDesc,
    content: htmlContent,
    focusKeyphrase: params.focusKeyphrase?.trim() || params.title.trim(),
    slug: params.slug || "",
    canonicalUrl: params.canonicalPath ? `${SITE_URL}${params.canonicalPath}` : undefined,
    siteUrl: SITE_URL,
    locale: "tr-TR",
    expectedIntent: contentType === "product" ? "transactional" : "informational",
    images: params.images || [],
  };

  const output = analyzeContent(input, {
    disabledChecks: DISABLED_NOISY_CHECKS,
  });

  const activeResults = output.results
    .filter((r) => r.status !== "na")
    .map((r) => localizeResult(r, wordCount, contentType));

  const poor = activeResults.filter((r) => r.status === "poor");
  const ok = activeResults.filter((r) => r.status === "ok");
  const good = activeResults.filter((r) => r.status === "good");

  const totalScore = activeResults.reduce((sum, r) => sum + r.score, 0);
  const totalMax = activeResults.reduce((sum, r) => sum + r.maxScore, 0);

  const percentage =
    totalMax > 0
      ? Math.min(100, Math.max(0, Math.round((totalScore / totalMax) * 100)))
      : 0;

  const grade: "good" | "ok" | "poor" =
    percentage >= 70 ? "good" : percentage >= 45 ? "ok" : "poor";

  return {
    percentage,
    grade,
    score: totalScore,
    maxScore: totalMax,
    poor,
    ok,
    good,
    recommendations: poor.map((r) => `${r.title}: ${r.description}`),
  };
}
