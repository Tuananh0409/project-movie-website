import { RouteObject } from "react-router-dom";
import SignUpPage from "./pages/SignUp";
import { GuestOnlyRoute } from "./components/GuestOnlyRoute";

export const SignUpRoutes: RouteObject[] = [
  {
    path: "/signup",
    element: (
      <GuestOnlyRoute>
        <SignUpPage />
      </GuestOnlyRoute>
    ),
  },
];