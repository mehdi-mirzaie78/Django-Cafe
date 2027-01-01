import { useToast } from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import PrivateAPIClient from "../../services/privateAPIClient";
import usePaymentQueryStore from "../../store/paymentStore";

interface CancelOrderResponse {
  detail: string;
}

const useCancelOrder = (orderId: number) => {
  const navigate = useNavigate();
  const toast = useToast({ position: "bottom", isClosable: true });
  const queryClient = useQueryClient();
  const resetPaymentQuery = usePaymentQueryStore((s) => s.resetPaymentQuery);
  const privateApiClient = new PrivateAPIClient<CancelOrderResponse>(
    `/orders/${orderId}/payment/`
  );

  return useMutation<CancelOrderResponse, AxiosError>({
    mutationKey: ["cancelOrder", orderId],
    mutationFn: () => privateApiClient.delete(),
    onSuccess: (data) => {
      resetPaymentQuery();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast({
        title: data?.detail || "Order cancelled",
        status: "info",
      });
      navigate("/home");
    },
  });
};

export default useCancelOrder;
