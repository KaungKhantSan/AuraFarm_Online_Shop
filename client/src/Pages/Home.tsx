import { Link } from "react-router";
import {
  useGetIsFeaturedQuery,
  useGetNewArrivalQuery,
} from "@/store/slices/product";
import ProductList from "../components/products/ProductList";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ProductImage } from "@/types/product";
import { ArrowRight } from "lucide-react";

function ProductSection({
  title,
  products,
  isLoading,
}: {
  title: string;
  products: ProductImage[];
  isLoading: boolean;
}) {
  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <Link
          to="/product/filter"
          className="shrink-0 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Nothing here yet — check back soon.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            render={<Link to="/product/filter" />}
          >
            Browse products
          </Button>
        </div>
      ) : (
        <ProductList products={products} />
      )}
    </section>
  );
}

const Home = () => {
  const { data: newArrival = [], isLoading: isLoadingNew } =
    useGetNewArrivalQuery(undefined);
  const { data: isFeatured = [], isLoading: isLoadingFeatured } =
    useGetIsFeaturedQuery(undefined);

  return (
    <main className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 sm:px-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary/5 blur-3xl"
        />
        <div className="relative max-w-xl space-y-5">
          <Badge variant="secondary">New season</Badge>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Everyday essentials, made to last.
          </h1>
          <p className="text-muted-foreground">
            Thoughtfully made clothing in a considered palette. Find your next
            favourite piece and have it delivered to your door.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button render={<Link to="/product/filter" />}>
              Shop all products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" render={<Link to="/product/filter?sortBy=latest" />}>
              See what's new
            </Button>
          </div>
        </div>
      </section>

      <ProductSection
        title="New arrivals"
        products={newArrival}
        isLoading={isLoadingNew}
      />
      <ProductSection
        title="Featured"
        products={isFeatured}
        isLoading={isLoadingFeatured}
      />
    </main>
  );
};

export default Home;
