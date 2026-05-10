import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js ";

export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    include: {
      orders: true
    },
    orderBy: {
      id: "asc"
    }
  });

  res.json({
    success: true,
    message: "Users list",
    data: users
  });
});

export const getUserById = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      orders: true
    }
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({
    success: true,
    message: "User detail",
    data: user
  });
});

export const createUser = catchAsync(async (req: Request, res: Response) => {
  const { name, email, points } = req.body;

  if (!name || !email) {
    throw new AppError("name and email are required", 400);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: String(email) }
  });

  if (existingUser) {
    throw new AppError("Email already exists", 400);
  }

  const user = await prisma.user.create({
    data: {
      name: String(name),
      email: String(email),
      points: points !== undefined ? Number(points) : 0
    }
  });

  res.status(201).json({
    success: true,
    message: "User created",
    data: user
  });
});

export const updateUser = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, email, points } = req.body;

  const existingUser = await prisma.user.findUnique({
    where: { id }
  });

  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  const user = await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      points
    }
  });

  res.json({
    success: true,
    message: "User updated",
    data: user
  });
});

export const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const existingUser = await prisma.user.findUnique({
    where: { id }
  });

  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  await prisma.user.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: "User deleted"
  });
});