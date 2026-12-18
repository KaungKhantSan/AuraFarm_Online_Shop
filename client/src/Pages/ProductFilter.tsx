import ProductCard from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetProductFilterQuery,
  useGetProductMetaQuery,
} from "@/store/slices/product";
import type {
  ProductFilter as ProductFilterState,
  ProductImage,
  ProductMeta,
} from "@/types/product";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { SlidersHorizontal } from "lucide-react";
import { getColorName } from "@/lib/colorName";

const RATING_LABELS: Record<string, string> = {
  "": "",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  latest: "Newest",
  rating: "Top rated",
};

function ProductFilter() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialFilter = (): ProductFilterState => {
    const queryParam = new URLSearchParams(location.search);

    return {
      keyword: queryParam.get("keyword") || "",
      category: queryParam.get("category") || "",
      minPrice: queryParam.get("minPrice") || "",
      maxPrice: queryParam.get("maxPrice") || "",
      color: queryParam.getAll("color"),
      size: queryParam.getAll("size"),
    };
  };

  const [filter, setFilter] = useState<ProductFilterState>(initialFilter);
  const [sortBy, setSortBy] = useState(
    new URLSearchParams(location.search).get("sortBy") || "",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Reflect back/forward navigation changes in local state.
  useEffect(() => {
    setFilter(initialFilter());
    setSortBy(new URLSearchParams(location.search).get("sortBy") || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  // Push local state to the URL (debounced).
  useEffect(() => {
    const params = new URLSearchParams();

    if (filter.keyword) params.set("keyword", filter.keyword);
    if (filter.category) params.set("category", filter.category);
    if (filter.minPrice) params.set("minPrice", filter.minPrice);
    if (filter.maxPrice) params.set("maxPrice", filter.maxPrice);
    if (sortBy) params.set("sortBy", sortBy);

    filter.color.forEach((color) => params.append("color", color));
    filter.size.forEach((size) => params.append("size", size));

    const nextSearch = params.toString();
    if (nextSearch === location.search.slice(1)) return;

    const timeoutId = setTimeout(() => {
      navigate(
        { pathname: "/product/filter", search: nextSearch },
        { replace: true },
      );
    }, 150);
    return () => clearTimeout(timeoutId);
  }, [filter, sortBy, navigate, location.search]);

  const { data: products = [], isLoading } = useGetProductFilterQuery({
    ...filter,
    sortBy,
  }) as { data: ProductImage[]; isLoading: boolean };

  const { data: productMeta } = useGetProductMetaQuery("none") as {
    data: ProductMeta | undefined;
  };

  const handlePriceChange = (type: "minPrice" | "maxPrice", value: string) => {
    setFilter((prev) => ({ ...prev, [type]: value }));
  };

  const toggleValue = (key: "color" | "size", value: string) => {
    setFilter((prev) => {
      const currentValue = prev[key];
      const newValue = currentValue.includes(value)
        ? currentValue.filter((item) => item !== value)
        : [...currentValue, value];
      return { ...prev, [key]: newValue };
    });
  };

  const clearAllFilter = () => {
    setFilter({
      keyword: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      color: [],
      size: [],
    });
    setSortBy("");
    navigate("/product/filter", { replace: true });
  };

  const hasActiveFilter = useMemo(
    () =>
      Boolean(
        filter.category ||
          filter.color.length ||
          filter.size.length ||
          filter.keyword ||
          filter.maxPrice ||
          filter.minPrice,
      ),
    [filter],
  );

  const filterControls = (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Filters</h2>

      {productMeta && productMeta.color.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Color</legend>
          <div className="flex flex-col gap-2">
            {productMeta.color.map((color) => (
              <label
                key={color}
                className="flex cursor-pointer items-center gap-2.5 text-sm capitalize"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-foreground"
                  onChange={() => toggleValue("color", color)}
                  checked={filter.color.includes(color)}
                />
                <span
                  className="size-4 shrink-0 rounded-full border border-border"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                {getColorName(color)}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {productMeta && productMeta.size.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Size</legend>
          <div className="flex flex-wrap gap-2">
            {productMeta.size.map((size) => {
              const checked = filter.size.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleValue("size", size)}
                  aria-pressed={checked}
                  className={`min-w-11 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                    checked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Price</legend>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder={productMeta ? `$${productMeta.minPrice}` : "Min"}
              className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
              value={filter.minPrice ?? ""}
              onChange={(event) =>
                handlePriceChange("minPrice", event.target.value)
              }
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder={productMeta ? `$${productMeta.maxPrice}` : "Max"}
              className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
              value={filter.maxPrice ?? ""}
              onChange={(event) =>
                handlePriceChange("maxPrice", event.target.value)
              }
            />
          </div>
        </div>
      </fieldset>

      {hasActiveFilter && (
        <Button
          variant="destructive"
          onClick={clearAllFilter}
          className="w-full"
        >
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Mobile filter toggle */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="product-filters"
          className="w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters
          </span>
          {hasActiveFilter && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              Active
            </span>
          )}
        </Button>
      </div>

      {/* Filters (single instance: expanded on mobile, sticky on desktop) */}
      <aside
        id="product-filters"
        className={`${filtersOpen ? "block" : "hidden"} lg:col-span-3 lg:block xl:col-span-2`}
      >
        <div className="rounded-xl border border-border bg-card p-5 lg:sticky lg:top-40">
          {filterControls}
        </div>
      </aside>

      <div className="lg:col-span-9 xl:col-span-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Loading…" : `${products.length} product${products.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-by" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-by"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              {Object.entries(RATING_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label || "Sort by"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
            <p className="font-medium">No products match your filters.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try removing a filter or searching for something else.
            </p>
            {hasActiveFilter && (
              <Button variant="outline" onClick={clearAllFilter} className="mt-4">
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                name={product.name}
                id={product._id}
                image={product.images?.[0]?.url}
                price={product.price}
                rating_count={product.rating_count}
                key={product._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductFilter;
