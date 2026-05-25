import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";

interface GuestOnlyRouteProps {
  children: React.ReactNode;
}

/**
 * Chỉ cho phép khách (chưa đăng nhập).
 * Đã login → chuyển về trang chủ hoặc admin dashboard.
 */
export const GuestOnlyRoute: React.FC<GuestOnlyRouteProps> = ({ children }) => {
  const { isAuthenticated, currentUser } = useSelector(
    (state: RootState) => state.auth
  );

  if (isAuthenticated) {
    const redirectTo =
      currentUser?.role === "admin" ? "/admin/dashboard" : "/";
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

export default GuestOnlyRoute;
