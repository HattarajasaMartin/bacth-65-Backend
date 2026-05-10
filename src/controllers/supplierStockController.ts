import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { StockError, NotFoundError } from "../middleware/errorHandler";
import { BatchUpdateBody, CreateSupplierBody, CreateProductBody } from "../types";

const prisma = new PrismaClient();

export const getAllStocks = async (
  req: Request, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const stocks = await prisma.stock.findMany({
      include: { product: true, supplier: true },
      orderBy: { updatedAt: "desc" },
    });
    res.status(200).json({ success: true, message: "Berhasil mengambil semua stock.", total: stocks.length, data: stocks });
  } catch (error) { next(error); }
};

export const getStockBySupplierId = async (
  req: Request<{ supplierId: string }>, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const supplierId = parseInt(req.params.supplierId);
    const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
    if (!supplier) throw new NotFoundError(`Supplier dengan ID ${supplierId} tidak ditemukan.`);

    const stocks = await prisma.stock.findMany({
      where: { supplierId },
      include: { product: true },
    });
    res.status(200).json({ success: true, message: `Stock supplier: ${supplier.name}`, supplier, total: stocks.length, data: stocks });
  } catch (error) { next(error); }
};

export const updateStockBatch = async (
  req: Request<{ supplierId: string }, object, BatchUpdateBody>, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const supplierId = parseInt(req.params.supplierId);
    const { updates } = req.body;

    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      throw new StockError("Field 'updates' harus berupa array dan tidak boleh kosong.");
    }

    const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
    if (!supplier) throw new NotFoundError(`Supplier dengan ID ${supplierId} tidak ditemukan.`);

    for (const item of updates) {
      if (!item.productId) throw new StockError("Setiap item harus memiliki 'productId'.");
      if (item.quantity < 0) throw new StockError(`Stok tidak boleh negatif. ProductId ${item.productId} → quantity: ${item.quantity}`);
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) throw new NotFoundError(`Product dengan ID ${item.productId} tidak ditemukan.`);
    }

    // PRISMA TRANSACTION + BATCH QUERIES
    const results = await prisma.$transaction(
      updates.map((item) =>
        prisma.stock.upsert({
          where: { productId_supplierId: { productId: item.productId, supplierId } },
          update: { quantity: item.quantity },
          create: { productId: item.productId, supplierId, quantity: item.quantity },
          include: { product: true, supplier: true },
        })
      )
    );

    res.status(200).json({ success: true, message: `Berhasil update ${results.length} stock untuk supplier: ${supplier.name}`, data: results });
  } catch (error) { next(error); }
};

export const deleteStock = async (
  req: Request<{ supplierId: string; stockId: string }>, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const supplierId = parseInt(req.params.supplierId);
    const stockId = parseInt(req.params.stockId);

    const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
    if (!supplier) throw new NotFoundError(`Supplier dengan ID ${supplierId} tidak ditemukan.`);

    const stock = await prisma.stock.findFirst({ where: { id: stockId, supplierId } });
    if (!stock) throw new NotFoundError(`Stock ID ${stockId} tidak ditemukan.`);

    await prisma.stock.delete({ where: { id: stockId } });
    res.status(200).json({ success: true, message: `Stock ID ${stockId} berhasil dihapus.` });
  } catch (error) { next(error); }
};

export const getAllSuppliers = async (
  req: Request, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: { stocks: { include: { product: true } } },
    });
    res.status(200).json({ success: true, total: suppliers.length, data: suppliers });
  } catch (error) { next(error); }
};

export const createSupplier = async (
  req: Request<object, object, CreateSupplierBody>, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email) throw new StockError("Field 'name' dan 'email' wajib diisi.");
    const supplier = await prisma.supplier.create({ data: { name, email, phone } });
    res.status(201).json({ success: true, message: "Supplier berhasil dibuat.", data: supplier });
  } catch (error) { next(error); }
};

export const getAllProducts = async (
  req: Request, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const products = await prisma.product.findMany({
      include: { stocks: { include: { supplier: true } } },
    });
    res.status(200).json({ success: true, total: products.length, data: products });
  } catch (error) { next(error); }
};

export const createProduct = async (
  req: Request<object, object, CreateProductBody>, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const { name, description, price } = req.body;
    if (!name || price === undefined) throw new StockError("Field 'name' dan 'price' wajib diisi.");
    if (price < 0) throw new StockError("Harga tidak boleh negatif.");
    const product = await prisma.product.create({ data: { name, description, price } });
    res.status(201).json({ success: true, message: "Product berhasil dibuat.", data: product });
  } catch (error) { next(error); }
};

export const updateAllStockBatch = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { updates } = req.body;

    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      throw new StockError("Field 'updates' harus berupa array dan tidak boleh kosong.");
    }

    for (const item of updates) {
      const { supplierId, productId, quantity } = item;

      if (!supplierId) {
        throw new StockError("Setiap item harus memiliki 'supplierId'.");
      }

      if (!productId) {
        throw new StockError("Setiap item harus memiliki 'productId'.");
      }

      if (quantity < 0) {
        throw new StockError(
          `Stok tidak boleh negatif. SupplierId ${supplierId}, ProductId ${productId} → quantity: ${quantity}`
        );
      }

      const supplier = await prisma.supplier.findUnique({
        where: { id: supplierId },
      });

      if (!supplier) {
        throw new NotFoundError(`Supplier dengan ID ${supplierId} tidak ditemukan.`);
      }

      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundError(`Product dengan ID ${productId} tidak ditemukan.`);
      }
    }

    const results = await prisma.$transaction(
      updates.map((item) =>
        prisma.stock.upsert({
          where: {
            productId_supplierId: {
              productId: item.productId,
              supplierId: item.supplierId,
            },
          },
          update: {
            quantity: item.quantity,
          },
          create: {
            supplierId: item.supplierId,
            productId: item.productId,
            quantity: item.quantity,
          },
          include: {
            product: true,
            supplier: true,
          },
        })
      )
    );

    res.status(200).json({
      success: true,
      message: `Berhasil update ${results.length} stock sekaligus.`,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};