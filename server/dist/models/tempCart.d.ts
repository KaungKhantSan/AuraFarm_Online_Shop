import mongoose, { Types } from "mongoose";
declare const TempCart: mongoose.Model<{
    items: Types.DocumentArray<import("./orderSchema").OrderItem, Types.Subdocument<mongoose.mongo.ObjectId, unknown, import("./orderSchema").OrderItem, {}, {}> & import("./orderSchema").OrderItem>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
}, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    items: Types.DocumentArray<import("./orderSchema").OrderItem, Types.Subdocument<mongoose.mongo.ObjectId, unknown, import("./orderSchema").OrderItem, {}, {}> & import("./orderSchema").OrderItem>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
}, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<{
    items: Types.DocumentArray<import("./orderSchema").OrderItem, Types.Subdocument<mongoose.mongo.ObjectId, unknown, import("./orderSchema").OrderItem, {}, {}> & import("./orderSchema").OrderItem>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, {
    items: Types.DocumentArray<import("./orderSchema").OrderItem, Types.Subdocument<mongoose.mongo.ObjectId, unknown, import("./orderSchema").OrderItem, {}, {}> & import("./orderSchema").OrderItem>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
}, mongoose.Document<unknown, {}, {
    items: Types.DocumentArray<import("./orderSchema").OrderItem, Types.Subdocument<mongoose.mongo.ObjectId, unknown, import("./orderSchema").OrderItem, {}, {}> & import("./orderSchema").OrderItem>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
}, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<{
    items: Types.DocumentArray<import("./orderSchema").OrderItem, Types.Subdocument<mongoose.mongo.ObjectId, unknown, import("./orderSchema").OrderItem, {}, {}> & import("./orderSchema").OrderItem>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    items: Types.DocumentArray<{
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        size: string;
        color: string;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        size: string;
        color: string;
    }, {}, {}> & {
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        size: string;
        color: string;
    }>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    items: Types.DocumentArray<{
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        size: string;
        color: string;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        size: string;
        color: string;
    }, {}, {}> & {
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        size: string;
        color: string;
    }>;
    expiresAt: NativeDate;
    userId?: Types.ObjectId | null;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
export default TempCart;
//# sourceMappingURL=tempCart.d.ts.map