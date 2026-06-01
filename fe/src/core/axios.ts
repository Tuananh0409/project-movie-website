import { logout, setAccessToken } from "@/modules/Auth/store/authSlice";
import { store } from "@/modules/Auth/store/store";
import { StorageService } from "@/helpers";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

const getAccessToken = () => store.getState().auth.accessToken;
const getRefreshToken = () => store.getState().auth.refreshToken;

const instance = axios.create({
  baseURL: "http://localhost:3000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Hàm kiểm tra access token còn hạn không
const isTokenExpired = (token: string) => {
  try {
    const decoded: any = jwtDecode(token);
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime; // true = hết hạn
  } catch {
    return true;
  }
};

const clearAuthAndRedirect = () => {
  store.dispatch(logout());
  localStorage.removeItem("persist:user");
  StorageService.removeToken();
  toast.error("Hết phiên đăng nhập, vui lòng đăng nhập lại");
  window.location.href = "#/login";
};

const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error("Missing refresh token");
  }

  const res = await axios.post<{ accessToken: string }>(
    "http://localhost:3000/auth/refresh",
    { refreshToken }
  );

  const newAccessToken = res.data.accessToken;
  store.dispatch(setAccessToken(newAccessToken));
  StorageService.setAccessToken(newAccessToken, 30 * 60);
  return newAccessToken;
};

// Request interceptor
instance.interceptors.request.use(
  async (config) => {
    let token = getAccessToken();

    // Nếu có token và hết hạn thì refresh trước khi gọi API
    if (token && isTokenExpired(token)) {
      try {
        token = await refreshAccessToken();
      } catch (err) {
        console.error("Refresh token failed", err);
        clearAuthAndRedirect();
      }
    }

    config.headers = config.headers ?? {};
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const isRefreshRequest = originalRequest.url?.includes("/auth/refresh");

    if (status === 401 && !originalRequest._retry && !isRefreshRequest) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return instance(originalRequest);
      } catch (refreshError) {
        console.error("Retry after 401 failed", refreshError);
        clearAuthAndRedirect();
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
