import React from "react";
import clsx from "clsx";

interface AuthPrimaryButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
}

export const AuthPrimaryButton: React.FC<AuthPrimaryButtonProps> = ({
  children,
  loading = false,
  loadingText = "Đang xử lý...",
  className,
  disabled,
  type = "submit",
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={clsx(
      "w-full rounded-xl bg-gradient-to-r from-red-600 to-violet-600 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-violet-900/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {loading ? loadingText : children}
  </button>
);

export default AuthPrimaryButton;
