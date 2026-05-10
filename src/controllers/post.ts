import { Request, Response } from "express";
import { prisma } from "../connection/client.js";

// GET ALL POSTS
export const getPosts = async (req: Request, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      include: { user: true },
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch posts" });
  }
};

// GET POST BY ID
export const getPost = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);

    const post = await prisma.post.findUnique({
      where: { id },
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch post" });
  }
};

// CREATE POST
export const createPost = async (req: Request, res: Response) => {
  try {
    const { title, content, userId } = req.body;

    if (!title || !content || !userId) {
      res.status(400).json({ error: "Field 'title', 'content', dan 'userId' wajib diisi." });
      return;
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        userId: Number(userId),
      },
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: "failed to create post" });
  }
};

// UPDATE POST
export const updatePost = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const { title, content } = req.body;

    const post = await prisma.post.update({
      where: { id },
      data: { title, content },
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "failed to update post" });
  }
};

// DELETE POST
export const deletePost = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);

    await prisma.post.delete({
      where: { id },
    });

    res.json({ message: "Post deleted" });
  } catch (error) {
    res.status(500).json({ error: "failed to delete post" });
  }
};