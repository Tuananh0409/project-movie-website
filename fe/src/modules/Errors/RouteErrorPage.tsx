import React from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ForbiddenPage } from "./pages/ForbiddenPage";
import { ServerErrorPage } from "./pages/ServerErrorPage";

/**
 * errorElement của React Router — tự chọn 404 / 403 / 500.
 */
export const RouteErrorPage: React.FC = () => {
  const error = useRouteError();

  let status = 500;
  if (isRouteErrorResponse(error)) {
    status = error.status;
  } else if (error instanceof Error && error.message.includes("404")) {
    status = 404;
  }

  if (status === 404) return <NotFoundPage />;
  if (status === 403) return <ForbiddenPage />;
  return <ServerErrorPage />;
};

export default RouteErrorPage;
