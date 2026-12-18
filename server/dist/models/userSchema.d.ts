import mongoose from "mongoose";
interface IUser extends Document {
    username: string;
    email: string;
    password: string;
    role: "customer" | "admin";
    avatar?: {
        url: string;
        public_alt: string;
    }[];
    resetPasswordToken: string | undefined;
    resetPasswordTokenExpire: number | undefined;
    MatchPassword(enteredPassword: string): boolean;
    generateResetPasswordToken(): string;
}
export declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, mongoose.DefaultSchemaOptions> & IUser & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, IUser>;
export {};
//# sourceMappingURL=userSchema.d.ts.map