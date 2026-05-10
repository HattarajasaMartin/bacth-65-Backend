import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js";

export const getSuppliers = catchAsync(async (req: Request, res: Response) => {
  const suppliers = await prisma.supplier.findMany({
    include: {
      stocks: {
        include: {
          product: true
        }
      }
    },
    orderBy: {
      id: "asc"
    }
  });

  res.json({
    success: true,
    message: "Suppliers list",
    data: suppliers
  });
});

export const createSupplier = catchAsync(async (req: Request, res: Response) => {
  const { name, email } = req.body;

  if (!name || !email) {
    throw new AppError("name and email are required", 400);
  }

  const existingSupplier = await prisma.supplier.findUnique({
    where: { email: String(email) }
  });

  if (existingSupplier) {
    throw new AppError("Supplier email already exists", 400);
  }

  const supplier = await prisma.supplier.create({
    data: {
      name: String(name),
      email: String(email)
    }
  });

  res.status(201).json({
    success: true,
    message: "Supplier created",
    data: supplier
  });
});

export const getStockList = catchAsync(async (req: Request, res: Response) => {
  const stocks = await prisma.stock.findMany({
    include: {
      product: true,
      supplier: true
    },
    orderBy: {
      id: "asc"
    }
  });

  res.json({
    success: true,
    message: "Stocks list",
    data: stocks
  });
});

/**
 * BODY EXAMPLE:
 * {
 *   "updates": [
 *     { "supplierId": 1, "productId": 1, "quantity": 10 },
 *     { "supplierId": 2, "productId": 1, "quantity": 5 },
 *     { "supplierId": 1, "productId": 2, "quantity": -3 }
 *   ]
 * }
 */
export const updateSupplierStocks = catchAsync(async (req: Request, res: Response) => {
  const { updates } = req.body;

  if (!Array.isArray(updates) || updates.length === 0) {
    throw new AppError("updates must be a non-empty array", 400);
  }

  for (const item of updates) {
    if (
      item.supplierId === undefined ||
      item.productId === undefined ||
      item.quantity === undefined
    ) {
      throw new AppError(
        "Each update item must contain supplierId, productId, and quantity",
        400
      );
    }
  }

  const supplierIds = [...new Set(updates.map((item) => Number(item.supplierId)))];
  const productIds = [...new Set(updates.map((item) => Number(item.productId)))];

  const result = await prisma.$transaction(async (tx) => {
    const [suppliers, products, existingStocks] = await Promise.all([
      tx.supplier.findMany({
        where: {
          id: { in: supplierIds }
        }
      }),
      tx.product.findMany({
        where: {
          id: { in: productIds }
        }
      }),
      tx.stock.findMany({
        where: {
          supplierId: { in: supplierIds },
          productId: { in: productIds }
        }
      })
    ]);

    for (const supplierId of supplierIds) {
      const supplierExists = suppliers.some((supplier) => supplier.id === supplierId);
      if (!supplierExists) {
        throw new AppError(`Supplier with id ${supplierId} not found`, 404);
      }
    }

    for (const productId of productIds) {
      const productExists = products.some((product) => product.id === productId);
      if (!productExists) {
        throw new AppError(`Product with id ${productId} not found`, 404);
      }
    }

    for (const item of updates) {
      const currentStock = existingStocks.find(
        (stock) =>
          stock.supplierId === Number(item.supplierId) &&
          stock.productId === Number(item.productId)
      );

      const currentQty = currentStock ? currentStock.quantity : 0;
      const nextQty = currentQty + Number(item.quantity);

      if (nextQty < 0) {
        throw new AppError(
          `Stock cannot be negative for supplierId ${item.supplierId} and productId ${item.productId}`,
          400
        );
      }
    }

    await Promise.all(
      updates.map((item) =>
        tx.stock.upsert({
          where: {
            productId_supplierId: {
              productId: Number(item.productId),
              supplierId: Number(item.supplierId)
            }
          },
          update: {
            quantity: {
              increment: Number(item.quantity)
            }
          },
          create: {
            productId: Number(item.productId),
            supplierId: Number(item.supplierId),
            quantity: Number(item.quantity)
          }
        })
      )
    );

    const refreshedStocks = await tx.stock.findMany({
      where: {
        productId: { in: productIds }
      }
    });

    const totalPerProduct = productIds.map((productId) => {
      const totalStock = refreshedStocks
        .filter((stock) => stock.productId === productId)
        .reduce((sum, stock) => sum + stock.quantity, 0);

      return {
        productId,
        totalStock
      };
    });

    await Promise.all(
      totalPerProduct.map((item) =>
        tx.product.update({
          where: { id: item.productId },
          data: { stock: item.totalStock }
        })
      )
    );

    const updatedStocks = await tx.stock.findMany({
      where: {
        supplierId: { in: supplierIds },
        productId: { in: productIds }
      },
      include: {
        supplier: true,
        product: true
      },
      orderBy: {
        id: "asc"
      }
    });

    return {
      updatedStocks,
      totalPerProduct
    };
  });

  res.json({
    success: true,
    message: "Supplier stocks updated successfully",
    data: result
  });
});