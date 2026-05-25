import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Lock, Mail } from "lucide-react";
import { loginUser } from "../services/authService";
import { LoginRequest, AuthResponse } from "../types/auth.types";
import { loginSuccess } from "../store/authSlice";
import { StorageService } from "@/helpers";
import {
  AuthLayout,
  AuthFormCard,
  AuthInput,
  AuthPrimaryButton,
  AuthPromoPanel,
  AuthSocialRow,
} from "@/components/Auth";

const LOGIN_FEATURES = [
  "Xem anime không giới hạn",
  "Nâng cấp VIP — truy cập nội dung premium",
  "Lưu lịch sử xem và danh sách yêu thích",
];

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState<LoginRequest["email"]>("");
  const [password, setPassword] = useState<LoginRequest["password"]>("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Vui lòng nhập email và mật khẩu");
      return;
    }
    setLoading(true);
    try {
      const payload: LoginRequest = { email, password };
      const res: AuthResponse = await loginUser(payload);

      dispatch(
        loginSuccess({
          user: {
            id: +res.user.id,
            email: res.user.email,
            username: res.user.username,
            role: res.user.role,
            isVip: res.user.isVip,
            avatar: res.user.avatar,
          },
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        })
      );

      StorageService.setAccessToken(res.accessToken, 30 * 60);
      StorageService.setRefreshToken(res.refreshToken, 14 * 24 * 60 * 60);

      toast.success("Đăng nhập thành công!");
      navigate("/");
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Đăng nhập thất bại. Vui lòng thử lại.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      primary={
        <AuthFormCard
          title="Đăng nhập"
          subtitle="Chào mừng bạn quay trở lại — tiếp tục hành trình anime của bạn"
          footer={
            <p className="mt-6 text-center text-sm text-slate-400 lg:hidden">
              Chưa có tài khoản?{" "}
              <Link
                to="/signup"
                className="font-semibold text-violet-400 hover:text-violet-300"
              >
                Đăng ký ngay
              </Link>
            </p>
          }
        >
          <form className="space-y-5" onSubmit={handleLogin}>
            <AuthInput
              label="Email"
              icon={Mail}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
            <AuthInput
              label="Mật khẩu"
              icon={Lock}
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs text-slate-500 transition hover:text-violet-400"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <AuthPrimaryButton loading={loading}>
              Đăng nhập
            </AuthPrimaryButton>
          </form>

          <AuthSocialRow />
        </AuthFormCard>
      }
      secondary={
        <AuthPromoPanel
          title="Mới tham gia?"
          description="Tạo tài khoản miễn phí để lưu tiến độ xem, nâng cấp VIP và tham gia cộng đồng yêu anime."
          features={LOGIN_FEATURES}
          ctaLabel="Tạo tài khoản"
          ctaTo="/signup"
        />
      }
    />
  );
};

export default LoginPage;
