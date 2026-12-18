import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useChangeOrderStatusMutation } from "@/store/slices/orderApi";
import { Check } from "lucide-react";
import { toast } from "@/components/ui/toast";

type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

interface OrderStatusDropDownProps {
  orderId: string;
  orderStatus: OrderStatus;
}

const statuses: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function OrderStatusDropDown({
  orderStatus,
  orderId,
}: OrderStatusDropDownProps) {
  const [selectedStatus, setSelectedStatus] =
    useState<OrderStatus>(orderStatus);
  const [changeOrderStatus, { isLoading }] = useChangeOrderStatusMutation();

  const handleChange = async (value: string | null) => {
    if (!value) return;
    const nextStatus = value as OrderStatus;
    setSelectedStatus(nextStatus);
    try {
      await changeOrderStatus({ orderId, status: nextStatus }).unwrap();
      toast.add({
        type: "success",
        description: `Order marked as ${nextStatus}.`,
      });
    } catch {
      // Revert the optimistic change if the request fails.
      setSelectedStatus(orderStatus);
      toast.add({
        type: "error",
        description: "Could not update the order status.",
      });
    }
  };

  return (
    <Select
      value={selectedStatus}
      onValueChange={handleChange}
      disabled={isLoading}
    >
      <SelectTrigger className="w-36" aria-label="Order status">
        <SelectValue placeholder="Order status" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((item) => (
          <SelectItem value={item.value} key={item.value}>
            <span className="flex items-center gap-1">
              {item.label}
              {selectedStatus === item.value && (
                <Check className="size-4 text-emerald-600" aria-hidden="true" />
              )}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default OrderStatusDropDown;
