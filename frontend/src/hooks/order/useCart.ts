import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Cart from "../../entities/Cart";
import APIClient from "../../services/apiClient";
import useCartQueryStore from "../../store/cartStore";

const useCart = (cartId: string | undefined, shouldFetch: boolean = true) => {
  const setCartQuery = useCartQueryStore((s) => s.setCartQuery);
  const resetCartQuery = useCartQueryStore((s) => s.resetCartQuery);

  const queryInfo = useQuery<Cart, AxiosError>({
    queryKey: ["cart", cartId],
    queryFn: async () => new APIClient<Cart>(`/carts/${cartId}/`).get(),
    onSuccess: (data: Cart) => setCartQuery(data),
    onError: () => resetCartQuery(),
    enabled: shouldFetch && Boolean(cartId),
  });

  return {
    ...queryInfo,
    refetch: queryInfo.refetch,
  };
};

export default useCart;
