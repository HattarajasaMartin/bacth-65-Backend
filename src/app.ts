import express from "express";
import { userRouter } from "./routes/user.routes.ts";
import { productRouter } from "./routes/product.routes.ts";
import { orderRouter } from "./routes/order.routes.ts";
import { pointRouter } from "./routes/point.routes.ts";
import { categoryRouter } from "./routes/category.routes.ts";
import { postRouter } from "./routes/post.routes.ts";
import { supplierRouter } from "./routes/supplier.routes.ts";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.ts";
import { errorMiddleware } from "./middlewares/error.middleware.ts";

const app = express();

app.use(express.json());

app.use("/api", userRouter);
app.use("/api", productRouter);
app.use("/api", orderRouter);
app.use("/api", pointRouter);
app.use("/api", categoryRouter);
app.use("/api", postRouter);
app.use("/api", supplierRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;