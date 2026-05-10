import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";
import { AppError } from "../utils/app-error.js";
import { catchAsync } from "../utils/catch-async.js";

export const transferPoints = catchAsync(async (req: Request, res: Response) => {
  const { senderId, receiverId, amount } = req.body;

  if (!senderId || !receiverId || !amount) {
    throw new AppError("senderId, receiverId, amount required", 400);
  }

  if (Number(amount) <= 0) {
    throw new AppError("Amount must be greater than 0", 400);
  }

  const result = await prisma.$transaction(async (tx) => {
    const sender = await tx.user.findUnique({
      where: { id: Number(senderId) }
    });

    if (!sender) {
      throw new AppError("Sender not found", 404);
    }

    const receiver = await tx.user.findUnique({
      where: { id: Number(receiverId) }
    });

    if (!receiver) {
      throw new AppError("Receiver not found", 404);
    }

    if (sender.points < Number(amount)) {
      throw new AppError("Points not enough", 400);
    }

    await tx.user.update({
      where: { id: sender.id },
      data: {
        points: sender.points - Number(amount)
      }
    });

    await tx.user.update({
      where: { id: receiver.id },
      data: {
        points: receiver.points + Number(amount)
      }
    });

    return {
      senderId: sender.id,
      receiverId: receiver.id,
      amount: Number(amount)
    };
  });

  res.json({
    success: true,
    message: "Transfer success",
    data: result
  });
});