import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Address from "../../entities/Address";
import PrivateAPIClient, {
  FetchResponse,
} from "../../services/privateAPIClient";

const useAddresses = (enabled: boolean = true) => {
  const privateApiClient = new PrivateAPIClient<Address>(
    "/accounts/addresses/"
  );

  return useQuery<FetchResponse<Address>, AxiosError>({
    queryKey: ["addresses"],
    queryFn: () => privateApiClient.getAll(),
    enabled,
  });
};

export default useAddresses;
