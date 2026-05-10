import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js";

export const getPosts = catchAsync(async (req: Request, res: Response) => {
  const { category, categoryId, limit = "10", page = "1" } = req.query;

  const take = Number(limit) > 0 ? Number(limit) : 10;
  const pageNum = Number(page) > 0 ? Number(page) : 1;
  const skip = (pageNum - 1) * take;

  const where: any = {};

  if (categoryId) {
    where.categoryId = Number(categoryId);
  }

  if (category) {
    where.category = {
      name: String(category)
    };
  }

  const [total, posts] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      include: {
        user: true,
        category: true,
        _count: {
          select: { comments: true }
        }
      },
      orderBy: {
        id: "asc"
      },
      take,
      skip
    })
  ]);

  res.json({
    success: true,
    message: "Posts list",
    page: pageNum,
    limit: take,
    total,
    data: posts
  });
});

export const getPostById = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      user: true,
      category: true,
      comments: {
        include: {
          user: true
        }
      },
      _count: {
        select: { comments: true }
      }
    }
  });

  if (!post) {
    throw new AppError("Post not found", 404);
  }

  res.json({
    success: true,
    message: "Post detail",
    data: post
  });
});

export const createPost = catchAsync(async (req: Request, res: Response) => {
  const { title, content, userId, categoryId } = req.body;

  if (!title || !content || !userId || !categoryId) {
    throw new AppError("title, content, userId, categoryId are required", 400);
  }

  const user = await prisma.user.findUnique({
    where: { id: Number(userId) }
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const category = await prisma.category.findUnique({
    where: { id: Number(categoryId) }
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  const post = await prisma.post.create({
    data: {
      title: String(title),
      content: String(content),
      userId: Number(userId),
      categoryId: Number(categoryId)
    }
  });

  res.status(201).json({
    success: true,
    message: "Post created",
    data: post
  });
});