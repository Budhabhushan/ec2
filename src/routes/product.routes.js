import express from "express";

import {
  AddProduct,
  fetchProducts,
  SaveMultiple,
} from "../controllers/product.controller.js";
import { apiLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.get("/", fetchProducts);

router.post("/add-product", apiLimiter, AddProduct);

router.post("/save-multiple", SaveMultiple);

export { router as productRoutes };
