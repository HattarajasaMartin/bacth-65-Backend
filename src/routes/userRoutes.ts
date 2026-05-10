import { Router } from "express";
import { getAllUsers, createUser, transferPoints } from "../controllers/userController";

const router = Router();

router.get("/users", getAllUsers);
router.post("/users", createUser);
router.post("/transfer-points", transferPoints);

export default router;