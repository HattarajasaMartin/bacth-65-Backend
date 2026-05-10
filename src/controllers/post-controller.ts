import { Request, Response } from "express";
import { posts } from "../models/post-model.js";

// GET ALL POSTS
export const getPosts = (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    total: posts.length,
    data: posts,
  });
};

// GET POST BY ID
export const getPost = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    res.status(404).json({ success: false, message: "Post tidak ditemukan." });
    return;
  }

  res.status(200).json({ success: true, data: post });
};

// CREATE POST
export const createPost = (req: Request, res: Response) => {
  const { title, content } = req.body;

  if (!title || !content) {
    res.status(400).json({ success: false, message: "Field 'title' dan 'content' wajib diisi." });
    return;
  }

  const newPost = {
    id: posts.length + 1,
    title,
    content,
  };

  posts.push(newPost);
  res.status(201).json({ success: true, message: "Post berhasil dibuat.", data: newPost });
};

// UPDATE POST
export const updatePost = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const { title, content } = req.body;

  const index = posts.findIndex((p) => p.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Post tidak ditemukan." });
    return;
  }

  posts[index] = { ...posts[index], title, content };
  res.status(200).json({ success: true, message: "Post berhasil diupdate.", data: posts[index] });
};

// DELETE POST
export const deletePost = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const index = posts.findIndex((p) => p.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Post tidak ditemukan." });
    return;
  }

  posts.splice(index, 1);
  res.status(200).json({ success: true, message: "Post berhasil dihapus." });
};