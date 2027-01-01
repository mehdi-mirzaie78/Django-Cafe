import { create } from "zustand";
import { CartItem } from "../entities/Cart";

export interface CartQuery {
  id: string;
  items: CartItem[];
  totalPrice: number;
}

interface CartQueryStore {
  cartQuery: CartQuery;
  setCartQuery: (cartQuery: CartQuery) => void;
  resetCartQuery: () => void;
}

const emptyCart: CartQuery = { id: "", items: [], totalPrice: 0 };

const loadCartQuery = (): CartQuery => {
  try {
    const parsed = JSON.parse(localStorage.getItem("cart") || "{}");
    if (parsed && typeof parsed === "object") {
      return {
        id: typeof parsed.id === "string" ? parsed.id : "",
        items: Array.isArray(parsed.items) ? parsed.items : [],
        totalPrice: Number(parsed.totalPrice) || 0,
      };
    }
  } catch {
    // Ignore malformed localStorage value
  }
  return emptyCart;
};

const useCartQueryStore = create<CartQueryStore>((set) => ({
  cartQuery: loadCartQuery(),
  setCartQuery: (cartQuery: CartQuery) =>
    set(() => {
      const normalized: CartQuery = {
        id: cartQuery?.id || "",
        items: Array.isArray(cartQuery?.items) ? cartQuery.items : [],
        totalPrice: Number(cartQuery?.totalPrice) || 0,
      };
      localStorage.setItem("cart", JSON.stringify(normalized));
      return { cartQuery: normalized };
    }),
  resetCartQuery: () =>
    set(() => {
      localStorage.removeItem("cart");
      return { cartQuery: emptyCart };
    }),
}));

export default useCartQueryStore;
