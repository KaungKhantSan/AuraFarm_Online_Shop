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
import AdminPageHeader from "@/components/admin/AdminPageHeader";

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
      <AdminPageHeader
        title="Products"
        description="Manage your product inventory"
        action={
          <Button render={<Link to="/admin/product-create" />} className="h-9">
            <PackagePlus className="size-4" aria-hidden="true" />
            Create product
          </Button>
        }
      />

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
