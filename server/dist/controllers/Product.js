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
//@route method - POST | path - api/product
//@desc create new Product
//@access private/admin
exports.createProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // const {
    //   name,
    //   description,
    //   price,
    //   category,
    //   instock_count,
    //   images,
    //   color,
    //   sizes,
    //   is_new_arrival,
    //   is_feature,
    //   rating_count,
    // } = req.body;
    var _a;
    const { name, description, category } = req.body;
    const sizes = Array.isArray(req.body.sizes)
        ? req.body.sizes
        : [req.body.sizes];
    const color = Array.isArray(req.body.color)
        ? req.body.color
        : [req.body.color];
    const price = Number(req.body.price);
    const instock_count = Number(req.body.instock_count);
    const rating_count = Number(req.body.rating_count);
    const is_feature = req.body.is_feature === "true";
    const is_new_arrival = req.body.is_new_arrival === "true";
    const images = req.files;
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
        userId: (_a = req.user) === null || _a === void 0 ? void 0 : _a._id,
    });
    if (newProduct) {
        res.status(201).json(newProduct);
    }
    else {
        res.status(404);
        throw new Error("Product Creation Failed");
    }
}));
//@route method - PUT | path - api/product/:id
//@desc update Product
//@access private/admin
exports.UpdateProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, category, existingImages } = req.body;
    const { id } = req.params;
    const sizes = Array.isArray(req.body.sizes)
        ? req.body.sizes
        : [req.body.sizes];
    const color = Array.isArray(req.body.color)
        ? req.body.color
        : [req.body.color];
    const price = Number(req.body.price);
    const instock_count = Number(req.body.instock_count);
    const rating_count = Number(req.body.rating_count);
    const is_feature = req.body.is_feature === "true";
    const is_new_arrival = req.body.is_new_arrival === "true";
    //parse existing images
    const keepExistingImage = existingImages ? JSON.parse(existingImages) : [];
    //new image upload
    const newImages = req.files;
    const existingProduct = yield productSchema_1.Product.findById(id);
    if (!existingProduct) {
        res.status(404);
        throw new Error("Product Not Found with this ID.");
    }
    //images to delete
    const imagesToDelete = existingProduct.images.filter((existingImg) => {
        return !keepExistingImage.some((keepImg) => keepImg.public_alt === existingImg.public_alt);
    });
    if (imagesToDelete.length > 0) {
        yield Promise.all(imagesToDelete.map((img) => __awaiter(void 0, void 0, void 0, function* () {
            if (img.public_alt) {
                try {
                    yield (0, cloudinary_1.deleteImage)(img.public_alt);
                }
                catch (error) {
                    console.log(`Failed to delete image${img.public_alt}`, error);
                }
            }
        })));
    }
    let uploadedNewImages = [];
    if (newImages && newImages.length > 0) {
        uploadedNewImages = yield Promise.all(newImages.map((newImg) => __awaiter(void 0, void 0, void 0, function* () {
            const uploadImg = yield (0, cloudinary_1.uploadSingleImage)(`data:${newImg.mimetype};base64,${newImg.buffer.toString("base64")}`, "auara.com/product");
            return {
                url: uploadImg.image_url,
                public_alt: uploadImg.public_alt,
            };
        })));
    }
    const finalImages = [...keepExistingImage, ...uploadedNewImages];
    existingProduct.name = name || existingProduct.name;
    existingProduct.description = description || existingProduct.description;
    existingProduct.price = price || existingProduct.price;
    existingProduct.category = category || existingProduct.category;
    existingProduct.instock_count =
        instock_count || existingProduct.instock_count;
    existingProduct.images = finalImages;
    existingProduct.color = color || existingProduct.color;
    existingProduct.sizes = sizes || existingProduct.sizes;
    existingProduct.is_new_arrival =
        is_new_arrival || existingProduct.is_new_arrival;
    existingProduct.is_feature = is_feature || existingProduct.is_feature;
    existingProduct.rating_count = rating_count || existingProduct.rating_count;
    const updatedProduct = yield existingProduct.save();
    res.status(200).json(updatedProduct);
}));
//@route method - DELETE | path - api/product/delete
//@desc delete Product
//@access private/admin
exports.DeleteProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const existingProduct = yield productSchema_1.Product.findById(id);
    if (!existingProduct) {
        res.status(401).json({ message: "No product found with this ID" });
    }
    const imagesToDeleteWithPublicAlt = existingProduct === null || existingProduct === void 0 ? void 0 : existingProduct.images.map((img) => img.public_alt);
    try {
        yield (existingProduct === null || existingProduct === void 0 ? void 0 : existingProduct.deleteOne());
        if (!imagesToDeleteWithPublicAlt) {
            return;
        }
        if ((imagesToDeleteWithPublicAlt === null || imagesToDeleteWithPublicAlt === void 0 ? void 0 : imagesToDeleteWithPublicAlt.length) > 0) {
            Promise.all(imagesToDeleteWithPublicAlt.map((imgAlt) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    yield (0, cloudinary_1.deleteImage)(imgAlt);
                }
                catch (error) {
                    console.log("Failed to delete image" + imgAlt, error);
                }
            })));
        }
        res.status(200).json({ message: "Product deleted" });
    }
    catch (error) {
        throw new Error("Failed to delete images.");
    }
}));
//@route method - GET | path - api/product
//@desc find product
//@access public
exports.getProductWithFilter = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { keyword, size, color, minPrice, maxPrice, category, sortBy } = req.query;
    let query = {};
    if (keyword) {
        query.name = { $regex: keyword, $options: "i" };
    }
    if (category) {
        query.category = { $regex: category, $options: "i" };
    }
    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice)
            query.price.$gte = Number(minPrice);
        if (maxPrice)
            query.price.$lte = Number(maxPrice);
    }
    if (size) {
        const sizes = Array.isArray(size) ? size : [size];
        query.sizes = { $in: sizes };
    }
    if (color) {
        const colors = Array.isArray(color) ? color : [color];
        query.color = { $in: colors };
    }
    //sorting
    let sortOptions = {};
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
exports.getNewArrivalProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield productSchema_1.Product.find({ is_new_arrival: true }).sort({
        createdAt: -1,
    });
    res.status(200).json(product);
}));
//@route method - GET | path - api/product/isfeatured
//@desc find featured product
//@access public
exports.getFeaturedProduct = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        throw new Error("Product not found!");
    }
    res.status(200).json(product);
}));
//@route method - GET | path - api/product/meta
//@desc get product metadata
//@access public
exports.getProductMetaData = (0, asyncHandler_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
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
        minPrice: ((_a = priceRange[0]) === null || _a === void 0 ? void 0 : _a.minPrice) || 0,
        maxPrice: ((_b = priceRange[0]) === null || _b === void 0 ? void 0 : _b.maxPrice) || 0,
    });
}));
//# sourceMappingURL=Product.js.map