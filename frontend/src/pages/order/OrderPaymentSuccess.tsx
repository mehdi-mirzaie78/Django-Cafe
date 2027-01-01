import { CheckCircleIcon } from "@chakra-ui/icons";
import {
  Badge,
  Box,
  Button,
  HStack,
  Heading,
  Text,
  VStack,
  useColorModeValue,
} from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";
import Order from "../../entities/Order";
import useAuthQueryStore from "../../store/authStore";

interface LocationState {
  order?: Order;
}

const OrderPaymentSuccess = () => {
  const { accessToken } = useAuthQueryStore((s) => s.authQuery);
  const location = useLocation();
  const order = (location.state as LocationState | null)?.order;
  const cardBg = useColorModeValue("gray.50", "gray.800");

  if (!accessToken) {
    return <div>Not Authorized</div>;
  }

  return (
    <Box textAlign="center" py={10} px={6} maxW="lg" mx="auto">
      <CheckCircleIcon boxSize={"50px"} color={"green.500"} />
      <Heading as="h2" size="xl" mt={6} mb={2}>
        Your order has been paid successfully
      </Heading>
      <Text color={"gray.500"} mb={6}>
        You can track your order details anytime from your profile page.
      </Text>

      {order && (
        <VStack
          spacing={3}
          p={5}
          mb={6}
          bg={cardBg}
          borderWidth="1px"
          borderRadius="md"
        >
          <HStack justify="space-between" w="full">
            <Text fontWeight="medium">Order</Text>
            <Text fontWeight="bold">#{order.id}</Text>
          </HStack>
          {order.status && (
            <HStack justify="space-between" w="full">
              <Text fontWeight="medium">Status</Text>
              <Badge colorScheme="blue">{order.status}</Badge>
            </HStack>
          )}
          {order.transactionCode && (
            <HStack justify="space-between" w="full">
              <Text fontWeight="medium">Transaction Code</Text>
              <Text fontFamily="mono" fontSize="sm">
                {order.transactionCode}
              </Text>
            </HStack>
          )}
          <HStack justify="space-between" w="full">
            <Text fontWeight="medium">Total Paid</Text>
            <Text fontWeight="bold" color="green.500">
              $ {Number(order.totalPrice).toFixed(2)}
            </Text>
          </HStack>
        </VStack>
      )}

      <HStack spacing={4} justify="center">
        <Button as={Link} to="/profile/orders" colorScheme="blue">
          View My Orders
        </Button>
        <Button as={Link} to="/home" variant="outline">
          Back to Menu
        </Button>
      </HStack>
    </Box>
  );
};

export default OrderPaymentSuccess;
