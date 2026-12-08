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
exports.deleteImage = exports.uploadSingleImage = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const cloudinary_1 = require("cloudinary");
dotenv_1.default.config({
    path: ".env",
});
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const uploadSingleImage = (image, folder_name) => __awaiter(void 0, void 0, void 0, function* () {
    const response = yield cloudinary_1.v2.uploader.upload(image, {
        folder: folder_name,
    });
    return {
        image_url: response.secure_url,
        public_alt: response.public_id,
    };
});
exports.uploadSingleImage = uploadSingleImage;
const deleteImage = (public_alt) => __awaiter(void 0, void 0, void 0, function* () {
    const res = yield cloudinary_1.v2.uploader.destroy(public_alt);
    return (res === null || res === void 0 ? void 0 : res.result) === "ok";
});
exports.deleteImage = deleteImage;
//# sourceMappingURL=cloudinary.js.map