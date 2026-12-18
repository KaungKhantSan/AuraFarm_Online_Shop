import { Request, Response } from "express";
import aysncHandler from "../utils/asyncHandler";
import { Product } from "../models/productSchema";
import { AuthRequest } from "../middlewares/authMiddleware";
import { deleteImage, uploadSingleImage } from "../utils/cloudinary";

// Multipart form-data does not expand `color[]` the way JSON does, so accept
// both `color` and `color[]` (the admin forms use the latter) and always return
// an array.
const readArray = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" && value.length > 0) return [value];
  return [];
};

const readField = (body: Record<string, unknown>, key: string) =>
  body[key] !== undefined ? body[key] : body[`${key}[]`];

const readBoolean = (value: unknown): boolean | undefined => {
  if (value === undefined) return undefined;
  if (typeof value === "boolean") return value;
  return String(value) === "true";
};

//@route method - POST | path - api/product
//@desc create new Product
//@access private/admin

export const createProduct = aysncHandler(
  async (req: AuthRequest, res: Response) => {
    const { name, description, category } = req.body;

    const sizes = readArray(readField(req.body, "sizes"));
    const color = readArray(readField(req.body, "color"));

    const price = Number(req.body.price);
    const instock_count = Number(req.body.instock_count);
    const rating_count = Number(req.body.rating_count) || 0;

    const is_feature = readBoolean(req.body.is_feature) ?? false;
    const is_new_arrival = readBoolean(req.body.is_new_arrival) ?? false;

    const images = (req.files as Express.Multer.File[] | undefined) ?? [];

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

    const uploadedImages = await Promise.all(
      images.map(async (image) => {
        const uploadImg = await uploadSingleImage(
          `data:${image.mimetype};base64,${image.buffer.toString("base64")}`,
          "auara.com/product",
        );
        return {
          url: uploadImg.image_url,
          public_alt: uploadImg.public_alt,
        };
      }),
    );

    const newProduct = await Product.create({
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
      userId: req.user?._id!,
    });

    res.status(201).json(newProduct);
  },
);

//@route method - PUT | path - api/product/:id
//@desc update Product
//@access private/admin

export const UpdateProduct = aysncHandler(
  async (req: Request, res: Response) => {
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
    let keepExistingImage: { url: string; public_alt: string }[] = [];
    if (existingImages) {
      try {
        const parsed = JSON.parse(existingImages);
        if (Array.isArray(parsed)) {
          keepExistingImage = parsed.filter(
            (img) => img?.url && img?.public_alt,
          );
        }
      } catch {
        res.status(400);
        throw new Error("existingImages must be valid JSON.");
      }
    }

    const newImages = (req.files as Express.Multer.File[] | undefined) ?? [];

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      res.status(404);
      throw new Error("Product not found with this ID.");
    }

    let uploadedNewImages: { url: string; public_alt: string }[] = [];
    if (newImages.length > 0) {
      uploadedNewImages = await Promise.all(
        newImages.map(async (newImg) => {
          const uploadImg = await uploadSingleImage(
            `data:${newImg.mimetype};base64,${newImg.buffer.toString("base64")}`,
            "auara.com/product",
          );
          return {
            url: uploadImg.image_url,
            public_alt: uploadImg.public_alt,
          };
        }),
      );
    }

    const finalImages = [...keepExistingImage, ...uploadedNewImages];

    if (finalImages.length === 0) {
      // Validate before deleting anything from Cloudinary, otherwise a bad
      // request could leave the product pointing at removed assets.
      res.status(400);
      throw new Error("A product must have at least one image.");
    }

    // Images removed by the admin should also be deleted from Cloudinary.
    const imagesToDelete = existingProduct.images.filter(
      (existingImg) =>
        !keepExistingImage.some(
          (keepImg) => keepImg.public_alt === existingImg.public_alt,
        ),
    );

    if (imagesToDelete.length > 0) {
      await Promise.all(
        imagesToDelete.map(async (img) => {
          if (img.public_alt) {
            try {
              await deleteImage(img.public_alt);
            } catch (error) {
              console.log(`Failed to delete image ${img.public_alt}`, error);
            }
          }
        }),
      );
    }

    // Only overwrite fields that were actually sent. Using `||` here meant a
    // deliberate `0` (price, stock, rating) or `false` (flags) was ignored.
    if (name !== undefined) existingProduct.name = name;
    if (description !== undefined) existingProduct.description = description;
    if (category !== undefined) existingProduct.category = category;
    if (Number.isFinite(price)) existingProduct.price = price;
    if (Number.isFinite(instock_count))
      existingProduct.instock_count = instock_count;
    if (Number.isFinite(rating_count))
      existingProduct.rating_count = rating_count;
    if (color.length > 0) existingProduct.color = color;
    if (sizes.length > 0) existingProduct.sizes = sizes;
    if (is_new_arrival !== undefined)
      existingProduct.is_new_arrival = is_new_arrival;
    if (is_feature !== undefined) existingProduct.is_feature = is_feature;
    existingProduct.images = finalImages;

    const updatedProduct = await existingProduct.save();

    res.status(200).json(updatedProduct);
  },
);

//@route method - DELETE | path - api/product/:id
//@desc delete Product
//@access private/admin

export const DeleteProduct = aysncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      res.status(404);
      throw new Error("No product found with this ID.");
    }

    const imagesToDeleteWithPublicAlt = existingProduct.images
      .map((img) => img.public_alt)
      .filter(Boolean);

    await existingProduct.deleteOne();

    if (imagesToDeleteWithPublicAlt.length > 0) {
      await Promise.all(
        imagesToDeleteWithPublicAlt.map(async (imgAlt) => {
          try {
            await deleteImage(imgAlt);
          } catch (error) {
            console.log(`Failed to delete image ${imgAlt}`, error);
          }
        }),
      );
    }

    res.status(200).json({ message: "Product deleted." });
  },
);

//@route method - GET | path - api/product
//@desc find product
//@access public

export const getProductWithFilter = aysncHandler(
  async (req: Request, res: Response) => {
    const { keyword, size, color, minPrice, maxPrice, category, sortBy } =
      req.query;

    const query: Record<string, unknown> = {};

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
      const priceQuery: Record<string, number> = {};
      if (minPrice) priceQuery.$gte = Number(minPrice);
      if (maxPrice) priceQuery.$lte = Number(maxPrice);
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
    const sortOptions: Record<string, 1 | -1> = {};
    if (sortBy === "price_asc") sortOptions.price = 1;
    if (sortBy === "price_desc") sortOptions.price = -1;
    if (sortBy === "latest") sortOptions.createdAt = -1;
    if (sortBy === "rating") sortOptions.rating_count = -1;

    const search = await Product.find(query).sort(sortOptions);
    res.status(200).json(search);
  },
);

//@route method - GET | path - api/product/new
//@desc find new product
//@access public

export const getNewArrivalProduct = aysncHandler(
  async (_req: Request, res: Response) => {
    const product = await Product.find({ is_new_arrival: true }).sort({
      createdAt: -1,
    });
    res.status(200).json(product);
  },
);

//@route method - GET | path - api/product/isfeatured
//@desc find featured product
//@access public

export const getFeaturedProduct = aysncHandler(
  async (_req: Request, res: Response) => {
    const product = await Product.find({ is_feature: true });
    res.status(200).json(product);
  },
);

//@route method - GET | path - api/product/:id
//@desc find product by id
//@access public

export const getproductById = aysncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id;
    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found!");
    }
    res.status(200).json(product);
  },
);

//@route method - GET | path - api/product/meta
//@desc get product metadata
//@access public

export const getProductMetaData = aysncHandler(async (_req, res) => {
  const color = await Product.distinct("color");
  const size = await Product.distinct("sizes");

  const priceRange = await Product.aggregate([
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
    minPrice: priceRange[0]?.minPrice ?? 0,
    maxPrice: priceRange[0]?.maxPrice ?? 0,
  });
});
