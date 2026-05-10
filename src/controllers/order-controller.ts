import { Request, Response } from "express";
import { orders } from "../models/order-model.js";
import { products } from "../models/product-model.js";

// GET ALL ORDERS
export const getOrders = (req: Request, res: Response) => {
  const ordersWithProduct = orders.map((order) => ({
    ...order,
    product: products.find((p) => p.id === order.productId),
  }));

  res.status(200).json({ success: true, total: orders.length, data: ordersWithProduct });
};

// GET ORDER BY ID
export const getOrder = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const order = orders.find((o) => o.id === id);

  if (!order) {
    res.status(404).json({ success: false, message: "Order tidak ditemukan." });
    return;
  }

  const product = products.find((p) => p.id === order.productId);
  res.status(200).json({ success: true, data: { ...order, product } });
};

// CREATE ORDER
export const createOrder = (req: Request, res: Response) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity) {
    res.status(400).json({ success: false, message: "Field 'productId' dan 'quantity' wajib diisi." });
    return;
  }

  const product = products.find((p) => p.id === Number(productId));
  if (!product) {
    res.status(404).json({ success: false, message: "Product tidak ditemukan." });
    return;
  }

  const newOrder = {
    id: orders.length + 1,
    productId: Number(productId),
    quantity: Number(quantity),
  };

  orders.push(newOrder);
  res.status(201).json({ success: true, message: "Order berhasil dibuat.", data: { ...newOrder, product } });
};

// UPDATE ORDER
export const updateOrder = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const { productId, quantity } = req.body;

  const index = orders.findIndex((o) => o.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Order tidak ditemukan." });
    return;
  }

  orders[index] = { ...orders[index], productId: Number(productId), quantity: Number(quantity) };
  res.status(200).json({ success: true, message: "Order berhasil diupdate.", data: orders[index] });
};

// DELETE ORDER
export const deleteOrder = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const index = orders.findIndex((o) => o.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Order tidak ditemukan." });
    return;
  }

  orders.splice(index, 1);
  res.status(200).json({ success: true, message: "Order berhasil dihapus." });
};