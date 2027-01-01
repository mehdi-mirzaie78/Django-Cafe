import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Cart, { CartItem } from "../../entities/Cart";
import APIClient from "../../services/apiClient";
import useCartQueryStore from "../../store/cartStore";

interface CartItemInput {
  itemId: number;
  quantity: number;
}

const useUpdateCartItem = () => {
  const setCartQuery = useCartQueryStore((s) => s.setCartQuery);

  return useMutation<Cart, AxiosError, CartItemInput>({
    mutationKey: ["updateCartItem"],
    mutationFn: async (data: CartItemInput) => {
      const cartId = useCartQueryStore.getState().cartQuery.id;
      const itemsClient = new APIClient<CartItem>(`/carts/${cartId}/items`);
      await itemsClient.patch(data.itemId, { quantity: data.quantity });
      return await new APIClient<Cart>(`/carts/${cartId}/`).get();
    },
    onSuccess: (updatedCart) => {
      setCartQuery(updatedCart);
    },
  });
};

export default useUpdateCartItem;
