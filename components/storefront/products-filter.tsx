"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { SlidersHorizontal, Filter, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProductsFilterProps {
  count: number;
}

export function ProductsFilter({ count }: ProductsFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get("sort") || "newest";
  const currentInStock = searchParams.get("in_stock") === "true";
  const currentDiscounted = searchParams.get("discounted") === "true";
  const currentMinPrice = searchParams.get("min_price") || "";
  const currentMaxPrice = searchParams.get("max_price") || "";

  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);
  const [showFilters, setShowFilters] = useState(
    Boolean(currentMinPrice || currentMaxPrice || currentInStock || currentDiscounted)
  );

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      // Reset to page 1 on filter/sort change
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [searchParams, pathname, router]
  );

  const handleApplyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      min_price: minPrice.trim() || null,
      max_price: maxPrice.trim() || null,
    });
  };

  const handleClearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    updateParams({
      min_price: null,
      max_price: null,
      in_stock: null,
      discounted: null,
    });
  };

  const activeFilterCount =
    (currentInStock ? 1 : 0) +
    (currentDiscounted ? 1 : 0) +
    (currentMinPrice || currentMaxPrice ? 1 : 0);

  const sortLabel =
    currentSort === "price-asc"
      ? "Fiyat (Artan)"
      : currentSort === "price-desc"
        ? "Fiyat (Azalan)"
        : "En Yeniler";

  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-border/60">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant={showFilters || activeFilterCount > 0 ? "default" : "outline"}
            onClick={() => setShowFilters((prev) => !prev)}
            className="h-10 px-4 rounded-full font-semibold text-sm"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filtrele
            {activeFilterCount > 0 && (
              <span className="ml-2 px-1.5 py-0.5 text-[11px] rounded-full bg-background text-foreground font-bold">
                {activeFilterCount}
              </span>
            )}
          </Button>
          <p className="text-sm font-medium text-muted-foreground hidden sm:block">
            <span className="font-bold text-foreground">{count}</span> ürün listeleniyor
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground hidden sm:inline">
            Sırala:
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  className="h-10 px-4 rounded-full font-semibold hover:bg-muted transition-colors"
                />
              }
            >
              {sortLabel} <SlidersHorizontal className="w-4 h-4 ml-2" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => updateParams({ sort: "newest" })}
              >
                En Yeniler
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => updateParams({ sort: "price-asc" })}
              >
                Fiyat (Artan)
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => updateParams({ sort: "price-desc" })}
              >
                Fiyat (Azalan)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {showFilters && (
        <div className="p-4 sm:p-5 rounded-2xl bg-muted/40 border border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-in fade-in duration-200">
          {/* Quick Toggle Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateParams({ in_stock: currentInStock ? null : "true" })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                currentInStock
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary/50"
              }`}
            >
              {currentInStock && <Check className="w-3.5 h-3.5" />}
              Sadece Stoktakiler
            </button>

            <button
              type="button"
              onClick={() =>
                updateParams({ discounted: currentDiscounted ? null : "true" })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                currentDiscounted
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary/50"
              }`}
            >
              {currentDiscounted && <Check className="w-3.5 h-3.5" />}
              İndirimli Ürünler
            </button>
          </div>

          {/* Price Range Form */}
          <form
            onSubmit={handleApplyPrice}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-xs font-semibold text-muted-foreground">
              Fiyat (₺):
            </span>
            <Input
              type="number"
              min="0"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-24 sm:w-28 h-9 rounded-xl bg-background text-sm"
            />
            <span className="text-muted-foreground text-xs">-</span>
            <Input
              type="number"
              min="0"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 sm:w-28 h-9 rounded-xl bg-background text-sm"
            />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              className="h-9 px-4 rounded-xl font-bold"
            >
              Uygula
            </Button>

            {activeFilterCount > 0 && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleClearFilters}
                className="h-9 px-3 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 text-xs font-semibold"
              >
                <X className="w-3.5 h-3.5 mr-1" /> Temizle
              </Button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
