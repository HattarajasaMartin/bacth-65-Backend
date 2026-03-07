import { Request, Response } from "express";
import { prisma } from "../connection/client.js";

export const getProduct = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);

    const product = await prisma.product.findUnique({
      where: { id },
    });

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch data" });
  }
};



export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch data" });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, price } = req.body as { name: string; price: string };

    const product = await prisma.product.create({
      data: {
        name,
        price: parseFloat(price),
      },
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: "failed to create product" });
  }
};


export const updateProduct = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const { name, price } = req.body;

  const product = await prisma.product.update({
    where: { id },
    data: { name, price: parseFloat(price) },
  });

  res.json(product);
};

export const deleteProduct = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);

  await prisma.product.delete({
    where: { id },
  });

  res.json({ message: "Product deleted" });
};