import { Request, Response } from "express";
import { products } from "../models/product-model.js";

// GET ALL PRODUCTS
export const getProducts = (req: Request, res: Response) => {
  res.status(200).json({ success: true, total: products.length, data: products });
};

// GET PRODUCT BY ID
export const getProduct = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const product = products.find((p) => p.id === id);

  if (!product) {
    res.status(404).json({ success: false, message: "Product tidak ditemukan." });
    return;
  }

  res.status(200).json({ success: true, data: product });
};

// CREATE PRODUCT
export const createProduct = (req: Request, res: Response) => {
  const { name, price, stock } = req.body;

  if (!name || price === undefined || stock === undefined) {
    res.status(400).json({ success: false, message: "Field 'name', 'price', dan 'stock' wajib diisi." });
    return;
  }

  const newProduct = {
    id: products.length + 1,
    name,
    price: parseFloat(price),
    stock: parseInt(stock),
  };

  products.push(newProduct);
  res.status(201).json({ success: true, message: "Product berhasil dibuat.", data: newProduct });
};

// UPDATE PRODUCT
export const updateProduct = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const { name, price, stock } = req.body;

  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Product tidak ditemukan." });
    return;
  }

  products[index] = { ...products[index], name, price: parseFloat(price), stock: parseInt(stock) };
  res.status(200).json({ success: true, message: "Product berhasil diupdate.", data: products[index] });
};

// DELETE PRODUCT
export const deleteProduct = (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Product tidak ditemukan." });
    return;
  }

  products.splice(index, 1);
  res.status(200).json({ success: true, message: "Product berhasil dihapus." });
};