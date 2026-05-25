import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Lock, Mail, User } from "lucide-react";
import {
  AuthLayout,
  AuthFormCard,
  AuthInput,
  AuthPrimaryButton,
  AuthPromoPanel,
  AuthSocialRow,
} from "@/components/Auth";
import { registerUser, checkUsernameAvailability } from "../services/authService";
import {
  RegisterData as RegisterRequest,
  RegisterResponse,
} from "../services/authService";

const SIGNUP_FEATURES = [
  "Theo dõi lịch sử xem trên mọi thiết bị",
  "Lưu yêu thích và xây dựng danh sách anime",
  "Nhận gợi ý phim phù hợp với bạn",
];

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState<RegisterRequest["email"]>("");
  const [username, setName] = useState<RegisterRequest["username"]>("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(
    null
  );
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [password, setPassword] = useState<RegisterRequest["password"]>("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const shouldValidateConfirm = confirmPasswordTouched;

  const confirmPasswordError =
    shouldValidateConfirm && !confirmPassword
      ? "Vui lòng xác nhận mật khẩu"
      : shouldValidateConfirm && confirmPassword !== password
        ? "Mật khẩu không trùng khớp"
        : "";

  const isPasswordMatched =
    shouldValidateConfirm &&
    confirmPassword !== "" &&
    confirmPassword === password;

  const usernameError =
    usernameTouched && !username.trim()
      ? "Vui lòng nhập tên người dùng"
      : usernameTouched && usernameAvailable === false
        ? "Tên người dùng đã bị trùng"
        : "";

  const validateUsernameAvailability = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setUsernameAvailable(null);
      return false;
    }

    setUsernameChecking(true);
    try {
      const { available } = await checkUsernameAvailability(trimmed);
      setUsernameAvailable(available);
      return available;
    } catch {
      setUsernameAvailable(null);
      return false;
    } finally {
      setUsernameChecking(false);
    }
  };

  const handleUsernameBlur = async () => {
    setUsernameTouched(true);
    await validateUsernameAvailability(username);
  };

  const handleConfirmPasswordBlur = () => {
    setConfirmPasswordTouched(true);
  };

  const handlePasswordBlur = () => {
    if (confirmPassword) {
      setConfirmPasswordTouched(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setConfirmPasswordTouched(true);
    setUsernameTouched(true);

    if (!email || !username || !password || !confirmPassword) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }
    if (confirmPassword !== password) {
      toast.error("Mật khẩu không trùng khớp");
      return;
    }

    const isUsernameAvailable = await validateUsernameAvailability(username);
    if (!isUsernameAvailable) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const payload: RegisterRequest = {
        email,
        username: username.trim(),
        password,
      };
      const res: RegisterResponse = await registerUser(payload);

      if (res.success) {
        toast.success(res.message || "Đăng ký thành công!");
        navigate("/login");
      } else if (res.field === "username") {
        setUsernameAvailable(false);
      } else {
        toast.error(res.message || "Đăng ký thất bại.");
        setMessage(res.message || "Đăng ký thất bại.");
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Đã có lỗi xảy ra, vui lòng thử lại.";
      toast.error(errorMessage);
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      secondaryFirstOnMobile
      primary={
        <AuthFormCard
          title="Đăng ký"
          subtitle="Tạo tài khoản miễn phí — chỉ mất vài giây"
          footer={
            <p className="mt-6 text-center text-sm text-slate-400 lg:hidden">
              Đã có tài khoản?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-400 hover:text-violet-300"
              >
                Đăng nhập
              </Link>
            </p>
          }
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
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
              label="Tên người dùng"
              icon={User}
              type="text"
              autoComplete="username"
              placeholder="Tên hiển thị của bạn"
              value={username}
              onChange={(e) => {
                setName(e.target.value);
                setUsernameAvailable(null);
              }}
              onBlur={handleUsernameBlur}
              disabled={loading || usernameChecking}
              error={usernameError}
              success={
                !usernameError && usernameTouched && usernameAvailable
                  ? "Tên người dùng khả dụng"
                  : undefined
              }
              hint={
                usernameChecking ? "Đang kiểm tra tên người dùng..." : undefined
              }
              required
            />

            <AuthInput
              label="Mật khẩu"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              placeholder="Tối thiểu 6 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={handlePasswordBlur}
              disabled={loading}
              required
            />

            <AuthInput
              label="Xác nhận mật khẩu"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={handleConfirmPasswordBlur}
              disabled={loading}
              error={confirmPasswordError}
              success={isPasswordMatched ? "Mật khẩu đã trùng khớp" : undefined}
              required
            />

            {message && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-center text-xs text-red-300">
                {message}
              </p>
            )}

            <AuthPrimaryButton loading={loading} className="mt-2">
              Đăng ký
            </AuthPrimaryButton>

            <p className="hidden text-center text-sm text-slate-400 lg:block">
              Đã có tài khoản?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-400 hover:text-violet-300"
              >
                Đăng nhập
              </Link>
            </p>
          </form>

          <AuthSocialRow />
        </AuthFormCard>
      }
      secondary={
        <AuthPromoPanel
          title="Đã là thành viên?"
          description="Đăng nhập để tiếp tục xem — danh sách yêu thích và quyền lợi VIP đang chờ bạn."
          features={SIGNUP_FEATURES}
          ctaLabel="Đăng nhập ngay"
          ctaTo="/login"
        />
      }
    />
  );
};

export default SignUpPage;
