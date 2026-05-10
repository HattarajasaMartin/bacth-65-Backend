import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getAllUsers = async (
  req: Request, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const users = await prisma.user.findMany();
    res.status(200).json({ success: true, total: users.length, data: users });
  } catch (error) { next(error); }
};

export const createUser = async (
  req: Request, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const { name, email, points } = req.body;
    if (!name || !email) {
      res.status(400).json({ success: false, message: "Field 'name' dan 'email' wajib diisi." });
      return;
    }
    const user = await prisma.user.create({
      data: { name, email, points: points ?? 0 }
    });
    res.status(201).json({ success: true, message: "User berhasil dibuat.", data: user });
  } catch (error) { next(error); }
};

export const transferPoints = async (
  req: Request, res: Response, next: NextFunction
): Promise<void> => {
  try {
    const { senderId, receiverId, amount } = req.body;

    // Validasi field
    if (!senderId || !receiverId || amount === undefined) {
      res.status(400).json({ success: false, message: "Field 'senderId', 'receiverId', dan 'amount' wajib diisi." });
      return;
    }

    // Validasi amount harus lebih dari 0
    if (amount <= 0) {
      res.status(400).json({ success: false, message: "Jumlah poin yang ditransfer harus lebih dari 0." });
      return;
    }

    // Cek sender ada
    const sender = await prisma.user.findUnique({ where: { id: senderId } });
    if (!sender) {
      res.status(404).json({ success: false, message: `User pengirim dengan ID ${senderId} tidak ditemukan.` });
      return;
    }

    // Cek receiver ada
    const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) {
      res.status(404).json({ success: false, message: `User penerima dengan ID ${receiverId} tidak ditemukan.` });
      return;
    }

    // Validasi poin cukup
    if (sender.points < amount) {
      res.status(400).json({ success: false, message: `Poin tidak mencukupi. Poin sender: ${sender.points}, dibutuhkan: ${amount}.` });
      return;
    }

    // Prisma Transaction - kurangi sender, tambah receiver dalam satu transaksi
    const [updatedSender, updatedReceiver] = await prisma.$transaction([
      prisma.user.update({
        where: { id: senderId },
        data: { points: { decrement: amount } }
      }),
      prisma.user.update({
        where: { id: receiverId },
        data: { points: { increment: amount } }
      })
    ]);

    res.status(200).json({
      success: true,
      message: `Berhasil transfer ${amount} poin dari ${sender.name} ke ${receiver.name}.`,
      data: { sender: updatedSender, receiver: updatedReceiver }
    });
  } catch (error) { next(error); }
};