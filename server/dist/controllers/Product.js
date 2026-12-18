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
exports.getProductMetaData = exports.getproductById = exports.getFeaturedProduct = exports.getNewArrivalProduct = exports.getProductWithFilter = exports.DeleteProduct = exports.UpdateProduct = exports.createProduct = void 0;
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const productSchema_1 = require("../models/productSchema");
const cloudinary_1 = require("../utils/cloudinary");
// Multipart form-data does not expand `color[]` the way JSON does, so accept
// both `color` and `color[]` (the admin forms use the latter) and always return
// an array.
const readArray = (value) => {
    if (Array.isArray(value))
        return value.map(String);
    if (typeof value === "string" && value.length > 0)
        return [value];
    return [];
};
const readField = (body, key) => body[key] !== undefined ? body[key] : body[`${key}[]`];
const readBoolean = (value) => {
    if (value === undefined)
        return undefined;
    if (typeof value === "boolean")
        return value;
    return String(value) === "true";
};
//@route method - POST | path - api/product
//@desc create new Product
//@access private/admin
exports.createProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const { name, description, category } = req.body;
    const sizes = readArray(readField(req.body, "sizes"));
    const color = readArray(readField(req.body, "color"));
    const price = Number(req.body.price);
    const instock_count = Number(req.body.instock_count);
    const rating_count = Number(req.body.rating_count) || 0;
    const is_feature = (_a = readBoolean(req.body.is_feature)) !== null && _a !== void 0 ? _a : false;
    const is_new_arrival = (_b = readBoolean(req.body.is_new_arrival)) !== null && _b !== void 0 ? _b : false;
    const images = (_c = req.files) !== null && _c !== void 0 ? _c : [];
    if (!name || !description || !category) {
        res.status(400);
        throw new Error("Name, description and category are required.");
    }
    if (!Number.isFinite(price) || price < 0) {
        res.status(400);
        throw new Error("Price must be a positive number.");
    }
    if (!Number.isFinite(instock_count) || instock_count < 0) {
        res.status(400);
        throw new Error("Stock count must be a positive number.");
    }
    if (images.length === 0) {
        res.status(400);
        throw new Error("At least one product image is required.");
    }
    if (color.length === 0 || sizes.length === 0) {
        res.status(400);
        throw new Error("Add at least one color and one size.");
    }
    const uploadedImages = yield Promise.all(images.map((image) => __awaiter(void 0, void 0, void 0, function* () {
        const uploadImg = yield (0, cloudinary_1.uploadSingleImage)(`data:${image.mimetype};base64,${image.buffer.toString("base64")}`, "auara.com/product");
        return {
            url: uploadImg.image_url,
            public_alt: uploadImg.public_alt,
        };
    })));
    const newProduct = yield productSchema_1.Product.create({
        name,
        description,
        price,
        category,
        instock_count,
        images: uploadedImages,
        color,
        sizes,
        is_new_arrival,
        is_feature,
        rating_count,
        userId: (_d = req.user) === null || _d === void 0 ? void 0 : _d._id,
    });
    res.status(201).json(newProduct);
}));
//@route method - PUT | path - api/product/:id
//@desc update Product
//@access private/admin
exports.UpdateProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { name, description, category, existingImages } = req.body;
    const { id } = req.params;
    const sizes = readArray(readField(req.body, "sizes"));
    const color = readArray(readField(req.body, "color"));
    const price = Number(req.body.price);
    const instock_count = Number(req.body.instock_count);
    const rating_count = Number(req.body.rating_count);
    const is_feature = readBoolean(req.body.is_feature);
    const is_new_arrival = readBoolean(req.body.is_new_arrival);
    // Parse the images the admin chose to keep. Guard against malformed JSON
    // so a bad request cannot crash the handler.
    let keepExistingImage = [];
    if (existingImages) {
        try {
            const parsed = JSON.parse(existingImages);
            if (Array.isArray(parsed)) {
                keepExistingImage = parsed.filter((img) => (img === null || img === void 0 ? void 0 : img.url) && (img === null || img === void 0 ? void 0 : img.public_alt));
            }
        }
        catch (_b) {
            res.status(400);
            throw new Error("existingImages must be valid JSON.");
        }
    }
    const newImages = (_a = req.files) !== null && _a !== void 0 ? _a : [];
    const existingProduct = yield productSchema_1.Product.findById(id);
    if (!existingProduct) {
        res.status(404);
        throw new Error("Product not found with this ID.");
    }
    let uploadedNewImages = [];
    if (newImages.length > 0) {
        uploadedNewImages = yield Promise.all(newImages.map((newImg) => __awaiter(void 0, void 0, void 0, function* () {
            const uploadImg = yield (0, cloudinary_1.uploadSingleImage)(`data:${newImg.mimetype};base64,${newImg.buffer.toString("base64")}`, "auara.com/product");
            return {
                url: uploadImg.image_url,
                public_alt: uploadImg.public_alt,
            };
        })));
    }
    const finalImages = [...keepExistingImage, ...uploadedNewImages];
    if (finalImages.length === 0) {
        // Validate before deleting anything from Cloudinary, otherwise a bad
        // request could leave the product pointing at removed assets.
        res.status(400);
        throw new Error("A product must have at least one image.");
    }
    // Images removed by the admin should also be deleted from Cloudinary.
    const imagesToDelete = existingProduct.images.filter((existingImg) => !keepExistingImage.some((keepImg) => keepImg.public_alt === existingImg.public_alt));
    if (imagesToDelete.length > 0) {
        yield Promise.all(imagesToDelete.map((img) => __awaiter(void 0, void 0, void 0, function* () {
            if (img.public_alt) {
                try {
                    yield (0, cloudinary_1.deleteImage)(img.public_alt);
                }
                catch (error) {
                    console.log(`Failed to delete image ${img.public_alt}`, error);
                }
            }
        })));
    }
    // Only overwrite fields that were actually sent. Using `||` here meant a
    // deliberate `0` (price, stock, rating) or `false` (flags) was ignored.
    if (name !== undefined)
        existingProduct.name = name;
    if (description !== undefined)
        existingProduct.description = description;
    if (category !== undefined)
        existingProduct.category = category;
    if (Number.isFinite(price))
        existingProduct.price = price;
    if (Number.isFinite(instock_count))
        existingProduct.instock_count = instock_count;
    if (Number.isFinite(rating_count))
        existingProduct.rating_count = rating_count;
    if (color.length > 0)
        existingProduct.color = color;
    if (sizes.length > 0)
        existingProduct.sizes = sizes;
    if (is_new_arrival !== undefined)
        existingProduct.is_new_arrival = is_new_arrival;
    if (is_feature !== undefined)
        existingProduct.is_feature = is_feature;
    existingProduct.images = finalImages;
    const updatedProduct = yield existingProduct.save();
    res.status(200).json(updatedProduct);
}));
//@route method - DELETE | path - api/product/:id
//@desc delete Product
//@access private/admin
exports.DeleteProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const existingProduct = yield productSchema_1.Product.findById(id);
    if (!existingProduct) {
        res.status(404);
        throw new Error("No product found with this ID.");
    }
    const imagesToDeleteWithPublicAlt = existingProduct.images
        .map((img) => img.public_alt)
        .filter(Boolean);
    yield existingProduct.deleteOne();
    if (imagesToDeleteWithPublicAlt.length > 0) {
        yield Promise.all(imagesToDeleteWithPublicAlt.map((imgAlt) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, cloudinary_1.deleteImage)(imgAlt);
            }
            catch (error) {
                console.log(`Failed to delete image ${imgAlt}`, error);
            }
        })));
    }
    res.status(200).json({ message: "Product deleted." });
}));
//@route method - GET | path - api/product
//@desc find product
//@access public
exports.getProductWithFilter = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { keyword, size, color, minPrice, maxPrice, category, sortBy } = req.query;
    const query = {};
    if (keyword) {
        // Escape user input so it cannot break the regular expression.
        query.name = {
            $regex: String(keyword).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
        };
    }
    if (category) {
        query.category = {
            $regex: String(category).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
        };
    }
    if (minPrice || maxPrice) {
        const priceQuery = {};
        if (minPrice)
            priceQuery.$gte = Number(minPrice);
        if (maxPrice)
            priceQuery.$lte = Number(maxPrice);
        query.price = priceQuery;
    }
    if (size) {
        const sizes = Array.isArray(size) ? size : [size];
        query.sizes = { $in: sizes };
    }
    if (color) {
        const colors = Array.isArray(color) ? color : [color];
        query.color = { $in: colors };
    }
    // sorting
    const sortOptions = {};
    if (sortBy === "price_asc")
        sortOptions.price = 1;
    if (sortBy === "price_desc")
        sortOptions.price = -1;
    if (sortBy === "latest")
        sortOptions.createdAt = -1;
    if (sortBy === "rating")
        sortOptions.rating_count = -1;
    const search = yield productSchema_1.Product.find(query).sort(sortOptions);
    res.status(200).json(search);
}));
//@route method - GET | path - api/product/new
//@desc find new product
//@access public
exports.getNewArrivalProduct = (0, asyncHandler_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield productSchema_1.Product.find({ is_new_arrival: true }).sort({
        createdAt: -1,
    });
    res.status(200).json(product);
}));
//@route method - GET | path - api/product/isfeatured
//@desc find featured product
//@access public
exports.getFeaturedProduct = (0, asyncHandler_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield productSchema_1.Product.find({ is_feature: true });
    res.status(200).json(product);
}));
//@route method - GET | path - api/product/:id
//@desc find product by id
//@access public
exports.getproductById = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.id;
    const product = yield productSchema_1.Product.findById(id);
    if (!product) {
        res.status(404);
        throw new Error("Product not found!");
    }
    res.status(200).json(product);
}));
//@route method - GET | path - api/product/meta
//@desc get product metadata
//@access public
exports.getProductMetaData = (0, asyncHandler_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const color = yield productSchema_1.Product.distinct("color");
    const size = yield productSchema_1.Product.distinct("sizes");
    const priceRange = yield productSchema_1.Product.aggregate([
        {
            $group: {
                _id: null,
                minPrice: { $min: "$price" },
                maxPrice: { $max: "$price" },
            },
        },
    ]);
    res.status(200).json({
        color,
        size,
        minPrice: (_b = (_a = priceRange[0]) === null || _a === void 0 ? void 0 : _a.minPrice) !== null && _b !== void 0 ? _b : 0,
        maxPrice: (_d = (_c = priceRange[0]) === null || _c === void 0 ? void 0 : _c.maxPrice) !== null && _d !== void 0 ? _d : 0,
    });
}));
//# sourceMappingURL=Product.js.map