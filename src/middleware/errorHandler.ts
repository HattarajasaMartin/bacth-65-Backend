import { Request, Response, NextFunction } from "express";

export class StockError extends Error {
  public statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "StockError";
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, StockError.prototype);
  }
}

export class NotFoundError extends Error {
  public statusCode: number;
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
    this.statusCode = 404;
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

interface PrismaError extends Error {
  code?: string;
}

export const validateStockUpdate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { updates } = req.body;
  if (!updates) return next();

  if (!Array.isArray(updates)) {
    next(new StockError("Field 'updates' harus berupa array."));
    return;
  }

  for (const item of updates) {
    if (item.quantity === undefined || item.quantity === null) {
      next(new StockError("Field 'quantity' wajib diisi untuk setiap item."));
      return;
    }
    if (typeof item.quantity !== "number") {
      next(new StockError("Field 'quantity' harus berupa angka."));
      return;
    }
    if (item.quantity < 0) {
      next(
        new StockError(
          `Stok tidak boleh negatif. Nilai: ${item.quantity} untuk productId: ${item.productId}`
        )
      );
      return;
    }
  }

  next();
};

export const errorHandler = (
  err: PrismaError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error(`[ERROR] ${err.name}: ${err.message}`);

  if (err instanceof StockError) {
    res.status(err.statusCode).json({
      success: false,
      error: "Stock Validation Error",
      message: err.message,
    });
    return;
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({
      success: false,
      error: "Not Found",
      message: err.message,
    });
    return;
  }

  if (err.code === "P2025") {
    res.status(404).json({
      success: false,
      error: "Database Record Not Found",
      message: "Data yang diminta tidak ditemukan di database.",
    });
    return;
  }

  if (err.code === "P2002") {
    res.status(409).json({
      success: false,
      error: "Duplicate Data",
      message: "Data sudah ada (unique constraint violated).",
    });
    return;
  }

  res.status(500).json({
    success: false,
    error: "Internal Server Error",
    message: err.message || "Terjadi kesalahan pada server.",
  });
};