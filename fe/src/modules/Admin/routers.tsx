import { RouteObject } from "react-router-dom";
import { AdminEpisodesRoutes } from "./Episodes-management/routers";
import { AdminCategoryRoutes } from "./Category-management/routers";

export const EpisodesManagementRoutes: RouteObject[] = [
  ...AdminEpisodesRoutes,
  ...AdminCategoryRoutes,
];