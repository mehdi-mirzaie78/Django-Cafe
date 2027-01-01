import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Address from "../../entities/Address";
import PrivateAPIClient from "../../services/privateAPIClient";

export interface CreateAddressInput {
  city: string;
  detail: string;
  zipCode: string;
}

const useCreateAddress = () => {
  const queryClient = useQueryClient();
  const privateApiClient = new PrivateAPIClient<Address>(
    "/accounts/addresses/"
  );

  return useMutation<Address, AxiosError, CreateAddressInput>({
    mutationKey: ["createAddress"],
    mutationFn: (data: CreateAddressInput) => privateApiClient.post(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });
};

export default useCreateAddress;
