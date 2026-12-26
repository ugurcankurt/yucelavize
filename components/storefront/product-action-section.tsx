"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Truck, RotateCcw } from "lucide-react";
import { ColorSelector } from "./color-selector";
import { AddToCartButton } from "./add-to-cart-button";
import { ProductType } from "@/hooks/use-cart";
import { toast } from "@/components/ui/toast";
import { useProductStore } from "@/hooks/use-product-store";
import { WhatsAppOrderButton } from "./whatsapp-order-button";
import { StockAlertForm } from "./stock-alert-form";

interface ProductActionSectionProps {
  product: ProductType;
  variations?: string[];
  variationMapping?: Record<string, string>;
}

export function ProductActionSection({
  product,
  variations,
  variationMapping,
}: ProductActionSectionProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    product: storeProduct,
    selectedVariation: storeSelectedVariation,
    setProductContext,
    setSelectedVariation,
    clearProductContext,
  } = useProductStore();

  const hasVariations = Boolean(variations && variations.length > 0);

  // Only accept URL variation if it actually exists in this product's variations list
  const rawUrlVariation = searchParams.get("variation") || searchParams.get("color");
  const validUrlVariation =
    rawUrlVariation && variations?.includes(rawUrlVariation)
      ? rawUrlVariation
      : null;

  useEffect(() => {
    setProductContext(product, variations, variationMapping, validUrlVariation);
    return () => clearProductContext();
  }, [
    product,
    variations,
    variationMapping,
    validUrlVariation,
    setProductContext,
    clearProductContext,
  ]);

  const selectedVariation =
    storeProduct?.id === product.id ? storeSelectedVariation : validUrlVariation;

  const selectedVariationImage =
    selectedVariation && variationMapping?.[selectedVariation]
      ? variationMapping[selectedVariation]
      : undefined;

  // Sync shared store & URL when user clicks a variation
  const handleSelectVariation = (variation: string) => {
    setSelectedVariation(variation);
    const params = new URLSearchParams(searchParams.toString());
    params.set("variation", variation);
    params.delete("color");
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);

    // Scroll up to the gallery on mobile/tablet so the variation photo change is visible
    if (variationMapping?.[variation]) {
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 50);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    if (hasVariations && !selectedVariation) {
      e.preventDefault();
      toast.add({
        title: "Seçenek Belirleme Zorunlu",
        description: "Lütfen sepete eklemeden önce bir seçenek seçiniz.",
        type: "error",
      } as any);
      return false;
    }
    return true;
  };

  return (
    <div className="flex flex-col gap-4 mb-8 bg-muted/70 p-4 sm:p-6 rounded-2xl border border-border">
      {hasVariations && (
        <ColorSelector
          colors={variations}
          selectedColor={selectedVariation}
          onSelectColor={handleSelectVariation}
        />
      )}
      <div onClickCapture={handleAddToCart}>
        <AddToCartButton
          product={product}
          selectedColor={selectedVariation || undefined}
          variationImage={selectedVariationImage}
          disabled={(hasVariations && !selectedVariation) || product.stock <= 0}
        />
      </div>

      {/* WhatsApp Hızlı Sipariş Butonu */}
      <WhatsAppOrderButton
        productName={product.name}
        selectedVariation={selectedVariation || undefined}
        disabled={(hasVariations && !selectedVariation) || product.stock <= 0}
      />

      {/* CTA Altı Hızlı Güven & İtiraz Giderme Şeridi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border/60 text-xs text-muted-foreground">
        <div className="flex items-center justify-center sm:justify-start gap-1.5">
          <Truck className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-medium text-foreground">Ücretsiz Kargo (1–4 Gün)</span>
        </div>
        <div className="flex items-center justify-center sm:justify-start gap-1.5">
          <RotateCcw className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-medium text-foreground">14 Gün İade · 2 Showroom</span>
        </div>
      </div>

      {/* Stok Gelince Haber Ver */}
      {product.stock <= 0 && (
        <StockAlertForm productName={product.name} productSlug={product.slug} />
      )}
    </div>
  );
}
