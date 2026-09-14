import { ROUTE } from "@/models/routePath";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: ROUTE.HOME,
    element: <h1>Test</h1>,
  },
]);
