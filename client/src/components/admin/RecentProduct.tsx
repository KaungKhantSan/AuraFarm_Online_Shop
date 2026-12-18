import type { ProductImage } from "@/types/product";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";

interface recentProductProps {
  data: ProductImage[];
}

function RecentProduct({ data }: recentProductProps) {
  const recentProduct = [...data]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 4);

  return (
    <div className="min-w-0 flex-1">
      <Card>
        <CardHeader>
          <CardTitle>Recent products</CardTitle>
        </CardHeader>
        <CardContent>
          {recentProduct.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No products yet.
            </p>
          ) : (
            recentProduct.map((product) => (
              <div
                key={product._id}
                className="border-b border-border py-2 last:border-b-0"
              >
                <p className="mb-1 line-clamp-1 text-sm font-medium">
                  {product.name}
                </p>
                <Badge variant="outline">{product.category}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default RecentProduct;
