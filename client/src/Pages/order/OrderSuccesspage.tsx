import Loader from "@/components/Loader";
import { clearCart } from "@/store/slices/cart";
import { useCreateSessionQuery } from "@/store/slices/orderApi";
import { Button } from "@/components/ui/button";
import { CircleCheck } from "lucide-react";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Link, useSearchParams } from "react-router";
import { getColorName } from "@/lib/colorName";

function OrderSuccesspage() {
  const [searchParam] = useSearchParams();
  const sessionId = searchParam.get("session_id");
  const dispatch = useDispatch();

  const { data, isLoading, isError, refetch } = useCreateSessionQuery(
    sessionId ?? "",
    { skip: !sessionId },
  );

  useEffect(() => {
    if (data) {
      dispatch(clearCart());
    }
  }, [data, dispatch]);

  if (!sessionId) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          No order to show
        </h1>
        <p className="text-sm text-muted-foreground">
          This page is shown after checkout. Head back to the store to keep
          shopping.
        </p>
        <Button render={<Link to="/product/filter" />} className="mt-2">
          Browse products
        </Button>
      </div>
    );
  }

  if (isLoading) return <Loader label="Confirming your order" />;

  if (isError || !data) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          We couldn't confirm your order yet
        </h1>
        <p className="text-sm text-muted-foreground">
          Payment may still be processing. Wait a moment and try again — your
          card will not be charged twice.
        </p>
        <div className="mt-2 flex gap-2">
          <Button onClick={() => refetch()}>Try again</Button>
          <Button variant="outline" render={<Link to="/orders" />}>
            View my orders
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl py-8">
      <div className="flex items-center justify-center">
        <span className="grid size-20 place-items-center rounded-full bg-emerald-500/10 text-emerald-500">
          <CircleCheck className="size-12" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          Thank you for your purchase
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your order has been confirmed. A receipt is on its way to your inbox.
        </p>
      </div>

      <div className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">Order summary</h2>
        <div className="rounded-xl border border-border px-4">
          {data.items?.map((product, index) => (
            <div
              key={`${product.productId}-${index}`}
              className="flex items-center justify-between border-b border-border py-4 last:border-b-0"
            >
              <div>
                <p className="font-medium">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  Qty {product.quantity} · {product.size} ·{" "}
                  {getColorName(product.color)}
                </p>
              </div>
              <div className="font-medium tabular-nums">
                ${(Number(product.price) * product.quantity).toFixed(2)}
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between py-4">
            <h3 className="font-semibold">Total</h3>
            <div className="text-lg font-bold tabular-nums">
              ${Number(data.bill ?? 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-2">
        <Button render={<Link to="/product/filter" />}>
          Continue shopping
        </Button>
        <Button variant="outline" render={<Link to="/orders" />}>
          View my orders
        </Button>
      </div>
    </div>
  );
}

export default OrderSuccesspage;
