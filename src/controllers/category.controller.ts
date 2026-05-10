import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js";

export const getCategories = catchAsync(async (req: Request, res: Response) => {
  const categories = await prisma.category.findMany({
    orderBy: { id: "asc" }
  });

  res.json({
    success: true,
    message: "Categories list",
    data: categories
  });
});

export const getCategoryById = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      posts: true
    }
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  res.json({
    success: true,
    message: "Category detail",
    data: category
  });
});

export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const { name } = req.body;

  if (!name) {
    throw new AppError("name is required", 400);
  }

  const existingCategory = await prisma.category.findUnique({
    where: { name: String(name) }
  });

  if (existingCategory) {
    throw new AppError("Category already exists", 400);
  }

  const category = await prisma.category.create({
    data: {
      name: String(name)
    }
  });

  res.status(201).json({
    success: true,
    message: "Category created",
    data: category
  });
});