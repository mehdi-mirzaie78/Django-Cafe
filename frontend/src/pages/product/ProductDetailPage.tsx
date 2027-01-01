import { ArrowBackIcon } from "@chakra-ui/icons";
import {
  Badge,
  Box,
  Button,
  Center,
  Divider,
  GridItem,
  HStack,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  Wrap,
  WrapItem,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { BiCart } from "react-icons/bi";
import { Link, useParams } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import CaptionCarousel from "../../components/ImageCarousel";
import IncDecCartItem from "../../components/IncDecCartItem";
import Loader from "../../components/Loader";
import Rating from "../../components/Rating";
import useAddToCart from "../../hooks/order/useAddToCart";
import useRemoveCartItem from "../../hooks/order/useRemoveCartItem";
import useUpdateCartItem from "../../hooks/order/useUpdateCartItem";
import useProduct from "../../hooks/product/useProduct";
import useCartQueryStore from "../../store/cartStore";

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { data: product, isLoading, error } = useProduct(slug!);
  const cartQuery = useCartQueryStore((s) => s.cartQuery);
  const {
    mutate: addToCart,
    isLoading: isAdding,
    error: addError,
  } = useAddToCart();
  const { mutate: updateCartItem, error: updateError } = useUpdateCartItem();
  const { mutate: removeCartItem } = useRemoveCartItem();
  const [selectedQty, setSelectedQty] = useState(1);

  const mutedText = useColorModeValue("gray.600", "gray.400");
  const placeholderBg = useColorModeValue("gray.100", "gray.700");

  const toast = useToast({
    position: "bottom",
    isClosable: true,
    icon: <BiCart size={20} />,
  });

  if (isLoading) return <Loader />;

  if (error || !product) throw error;

  const cartItem = cartQuery.items?.find(
    (item) => item.product.id === product.id
  );
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const quantityToAdd = Math.min(selectedQty, Math.max(product.stock, 1));

  const handleAddToCart = () => {
    addToCart(
      { productId: product.id, quantity: quantityToAdd },
      {
        onSuccess: () => {
          toast({
            title: `${product.name} added to your cart`,
            status: "success",
          });
          setSelectedQty(1);
        },
      }
    );
  };

  return (
    <Box padding={{ base: 2, md: 5 }}>
      <Button
        as={Link}
        to="/home"
        variant="ghost"
        leftIcon={<ArrowBackIcon />}
        mb={4}
        size="sm"
      >
        Back to Menu
      </Button>

      <SimpleGrid
        columns={{ base: 1, md: 2 }}
        spacing={{ base: 6, md: 10 }}
        alignItems="start"
      >
        <GridItem>
          <Center>
            <Box width={{ base: "100%", lg: "85%" }}>
              {product.media && product.media.length > 0 ? (
                <CaptionCarousel
                  images={product.media}
                  altPrefix={product.name}
                />
              ) : (
                <Center
                  h={{ base: "xs", md: "md" }}
                  bg={placeholderBg}
                  borderRadius={10}
                >
                  <Text color={mutedText}>No image available</Text>
                </Center>
              )}
            </Box>
          </Center>
        </GridItem>

        <GridItem>
          <VStack align="stretch" spacing={5}>
            {product.categories && product.categories.length > 0 && (
              <Wrap spacing={2}>
                {product.categories.map((category) => (
                  <WrapItem key={category}>
                    <Badge
                      colorScheme="purple"
                      variant="subtle"
                      px={2}
                      py={0.5}
                      borderRadius="md"
                    >
                      {String(category).replace(/-/g, " ")}
                    </Badge>
                  </WrapItem>
                ))}
              </Wrap>
            )}

            <Heading as="h1" size="xl">
              {product.name}
            </Heading>

            <HStack spacing={4} wrap="wrap">
              <Rating value={Number(product.rating)} />
              {isOutOfStock ? (
                <Badge colorScheme="red" px={2} py={1} borderRadius="md">
                  Out of Stock
                </Badge>
              ) : isLowStock ? (
                <Badge colorScheme="orange" px={2} py={1} borderRadius="md">
                  Only {product.stock} left in stock
                </Badge>
              ) : (
                <Badge colorScheme="green" px={2} py={1} borderRadius="md">
                  In Stock ({product.stock} available)
                </Badge>
              )}
            </HStack>

            <HStack spacing={3} align="baseline" wrap="wrap">
              <Text fontSize="2xl" fontWeight="bold" color="green.500">
                $ {Number(product.price).toFixed(2)}
              </Text>
              {product.discount > 0 && (
                <>
                  <Text as="s" fontSize="lg" color={mutedText}>
                    $ {Number(product.unitPrice).toFixed(2)}
                  </Text>
                  <Badge
                    colorScheme="red"
                    fontSize="sm"
                    px={2}
                    py={0.5}
                    borderRadius="md"
                  >
                    {product.discount}% OFF
                  </Badge>
                </>
              )}
            </HStack>

            <Divider />

            <Text fontSize="md" lineHeight="tall" color={mutedText}>
              {product.description || "No description provided."}
            </Text>

            <Divider />

            {(addError || updateError) && (
              <ErrorMessage error={addError || updateError} />
            )}

            {isOutOfStock ? (
              <Button
                type="button"
                colorScheme="gray"
                size="lg"
                isDisabled
                w={{ base: "full", sm: "fit-content" }}
              >
                Out of Stock
              </Button>
            ) : cartItem ? (
              <HStack spacing={4} align="center" wrap="wrap">
                <IncDecCartItem
                  item={cartItem}
                  maxQuantity={product.stock}
                  handleUpdateCartItem={updateCartItem}
                  handleRemoveCartItem={removeCartItem}
                  justify="start"
                />
                <Button
                  as={Link}
                  to="/checkout/cart"
                  colorScheme="green"
                  variant="outline"
                  size="sm"
                >
                  View Cart
                </Button>
              </HStack>
            ) : (
              <HStack spacing={4} align="center" wrap="wrap">
                <HStack spacing={2}>
                  <Button
                    type="button"
                    aria-label="Decrease quantity"
                    size="sm"
                    variant="outline"
                    isDisabled={quantityToAdd <= 1}
                    onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                  >
                    -
                  </Button>
                  <Text minW="2rem" textAlign="center" fontWeight="medium">
                    {quantityToAdd}
                  </Text>
                  <Button
                    type="button"
                    aria-label="Increase quantity"
                    size="sm"
                    variant="outline"
                    isDisabled={quantityToAdd >= product.stock}
                    onClick={() =>
                      setSelectedQty((q) => Math.min(product.stock, q + 1))
                    }
                  >
                    +
                  </Button>
                </HStack>

                <Button
                  type="button"
                  colorScheme="blue"
                  size="md"
                  leftIcon={<BiCart size={20} />}
                  isLoading={isAdding}
                  loadingText="Adding..."
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </Button>
              </HStack>
            )}
          </VStack>
        </GridItem>
      </SimpleGrid>
    </Box>
  );
};

export default ProductDetailPage;
