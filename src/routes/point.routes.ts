import express from "express";
import { transferPoints } from "../controllers/point.controller.js";

export const pointRouter = express.Router();

pointRouter.post("/transfer-points", transferPoints);