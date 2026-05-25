import { RouteObject } from "react-router-dom";
import AdminComments from "./pages/AdminComments";

export const AdminCommentsRoutes: RouteObject[] = [
  {
    path: "comments",
    element: <AdminComments />,
  },
];
