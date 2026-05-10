import express, { Application, Request, Response } from "express";
import { errorHandler } from "./middleware/errorHandler";
import supplierStockRoutes from "./routes/supplierStock";
import userRoutes from "./routes/userRoutes";

const app: Application = express();
const PORT: number = parseInt(process.env.PORT || "3000", 10);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", supplierStockRoutes);
app.use("/api", userRoutes);

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Day 4 - Prisma Transaction & Middleware API (TypeScript)" });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} tidak ditemukan.` });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});

export default app;