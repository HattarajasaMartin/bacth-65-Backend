import { Request, Response } from "express";
import { prisma } from "../prisma/client.js";

// ORDER SUMMARY
export const orderSummary = async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 5;
    const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
    const skip = (page - 1) * limit;

    const grouped = await prisma.order.groupBy({
      by: ["userId"],
      _count: { id: true },
      _sum: { quantity: true },
      orderBy: { userId: "asc" },
      take: limit,
      skip
    });

    const userIds = grouped.map((g) => g.userId);

    const users = await prisma.user.findMany({
      where: {
        id: { in: userIds }
      }
    });

    const result = grouped.map((g) => {
      const user = users.find((u) => u.id === g.userId);

      return {
        userId: g.userId,
        userName: user?.name || null,
        totalOrders: g._count.id,
        totalItems: g._sum.quantity
      };
    });

    res.json({
      message: "Order summary per user",
      page,
      limit,
      data: result
    });
  } catch (error) {
    res.status(500).json({ error });
  }
};

// GET ORDER BY ID
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: true,
        product: true
      }
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.json({
      message: "Order detail",
      data: order
    });
  } catch (error) {
    res.status(500).json({ error });
  }
};

// CREATE ORDER
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || quantity === undefined) {
      return res.status(400).json({
        message: "userId, productId, quantity wajib"
      });
    }

    const product = await prisma.product.findUnique({
      where: { id: Number(productId) }
    });

    if (!product) {
      return res.status(404).json({
        message: "Product tidak ditemukan"
      });
    }

    if (product.stock < Number(quantity)) {
      return res.status(400).json({
        message: "Stock tidak cukup"
      });
    }

    const order = await prisma.order.create({
      data: {
        userId: Number(userId),
        productId: Number(productId),
        quantity: Number(quantity)
      }
    });

    await prisma.product.update({
      where: { id: product.id },
      data: {
        stock: product.stock - Number(quantity)
      }
    });

    res.status(201).json({
      message: "Order berhasil dibuat",
      data: order
    });
  } catch (error) {
    res.status(500).json({ error });
  }
};