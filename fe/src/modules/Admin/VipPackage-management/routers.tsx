import { RouteObject } from "react-router-dom";
import AdminVipPackages from "./pages/AdminVipPackages";

export const AdminVipPackagesRoutes: RouteObject[] = [
  {
    path: "vip-packages",
    element: <AdminVipPackages />,
  },
];
