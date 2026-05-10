import express from "express";
import {
  createSupplier,
  getSuppliers,
  getStockList,
  updateSupplierStocks
} from "../controllers/supplier.controller.js";

export const supplierRouter = express.Router();

supplierRouter.get("/suppliers", getSuppliers);
supplierRouter.post("/suppliers", createSupplier);

supplierRouter.get("/stocks", getStockList);
supplierRouter.post("/suppliers/stock", updateSupplierStocks);