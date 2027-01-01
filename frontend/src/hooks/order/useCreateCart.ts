import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import Cart from "../../entities/Cart";
import APIClient from "../../services/apiClient";
import useCartQueryStore from "../../store/cartStore";

const apiClient = new APIClient<Cart>("/carts/");

const useCreateCart = () => {
  const setCartQuery = useCartQueryStore((s) => s.setCartQuery);

  return useMutation<Cart, AxiosError>({
    mutationKey: ["createCart"],
    mutationFn: async () => {
      const existingId = useCartQueryStore.getState().cartQuery.id;
      if (existingId) {
        try {
          return await new APIClient<Cart>(`/carts/${existingId}/`).get();
        } catch (err) {
          if (!axios.isAxiosError(err) || err.response?.status !== 404) {
            throw err;
          }
        }
      }
      return await apiClient.post({});
    },
    onSuccess: (data: Cart) => {
      setCartQuery(data);
    },
  });
};

export default useCreateCart;
