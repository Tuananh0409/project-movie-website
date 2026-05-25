import { RouteObject } from "react-router-dom";
import PaymentPage from "./PaymentPage";
import PaymentHistoryPage from "./PaymentHistoryPage";

export const paymentRoutes: RouteObject[] = [
  {
    path: "/payment",
    element: <PaymentPage />,
  },
  {
    path: "/payment-history",
    element: <PaymentHistoryPage />,
  },
];
