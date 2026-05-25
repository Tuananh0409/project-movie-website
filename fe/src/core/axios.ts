import { logout, setAccessToken } from "@/modules/Auth/store/authSlice";
import { store } from "@/modules/Auth/store/store";
import axios from "axios";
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

// Request interceptor
instance.interceptors.request.use(
  async (config) => {
    let token = getAccessToken();

    // Nếu có token và hết hạn thì refresh trước khi gọi API
    if (token && isTokenExpired(token)) {
      try {
        const refreshToken = getRefreshToken();
        const res = await axios.post("http://localhost:3000/auth/refresh", {
          refreshToken,
        });

        const newAccessToken = res.data.accessToken;
        store.dispatch(setAccessToken(newAccessToken));

        token = newAccessToken;
      } catch (err) {
        console.error("Refresh token failed", err);
        store.dispatch(logout());
        localStorage.removeItem("persist:user");
        toast.error("Hết phiên đăng nhập, vui lòng đăng nhập lại")
        window.location.href = "#/login";
      }
    }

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

export default instance;
