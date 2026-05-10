import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js";

export const getProducts = catchAsync(async (req: Request, res: Response) => {
  const {
    minPrice,
    maxPrice,
    minStock,
    maxStock,
    sortBy = "price",
    order = "asc",
    limit = "10",
    page = "1"
  } = req.query;

  const take = Number(limit) > 0 ? Number(limit) : 10;
  const pageNum = Number(page) > 0 ? Number(page) : 1;
  const skip = (pageNum - 1) * take;

  const validSortFields = ["price", "name", "stock"];
  const sortField = validSortFields.includes(String(sortBy))
    ? String(sortBy)
    : "price";
  const sortOrder = String(order).toLowerCase() === "desc" ? "desc" : "asc";

  const where: any = { AND: [] };

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.AND.push({
      price: {
        gte: minPrice ? Number(minPrice) : undefined,
        lte: maxPrice ? Number(maxPrice) : undefined
      }
    });
  }

  if (minStock !== undefined || maxStock !== undefined) {
    where.AND.push({
      stock: {
        gte: minStock ? Number(minStock) : undefined,
        lte: maxStock ? Number(maxStock) : undefined
      }
    });
  }

  if (where.AND.length === 0) {
    delete where.AND;
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: {
        [sortField]: sortOrder
      },
      take,
      skip
    })
  ]);

  res.json({
    success: true,
    message: "Products list",
    page: pageNum,
    limit: take,
    total,
    data: products
  });
});

export const getProductById = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      stocks: {
        include: {
          supplier: true
        }
      }
    }
  });

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  res.json({
    success: true,
    message: "Product detail",
    data: product
  });
});

export const createProduct = catchAsync(async (req: Request, res: Response) => {
  const { name, price, stock } = req.body;

  if (!name || price === undefined || stock === undefined) {
    throw new AppError("name, price, and stock are required", 400);
  }

  if (Number(stock) < 0) {
    throw new AppError("stock cannot be negative", 400);
  }

  const product = await prisma.product.create({
    data: {
      name: String(name),
      price: Number(price),
      stock: Number(stock)
    }
  });

  res.status(201).json({
    success: true,
    message: "Product created",
    data: product
  });
});