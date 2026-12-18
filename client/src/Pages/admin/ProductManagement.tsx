import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useGetProductFilterQuery } from "@/store/slices/product";
import type { ProductImage } from "@/types/product";
import { PackagePlus } from "lucide-react";
import ProductStatusCards from "./ProductStatusCards";
import ProductTable from "@/components/products/ProductTable";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

function ProductManagement() {
  const {
    data: response,
    isLoading,
    error,
  } = useGetProductFilterQuery({}) as {
    data: ProductImage[];
    isLoading: boolean;
    error: any;
  };

  const products = response || [];

  if (error) {
    return (
      <Card>
        <CardContent>
          <p className="text-destructive">
            Failed to load products. Please refresh and try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product inventory
          </p>
        </div>
        <Button render={<Link to="/admin/product-create" />}>
          <PackagePlus className="size-4" aria-hidden="true" />
          Create product
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ProductStatusCards
          title="Total products"
          isLoading={isLoading}
          value={products.length}
        />
        <ProductStatusCards
          title="In stock"
          isLoading={isLoading}
          iconColor="text-emerald-500"
          value={products.filter((product) => product.instock_count > 0).length}
        />
        <ProductStatusCards
          title="Out of stock"
          isLoading={isLoading}
          iconColor="text-destructive"
          value={
            products.filter((product) => product.instock_count === 0).length
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product inventory</CardTitle>
          <CardDescription>All products in your store</CardDescription>
        </CardHeader>
        <CardContent>
          <ProductTable data={products} />
        </CardContent>
      </Card>
    </div>
  );
}

export default ProductManagement;
