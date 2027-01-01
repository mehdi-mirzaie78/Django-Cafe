import { AxiosInstance, AxiosRequestConfig } from "axios";
import privateAxios from "./privateAPI";

export interface FetchResponse<T> {
  count: number;
  next: string | null;
  results: T[];
}
export class PrivateAPIClient<T> {
  endpoint: string;
  axios: AxiosInstance;
  constructor(endpoint: string) {
    this.endpoint = endpoint;
    this.axios = privateAxios;
  }

  getAll = async (config: AxiosRequestConfig = {}) => {
    return this.axios
      .get<FetchResponse<T>>(this.endpoint, config)
      .then((res) => res.data);
  };

  get = async (id?: number | string) => {
    if (id)
      return this.axios
        .get<T>(this.endpoint + "/" + id + "/")
        .then((res) => res.data);
    return this.axios.get<T>(this.endpoint).then((res) => res.data);
  };

  post = async (data: object) => {
    return this.axios.post<T>(this.endpoint, data).then((res) => res.data);
  };

  patch = async (data: object) => {
    return this.axios.patch<T>(this.endpoint, data).then((res) => res.data);
  };

  delete = async (id?: number | string) => {
    if (id)
      return this.axios
        .delete<T>(this.endpoint + "/" + id + "/")
        .then((res) => res.data);
    return this.axios.delete<T>(this.endpoint).then((res) => res.data);
  };
}

export default PrivateAPIClient;
