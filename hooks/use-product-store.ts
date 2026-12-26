import { create } from "zustand";
import { ProductType } from "./use-cart";

interface ProductStore {
  product: ProductType | null;
  variations: string[] | null;
  variationMapping: Record<string, string> | null;
  selectedVariation: string | null;
  setProductContext: (
    product: ProductType,
    variations?: string[],
    variationMapping?: Record<string, string>,
    initialVariation?: string | null
  ) => void;
  setSelectedVariation: (variation: string | null) => void;
  clearProductContext: () => void;
}

export const useProductStore = create<ProductStore>((set) => ({
  product: null,
  variations: null,
  variationMapping: null,
  selectedVariation: null,
  setProductContext: (
    product,
    variations,
    variationMapping,
    initialVariation = null
  ) =>
    set({
      product,
      variations: variations || null,
      variationMapping: variationMapping || null,
      selectedVariation: initialVariation,
    }),
  setSelectedVariation: (variation) => set({ selectedVariation: variation }),
  clearProductContext: () =>
    set({
      product: null,
      variations: null,
      variationMapping: null,
      selectedVariation: null,
    }),
}));
