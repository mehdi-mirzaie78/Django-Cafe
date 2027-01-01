import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import Cart, { CartItem } from "../../entities/Cart";
import APIClient from "../../services/apiClient";
import useCartQueryStore from "../../store/cartStore";

export type AddToCartInput =
  | number
  | {
      productId: number;
      quantity?: number;
    };

const addItemToCart = async (
  cartId: string,
  productId: number,
  quantity: number
): Promise<Cart> => {
  const itemsClient = new APIClient<CartItem>(`/carts/${cartId}/items/`);
  await itemsClient.post({ productId, quantity });
  const cartClient = new APIClient<Cart>(`/carts/${cartId}/`);
  return await cartClient.get();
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

      try {
        return await addItemToCart(cartId, productId, quantity);
      } catch (err) {
        // Recover automatically if the stored cart UUID was deleted or expired
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          const freshCart = await new APIClient<Cart>("/carts/").post({});
          setCartQuery(freshCart);
          return await addItemToCart(freshCart.id, productId, quantity);
        }
        throw err;
      }
    },
    onSuccess: (updatedCart) => {
      setCartQuery(updatedCart);
    },
  });
};

export default useAddToCart;
