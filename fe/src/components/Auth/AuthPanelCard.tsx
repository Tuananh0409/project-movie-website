import React from "react";

interface AuthPanelCardProps {
  variant?: "form" | "promo";
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<NonNullable<AuthPanelCardProps["variant"]>, string> = {
  form: "bg-gradient-to-br from-[#1a1b3d] to-[#0f1028] border-gray-700/50 shadow-2xl",
  promo: "bg-gradient-to-br from-[#F44336]/10 to-[#E91E63]/10 border-[#F44336]/30 shadow-lg",
};

export const AuthPanelCard: React.FC<AuthPanelCardProps> = ({
  variant = "form",
  children,
  className = "",
}) => (
  <div
    className={`p-6 sm:p-8 rounded-xl border backdrop-blur-sm ${variantStyles[variant]} ${className}`}
  >
    {children}
  </div>
);

export default AuthPanelCard;
