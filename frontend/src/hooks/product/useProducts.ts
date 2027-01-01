import { useInfiniteQuery } from "@tanstack/react-query";
import Product from "../../entities/Product";
import APIClient, { FetchResponse } from "../../services/apiClient";
import { useProductQueryStore } from "../../store";
import { AxiosError } from "axios";
import ms from "ms";

const apiClient = new APIClient<Product>("/products/");

const useProducts = () => {
  const { productQuery } = useProductQueryStore();

  return useInfiniteQuery<FetchResponse<Product>, AxiosError>({
    queryKey: ["products", productQuery],
    queryFn: ({ pageParam = 1 }) =>
      apiClient.getAll({
        params: {
          search: productQuery.searchText || undefined,
          ordering: productQuery.ordering || undefined,
          categories: productQuery.categoryId || undefined,
          page: pageParam,
        },
      }),
    staleTime: ms("1m"),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
  });
};

export default useProducts;
