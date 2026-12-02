
import { Router } from "express";
import upload from "../middlewares/uploadMiddleware";
import { uploadProductImage } from "../controllers/productController";

import {
    getProducts,
    getAvailableProducts,
    getProductDetail,
    addProduct,
    editProduct,
    removeProduct,
    restoreProduct
} from "../controllers/productController";

import { verifyToken } from "../middlewares/authMiddleware";
import { verifyAdmin } from "../middlewares/adminMiddleware";

const router = Router();

// Produk untuk pelanggan
router.get("/", getAvailableProducts);
router.get("/all", verifyToken, verifyAdmin, getProducts);
router.get("/:id", getProductDetail);

// Khusus admin
router.post("/", verifyToken, verifyAdmin, addProduct);
router.put("/:id", verifyToken, verifyAdmin, editProduct);
router.patch("/:id/deactivate", verifyToken, verifyAdmin, removeProduct);
router.patch("/:id/activate", verifyToken, verifyAdmin, restoreProduct);

router.post(
    "/:id/image",
    verifyToken,
    verifyAdmin,
    upload.single("image"),
    uploadProductImage
);

export default router;
