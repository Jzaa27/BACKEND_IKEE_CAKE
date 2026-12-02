
import { Router } from "express";

import {
    getCategories,
    addCategory,
    editCategory,
    removeCategory
} from "../controllers/categoryController";

import { verifyToken } from "../middlewares/authMiddleware";
import { verifyAdmin } from "../middlewares/adminMiddleware";

const router = Router();

// Bisa diakses semua user
router.get("/", getCategories);

// Khusus admin
router.post("/", verifyToken, verifyAdmin, addCategory);
router.put("/:id", verifyToken, verifyAdmin, editCategory);
router.delete("/:id", verifyToken, verifyAdmin, removeCategory);

export default router;
