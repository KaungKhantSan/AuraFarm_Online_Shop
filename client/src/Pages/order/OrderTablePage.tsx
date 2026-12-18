import Loader from "@/components/Loader";
import { useGetOrderByUserIdQuery } from "@/store/slices/orderApi";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function OrderTablePage() {
  const { data, isLoading, isError } = useGetOrderByUserIdQuery(undefined);

  if (isLoading) return <Loader label="Loading your orders" />;

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
        <p className="font-medium">We couldn't load your orders.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">My orders</h1>

      {!data || data.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            When you place an order it will show up here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableCaption>A list of your recent orders.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-40">Order ID</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-mono text-xs">
                    {order._id}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={
                        order.status === "cancelled"
                          ? "destructive"
                          : order.status === "paid" ||
                              order.status === "delivered"
                            ? "secondary"
                            : "outline"
                      }
                      className="capitalize"
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    ${Number(order.bill).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger
                        render={<Button size="sm" variant="outline" />}
                      >
                        View items
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Order items</DialogTitle>
                        </DialogHeader>
                        <div className="max-h-[60vh] overflow-y-auto">
                          {order.items.map((item, index) => (
                            <div
                              key={`${item.productId}-${index}`}
                              className="flex items-center justify-between border-b border-border py-4 last:border-b-0"
                            >
                              <div>
                                <p className="font-medium">{item.name}</p>
                                <div className="mt-1 flex items-center gap-2">
                                  <span
                                    className="size-4 rounded-full border border-border"
                                    style={{ backgroundColor: item.color }}
                                    aria-hidden="true"
                                  />
                                  <Badge variant="outline">{item.size}</Badge>
                                  <span className="text-xs text-muted-foreground">
                                    Qty {item.quantity}
                                  </span>
                                </div>
                              </div>
                              <p className="font-semibold">
                                ${Number(item.price).toFixed(2)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default OrderTablePage;
