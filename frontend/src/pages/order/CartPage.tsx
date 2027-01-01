import {
  Box,
  Button,
  Center,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  Grid,
  GridItem,
  HStack,
  Image,
  Input,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Textarea,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { BiCart, BiTrash } from "react-icons/bi";
import { Link } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import IncDecCartItem from "../../components/IncDecCartItem";
import Loader from "../../components/Loader";
import useCart from "../../hooks/order/useCart";
import useCreateCart from "../../hooks/order/useCreateCart";
import useCreateOrder, { CreateOrder } from "../../hooks/order/useCreateOrder";
import useOrderTypes from "../../hooks/order/useOrderTypes";
import useRemoveCartItem from "../../hooks/order/useRemoveCartItem";
import useTables from "../../hooks/order/useTables";
import useUpdateCartItem from "../../hooks/order/useUpdateCartItem";
import useAuthQueryStore from "../../store/authStore";
import useCartQueryStore from "../../store/cartStore";
import useOrderQueryStore from "../../store/orderStore";

const PHONE_REGEX = /^(\+989|09)\d{9}$/;

interface CheckoutErrors {
  orderType?: string;
  tableId?: string;
  phone?: string;
  address?: string;
}

const CartPage = () => {
  const bg = useColorModeValue("gray.50", "gray.800");
  const authQuery = useAuthQueryStore((s) => s.authQuery);
  const cartQuery = useCartQueryStore((s) => s.cartQuery);
  const { mutate: updateCartItem, error: updateError } = useUpdateCartItem();

  const { mutate: createCart, isLoading: isCreatingCart } = useCreateCart();

  const { data: cartData, refetch: refetchCart } = useCart(
    cartQuery.id,
    !isCreatingCart
  );

  const { orderQuery, setOrderType, setTable, setPhone, setAddress } =
    useOrderQueryStore();
  const { data: orderTypes, isLoading: isOrderTypeLoading } = useOrderTypes();
  const { data: tables, isLoading: isTablesLoading } = useTables();
  const { mutate: removeCartItem } = useRemoveCartItem();
  const {
    mutate: createOrder,
    isLoading: isCreatingOrder,
    error: createOrderError,
  } = useCreateOrder();

  const [fieldErrors, setFieldErrors] = useState<CheckoutErrors>({});
  const orderTypeGroupRef = useRef<HTMLFieldSetElement>(null);
  const tableSelectRef = useRef<HTMLSelectElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const addressInputRef = useRef<HTMLTextAreaElement>(null);

  const toast = useToast({
    position: "bottom",
    isClosable: true,
    icon: <BiCart size={20} />,
  });

  useEffect(() => {
    if (!cartQuery.id && !isCreatingCart) {
      createCart();
    } else if (!cartData) {
      refetchCart();
    }
  }, [cartQuery, createCart, refetchCart, cartData, isCreatingCart]);

  const validatePhone = (value: string, required: boolean): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) {
      return required ? "Phone number is required for delivery orders." : undefined;
    }
    if (!PHONE_REGEX.test(trimmed)) {
      return "Enter a valid phone number (09XXXXXXXXX or +989XXXXXXXXX).";
    }
    return undefined;
  };

  const validateAddress = (value: string): string | undefined => {
    if (!value.trim()) {
      return "Delivery address is required.";
    }
    return undefined;
  };

  const handleOrderTypeChange = (nextType: string) => {
    setOrderType(nextType);
    setFieldErrors({});
    if (nextType === "delivery" && !orderQuery.phone && authQuery.phone) {
      setPhone(authQuery.phone);
    }
  };

  const handlePlaceOrder = (event: FormEvent) => {
    event.preventDefault();

    const errors: CheckoutErrors = {};
    if (!orderQuery.orderType) {
      errors.orderType = "Please choose an order type.";
    }

    if (orderQuery.orderType === "dinein" && !orderQuery.table) {
      errors.tableId = "Please select an available table.";
    }

    if (orderQuery.orderType === "delivery") {
      const phoneError = validatePhone(orderQuery.phone || "", true);
      if (phoneError) errors.phone = phoneError;
      const addressError = validateAddress(orderQuery.address || "");
      if (addressError) errors.address = addressError;
    }

    if (orderQuery.orderType === "takeaway" && orderQuery.phone) {
      const phoneError = validatePhone(orderQuery.phone, false);
      if (phoneError) errors.phone = phoneError;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.orderType)
        orderTypeGroupRef.current
          ?.querySelector<HTMLInputElement>("input[type='radio']")
          ?.focus();
      else if (errors.tableId) tableSelectRef.current?.focus();
      else if (errors.phone) phoneInputRef.current?.focus();
      else if (errors.address) addressInputRef.current?.focus();
      return;
    }

    setFieldErrors({});

    const payload: CreateOrder = {
      cartId: cartQuery.id,
      orderType: orderQuery.orderType,
    };

    if (orderQuery.orderType === "dinein" && orderQuery.table) {
      payload.tableId = orderQuery.table.id;
    }
    if (orderQuery.orderType === "delivery") {
      payload.phone = (orderQuery.phone || "").trim();
      payload.address = (orderQuery.address || "").trim();
    } else if (orderQuery.orderType === "takeaway" && orderQuery.phone?.trim()) {
      payload.phone = orderQuery.phone.trim();
    }

    createOrder(payload);
  };

  if (!cartQuery?.items || cartQuery.items.length === 0) {
    return (
      <Center>
        <Text fontSize={"x-large"} fontWeight={"bold"}>
          Your cart is empty
        </Text>
      </Center>
    );
  }
  if (isTablesLoading || isOrderTypeLoading) return <Loader />;

  return (
    <Box maxW={"100vw"}>
      {updateError && <ErrorMessage error={updateError} paddingX={5} />}
      <Grid
        templateAreas={{ base: "'side' 'main'", lg: "'main side'" }}
        templateColumns={{ base: "100%", lg: "2fr 1fr" }}
        gap={{ base: 5, md: 10 }}
        padding={{ base: 1, md: 5 }}
        maxWidth="100%"
        overflowX="auto"
      >
        <GridItem gridArea="main">
          <TableContainer
            paddingTop={1}
            shadow="md"
            borderWidth="1px"
            borderRadius={5}
            bg={bg}
          >
            <Table
              className="cart-table"
              variant="striped"
              size={{ base: "sm", md: "md", lg: "lg" }}
              fontSize={{ base: "sm", md: "md", lg: "large" }}
            >
              <Thead>
                <Tr>
                  <Th textAlign="center">Product</Th>
                  <Th textAlign="center">Quantity</Th>
                  <Th textAlign="center">Price</Th>
                  <Th textAlign="center">Action</Th>
                </Tr>
              </Thead>
              <Tbody>
                {cartQuery.items.map((item) => (
                  <Tr key={item.id}>
                    <Td textAlign="center">
                      <HStack
                        spacing={{ base: 2, md: 4 }}
                        justifyContent={{ base: "center", md: "start" }}
                      >
                        <Image
                          borderRadius={5}
                          height={{ base: "2.5rem", md: "5rem" }}
                          width={{ base: "2.5rem", md: "5rem" }}
                          objectFit={"cover"}
                          src={item.product.medias[0]}
                          alt={item.product.name}
                        />
                        <Text
                          textAlign={"start"}
                          me={{ base: 2, md: 8 }}
                          whiteSpace={"wrap"}
                          display={{ base: "none", md: "block" }}
                        >
                          {item.product.name}
                        </Text>
                      </HStack>
                    </Td>

                    <Td>
                      <IncDecCartItem
                        item={item}
                        handleUpdateCartItem={updateCartItem}
                        handleRemoveCartItem={removeCartItem}
                      />
                    </Td>
                    <Td textAlign="center">
                      <Text>$ {Number(item.totalPrice).toFixed(2)}</Text>
                    </Td>
                    <Td textAlign="center">
                      <Button
                        type="button"
                        aria-label={`Remove ${item.product.name} from cart`}
                        colorScheme="red"
                        size={{ base: "xs", md: "sm" }}
                        variant={"outline"}
                        p={{ base: 1, md: 2 }}
                        onClick={() => {
                          toast({
                            title: `${item.product.name} removed from your cart`,
                            status: "error",
                          });
                          removeCartItem(item.id);
                        }}
                      >
                        <BiTrash />
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        </GridItem>
        <GridItem gridArea="side">
          <Box
            as="form"
            onSubmit={handlePlaceOrder}
            noValidate
            p={5}
            shadow="md"
            borderWidth="1px"
            flex="1"
            borderRadius="md"
            bg={bg}
          >
            <Stack spacing={5}>
              <Text
                fontSize={{ base: "large", md: "x-large" }}
                fontWeight={"bold"}
                textAlign="center"
              >
                Cart Summary
              </Text>
              <HStack justify="space-between">
                <Text fontSize={{ base: "md", md: "large" }}>Total Items</Text>
                <Text fontWeight="semibold">{cartQuery.items.length}</Text>
              </HStack>
              <HStack justify="space-between">
                <Text fontSize={{ base: "md", md: "large" }}>Total</Text>
                <Text fontSize={{ base: "md", md: "large" }} fontWeight="bold">
                  $ {Number(cartQuery.totalPrice).toFixed(2)}
                </Text>
              </HStack>

              <FormControl
                ref={orderTypeGroupRef}
                as="fieldset"
                isRequired
                isInvalid={Boolean(fieldErrors.orderType)}
              >
                <FormLabel as="legend" fontWeight="semibold">
                  Order Type
                </FormLabel>
                <RadioGroup
                  name="orderType"
                  value={orderQuery.orderType}
                  onChange={handleOrderTypeChange}
                >
                  <Stack
                    direction={{ base: "column", sm: "row" }}
                    spacing={4}
                    wrap="wrap"
                  >
                    {orderTypes &&
                      Object.entries(orderTypes).map(([key, label]) => (
                        <Radio key={key} value={key}>
                          {key === "dinein" ? "Dine-in" : String(label)}
                        </Radio>
                      ))}
                  </Stack>
                </RadioGroup>
                <FormErrorMessage>{fieldErrors.orderType}</FormErrorMessage>
              </FormControl>

              {orderQuery.orderType === "dinein" && (
                <FormControl
                  id="order-table"
                  isRequired
                  isInvalid={Boolean(fieldErrors.tableId)}
                >
                  <FormLabel htmlFor="order-table">Table</FormLabel>
                  <Select
                    ref={tableSelectRef}
                    id="order-table"
                    name="tableId"
                    placeholder="Select a table"
                    value={orderQuery.table?.id ?? ""}
                    onChange={(e) => {
                      const selectedId = Number(e.target.value);
                      const selectedTable = tables?.results.find(
                        (t) => t.id === selectedId
                      );
                      setTable(selectedTable);
                      if (selectedTable && fieldErrors.tableId) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          tableId: undefined,
                        }));
                      }
                    }}
                  >
                    {tables?.results.map((table) => (
                      <option key={table.id} value={table.id}>
                        {table.name} — Capacity: {table.capacity}
                      </option>
                    ))}
                  </Select>
                  <FormErrorMessage>{fieldErrors.tableId}</FormErrorMessage>
                </FormControl>
              )}

              {orderQuery.orderType === "delivery" && (
                <>
                  <FormControl
                    id="delivery-phone"
                    isRequired
                    isInvalid={Boolean(fieldErrors.phone)}
                  >
                    <FormLabel htmlFor="delivery-phone">Phone Number</FormLabel>
                    <FormHelperText mt={0} mb={1}>
                      Format: 09XXXXXXXXX or +989XXXXXXXXX
                    </FormHelperText>
                    <Input
                      ref={phoneInputRef}
                      id="delivery-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={13}
                      value={orderQuery.phone || ""}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            phone: undefined,
                          }));
                        }
                      }}
                      onBlur={(e) => {
                        setFieldErrors((prev) => ({
                          ...prev,
                          phone: validatePhone(e.target.value, true),
                        }));
                      }}
                    />
                    <FormErrorMessage>{fieldErrors.phone}</FormErrorMessage>
                  </FormControl>

                  <FormControl
                    id="delivery-address"
                    isRequired
                    isInvalid={Boolean(fieldErrors.address)}
                  >
                    <FormLabel htmlFor="delivery-address">
                      Delivery Address
                    </FormLabel>
                    <FormHelperText mt={0} mb={1}>
                      Street, building, unit, and any delivery notes
                    </FormHelperText>
                    <Textarea
                      ref={addressInputRef}
                      id="delivery-address"
                      name="address"
                      autoComplete="street-address"
                      rows={3}
                      maxLength={500}
                      value={orderQuery.address || ""}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (fieldErrors.address) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            address: undefined,
                          }));
                        }
                      }}
                      onBlur={(e) => {
                        setFieldErrors((prev) => ({
                          ...prev,
                          address: validateAddress(e.target.value),
                        }));
                      }}
                    />
                    <FormErrorMessage>{fieldErrors.address}</FormErrorMessage>
                  </FormControl>
                </>
              )}

              {orderQuery.orderType === "takeaway" && (
                <FormControl
                  id="takeaway-phone"
                  isInvalid={Boolean(fieldErrors.phone)}
                >
                  <FormLabel htmlFor="takeaway-phone">
                    Contact Phone (optional)
                  </FormLabel>
                  <FormHelperText mt={0} mb={1}>
                    Format: 09XXXXXXXXX or +989XXXXXXXXX
                  </FormHelperText>
                  <Input
                    ref={phoneInputRef}
                    id="takeaway-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={13}
                    value={orderQuery.phone || ""}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          phone: undefined,
                        }));
                      }
                    }}
                    onBlur={(e) => {
                      setFieldErrors((prev) => ({
                        ...prev,
                        phone: validatePhone(e.target.value, false),
                      }));
                    }}
                  />
                  <FormErrorMessage>{fieldErrors.phone}</FormErrorMessage>
                </FormControl>
              )}

              {createOrderError && <ErrorMessage error={createOrderError} />}

              {authQuery.accessToken ? (
                <Button
                  type="submit"
                  colorScheme="blue"
                  size={{ base: "sm", md: "lg" }}
                  isLoading={isCreatingOrder}
                  loadingText="Creating order..."
                >
                  Proceed to Payment
                </Button>
              ) : (
                <Link to="/login?redirect=/checkout/cart">
                  <Button
                    type="button"
                    w="full"
                    color={"blue.500"}
                    _hover={{ color: "blue.400" }}
                    variant={"ghost"}
                    size={{ base: "sm", md: "lg" }}
                  >
                    To proceed login please
                  </Button>
                </Link>
              )}
            </Stack>
          </Box>
        </GridItem>
      </Grid>
    </Box>
  );
};

export default CartPage;
