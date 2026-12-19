import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package } from "lucide-react";

interface ProductStatusCardsProps {
  title: string;
  iconColor?: string;
  isLoading: boolean;
  value: number;
}

function ProductStatusCards({
  title,
  iconColor = "text-muted-foreground",
  isLoading,
  value,
}: ProductStatusCardsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Package className={`size-5 shrink-0 ${iconColor}`} aria-hidden="true" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <p className="text-2xl font-bold tabular-nums">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default ProductStatusCards;
