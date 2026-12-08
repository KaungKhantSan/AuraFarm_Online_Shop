export type Orderitem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
};

export type Order = {
  _id: string;
  userId: string;
  items: Orderitem[];
  bill: number;
  status: "paid" | "shipped" | "pending" | "cancelled" | "delivered";
  createdAt: string;
  updatedAt: string;
  customer: string;
};
