import { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/app-error.ts";

export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(400).json({
        success: false,
        message: "Duplicate value on unique field"
      });
    }

    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Requested data not found"
      });
    }
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err?.message || err
  });
};