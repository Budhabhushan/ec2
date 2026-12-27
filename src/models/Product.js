import mongoose from "mongoose";
import { dbName } from "../../dbconfig.js";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: String,

    category: {
      type: String,
      index: true,
    },
    price: {
      type: String,
      index: true,
    },
    status: {
      type: String,
      default: "active",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for common filtering and sorting.
productSchema.index({
  status: 1,
  category: 1,
  createdAt: -1,
});

const productDatabase = mongoose.connection.useDb(dbName);

export const Product = productDatabase.model(
  "Product",
  productSchema,
  "products",
);
