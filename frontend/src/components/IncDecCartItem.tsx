import { InputGroup, Button, Text, useToast } from "@chakra-ui/react";
import { BiCart } from "react-icons/bi";

interface Item {
  id: number;
  product: {
    name: string;
  };
  quantity: number;
}

interface ItemInput {
  itemId: number;
  quantity: number;
}
interface Props {
  item: Item;
  handleUpdateCartItem: (data: ItemInput) => void;
  handleRemoveCartItem: (id: number) => void;
  justify?: string;
  maxQuantity?: number;
}

const IncDecCartItem = ({
  item,
  handleUpdateCartItem,
  handleRemoveCartItem,
  justify = "center",
  maxQuantity,
}: Props) => {
  const toast = useToast({
    position: "bottom",
    isClosable: true,
    icon: <BiCart size={20} />,
  });

  const isAtMax = maxQuantity !== undefined && item.quantity >= maxQuantity;

  return (
    <InputGroup justifyContent={justify} w="auto">
      <Button
        type="button"
        aria-label={`Decrease quantity of ${item.product.name}`}
        colorScheme="red"
        size={{ base: "xs", md: "sm" }}
        variant="outline"
        onClick={() => {
          if (item.quantity === 1) {
            toast({
              title: `${item.product.name} removed from your cart`,
              status: "error",
            });

            handleRemoveCartItem(item.id);
          } else
            handleUpdateCartItem({
              itemId: item.id,
              quantity: item.quantity - 1,
            });
        }}
      >
        -
      </Button>

      <Text alignContent={"center"} paddingX={{ base: 2, md: 4 }}>
        {item.quantity}
      </Text>
      <Button
        type="button"
        aria-label={`Increase quantity of ${item.product.name}`}
        colorScheme="green"
        size={{ base: "xs", md: "sm" }}
        variant="outline"
        isDisabled={isAtMax}
        onClick={() =>
          handleUpdateCartItem({
            itemId: item.id,
            quantity: item.quantity + 1,
          })
        }
      >
        +
      </Button>
    </InputGroup>
  );
};

export default IncDecCartItem;
