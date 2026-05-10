import { Request, Response } from "express";
import { prisma } from "../connection/client.js";

// GET ALL POSTS
export const getPosts = async (req: Request, res: Response) => {
  const posts = await prisma.post.findMany({
    include: { user: true },
  });

  res.json(posts);
};

// GET POST BY ID
export const getPost = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  const post = await prisma.post.findUnique({
    where: { id },
  });

  res.json(post);
};

// CREATE POST
export const createPost = async (req: Request, res: Response) => {
  try {
    const { title, content, userId } = req.body;

    const post = await prisma.post.create({
      data: {
        title,
        content,
        userId: Number(userId),
      },
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "failed to create post" });
  }
};

// UPDATE POST
export const updatePost = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { title, content } = req.body;

  const post = await prisma.post.update({
    where: { id },
    data: { title, content },
  });

  res.json(post);
};

// DELETE POST
export const deletePost = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  await prisma.post.delete({
    where: { id },
  });

  res.json({ message: "Post deleted" });
};