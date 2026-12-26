"use client";

import { useEffect } from "react";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { trackGAEvent } from "@/lib/google-analytics";

interface PixelViewContentProps {
  product: {
    id: string;
    sku?: string | null;
    name: string;
    price: number;
    category?: string;
  };
}

export function PixelViewContent({ product }: PixelViewContentProps) {
  useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_name: product.name,
      content_ids: [product.id],
      content_type: "product",
      value: product.price,
      currency: "TRY",
    });

    trackGAEvent("view_item", {
      currency: "TRY",
      value: product.price,
      items: [
        {
          item_id: product.sku || product.id,
          item_name: product.name,
          item_brand: "Yücel Avize",
          ...(product.category ? { item_category: product.category } : {}),
          price: product.price,
          quantity: 1,
        }
      ]
    });
  }, [product.id, product.sku, product.name, product.price, product.category]);

  return null;
}
