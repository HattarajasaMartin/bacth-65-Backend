import { Request, Response } from "express";
import { prisma } from "../connection/client.js";

export const getPosts = async (req: Request, res: Response) => {
  const posts = await prisma.post.findMany({
    include: { user: true },
  });

  res.json(posts);
};

export const createPost = async (req: Request, res: Response) => {
  const { title, content, userId } = req.body;

  const post = await prisma.post.create({
    data: {
      title,
      content,
      userId: parseInt(userId),
    },
  });

  res.json(post);
};