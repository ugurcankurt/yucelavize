"use client";

import { useMemo, useState } from "react";
import { runSeoAnalysis, stripHtml } from "@/lib/seo-analyzer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  SearchCheck,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Globe,
} from "lucide-react";

interface SeoAnalyzerPanelProps {
  title: string;
  metaDescription?: string;
  content: string;
  slug?: string;
  canonicalPath?: string;
  images?: { src: string; alt?: string }[];
  contentType: "product" | "blog";
}

export function SeoAnalyzerPanel({
  title,
  metaDescription,
  content,
  slug,
  canonicalPath,
  images,
  contentType,
}: SeoAnalyzerPanelProps) {
  const [focusKeyphrase, setFocusKeyphrase] = useState("");
  const [showGoodChecks, setShowGoodChecks] = useState(false);

  const analysis = useMemo(
    () =>
      runSeoAnalysis({
        title,
        metaDescription,
        content,
        slug,
        canonicalPath,
        focusKeyphrase: focusKeyphrase || title,
        images,
        contentType,
      }),
    [title, metaDescription, content, slug, canonicalPath, focusKeyphrase, images, contentType]
  );

  const previewTitle = title.trim()
    ? title.includes("Yücel Avize")
      ? title.trim()
      : `${title.trim()} | Yücel Avize`
    : "Sayfa Başlığı | Yücel Avize";

  const previewDesc =
    stripHtml(metaDescription || content).slice(0, 160) ||
    "Meta açıklaması burada görünecektir. Arama sonuçlarında tıklama oranını artırmak için 120-160 karakter arası açıklayıcı bir özet yazın.";

  const previewUrl = `https://www.yucelavize.com${canonicalPath || (slug ? `/${slug}` : "")}`;

  const gradeConfig = {
    good: {
      label: "İyi SEO",
      barClass: "bg-emerald-500",
      badgeClass:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    },
    ok: {
      label: "Geliştirilebilir",
      barClass: "bg-amber-500",
      badgeClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    },
    poor: {
      label: "Zayıf SEO",
      barClass: "bg-destructive",
      badgeClass: "bg-destructive/15 text-destructive border-destructive/30",
    },
  }[analysis.grade];

  return (
    <Card className="shadow-sm border-border/60">
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SearchCheck className="w-5 h-5 text-primary" />
            <CardTitle className="text-base sm:text-lg">
              Canlı SEO Analizi
            </CardTitle>
          </div>
          <Badge variant="secondary" className={`font-bold ${gradeConfig.badgeClass}`}>
            {analysis.percentage}/100 · {gradeConfig.label}
          </Badge>
        </div>
        <CardDescription>
          @power-seo/content-analysis motoru ile gerçek zamanlı Yoast tarzı SEO puanlaması.
        </CardDescription>

        {/* Score Bar */}
        <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden mt-3">
          <div
            className={`h-full transition-all duration-300 ${gradeConfig.barClass}`}
            style={{ width: `${analysis.percentage}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Focus Keyphrase Input */}
        <div className="space-y-1.5">
          <Label htmlFor="seo_focus_keyphrase" className="text-xs font-semibold">
            Odak Anahtar Kelime (Test İçin)
          </Label>
          <Input
            id="seo_focus_keyphrase"
            type="text"
            value={focusKeyphrase}
            onChange={(e) => setFocusKeyphrase(e.target.value)}
            placeholder={title || "Örn: kristal modern avize"}
            className="h-9 text-sm bg-muted/40"
          />
        </div>

        {/* Google SERP Preview */}
        <div className="p-4 rounded-xl bg-background border border-border space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Globe className="w-3.5 h-3.5" />
            <span className="truncate">{previewUrl}</span>
          </div>
          <p className="text-[#1a0dab] dark:text-blue-400 text-base font-medium leading-snug line-clamp-1">
            {previewTitle}
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {previewDesc}
          </p>
          <div className="flex gap-4 pt-1 text-[11px] text-muted-foreground">
            <span>
              Başlık: <strong className="text-foreground">{previewTitle.length}</strong>/60
            </span>
            <span>
              Açıklama: <strong className="text-foreground">{previewDesc.length}</strong>/160
            </span>
          </div>
        </div>

        {/* Issues (Poor) */}
        {analysis.poor.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-destructive flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" /> Kritik Sorunlar ({analysis.poor.length})
            </h4>
            <ul className="space-y-1.5">
              {analysis.poor.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="text-xs p-2.5 rounded-lg bg-destructive/5 border border-destructive/15"
                >
                  <span className="font-bold text-foreground">{item.title}:</span>{" "}
                  <span className="text-muted-foreground">{item.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Improvements (OK) */}
        {analysis.ok.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> İyileştirmeler ({analysis.ok.length})
            </h4>
            <ul className="space-y-1.5">
              {analysis.ok.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="text-xs p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15"
                >
                  <span className="font-bold text-foreground">{item.title}:</span>{" "}
                  <span className="text-muted-foreground">{item.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Good Results (Collapsible) */}
        {analysis.good.length > 0 && (
          <div className="pt-1 border-t border-border/50">
            <button
              type="button"
              onClick={() => setShowGoodChecks((prev) => !prev)}
              className="w-full flex items-center justify-between py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Başarılı Kontroller ({analysis.good.length})
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  showGoodChecks ? "rotate-180" : ""
                }`}
              />
            </button>
            {showGoodChecks && (
              <ul className="space-y-1.5 mt-2">
                {analysis.good.map((item) => (
                  <li
                    key={item.id}
                    className="text-xs p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/15"
                  >
                    <span className="font-semibold text-foreground">{item.title}:</span>{" "}
                    <span className="text-muted-foreground">{item.description}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
