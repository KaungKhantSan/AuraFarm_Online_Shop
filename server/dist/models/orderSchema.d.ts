import mongoose, { Types } from "mongoose";
export interface OrderItem {
    productId: Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
}
export interface OrderDocument extends Document {
    userId: Types.ObjectId;
    items: OrderItem[];
    bill: number;
    status: "paid" | "cancelled" | "delivered" | "shipped" | "pending";
    paymentIntentId?: string;
    stripeSessionId?: string;
    customer: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare const OrderItemSchema: mongoose.Schema<OrderItem, mongoose.Model<OrderItem, any, any, any, any, any, OrderItem>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, {
    productId?: mongoose.SchemaDefinitionProperty<Types.ObjectId, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    name?: mongoose.SchemaDefinitionProperty<string, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    price?: mongoose.SchemaDefinitionProperty<number, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    quantity?: mongoose.SchemaDefinitionProperty<number, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    size?: mongoose.SchemaDefinitionProperty<string, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
    color?: mongoose.SchemaDefinitionProperty<string, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & mongoose.HydratedDocumentOverrides<{
        id: string;
    }>>;
}, OrderItem>;
declare const Order: mongoose.Model<OrderDocument, {}, {}, {}, mongoose.Document<unknown, {}, OrderDocument, {}, mongoose.DefaultSchemaOptions> & OrderDocument & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, OrderDocument>;
export default Order;
//# sourceMappingURL=orderSchema.d.ts.map