import {
  Box,
  Card,
  CardBody,
  CardFooter,
  Center,
  Image,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { ReactNode } from "react";
import Category from "../entities/Category";

interface Props {
  category: Pick<Category, "id" | "name" | "slug" | "image">;
  isSelected?: boolean;
  onSelect: (slug?: string) => void;
  fallbackVisual?: ReactNode;
}

const CategoryCard = ({
  category,
  isSelected = false,
  onSelect,
  fallbackVisual,
}: Props) => {
  const cardBg = useColorModeValue("white", "gray.800");
  const cardColor = useColorModeValue("gray.800", "gray.100");
  const defaultBorder = useColorModeValue("blackAlpha.100", "whiteAlpha.200");
  const activeBorder = useColorModeValue("orange.500", "orange.300");
  const activeFooterBg = useColorModeValue("orange.50", "whiteAlpha.100");

  const handleSelect = () => {
    onSelect(category.slug || undefined);
  };

  return (
    <Card
      as="button"
      type="button"
      aria-pressed={isSelected}
      onClick={handleSelect}
      flexShrink={0}
      minW={{ base: "6.5rem", md: "8.5rem", lg: "10rem" }}
      width={{ base: "6.5rem", md: "8.5rem", lg: "10rem" }}
      bg={cardBg}
      color={cardColor}
      borderWidth="2px"
      borderColor={isSelected ? activeBorder : defaultBorder}
      borderRadius="xl"
      overflow="hidden"
      boxShadow={isSelected ? "md" : "sm"}
      cursor="pointer"
      textAlign="center"
      transition="transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease"
      _hover={{
        transform: "translateY(-3px)",
        boxShadow: "md",
        borderColor: activeBorder,
      }}
      _focusVisible={{
        outline: "2px solid",
        outlineColor: activeBorder,
        outlineOffset: "2px",
      }}
    >
      <CardBody p={0} w="full">
        {category.image ? (
          <Image
            src={category.image}
            alt={category.name}
            height={{ base: "5.5rem", md: "7rem", lg: "8.5rem" }}
            width="100%"
            objectFit="cover"
          />
        ) : (
          <Center
            height={{ base: "5.5rem", md: "7rem", lg: "8.5rem" }}
            width="100%"
          >
            {fallbackVisual ?? <Box />}
          </Center>
        )}
      </CardBody>
      <CardFooter
        py={2}
        px={2}
        w="full"
        justifyContent="center"
        bg={isSelected ? activeFooterBg : "transparent"}
      >
        <Text
          fontSize={{ base: "xs", md: "sm" }}
          fontWeight={isSelected ? "bold" : "semibold"}
          noOfLines={1}
          title={category.name}
        >
          {category.name}
        </Text>
      </CardFooter>
    </Card>
  );
};

export default CategoryCard;
