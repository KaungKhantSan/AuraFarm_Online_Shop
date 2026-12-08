import mongoose, { Document, Types } from "mongoose";
interface Image {
    url: string;
    public_alt: string;
}
interface IProduct extends Document {
    name: string;
    description: string;
    price: number;
    category: string;
    instock_count: number;
    images: Image[];
    color: string[];
    sizes: string[];
    is_new_arrival: boolean;
    is_feature: boolean;
    rating_count: number;
    userId: string | Types.ObjectId;
}
export declare const Product: mongoose.Model<IProduct, {}, {}, {}, mongoose.Document<unknown, {}, IProduct, {}, mongoose.DefaultSchemaOptions> & IProduct & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IProduct>;
export {};
//# sourceMappingURL=productSchema.d.ts.map