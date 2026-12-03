import type { Order, Orderitem } from "@/types/Order";
import { apiSlice } from "./api";

export const OrderApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation<
      { url: string },
      { items: Orderitem[]; bill: number }
    >({
      query: (body) => ({
        url: "/create-order",
        method: "POST",
        body,
      }),
    }),
    createSession: builder.query<Order, string>({
      query: (session_id) => ({
        url: `/order-success/${session_id}`,
      }),
    }),
  }),
});

export const { useCreateOrderMutation, useCreateSessionQuery } = OrderApiSlice;
