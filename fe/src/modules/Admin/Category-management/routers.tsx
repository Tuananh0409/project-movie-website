import { RouteObject } from "react-router-dom";
import AdminCategory from "./pages/AdminCategory";

export const AdminCategoryRoutes: RouteObject[] = [
  {
    path: "category",
    element: <AdminCategory />,
  },
];
