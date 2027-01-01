import {
  Box,
  Button,
  Center,
  Checkbox,
  Divider,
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
  Spinner,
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
  VStack,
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
import useAddresses from "../../hooks/profile/useAddresses";
import useCreateAddress from "../../hooks/profile/useCreateAddress";
import useAuthQueryStore from "../../store/authStore";
import useCartQueryStore from "../../store/cartStore";
import useOrderQueryStore from "../../store/orderStore";

const PHONE_REGEX = /^(\+989|09)\d{9}$/;

interface CheckoutErrors {
  orderType?: string;
  tableId?: string;
  addressId?: string;
  phone?: string;
}

interface NewAddressErrors {
  city?: string;
  detail?: string;
  zipCode?: string;
}

const CartPage = () => {
  const bg = useColorModeValue("gray.50", "gray.800");
  const subCardBg = useColorModeValue("white", "gray.700");
  const mutedText = useColorModeValue("gray.600", "gray.400");
  const authQuery = useAuthQueryStore((s) => s.authQuery);
  const cartQuery = useCartQueryStore((s) => s.cartQuery);
  const { mutate: updateCartItem, error: updateError } = useUpdateCartItem();

  const { mutate: createCart, isLoading: isCreatingCart } = useCreateCart();

  const { data: cartData, refetch: refetchCart } = useCart(
    cartQuery.id,
    !isCreatingCart
  );

  const { orderQuery, setOrderType, setTable, setAddressId, setPhone, setNote } =
    useOrderQueryStore();
  const { data: orderTypes, isLoading: isOrderTypeLoading } = useOrderTypes();
  const { data: tables, isLoading: isTablesLoading } = useTables();
  const { data: addressesData, isLoading: isAddressesLoading } = useAddresses(
    Boolean(authQuery.accessToken)
  );
  const {
    mutate: createAddress,
    isLoading: isCreatingAddress,
    error: createAddressError,
  } = useCreateAddress();
  const { mutate: removeCartItem } = useRemoveCartItem();
  const {
    mutate: createOrder,
    isLoading: isCreatingOrder,
    error: createOrderError,
  } = useCreateOrder();

  const [fieldErrors, setFieldErrors] = useState<CheckoutErrors>({});
  const [useCustomPhone, setUseCustomPhone] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newCity, setNewCity] = useState("");
  const [newDetail, setNewDetail] = useState("");
  const [newZipCode, setNewZipCode] = useState("");
  const [newAddressErrors, setNewAddressErrors] = useState<NewAddressErrors>(
    {}
  );

  const orderTypeGroupRef = useRef<HTMLFieldSetElement>(null);
  const tableSelectRef = useRef<HTMLSelectElement>(null);
  const addressGroupRef = useRef<HTMLFieldSetElement>(null);
  const newCityInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const savedAddresses = addressesData?.results ?? [];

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

  useEffect(() => {
    if (
      orderQuery.orderType === "delivery" &&
      !orderQuery.addressId &&
      savedAddresses.length > 0
    ) {
      setAddressId(savedAddresses[0].id);
    }
  }, [orderQuery.orderType, orderQuery.addressId, savedAddresses, setAddressId]);

  const validatePhone = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Please enter a contact phone number or uncheck the override.";
    }
    if (!PHONE_REGEX.test(trimmed)) {
      return "Enter a valid phone number (09XXXXXXXXX or +989XXXXXXXXX).";
    }
    return undefined;
  };

  const handleOrderTypeChange = (nextType: string) => {
    setOrderType(nextType);
    setFieldErrors({});
  };

  const handleSaveNewAddress = () => {
    const errors: NewAddressErrors = {};
    if (!newCity.trim()) errors.city = "City is required.";
    if (!newDetail.trim()) errors.detail = "Street address is required.";
    if (!newZipCode.trim()) errors.zipCode = "Zip code is required.";

    if (Object.keys(errors).length > 0) {
      setNewAddressErrors(errors);
      if (errors.city) newCityInputRef.current?.focus();
      return;
    }

    setNewAddressErrors({});
    createAddress(
      {
        city: newCity.trim(),
        detail: newDetail.trim(),
        zipCode: newZipCode.trim(),
      },
      {
        onSuccess: (created) => {
          setAddressId(created.id);
          setNewCity("");
          setNewDetail("");
          setNewZipCode("");
          setShowNewAddressForm(false);
          setFieldErrors((prev) => ({ ...prev, addressId: undefined }));
          toast({
            title: "Address saved and selected",
            status: "success",
          });
        },
      }
    );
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

    if (orderQuery.orderType === "delivery" && !orderQuery.addressId) {
      errors.addressId =
        savedAddresses.length > 0
          ? "Please select a saved delivery address."
          : "Please save a delivery address before placing a delivery order.";
    }

    if (useCustomPhone) {
      const phoneError = validatePhone(orderQuery.phone || "");
      if (phoneError) errors.phone = phoneError;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.orderType)
        orderTypeGroupRef.current
          ?.querySelector<HTMLInputElement>("input[type='radio']")
          ?.focus();
      else if (errors.tableId) tableSelectRef.current?.focus();
      else if (errors.addressId) {
        if (savedAddresses.length > 0) {
          addressGroupRef.current
            ?.querySelector<HTMLInputElement>("input[type='radio']")
            ?.focus();
        } else {
          newCityInputRef.current?.focus();
        }
      } else if (errors.phone) phoneInputRef.current?.focus();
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
    if (orderQuery.orderType === "delivery" && orderQuery.addressId) {
      payload.addressId = orderQuery.addressId;
    }
    if (useCustomPhone && orderQuery.phone?.trim()) {
      payload.phone = orderQuery.phone.trim();
    }
    if (orderQuery.note?.trim()) {
      payload.note = orderQuery.note.trim();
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

  const needsInlineAddressForm =
    authQuery.accessToken &&
    orderQuery.orderType === "delivery" &&
    !isAddressesLoading &&
    (savedAddresses.length === 0 || showNewAddressForm);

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
                <VStack align="stretch" spacing={3}>
                  {!authQuery.accessToken ? (
                    <Text fontSize="sm" color={mutedText}>
                      Sign in to select or add a delivery address.
                    </Text>
                  ) : isAddressesLoading ? (
                    <HStack spacing={2}>
                      <Spinner size="sm" />
                      <Text fontSize="sm" color={mutedText}>
                        Loading saved addresses...
                      </Text>
                    </HStack>
                  ) : (
                    <>
                      {savedAddresses.length > 0 && (
                        <FormControl
                          ref={addressGroupRef}
                          as="fieldset"
                          isRequired
                          isInvalid={Boolean(fieldErrors.addressId)}
                        >
                          <HStack justify="space-between" mb={2}>
                            <FormLabel as="legend" mb={0} fontWeight="semibold">
                              Saved Addresses
                            </FormLabel>
                            <Button
                              type="button"
                              size="xs"
                              variant="link"
                              colorScheme="blue"
                              onClick={() =>
                                setShowNewAddressForm((prev) => !prev)
                              }
                            >
                              {showNewAddressForm
                                ? "Cancel"
                                : "+ Add new address"}
                            </Button>
                          </HStack>
                          <RadioGroup
                            name="addressId"
                            value={
                              orderQuery.addressId
                                ? String(orderQuery.addressId)
                                : ""
                            }
                            onChange={(val) => {
                              setAddressId(Number(val));
                              if (fieldErrors.addressId) {
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  addressId: undefined,
                                }));
                              }
                            }}
                          >
                            <Stack spacing={2}>
                              {savedAddresses.map((addr) => (
                                <Box
                                  key={addr.id}
                                  p={2.5}
                                  borderWidth="1px"
                                  borderRadius="md"
                                  bg={subCardBg}
                                >
                                  <Radio value={String(addr.id)} w="full">
                                    <Text fontSize="sm" fontWeight="medium">
                                      {addr.city} — {addr.detail}
                                    </Text>
                                    <Text fontSize="xs" color={mutedText}>
                                      ZIP: {addr.zipCode}
                                    </Text>
                                  </Radio>
                                </Box>
                              ))}
                            </Stack>
                          </RadioGroup>
                          <FormErrorMessage>
                            {fieldErrors.addressId}
                          </FormErrorMessage>
                        </FormControl>
                      )}

                      {needsInlineAddressForm && (
                        <Box
                          p={3}
                          borderWidth="1px"
                          borderRadius="md"
                          bg={subCardBg}
                        >
                          <VStack align="stretch" spacing={3}>
                            <Text fontSize="sm" fontWeight="semibold">
                              {savedAddresses.length === 0
                                ? "No saved addresses yet — add one to continue"
                                : "Add a New Delivery Address"}
                            </Text>

                            {createAddressError && (
                              <ErrorMessage error={createAddressError} />
                            )}

                            <FormControl
                              id="new-address-city"
                              isRequired
                              isInvalid={Boolean(newAddressErrors.city)}
                            >
                              <FormLabel
                                htmlFor="new-address-city"
                                fontSize="sm"
                              >
                                City
                              </FormLabel>
                              <Input
                                ref={newCityInputRef}
                                id="new-address-city"
                                name="city"
                                size="sm"
                                autoComplete="address-level2"
                                maxLength={50}
                                value={newCity}
                                onChange={(e) => {
                                  setNewCity(e.target.value);
                                  if (newAddressErrors.city) {
                                    setNewAddressErrors((prev) => ({
                                      ...prev,
                                      city: undefined,
                                    }));
                                  }
                                }}
                              />
                              <FormErrorMessage>
                                {newAddressErrors.city}
                              </FormErrorMessage>
                            </FormControl>

                            <FormControl
                              id="new-address-detail"
                              isRequired
                              isInvalid={Boolean(newAddressErrors.detail)}
                            >
                              <FormLabel
                                htmlFor="new-address-detail"
                                fontSize="sm"
                              >
                                Street Address
                              </FormLabel>
                              <Textarea
                                id="new-address-detail"
                                name="detail"
                                size="sm"
                                autoComplete="street-address"
                                rows={2}
                                value={newDetail}
                                onChange={(e) => {
                                  setNewDetail(e.target.value);
                                  if (newAddressErrors.detail) {
                                    setNewAddressErrors((prev) => ({
                                      ...prev,
                                      detail: undefined,
                                    }));
                                  }
                                }}
                              />
                              <FormErrorMessage>
                                {newAddressErrors.detail}
                              </FormErrorMessage>
                            </FormControl>

                            <FormControl
                              id="new-address-zip"
                              isRequired
                              isInvalid={Boolean(newAddressErrors.zipCode)}
                            >
                              <FormLabel
                                htmlFor="new-address-zip"
                                fontSize="sm"
                              >
                                Zip Code
                              </FormLabel>
                              <Input
                                id="new-address-zip"
                                name="zipCode"
                                size="sm"
                                inputMode="numeric"
                                autoComplete="postal-code"
                                maxLength={10}
                                value={newZipCode}
                                onChange={(e) => {
                                  setNewZipCode(e.target.value);
                                  if (newAddressErrors.zipCode) {
                                    setNewAddressErrors((prev) => ({
                                      ...prev,
                                      zipCode: undefined,
                                    }));
                                  }
                                }}
                              />
                              <FormErrorMessage>
                                {newAddressErrors.zipCode}
                              </FormErrorMessage>
                            </FormControl>

                            <Button
                              type="button"
                              size="sm"
                              colorScheme="teal"
                              isLoading={isCreatingAddress}
                              loadingText="Saving..."
                              onClick={handleSaveNewAddress}
                            >
                              Save Address
                            </Button>
                          </VStack>
                        </Box>
                      )}

                      {savedAddresses.length === 0 && fieldErrors.addressId && (
                        <Text fontSize="sm" color="red.500">
                          {fieldErrors.addressId}
                        </Text>
                      )}
                    </>
                  )}
                </VStack>
              )}

              {authQuery.accessToken && orderQuery.orderType && (
                <>
                  <Divider />

                  <VStack align="stretch" spacing={2}>
                    <HStack justify="space-between">
                      <Text fontSize="sm" fontWeight="medium">
                        Contact Phone
                      </Text>
                      <Text fontSize="sm" color={mutedText}>
                        {authQuery.phone || "Account phone"}
                      </Text>
                    </HStack>

                    <Checkbox
                      size="sm"
                      isChecked={useCustomPhone}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setUseCustomPhone(checked);
                        if (!checked) {
                          setPhone("");
                          setFieldErrors((prev) => ({
                            ...prev,
                            phone: undefined,
                          }));
                        }
                      }}
                    >
                      Use a different phone number
                    </Checkbox>

                    {useCustomPhone && (
                      <FormControl
                        id="custom-phone"
                        isRequired
                        isInvalid={Boolean(fieldErrors.phone)}
                      >
                        <FormLabel htmlFor="custom-phone" fontSize="sm">
                          Alternate Phone Number
                        </FormLabel>
                        <FormHelperText mt={0} mb={1}>
                          Format: 09XXXXXXXXX or +989XXXXXXXXX
                        </FormHelperText>
                        <Input
                          ref={phoneInputRef}
                          id="custom-phone"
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
                              phone: validatePhone(e.target.value),
                            }));
                          }}
                        />
                        <FormErrorMessage>{fieldErrors.phone}</FormErrorMessage>
                      </FormControl>
                    )}
                  </VStack>

                  <FormControl id="order-note">
                    <FormLabel htmlFor="order-note" fontSize="sm">
                      Order Note / Description (optional)
                    </FormLabel>
                    <FormHelperText mt={0} mb={1}>
                      Delivery instructions or special requests
                    </FormHelperText>
                    <Textarea
                      id="order-note"
                      name="note"
                      rows={2}
                      maxLength={500}
                      value={orderQuery.note || ""}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </FormControl>
                </>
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
