import {
  analyzeContent,
  type AnalysisResult,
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
    expectedIntent: params.contentType === "product" ? "transactional" : "informational",
    images: params.images || [],
  };

  const output = analyzeContent(input);

  // Focus on actionable checks (exclude 'na' results)
  const activeResults = output.results.filter((r) => r.status !== "na");
  const poor = activeResults.filter((r) => r.status === "poor");
  const ok = activeResults.filter((r) => r.status === "ok");
  const good = activeResults.filter((r) => r.status === "good");

  const percentage =
    output.maxScore > 0
      ? Math.min(100, Math.max(0, Math.round((output.score / output.maxScore) * 100)))
      : 0;

  const grade: "good" | "ok" | "poor" =
    percentage >= 70 ? "good" : percentage >= 45 ? "ok" : "poor";

  return {
    percentage,
    grade,
    score: output.score,
    maxScore: output.maxScore,
    poor,
    ok,
    good,
    recommendations: output.recommendations || [],
  };
}
