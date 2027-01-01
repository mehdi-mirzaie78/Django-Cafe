import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
  Divider,
  HStack,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import OrderPreview from "../../components/OrderPreview";
import useCancelOrder from "../../hooks/order/useCancelOrder";
import useCheckOrder from "../../hooks/order/useCheckOrder";
import usePayOrder from "../../hooks/order/usePayOrder";
import useAuthQueryStore from "../../store/authStore";
import usePaymentQueryStore from "../../store/paymentStore";

const OrderPayment = () => {
  const navigate = useNavigate();
  const { accessToken } = useAuthQueryStore((s) => s.authQuery);
  const { orderId } = usePaymentQueryStore((s) => s.paymentQuery);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelDialogRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!accessToken) {
      navigate("/login");
    } else if (!orderId || orderId === 0) {
      navigate("/checkout/cart");
    }
  }, [accessToken, orderId, navigate]);

  const { data: order, isLoading, error } = useCheckOrder(orderId);
  const {
    mutate: payOrder,
    isLoading: isPaying,
    error: payError,
  } = usePayOrder(orderId);
  const {
    mutate: cancelOrder,
    isLoading: isCancelling,
    error: cancelError,
  } = useCancelOrder(orderId);

  if (isLoading) return <Loader />;

  if (error || !order) return <ErrorMessage error={error} />;

  return (
    <VStack w={"90%"} mx={"auto"}>
      {(cancelError || payError) && (
        <ErrorMessage error={cancelError || payError} w="90%" />
      )}

      <OrderPreview order={order} />

      <Divider w={"90%"} my={5} />

      <HStack spacing={4} my={5} justifyContent={"center"} w="90%">
        <Button
          type="button"
          minW="140px"
          colorScheme="red"
          variant="outline"
          isDisabled={isPaying || isCancelling}
          isLoading={isCancelling}
          loadingText="Cancelling..."
          onClick={onOpen}
        >
          Cancel Order
        </Button>
        <Button
          type="button"
          minW="160px"
          colorScheme="green"
          isDisabled={isPaying || isCancelling}
          isLoading={isPaying}
          loadingText="Processing..."
          onClick={() => payOrder({ paymentMethod: "mock" })}
        >
          Pay $ {Number(order.totalPrice).toFixed(2)}
        </Button>
      </HStack>

      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelDialogRef}
        onClose={onClose}
        isCentered
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Cancel Order #{order.id}?
            </AlertDialogHeader>

            <AlertDialogBody>
              Are you sure you want to cancel this unpaid order? You won&apos;t
              be charged.
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button
                type="button"
                ref={cancelDialogRef}
                onClick={onClose}
                isDisabled={isCancelling}
              >
                Keep Order
              </Button>
              <Button
                type="button"
                colorScheme="red"
                ml={3}
                isLoading={isCancelling}
                loadingText="Cancelling..."
                onClick={() => cancelOrder(undefined, { onSettled: onClose })}
              >
                Yes, Cancel Order
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </VStack>
  );
};

export default OrderPayment;
