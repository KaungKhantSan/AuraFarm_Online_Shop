"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Product_1 = require("../controllers/Product");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const upload_1 = require("../utils/upload");
const router = (0, express_1.Router)();
router.post("/product", authMiddleware_1.protect, authMiddleware_1.isAdmin, upload_1.upload.array("images"), Product_1.createProduct);
router.put("/product/:id", authMiddleware_1.protect, authMiddleware_1.isAdmin, upload_1.upload.array("images"), Product_1.UpdateProduct);
router.delete("/product/:id", authMiddleware_1.protect, authMiddleware_1.isAdmin, Product_1.DeleteProduct);
router.get("/product", Product_1.getProductWithFilter);
router.get("/product/new", Product_1.getNewArrivalProduct);
router.get("/product/isfeatured", Product_1.getFeaturedProduct);
router.get("/product/:id", Product_1.getproductById);
router.get("/filter/meta", Product_1.getProductMetaData);
exports.default = router;
//# sourceMappingURL=Product.js.map