import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js";

export const getCommentsByPost = catchAsync(async (req: Request, res: Response) => {
  const postId = Number(req.params.id);
  const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 5;
  const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
  const skip = (page - 1) * limit;

  const post = await prisma.post.findUnique({
    where: { id: postId }
  });

  if (!post) {
    throw new AppError("Post not found", 404);
  }

  const [total, comments] = await Promise.all([
    prisma.comment.count({
      where: { postId }
    }),
    prisma.comment.findMany({
      where: { postId },
      include: {
        user: true
      },
      orderBy: {
        id: "asc"
      },
      take: limit,
      skip
    })
  ]);

  res.json({
    success: true,
    message: "Comments list by post",
    postId,
    page,
    limit,
    total,
    data: comments
  });
});

export const createComment = catchAsync(async (req: Request, res: Response) => {
  const { content, postId, userId } = req.body;

  if (!content || !postId || !userId) {
    throw new AppError("content, postId, userId are required", 400);
  }

  const post = await prisma.post.findUnique({
    where: { id: Number(postId) }
  });

  if (!post) {
    throw new AppError("Post not found", 404);
  }

  const user = await prisma.user.findUnique({
    where: { id: Number(userId) }
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const comment = await prisma.comment.create({
    data: {
      content: String(content),
      postId: Number(postId),
      userId: Number(userId)
    }
  });

  res.status(201).json({
    success: true,
    message: "Comment created",
    data: comment
  });
});

export const commentSummary = catchAsync(async (req: Request, res: Response) => {
  const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 5;
  const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
  const minComments =
    Number(req.query.minComments) > 0 ? Number(req.query.minComments) : 0;

  const grouped = await prisma.comment.groupBy({
    by: ["postId"],
    _count: {
      id: true
    },
    having: {
      id: {
        _count: {
          gte: minComments
        }
      }
    },
    orderBy: {
      postId: "asc"
    }
  });

  const totalGroups = grouped.length;
  const start = (page - 1) * limit;
  const paginatedGrouped = grouped.slice(start, start + limit);

  const postIds = paginatedGrouped.map((item) => item.postId);

  const posts = await prisma.post.findMany({
    where: {
      id: { in: postIds }
    },
    include: {
      category: true,
      user: true
    }
  });

  const result = paginatedGrouped.map((item) => {
    const post = posts.find((p) => p.id === item.postId);

    return {
      postId: item.postId,
      postTitle: post?.title || null,
      categoryName: post?.category?.name || null,
      authorName: post?.user?.name || null,
      totalComments: item._count.id
    };
  });

  res.json({
    success: true,
    message: "Comment summary per post",
    page,
    limit,
    total: totalGroups,
    minComments,
    data: result
  });
});