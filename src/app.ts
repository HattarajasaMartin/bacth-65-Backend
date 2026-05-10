import express from "express";
import postRoutes from "./routers/post-routes.js";
import productRoutes from "./routers/product-routes.js";
import orderRoutes from "./routers/order-routes.js";

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1", postRoutes);
app.use("/api/v1", productRoutes);
app.use("/api/v1", orderRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});