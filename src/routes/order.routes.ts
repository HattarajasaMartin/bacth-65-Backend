import express from "express";
import {
  createOrder,
  orderSummary,
  getOrderById
} from "../controllers/order.controller.js";

export const orderRouter = express.Router();

orderRouter.get("/orders/summary", orderSummary);
orderRouter.get("/orders/:id", getOrderById);
orderRouter.post("/orders", createOrder);