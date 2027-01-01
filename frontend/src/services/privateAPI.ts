import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import useAuthQueryStore from "../store/authStore";
import { API_BASE_URL } from "./config";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const axiosInstance = axios.create({ baseURL: API_BASE_URL });

let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = async (): Promise<string> => {
  const { refreshToken } = useAuthQueryStore.getState().authQuery;

  if (!refreshToken) {
    throw new Error("Missing refresh token");
  }

  // Use plain axios so a failed refresh never re-enters this 401 interceptor
  const response = await axios.post<{ accessToken: string }>(
    `${API_BASE_URL}/accounts/auth/refresh-token/`,
    { refreshToken }
  );
  const { accessToken } = response.data;
  const { authQuery, setAuthQuery } = useAuthQueryStore.getState();
  setAuthQuery({ ...authQuery, accessToken });
  return accessToken;
};

axiosInstance.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthQueryStore.getState().authQuery;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const accessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        const shouldResetAuth =
          !axios.isAxiosError(refreshError) ||
          (refreshError.response !== undefined &&
            [400, 401, 403].includes(refreshError.response.status));

        if (shouldResetAuth) {
          useAuthQueryStore.getState().resetAuthQuery();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
