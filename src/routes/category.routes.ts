import express from "express";
import {
  getCategories,
  getCategoryById,
  createCategory
} from "../controllers/category.controller.js";

export const categoryRouter = express.Router();

categoryRouter.get("/categories", getCategories);
categoryRouter.get("/categories/:id", getCategoryById);
categoryRouter.post("/categories", createCategory);