"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRecentlyViewed, RecentlyViewedItem } from "@/hooks/use-recently-viewed";
import { History } from "lucide-react";

export function RecentlyViewedSection({
  currentProduct,
}: {
  currentProduct?: RecentlyViewedItem;
}) {
  const { items, addItem } = useRecentlyViewed();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (currentProduct) {
      addItem(currentProduct);
    }
  }, [currentProduct?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;

  const visibleItems = currentProduct
    ? items.filter((i) => i.id !== currentProduct.id)
    : items;

  if (visibleItems.length === 0) return null;

  return (
    <div className="container mx-auto px-4 mt-16 lg:mt-20 border-t border-border pt-12">
      <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
        <History className="w-5 h-5 text-primary" /> Son İncelediğiniz Ürünler
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {visibleItems.slice(0, 4).map((item) => (
          <Link
            key={item.id}
            href={`/kategori/${item.categorySlug}/${item.slug}`}
            className="group flex flex-col rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 hover:shadow-md transition-all"
          >
            <div className="relative w-full aspect-square bg-muted/30 overflow-hidden">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-3 sm:p-4 flex flex-col flex-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                {item.categoryName}
              </span>
              <h3 className="text-sm font-semibold text-foreground line-clamp-1 mt-0.5 group-hover:text-primary transition-colors">
                {item.name}
              </h3>
              <p className="text-sm font-bold text-foreground mt-auto pt-2">
                ₺{item.price.toLocaleString("tr-TR")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
