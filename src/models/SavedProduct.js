import mongoose from "mongoose";
import { dbName } from "../../dbconfig.js";

const savedProductSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

const productDatabase = mongoose.connection.useDb(dbName);

export const SavedProduct = productDatabase.model(
  "SavedProduct",
  savedProductSchema,
  "savedProducts",
);
