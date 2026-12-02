
import { Router } from "express";

import {
    getCart,
    addToCart,
    editCartItem,
    removeCartItem,
    removeAllCartItems
} from "../controllers/cartController";

import { verifyToken } from "../middlewares/authMiddleware";

const router = Router();

// Semua route keranjang wajib login
router.use(verifyToken);

// Melihat keranjang
router.get("/", getCart);

// Menambahkan produk
router.post("/items", addToCart);

// Mengubah jumlah produk
router.put("/items/:itemId", editCartItem);

// Menghapus satu produk
router.delete("/items/:itemId", removeCartItem);

// Mengosongkan keranjang
router.delete("/", removeAllCartItems);

export default router;
