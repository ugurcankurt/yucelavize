import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface ProductType {
  id: string;
  sku?: string | null;
  name: string;
  slug: string;
  price: number;
  images: string[];
  stock: number;
}

export interface CartItem {
  product: ProductType;
  quantity: number;
  color?: string;
  variationImage?: string;
}

interface CartState {
  items: CartItem[];
  appliedCoupon: any | null;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: ProductType,
    quantity?: number,
    color?: string,
    variationImage?: string
  ) => void;
  removeItem: (productId: string, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, color?: string) => void;
  getProductTotalQuantity: (productId: string) => number;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  applyCoupon: (coupon: any) => void;
  removeCoupon: () => void;
  getDiscountAmount: () => number;
  getFinalTotal: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCoupon: null,
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getProductTotalQuantity: (productId) => {
        return get()
          .items.filter((item) => item.product.id === productId)
          .reduce((sum, item) => sum + item.quantity, 0);
      },

      addItem: (product, quantity = 1, color, variationImage) => {
        const currentItems = get().items;
        const normalizedColor = color || undefined;

        // Calculate aggregate quantity of OTHER variations of the same product
        const otherVariationsQty = currentItems
          .filter(
            (item) =>
              item.product.id === product.id &&
              (item.color || undefined) !== normalizedColor
          )
          .reduce((sum, item) => sum + item.quantity, 0);

        const maxForThisLine = Math.max(0, product.stock - otherVariationsQty);
        if (maxForThisLine <= 0) {
          return;
        }

        // Same product ID AND same variation (if any)
        const existingItem = currentItems.find(
          (item) =>
            item.product.id === product.id &&
            (item.color || undefined) === normalizedColor
        );

        if (existingItem) {
          const newQuantity = Math.min(existingItem.quantity + quantity, maxForThisLine);
          set({
            items: currentItems.map((item) =>
              item.product.id === product.id &&
              (item.color || undefined) === normalizedColor
                ? {
                    ...item,
                    product,
                    quantity: newQuantity,
                    variationImage: variationImage || item.variationImage,
                  }
                : item
            ),
          });
        } else {
          const addQuantity = Math.min(quantity, maxForThisLine);
          if (addQuantity > 0) {
            set({
              items: [
                ...currentItems,
                {
                  product,
                  quantity: addQuantity,
                  color: normalizedColor,
                  variationImage,
                },
              ],
            });
          }
        }

        // Automatically open cart when an item is added
        get().openCart();
      },

      removeItem: (productId, color) => {
        const normalizedColor = color || undefined;
        set({
          items: get().items.filter(
            (item) =>
              !(
                item.product.id === productId &&
                (item.color || undefined) === normalizedColor
              )
          ),
        });
      },

      updateQuantity: (productId, quantity, color) => {
        const currentItems = get().items;
        const normalizedColor = color || undefined;
        const itemToUpdate = currentItems.find(
          (i) =>
            i.product.id === productId &&
            (i.color || undefined) === normalizedColor
        );

        if (itemToUpdate) {
          const otherVariationsQty = currentItems
            .filter(
              (item) =>
                item.product.id === productId &&
                (item.color || undefined) !== normalizedColor
            )
            .reduce((sum, item) => sum + item.quantity, 0);

          const maxForThisLine = Math.max(
            1,
            itemToUpdate.product.stock - otherVariationsQty
          );
          const newQuantity = Math.min(Math.max(1, quantity), maxForThisLine);

          set({
            items: currentItems.map((item) =>
              item.product.id === productId &&
              (item.color || undefined) === normalizedColor
                ? { ...item, quantity: newQuantity }
                : item
            ),
          });
        }
      },

      clearCart: () => set({ items: [], appliedCoupon: null }),

      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.product.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      applyCoupon: (coupon) => {
        set({ appliedCoupon: coupon });
      },

      removeCoupon: () => {
        set({ appliedCoupon: null });
      },

      getDiscountAmount: () => {
        const total = get().getTotal();
        const coupon = get().appliedCoupon;
        
        if (!coupon) return 0;
        
        if (coupon.discount_type === "percentage") {
          return (total * coupon.discount_amount) / 100;
        } else {
          return Math.min(total, coupon.discount_amount);
        }
      },

      getFinalTotal: () => {
        const total = get().getTotal();
        const discount = get().getDiscountAmount();
        
        return Math.max(0, total - discount);
      }
    }),
    {
      name: 'yucel-avize-cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, appliedCoupon: state.appliedCoupon }),
    }
  )
);
