import { RouteObject } from "react-router-dom";
import AdminEpisodes from "./pages/AdminEpisodes";

export const AdminEpisodesRoutes: RouteObject[] = [
  {
    path: "episodes",
    element: <AdminEpisodes />,
  },
];
