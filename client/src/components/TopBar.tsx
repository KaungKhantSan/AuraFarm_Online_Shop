import type { RootState } from "@/store";
import { LogIn, LogOut, Package, ShoppingBag, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUserQuery, useLogoutMutation } from "@/store/slices/userApi";
import { removeUserInfo } from "@/store/slices/auth";
import { clearCart } from "@/store/slices/cart";
import { apiSlice } from "@/store/slices/api";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect } from "react";

interface toggleProps {
  toggleCart(): void;
}

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

const TopBar = ({ toggleCart }: toggleProps) => {
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);
  const [logoutMutation, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();
  // Only ask who is logged in when we believe someone is.
  const {
    data: currentUser,
    isError,
    isLoading: isLoadingUser,
  } = useCurrentUserQuery(undefined, {
    skip: !userInfo,
  });
  const navigate = useNavigate();
  const productInCart = useSelector((state: RootState) =>
    state.cart.item.reduce((total, item) => total + item.quantity, 0),
  );
  // Admins manage the store; they do not shop, so they get no cart access.
  const isAdmin = currentUser?.role === "admin";
  const canUseCart = Boolean(userInfo) && !isLoadingUser && !isAdmin;

  // If the cookie has expired, quietly clear the stale local session. This must
  // not navigate: every page renders the top bar, including public ones.
  useEffect(() => {
    if (isError && userInfo) {
      dispatch(removeUserInfo());
      dispatch(clearCart());
    }
  }, [isError, userInfo, dispatch]);

  const logouthandler = async () => {
    try {
      await logoutMutation({}).unwrap();
    } catch {
      // Even if the request fails, clear the local session.
    } finally {
      dispatch(removeUserInfo());
      dispatch(clearCart());
      dispatch(apiSlice.util.resetApiState());
      navigate("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950 text-neutral-50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg bg-white text-sm font-black text-neutral-950"
          >
            A
          </span>
          <span className="text-lg font-semibold tracking-tight">
            Aura Farming
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle className={iconButton} />

          {canUseCart && (
            <button
              type="button"
              onClick={toggleCart}
              className={`${iconButton} relative`}
              aria-label={`Open cart${productInCart > 0 ? `, ${productInCart} item${productInCart === 1 ? "" : "s"}` : ""}`}
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
              {productInCart > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-4 text-white"
                >
                  {productInCart > 9 ? "9+" : productInCart}
                </span>
              )}
            </button>
          )}

          {userInfo ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open account menu"
                className={iconButton}
              >
                <User className="size-5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuItem render={<Link to="/profile" />}>
                    <User className="size-4" aria-hidden="true" />
                    Profile
                  </DropdownMenuItem>
                  {!isLoadingUser && !isAdmin && (
                    <DropdownMenuItem render={<Link to="/orders" />}>
                      <Package className="size-4" aria-hidden="true" />
                      My orders
                    </DropdownMenuItem>
                  )}
                  {isAdmin && (
                    <DropdownMenuItem
                      render={<Link to="/admin/manage-products" />}
                    >
                      <Package className="size-4" aria-hidden="true" />
                      Admin panel
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={logouthandler}
                  disabled={isLoading}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  {isLoading ? "Logging out…" : "Log out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/login"
              className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <LogIn className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
