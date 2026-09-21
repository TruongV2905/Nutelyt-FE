import { createBrowserRouter, Navigate } from "react-router-dom"
import { ROUTE } from "@/models/routePath"
import AuthLayout from "@/layouts/AuthLayout"
import AdminLayout from "@/layouts/AdminLayout"
import ProtectedRoute from "@/layouts/ProtectedRoute"
import LoginPage from "@/pages/auth/LoginPage"
import DashboardPage from "@/pages/admin/DashboardPage"
import UsersPage from "@/pages/admin/UsersPage"
import DietsPage from "@/pages/admin/DietsPage"
import HealthGoalsPage from "@/pages/admin/HealthGoalsPage"
import MedicalConditionsPage from "@/pages/admin/MedicalConditionsPage"
import AllergiesPage from "@/pages/admin/AllergiesPage"
import ForbiddenPage from "@/pages/ForbiddenPage"
import NotFoundPage from "@/pages/NotFoundPage"

export const router = createBrowserRouter([
  {
    path: ROUTE.HOME,
    element: <Navigate to={ROUTE.ADMIN_DASHBOARD} replace />,
  },
  {
    element: <AuthLayout />,
    children: [{ path: ROUTE.LOGIN, element: <LoginPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: ROUTE.ADMIN_DASHBOARD, element: <DashboardPage /> },
          { path: ROUTE.ADMIN_USERS, element: <UsersPage /> },
          { path: ROUTE.ADMIN_DIETS, element: <DietsPage /> },
          { path: ROUTE.ADMIN_HEALTH_GOALS, element: <HealthGoalsPage /> },
          { path: ROUTE.ADMIN_MEDICAL_CONDITIONS, element: <MedicalConditionsPage /> },
          { path: ROUTE.ADMIN_ALLERGIES, element: <AllergiesPage /> },
        ],
      },
    ],
  },
  { path: ROUTE.FORBIDDEN, element: <ForbiddenPage /> },
  { path: "*", element: <NotFoundPage /> },
])
