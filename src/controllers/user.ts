import { Request, Response } from "express";
import { prisma } from "../connection/client.js";

// GET ALL USERS
export const getUsers = async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    include: { posts: true },
  });

  res.json(users);
};

// GET USER BY ID
export const getUser = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);

  const user = await prisma.user.findUnique({
    where: { id },
    include: { posts: true },
  });

  res.json(user);
};

// CREATE USER
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      res.status(400).json({ error: "Field 'name' dan 'email' wajib diisi." });
      return;
    }

    const user = await prisma.user.create({
      data: { name, email },
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "failed to create user" });
  }
};

// UPDATE USER
export const updateUser = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const { name, email } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { name, email },
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "failed to update user" });
  }
};

// DELETE USER
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);

    await prisma.user.delete({
      where: { id },
    });

    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ error: "failed to delete user" });
  }
};  