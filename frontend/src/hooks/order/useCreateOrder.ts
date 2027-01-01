import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import Order from "../../entities/Order";
import PrivateAPIClient from "../../services/privateAPIClient";
import useCartQueryStore from "../../store/cartStore";
import useOrderQueryStore from "../../store/orderStore";
import usePaymentQueryStore from "../../store/paymentStore";

export interface CreateOrder {
  cartId: string;
  orderType: string;
  tableId?: number;
  addressId?: number;
  phone?: string;
  note?: string;
}

const useCreateOrder = () => {
  const navigate = useNavigate();
  const resetCartQuery = useCartQueryStore((s) => s.resetCartQuery);
  const resetOrderQuery = useOrderQueryStore((s) => s.resetOrderQuery);
  const setPaymentQuery = usePaymentQueryStore((s) => s.setPaymentQuery);
  const privateApiClient = new PrivateAPIClient<Order>("/orders/");

  return useMutation<Order, AxiosError, CreateOrder>({
    mutationKey: ["createOrder"],
    mutationFn: (order: CreateOrder) => privateApiClient.post(order),
    onSuccess: (data) => {
      setPaymentQuery({ orderId: data.id });
      resetCartQuery();
      resetOrderQuery();
      navigate("/checkout/payment");
    },
  });
};

export default useCreateOrder;
