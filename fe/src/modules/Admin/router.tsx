import { RouteObject } from "react-router-dom";
import AdminDashboard from "./Dashboard/Dashboard";
import MovieDetailPage from "./Dashboard/pages/MovieDetailPage";

export const AdminRoutes: RouteObject[] = [
  {
    index: true,
    element: <AdminDashboard />,
  },
  {
    path: "dashboard",
    element: <AdminDashboard />,
  },
  {
    path: "movie/:movieId",
    element: <MovieDetailPage />,
  },
];