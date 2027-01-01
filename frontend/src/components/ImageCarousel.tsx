import {
  AspectRatio,
  Badge,
  Box,
  HStack,
  IconButton,
  Image,
  useColorModeValue,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { BiLeftArrowAlt, BiRightArrowAlt } from "react-icons/bi";

interface CarouselMedia {
  id?: number;
  file: string;
  fileType?: string;
  file_type?: string;
}

interface Props {
  images: CarouselMedia[];
  altPrefix?: string;
}

const ImageCarousel = ({ images, altPrefix = "Product image" }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const frameBg = useColorModeValue("gray.100", "gray.800");
  const borderColor = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const activeThumbBorder = useColorModeValue("orange.500", "orange.300");

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  if (!images || images.length === 0) return null;

  const safeIndex = Math.min(activeIndex, images.length - 1);
  const current = images[safeIndex];
  const mediaType = current.fileType ?? current.file_type ?? "image";
  const hasMultiple = images.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <Box width="full">
      <Box
        position="relative"
        borderRadius="xl"
        overflow="hidden"
        borderWidth="1px"
        borderColor={borderColor}
        bg={frameBg}
      >
        <AspectRatio ratio={4 / 3} w="full">
          {mediaType === "video" ? (
            <video src={current.file} controls playsInline />
          ) : (
            <Image
              src={current.file}
              alt={`${altPrefix} ${safeIndex + 1}`}
              objectFit="cover"
              w="full"
              h="full"
            />
          )}
        </AspectRatio>

        {hasMultiple && (
          <>
            <IconButton
              type="button"
              aria-label="Previous image"
              icon={<BiLeftArrowAlt size={22} />}
              colorScheme="blackAlpha"
              bg="blackAlpha.600"
              color="white"
              _hover={{ bg: "blackAlpha.800" }}
              borderRadius="full"
              size="sm"
              position="absolute"
              left={3}
              top="50%"
              transform="translateY(-50%)"
              zIndex={2}
              onClick={handlePrev}
            />
            <IconButton
              type="button"
              aria-label="Next image"
              icon={<BiRightArrowAlt size={22} />}
              colorScheme="blackAlpha"
              bg="blackAlpha.600"
              color="white"
              _hover={{ bg: "blackAlpha.800" }}
              borderRadius="full"
              size="sm"
              position="absolute"
              right={3}
              top="50%"
              transform="translateY(-50%)"
              zIndex={2}
              onClick={handleNext}
            />
            <Badge
              position="absolute"
              bottom={3}
              right={3}
              bg="blackAlpha.700"
              color="white"
              px={2}
              py={0.5}
              borderRadius="md"
              fontSize="xs"
            >
              {safeIndex + 1} / {images.length}
            </Badge>
          </>
        )}
      </Box>

      {hasMultiple && (
        <HStack spacing={2} mt={3} justify="center" overflowX="auto" py={1}>
          {images.map((item, index) => {
            const isSelected = index === safeIndex;
            return (
              <Box
                as="button"
                type="button"
                key={item.id ?? item.file ?? index}
                aria-label={`View media ${index + 1}`}
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(index)}
                w="64px"
                h="48px"
                flexShrink={0}
                borderRadius="md"
                overflow="hidden"
                borderWidth="2px"
                borderColor={isSelected ? activeThumbBorder : borderColor}
                opacity={isSelected ? 1 : 0.7}
                _hover={{ opacity: 1 }}
                transition="opacity 0.15s ease, border-color 0.15s ease"
              >
                <Image
                  src={item.file}
                  alt={`${altPrefix} thumbnail ${index + 1}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                />
              </Box>
            );
          })}
        </HStack>
      )}
    </Box>
  );
};

export default ImageCarousel;
