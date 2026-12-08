"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DBconnect = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({
    path: ".env",
});
const DBconnect = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let DBconnectionString = "";
        if (process.env.NODE_ENV === "development") {
            DBconnectionString = process.env.MONGO_LOCAL_URI;
        }
        if (process.env.NODE_ENV === "production") {
            DBconnectionString = process.env.MONGO_URI;
        }
        const response = yield mongoose_1.default.connect(DBconnectionString);
        console.log("Data Base Connected.", response.connection.host);
    }
    catch (error) {
        console.log("Data connection Falied", error);
        process.exit(1);
    }
});
exports.DBconnect = DBconnect;
//# sourceMappingURL=DBconnect.js.map