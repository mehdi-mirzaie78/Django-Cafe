import { Box, Center, HStack, Icon, useColorModeValue } from "@chakra-ui/react";
import { BiGridAlt } from "react-icons/bi";
import useCategories from "../hooks/product/useCategories";
import { useProductQueryStore } from "../store";
import CategoryCard from "./CategoryCard";
import Loader from "./Loader";
import Message from "./Message";

const ALL_CATEGORY = {
  id: 0,
  name: "All Menu",
  slug: "",
  image: "",
};

const Categories = () => {
  const selectedCategory = useProductQueryStore(
    (s) => s.productQuery.categoryId
  );
  const setCategoryId = useProductQueryStore((s) => s.setCategoryId);
  const { data, isLoading, error } = useCategories();

  const bannerBg = useColorModeValue(
    "linear(to-br, #FBF5EE, #F2E4D4)",
    "linear(to-br, #1E1A17, #2C231C)"
  );
  const bannerBorder = useColorModeValue("#E5D3BF", "whiteAlpha.200");
  const allTileBg = useColorModeValue(
    "linear(to-br, orange.400, orange.600)",
    "linear(to-br, orange.500, orange.800)"
  );

  if (isLoading)
    return (
      <Center marginTop={20}>
        <Loader />
      </Center>
    );

  if (error)
    return (
      <Message title="ERROR" status="error">
        {error.message}
      </Message>
    );

  return (
    <Box
      bgGradient={bannerBg}
      borderWidth="1px"
      borderColor={bannerBorder}
      borderRadius="2xl"
      boxShadow="sm"
      marginX={{ base: 1, md: 3 }}
      mb={10}
      px={{ base: 4, md: 8 }}
      py={{ base: 5, md: 7 }}
    >
      <HStack
        spacing={{ base: 4, md: 6 }}
        overflowX="auto"
        justifyContent={{ base: "start", xl: "center" }}
        py={1}
      >
        <CategoryCard
          category={ALL_CATEGORY}
          isSelected={!selectedCategory}
          onSelect={() => setCategoryId(undefined)}
          fallbackVisual={
            <Center w="full" h="full" bgGradient={allTileBg} color="white">
              <Icon as={BiGridAlt} boxSize={{ base: 9, md: 12 }} />
            </Center>
          }
        />
        {data?.results.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            isSelected={selectedCategory === category.slug}
            onSelect={setCategoryId}
          />
        ))}
      </HStack>
    </Box>
  );
};

export default Categories;
