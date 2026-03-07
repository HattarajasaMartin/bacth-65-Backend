import express from "express";
import productRoutes from "./routes/product.js";
import userRoutes from "./routes/user.js";
import postRoutes from "./routes/post.js";

const app = express();
const port = 3000;

app.use(express.json());

// routes
app.use("/api/v1", productRoutes);
app.use("/api/v1", userRoutes);
app.use("/api/v1", postRoutes);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});