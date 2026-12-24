import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StorefrontPaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
}

export function StorefrontPagination({
  currentPage,
  totalPages,
  basePath,
  searchParams,
}: StorefrontPaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, val]) => {
      if (key === "page" || val === undefined) return;
      if (Array.isArray(val)) {
        val.forEach((v) => params.append(key, v));
      } else if (val) {
        params.set(key, val);
      }
    });
    if (page > 1) {
      params.set("page", String(page));
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // Show up to 5 page numbers centered around currentPage
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, startPage + 4);
  const pages: number[] = [];
  for (let i = Math.max(1, endPage - 4); i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label="Sayfalama"
      className="mt-12 flex items-center justify-center gap-2"
    >
      <Button
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        nativeButton={currentPage <= 1}
        className="rounded-full h-10 px-4 font-semibold"
        render={
          currentPage > 1 ? (
            <Link href={buildHref(currentPage - 1)} />
          ) : undefined
        }
      >
        <ChevronLeft className="w-4 h-4 mr-1" /> Önceki
      </Button>

      <div className="flex items-center gap-1.5">
        {pages.map((page) => (
          <Button
            key={page}
            variant={page === currentPage ? "default" : "outline"}
            size="sm"
            nativeButton={false}
            className="w-10 h-10 rounded-full font-bold p-0"
            render={<Link href={buildHref(page)} />}
          >
            {page}
          </Button>
        ))}
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        nativeButton={currentPage >= totalPages}
        className="rounded-full h-10 px-4 font-semibold"
        render={
          currentPage < totalPages ? (
            <Link href={buildHref(currentPage + 1)} />
          ) : undefined
        }
      >
        Sonraki <ChevronRight className="w-4 h-4 ml-1" />
      </Button>
    </nav>
  );
}
