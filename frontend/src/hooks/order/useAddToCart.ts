import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Cart, { CartItem } from "../../entities/Cart";
import APIClient from "../../services/apiClient";
import useCartQueryStore from "../../store/cartStore";

export type AddToCartInput =
  | number
  | {
      productId: number;
      quantity?: number;
    };

const useAddToCart = () => {
  const setCartQuery = useCartQueryStore((s) => s.setCartQuery);

  return useMutation<Cart, AxiosError, AddToCartInput>({
    mutationKey: ["addToCart"],
    mutationFn: async (input: AddToCartInput) => {
      const productId = typeof input === "number" ? input : input.productId;
      const quantity = typeof input === "number" ? 1 : input.quantity ?? 1;

      let cartId = useCartQueryStore.getState().cartQuery.id;
      if (!cartId) {
        const createdCart = await new APIClient<Cart>("/carts/").post({});
        setCartQuery(createdCart);
        cartId = createdCart.id;
      }

      const itemsClient = new APIClient<CartItem>(`/carts/${cartId}/items/`);
      await itemsClient.post({ productId, quantity });

      const cartClient = new APIClient<Cart>(`/carts/${cartId}/`);
      return await cartClient.get();
    },
    onSuccess: (updatedCart) => {
      setCartQuery(updatedCart);
    },
  });
};

export default useAddToCart;
