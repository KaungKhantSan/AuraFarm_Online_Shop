import Loader from "@/components/Loader";
import { useGetAllOrderQuery } from "@/store/slices/orderApi";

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
import OrderStatusDropDown from "@/components/admin/OrderStatusDropDown";

function OrderManagement() {
  const { data, isLoading, isError } = useGetAllOrderQuery(undefined);

  if (isLoading) return <Loader label="Loading orders" />;

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
        <p className="font-medium">We couldn't load orders.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          {data?.length ?? 0} order{data?.length === 1 ? "" : "s"} in total
        </p>
      </div>

      {!data || data.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Orders will appear here after customers check out.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableCaption>A list of all customer orders.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-40">Order ID</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="min-w-48">Customer</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="text-right">Update</TableHead>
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
                  <TableCell className="max-w-56 truncate text-sm">
                    {order.customer}
                  </TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger
                        render={<Button size="sm" variant="outline" />}
                      >
                        View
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
                  <TableCell className="text-right">
                    <OrderStatusDropDown
                      orderId={order._id}
                      orderStatus={order.status}
                    />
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

export default OrderManagement;
