import { Outlet, ScrollRestoration, useLocation } from "react-router";
import NavBar from "../common/NavBar";
import SearchBar from "../common/SearchBar";
import SecondaryBar from "../components/SecondaryBar";
import Footer from "../common/Footer";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

const Main = () => {
  const { pathname } = useLocation();

  const isAuthPage =
    AUTH_ROUTES.includes(pathname) || pathname.startsWith("/reset-password");
  const isAdminPage = pathname.startsWith("/admin");
  const isOrderPage =
    pathname === "/orders" ||
    pathname === "/order-success" ||
    pathname === "/order-cancelled";
  const isProfilePage = pathname === "/profile";
  const showShopChrome =
    !isAuthPage && !isAdminPage && !isOrderPage && !isProfilePage;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <ScrollRestoration />
      <NavBar />
      {showShopChrome && (
        <>
          <SearchBar />
          <SecondaryBar />
        </>
      )}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Main;
