import axios from "axios"

/**
 * API client. The response interceptor unwraps `response.data`, so services
 * return `IApiResponse<T>` directly.
 * TODO(assumption): services use mock data until `VITE_BASE_URL_API` is set.
 */
export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL_API,
  timeout: 20_000,
  headers: { "Content-Type": "application/json" },
})

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
)
