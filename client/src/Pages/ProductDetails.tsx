import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import RatingConverter from "../common/RatingConverter";
import { ChevronLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { useGetProductDetailsQuery } from "@/store/slices/product";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "@/store/slices/cart";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { Skeleton } from "@/components/ui/skeleton";
import type { RootState } from "@/store";
import { useCurrentUserQuery } from "@/store/slices/userApi";
import { getColorName } from "@/lib/colorName";

function ProductDetails() {
  const [selectedImage, setSelectedImage] = useState<string>();
  const [selectedColor, setSelectedColor] = useState<string>();
  const [selectedSize, setSelectedSize] = useState<string>();
  const [quantity, setQuantity] = useState<number>(1);
  const { id } = useParams();
  const dispatch = useDispatch();
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);
  const { data: currentUser, isLoading: isLoadingUser } = useCurrentUserQuery(
    undefined,
    {
      skip: !userInfo,
    },
  );
  const isAdmin = currentUser?.role === "admin";
  const isGuest = !userInfo;

  const {
    data: products,
    isLoading,
    isError,
  } = useGetProductDetailsQuery(id as string);

  useEffect(() => {
    if (!products) return;

    const images = products.images ?? [];
    const colors = products.color ?? [];
    const sizes = products.sizes ?? [];

    if (images[0]) setSelectedImage(images[0].url);
    if (colors[0]) setSelectedColor(colors[0]);
    if (sizes[0]) setSelectedSize(sizes[0]);
  }, [products]);

  const description = useMemo(
    () => sanitizeHtml(products?.description ?? ""),
    [products?.description],
  );

  if (isLoading) {
    return (
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    );
  }

  if (isError || !products) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="text-lg font-semibold">We couldn't find that product.</p>
        <p className="text-sm text-muted-foreground">
          It may have been removed or the link is broken.
        </p>
        <Button render={<Link to="/" />}>Back to products</Button>
      </div>
    );
  }

  const outOfStock = products.instock_count === 0;
  const maxQuantity = Math.max(1, products.instock_count);

  const ProductAddToCartHandler = () => {
    if (isGuest) {
      toast.add({
        type: "warning",
        description: "Please sign in to add items to your cart.",
      });
      return;
    }

    if (outOfStock) {
      toast.add({
        type: "warning",
        description: "This product is currently out of stock.",
      });
      return;
    }

    toast.add({
      type: "success",
      description: "Product added to cart.",
    });
    dispatch(
      addToCart({
        productId: products._id,
        name: products.name,
        price: products.price,
        color: selectedColor!,
        size: selectedSize!,
        image: selectedImage!,
        quantity,
      }),
    );
  };

  return (
    <section className="mt-2">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back to products
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-3 overflow-x-auto sm:flex-col sm:overflow-visible">
            {(products.images ?? []).map((image, index) => {
              const isSelected = selectedImage === image.url;
              return (
                <button
                  key={image.url ?? index}
                  type="button"
                  onClick={() => setSelectedImage(image.url)}
                  aria-label={`View image ${index + 1} of ${products.name}`}
                  aria-pressed={isSelected}
                  className={`shrink-0 overflow-hidden rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                    isSelected
                      ? "border-foreground"
                      : "border-transparent hover:border-border"
                  }`}
                >
                  <img
                    src={image.url}
                    alt=""
                    className="size-20 object-cover"
                  />
                </button>
              );
            })}
          </div>
          <div className="flex-1 overflow-hidden rounded-2xl bg-muted">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={products.name}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="grid aspect-square w-full place-items-center text-sm text-muted-foreground">
                No image available
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {products.name}
            </h1>
            {outOfStock ? (
              <Badge variant="destructive">Out of stock</Badge>
            ) : (
              <Badge variant="secondary">In stock</Badge>
            )}
          </div>

          <div className="mt-2">
            <RatingConverter rating_count={products.rating_count} />
          </div>

          <p className="mt-4 text-3xl font-bold">${products.price.toFixed(2)}</p>

          <div
            className="product-description mt-4"
            dangerouslySetInnerHTML={{ __html: description }}
          />

          {/* Colors */}
          {(products.color ?? []).length > 0 && (
            <div className="mt-8">
              <h2 className="mb-2 text-sm font-semibold">Color</h2>
              <div className="flex flex-wrap items-center gap-2">
                {(products.color ?? []).map((color) => {
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-label={`Select color ${getColorName(color)}`}
                      aria-pressed={isSelected}
                      title={getColorName(color)}
                      className={`size-8 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/50 ${
                        isSelected ? "ring-foreground" : "ring-transparent"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Sizes */}
          {(products.sizes ?? []).length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold">Size</h2>
              <div className="flex flex-wrap gap-2">
                {(products.sizes ?? []).map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={isSelected}
                      className={`min-w-12 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + add to cart. Guests must sign in; admins browse only. */}
          {isGuest ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button render={<Link to="/login" />} className="h-10">
                Sign in to add to cart
              </Button>
              <p className="text-sm text-muted-foreground">
                You need an account to add items to your cart.
              </p>
            </div>
          ) : isAdmin ? (
            <p className="mt-8 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              Admin accounts can browse products but cannot add items to the
              cart.
            </p>
          ) : isLoadingUser ? (
            <Skeleton className="mt-8 h-10 w-full max-w-xs rounded-lg" />
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="grid size-10 place-items-center rounded-l-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <span
                  className="min-w-10 text-center text-sm font-medium tabular-nums"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.min(maxQuantity, prev + 1))
                  }
                  disabled={quantity >= maxQuantity || outOfStock}
                  aria-label="Increase quantity"
                  className="grid size-10 place-items-center rounded-r-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>

              <Button
                onClick={ProductAddToCartHandler}
                disabled={outOfStock}
                className="h-10 flex-1 min-w-44"
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                {outOfStock ? "Out of stock" : "Add to cart"}
              </Button>
            </div>
          )}

          {!outOfStock && products.instock_count <= 10 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Only {products.instock_count} left in stock
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
