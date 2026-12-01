import { createBrowserRouter } from "react-router-dom";
import { catalogLoader } from "./routes/catalog-loader";
import { CatalogPage } from "./routes/CatalogPage";
import { CatalogSkeleton, RouteError } from "./routes/RouteStates";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <CatalogPage />,
    loader: catalogLoader,
    HydrateFallback: CatalogSkeleton,
    errorElement: <RouteError />,
  },
]);
