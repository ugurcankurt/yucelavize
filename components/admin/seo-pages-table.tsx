"use client";

import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExternalLink, Edit, Search } from "lucide-react";
import Link from "next/link";

export type SeoPageType = "static" | "category" | "collection" | "product" | "blog";

export interface AnalyzedSeoPage {
  id: string;
  type: SeoPageType;
  name: string;
  publicHref: string;
  editHref?: string;
  percentage: number;
  grade: "good" | "ok" | "poor";
  poorCount: number;
  okCount: number;
  topIssue: string;
}

const TYPE_LABELS: Record<SeoPageType, string> = {
  static: "Sabit Sayfa",
  category: "Kategori",
  collection: "Koleksiyon",
  product: "Ürün",
  blog: "Blog",
};

const TABS: { key: "all" | SeoPageType; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "static", label: "Sabit Sayfalar" },
  { key: "category", label: "Kategoriler" },
  { key: "collection", label: "Koleksiyonlar" },
  { key: "product", label: "Ürünler" },
  { key: "blog", label: "Blog" },
];

export function SeoPagesTable({ pages }: { pages: AnalyzedSeoPage[] }) {
  const [activeTab, setActiveTab] = useState<"all" | SeoPageType>("all");
  const [gradeFilter, setGradeFilter] = useState<"all" | "good" | "ok" | "poor">("all");
  const [search, setSearch] = useState("");

  const countsByType = useMemo(() => {
    const map: Record<string, number> = { all: pages.length };
    for (const p of pages) {
      map[p.type] = (map[p.type] || 0) + 1;
    }
    return map;
  }, [pages]);

  const filteredPages = useMemo(() => {
    const term = search.trim().toLowerCase();
    return pages.filter((p) => {
      if (activeTab !== "all" && p.type !== activeTab) return false;
      if (gradeFilter !== "all" && p.grade !== gradeFilter) return false;
      if (
        term &&
        !p.name.toLowerCase().includes(term) &&
        !p.publicHref.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [pages, activeTab, gradeFilter, search]);

  const renderBadge = (page: AnalyzedSeoPage) => {
    if (page.grade === "good") {
      return (
        <Badge
          variant="secondary"
          className="font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
        >
          {page.percentage}/100
        </Badge>
      );
    }
    if (page.grade === "ok") {
      return (
        <Badge
          variant="secondary"
          className="font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
        >
          {page.percentage}/100
        </Badge>
      );
    }
    return (
      <Badge variant="destructive" className="font-bold">
        {page.percentage}/100
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const count = countsByType[tab.key] || 0;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover:border-primary/50"
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value as any)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">Tüm Skorlar</option>
            <option value="poor">Kritik (&lt;45)</option>
            <option value="ok">Geliştirilebilir (45-69)</option>
            <option value="good">İyi (70+)</option>
          </select>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Sayfa veya URL ara..."
              className="h-9 pl-8 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-border/60 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead>Sayfa &amp; URL</TableHead>
                <TableHead>Tür</TableHead>
                <TableHead>SEO Skoru</TableHead>
                <TableHead>Öncelikli Bulgu</TableHead>
                <TableHead className="text-right">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPages.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-12 text-muted-foreground text-sm"
                  >
                    Seçili filtreye uygun sayfa bulunamadı.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPages.map((page) => (
                  <TableRow key={`${page.type}-${page.id}`}>
                    <TableCell className="max-w-[280px]">
                      <div className="font-semibold truncate text-foreground">
                        {page.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono truncate">
                        {page.publicHref}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px]">
                        {TYPE_LABELS[page.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>{renderBadge(page)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[260px] truncate">
                      {page.topIssue}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          nativeButton={false}
                          className="h-8 w-8"
                          title="Canlı Sayfayı Aç"
                          render={<Link href={page.publicHref} target="_blank" />}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                        {page.editHref && (
                          <Button
                            variant="outline"
                            size="sm"
                            nativeButton={false}
                            className="h-8 text-xs font-semibold"
                            render={<Link href={page.editHref} />}
                          >
                            <Edit className="w-3.5 h-3.5 mr-1" /> Düzenle
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
