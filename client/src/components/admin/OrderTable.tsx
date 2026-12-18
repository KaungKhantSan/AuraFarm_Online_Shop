import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { useGetAllOrderQuery } from "@/store/slices/orderApi";

function OrderTable() {
  const { data, isLoading } = useGetAllOrderQuery(undefined);

  return (
    <div className="min-w-0 flex-1">
      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>Your latest customer orders</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="p-2 text-left font-medium">Customer</th>
                  <th className="p-2 text-left font-medium">Status</th>
                  <th className="p-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="p-6 text-center text-muted-foreground"
                    >
                      Loading orders…
                    </td>
                  </tr>
                ) : !data || data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="p-6 text-center text-muted-foreground"
                    >
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  data.map((order) => (
                    <tr key={order._id} className="border-b border-border">
                      <td className="max-w-40 truncate p-2">
                        {order.customer}
                      </td>
                      <td className="p-2">
                        <Badge
                          variant={
                            order.status === "cancelled"
                              ? "destructive"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {order.status}
                        </Badge>
                      </td>
                      <td className="p-2 text-right">
                        ${Number(order.bill).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default OrderTable;
