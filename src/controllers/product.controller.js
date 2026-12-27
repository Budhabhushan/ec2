import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { SavedProduct } from "../models/SavedProduct.js";
import { getProducts } from "../services/product.service.js";

async function fetchProducts(req, res, next) {
  try {
    const result = await getProducts(req.query);

    res.status(200).json({
      success: true,
      data: result.items,
      pagination: {
        nextCursor: result.nextCursor,
        hasMore: result.hasMore,
      },
      cache: result.cache,
    });
  } catch (error) {
    next(error);
  }
}

export const AddProduct = async (req, res) => {
  try {
    const product = req.body ?? {};
    if (!product.name) {
      return res
        .status(400)
        .json({ success: false, message: "Name is required" });
    }
    const result = await Product.insertOne(product);
    return res.status(201).json({
      message: "Product added successfully",
      success: true,
      taskData: { ...product, _id: result.insertedId },
    });
  } catch (error) {
    res.status(500).json({ message: err.message });
  }
};

export const SaveMultiple = async (req, res) => {
  try {
    const ids = req.body?.ids;
    console.log(req.body);
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      ids.some(
        (id) => typeof id !== "string" || !mongoose.isObjectIdOrHexString(id),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid products IDs",
      });
    }

    const products = await Product.find({
      _id: { $in: ids },
    })
      .lean();

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found",
      });
    }

    const result = await SavedProduct.bulkWrite(
      products.map(({ _id }) => ({
        updateOne: {
          filter: { productId: _id },
          update: { $setOnInsert: { productId: _id } },
          upsert: true,
        },
      })),
    );

    return res.status(200).json({
      success: true,
      message: "Products saved successfully",
      savedCount: result.upsertedCount,
      products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { fetchProducts };
