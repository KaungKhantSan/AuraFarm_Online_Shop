/* eslint-disable react-refresh/only-export-components */
import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import Main from "./layouts/Main.tsx";
import Home from "./Pages/Home.tsx";
import Register from "./Pages/Register.tsx";
import Login from "./Pages/Login.tsx";
import ProductDetails from "./Pages/ProductDetails.tsx";
import { Provider } from "react-redux";
import { persistor, store } from "./store/index.ts";
import { Toaster } from "./components/ui/toast.tsx";
import IsLogin from "./Pages/protector/IsLogin.tsx";
import Profile from "./Pages/Profile.tsx";
import ForgotPassword from "./Pages/ForgotPassword.tsx";
import ForgotPasswordLogin from "./Pages/ForgotPasswordLogin.tsx";
import ProductFilterPage from "./Pages/ProductFilter.tsx";
import IsAdmin from "./Pages/protector/IsAdmin.tsx";
import Loader from "./components/Loader.tsx";
import { PersistGate } from "redux-persist/integration/react";
import OrderSuccesspage from "./Pages/order/OrderSuccesspage.tsx";
import CancelPage from "./Pages/order/CancelPage.tsx";
import OrderTablePage from "./Pages/order/OrderTablePage.tsx";
import NotFound from "./Pages/NotFound.tsx";
import RouteError from "./Pages/RouteError.tsx";

// Admin screens pull in TipTap and Recharts; load them on demand so the
// storefront ships a much smaller initial bundle.
const Panel = lazy(() => import("./components/admin/Panel.tsx"));
const ProductCreate = lazy(() => import("./Pages/admin/ProductCreate.tsx"));
const ProductUpdate = lazy(() => import("./Pages/admin/ProductEdit.tsx"));
const ProductManagement = lazy(
  () => import("./Pages/admin/ProductManagement.tsx"),
);
const UserManagement = lazy(() => import("./Pages/admin/UserManagement.tsx"));
const DashBoard = lazy(() => import("./Pages/admin/DashBoard.tsx"));
const OrderManagement = lazy(
  () => import("./Pages/admin/OrderManagement.tsx"),
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Main />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/product/:id",
        element: <ProductDetails />,
      },
      {
        path: "/reset-password/:id",
        element: <ForgotPassword />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPasswordLogin />,
      },
      {
        path: "/product/filter",
        element: <ProductFilterPage />,
      },
      {
        path: "/profile",
        element: (
          <IsLogin>
            <Profile />
          </IsLogin>
        ),
      },
      {
        path: "/admin",
        element: (
          <IsAdmin>
            <Panel />
          </IsAdmin>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/admin/manage-products" replace />,
          },
          {
            path: "/admin/product-create",
            element: <ProductCreate />,
          },
          {
            path: "/admin/product-edit/:id",
            element: <ProductUpdate />,
          },
          {
            path: "/admin/manage-products",
            element: <ProductManagement />,
          },
          {
            path: "/admin/manage-user",
            element: <UserManagement />,
          },
          {
            path: "/admin/dashBoard",
            element: <DashBoard />,
          },
          {
            path: "/admin/orders-management",
            element: <OrderManagement />,
          },
        ],
      },
      {
        path: "/order-success",
        element: <OrderSuccesspage />,
      },
      {
        path: "/order-cancelled",
        element: <CancelPage />,
      },
      {
        path: "/orders",
        element: (
          <IsLogin>
            <OrderTablePage />
          </IsLogin>
        ),
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <Toaster />
        <Suspense fallback={<Loader label="Loading" />}>
          <RouterProvider router={router} />
        </Suspense>
      </PersistGate>
    </Provider>
  </StrictMode>,
);
