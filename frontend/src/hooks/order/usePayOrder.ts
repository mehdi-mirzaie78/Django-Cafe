import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import Order from "../../entities/Order";
import PrivateAPIClient from "../../services/privateAPIClient";
import usePaymentQueryStore from "../../store/paymentStore";

export interface PaymentRequest {
  paymentMethod?: string;
}

const usePayOrder = (orderId: number) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const privateApiClient = new PrivateAPIClient<Order>(
    `/orders/${orderId}/payment/`
  );
  const resetPaymentQuery = usePaymentQueryStore((s) => s.resetPaymentQuery);

  return useMutation<Order, AxiosError, PaymentRequest | void>({
    mutationKey: ["payOrder", orderId],
    mutationFn: (paymentRequest?: PaymentRequest | void) =>
      privateApiClient.patch(paymentRequest ?? { paymentMethod: "mock" }),
    onSuccess: (paidOrder) => {
      resetPaymentQuery();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      navigate("/checkout/success", { state: { order: paidOrder } });
    },
  });
};

export default usePayOrder;
