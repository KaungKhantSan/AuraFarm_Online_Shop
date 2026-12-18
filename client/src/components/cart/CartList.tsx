import {
  decreaseQuantity,
  increaseQuantity,
  removeItemInCart,
} from "@/store/slices/cart";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";

interface cartListProps {
  name: string;
  size: string;
  color: string;
  price: number;
  image: string;
  quantity: number;
  productKey: string;
}

const quantityButton =
  "grid size-8 place-items-center rounded-md border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40";

function CartList({
  name,
  size,
  color,
  price,
  image,
  quantity,
  productKey,
}: cartListProps) {
  const dispatch = useDispatch();

  return (
    <div className="flex gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0">
      <img
        src={image}
        alt={name}
        className="size-20 shrink-0 rounded-lg bg-muted object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Size {size} · <span className="capitalize">{color}</span>
            </p>
            <p className="mt-1 text-sm font-semibold">
              ${(price * quantity).toFixed(2)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(removeItemInCart(productKey))}
            aria-label={`Remove ${name} from cart`}
            className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            className={quantityButton}
            onClick={() => dispatch(decreaseQuantity(productKey))}
            aria-label={`Decrease quantity of ${name}`}
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span
            className="min-w-6 text-center text-sm font-medium tabular-nums"
            aria-label={`Quantity: ${quantity}`}
          >
            {quantity}
          </span>
          <button
            type="button"
            className={quantityButton}
            onClick={() => dispatch(increaseQuantity(productKey))}
            aria-label={`Increase quantity of ${name}`}
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartList;
