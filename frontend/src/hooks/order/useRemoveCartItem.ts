import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import APIClient from "../../services/apiClient";
import useCartQueryStore from "../../store/cartStore";

const useDeleteCartItem = () => {
  const setCartQuery = useCartQueryStore((s) => s.setCartQuery);

  return useMutation<unknown, AxiosError, number>({
    mutationKey: ["deleteCartItem"],
    mutationFn: async (id: number) => {
      const cartId = useCartQueryStore.getState().cartQuery.id;
      return new APIClient(`/carts/${cartId}/items`).delete(id);
    },
    onSuccess: (_data, itemId) => {
      const currentCart = useCartQueryStore.getState().cartQuery;
      const items = currentCart.items.filter((item) => item.id !== itemId);
      const totalPrice = items.reduce((acc, item) => acc + item.totalPrice, 0);
      setCartQuery({
        ...currentCart,
        items,
        totalPrice,
      });
    },
  });
};

export default useDeleteCartItem;
