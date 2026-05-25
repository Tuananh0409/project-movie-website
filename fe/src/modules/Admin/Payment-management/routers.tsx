import { RouteObject } from "react-router-dom";
import AdminPayments from "./pages/AdminPayments";

export const AdminPaymentsRoutes: RouteObject[] = [
  {
    path: "payments",
    element: <AdminPayments />,
  },
];
