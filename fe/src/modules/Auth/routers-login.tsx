import { RouteObject } from "react-router-dom";
import LoginPage from "./pages/Login";
import { GuestOnlyRoute } from "./components/GuestOnlyRoute";

export const LoginRoutes: RouteObject[] = [
  {
    path: "/login",
    element: (
      <GuestOnlyRoute>
        <LoginPage />
      </GuestOnlyRoute>
    ),
  },
];