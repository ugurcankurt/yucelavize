"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Truck, ShieldCheck, RotateCcw } from "lucide-react";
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
}

export function ProductActionSection({
  product,
  variations,
}: ProductActionSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setProductContext, clearProductContext } = useProductStore();

  // Read variation from URL if exists, else null
  const urlVariation = searchParams.get("variation") || searchParams.get("color");
  const [selectedVariation, setSelectedVariation] = useState<string | null>(
    urlVariation || null,
  );
  const hasVariations = variations && variations.length > 0;

  useEffect(() => {
    setProductContext(product, variations);
    return () => clearProductContext();
  }, [product, variations, setProductContext, clearProductContext]);

  // Sync state when user clicks a variation
  const handleSelectVariation = (variation: string) => {
    setSelectedVariation(variation);
    // Update URL without server roundtrip (Next.js supports this natively)
    const params = new URLSearchParams(searchParams.toString());
    params.set("variation", variation);
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    
    // Scroll up to the top to see the variation change
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    if (hasVariations && !selectedVariation) {
      e.preventDefault();
      // Stop add to cart
      toast.add({
        title: "Varyasyon Seçimi Zorunlu",
        description: "Lütfen sepete eklemeden önce bir seçenek seçiniz.",
        type: "error",
      } as any);
      return false;
    }
    return true; // Allow add to cart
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
          disabled={(hasVariations && !selectedVariation) || product.stock <= 0}
        />
      </div>
      
      {/* WhatsApp Hızlı Sipariş Butonu */}
      <WhatsAppOrderButton 
        productName={product.name} 
        disabled={(hasVariations && !selectedVariation) || product.stock <= 0}
      />

      {/* CTA Altı Hızlı Güven & İtiraz Giderme Şeridi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-border/60 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-medium text-foreground">Ücretsiz Kargo (1–4 Gün)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-medium text-foreground">256-Bit SSL Güvenli Alışveriş</span>
        </div>
        <div className="flex items-center gap-1.5">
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
