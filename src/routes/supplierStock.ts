import { Router } from "express";
import {
  getAllStocks,
  getStockBySupplierId,
  updateStockBatch,
  updateAllStockBatch,
  deleteStock,
  getAllSuppliers,
  createSupplier,
  getAllProducts,
  createProduct,
} from "../controllers/supplierStockController";
import { validateStockUpdate } from "../middleware/errorHandler";

const router = Router();

router.get("/suppliers", getAllSuppliers);
router.post("/suppliers", createSupplier);

router.get("/products", getAllProducts);
router.post("/products", createProduct);

router.get("/suppliers/stock", getAllStocks);
router.get("/suppliers/:supplierId/stock", getStockBySupplierId);

router.put("/suppliers/stock", validateStockUpdate, updateAllStockBatch);
router.put("/suppliers/:supplierId/stock", validateStockUpdate, updateStockBatch);

console.log("validateStockUpdate =", validateStockUpdate);
console.log("updateAllStockBatch =", updateAllStockBatch);
console.log("updateStockBatch =", updateStockBatch);

router.delete("/suppliers/:supplierId/stock/:stockId", deleteStock);

export default router;