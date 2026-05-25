import { RouteErrorPage, NotFoundPage } from "@/modules/Errors";
import Layouts from "@/modules/Layouts";
import { createHashRouter } from "react-router-dom";

import { routesDashboard, routesUser } from "./routes";
import UserLayout from "@/modules/Layouts/components/Client/LayoutClient";

export const routers = createHashRouter([

  {
    path: "/",
    element: <UserLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      ...routesUser,
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    path: "/admin",
    element: <Layouts />,
    errorElement: <RouteErrorPage />,
    children: routesDashboard,
  }

]);
