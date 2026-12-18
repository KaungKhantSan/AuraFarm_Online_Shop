import { ShoppingBag, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import CartList from "./CartList";
import type { RootState } from "@/store";
import { Button } from "../ui/button";
import { clearCart } from "@/store/slices/cart";
import { useCreateOrderMutation } from "@/store/slices/orderApi";
import { toast } from "@/components/ui/toast";

interface iscartopenProps {
  iscartopen: boolean;
  toggleCart(): void;
}

function CartDrawer({ iscartopen, toggleCart }: iscartopenProps) {
  const products = useSelector((state: RootState) => state.cart.item);
  const dispatch = useDispatch();
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const bill = products.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0,
  );

  // Lock body scroll and support Escape while the drawer is open.
  useEffect(() => {
    if (!iscartopen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") toggleCart();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [iscartopen, toggleCart]);

  const checkOutHandler = async () => {
    try {
      const { url } = await createOrder({ items: products, bill }).unwrap();
      window.location.href = url;
    } catch (error: any) {
      toast.add({
        type: "error",
        description:
          error?.data?.message ?? "Could not start checkout. Please try again.",
      });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 ${iscartopen ? "" : "pointer-events-none"}`}
      aria-hidden={!iscartopen}
      inert={!iscartopen}
    >
      <div
        onClick={toggleCart}
        aria-hidden="true"
        className={`absolute inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity duration-300 ${
          iscartopen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-background text-foreground shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          iscartopen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold">
            Your cart
            {products.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({products.length} item{products.length === 1 ? "" : "s"})
              </span>
            )}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={toggleCart}
            aria-label="Close cart"
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        {products.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
              <ShoppingBag className="size-7" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add something you love and it will show up here.
              </p>
            </div>
            <Button onClick={toggleCart}>Continue shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {products.map((product) => (
                <CartList
                  name={product.name}
                  price={Number(product.price)}
                  color={product.color}
                  size={product.size}
                  key={product.key}
                  image={product.image}
                  quantity={product.quantity}
                  productKey={product.key!}
                />
              ))}
            </div>

            <footer className="border-t border-border px-5 py-4">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-lg font-semibold">
                  ${bill.toFixed(2)}
                </span>
              </div>
              <Button
                onClick={checkOutHandler}
                disabled={isLoading}
                className="h-11 w-full"
              >
                {isLoading ? "Redirecting…" : "Go to checkout"}
              </Button>
              <button
                type="button"
                onClick={() => dispatch(clearCart())}
                className="mt-2 w-full rounded-md py-1.5 text-sm text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                Clear cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
