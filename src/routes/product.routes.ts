import express from "express";
import {
  getProducts,
  getProductById,
  createProduct
} from "../controllers/product.controller.js";

export const productRouter = express.Router();

productRouter.get("/products", getProducts);
productRouter.get("/products/:id", getProductById);
productRouter.post("/products", createProduct);