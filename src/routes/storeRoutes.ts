
import { Router } from "express";

import {
    getStore,
    editStore,
    uploadStoreQris
} from "../controllers/storeController";

import { verifyToken } from "../middlewares/authMiddleware";
import { verifyAdmin } from "../middlewares/adminMiddleware";
import upload from "../middlewares/uploadMiddleware";

const router = Router();

// Publik: melihat profil toko
router.get("/", getStore);

// Admin: mengubah profil toko
router.put("/", verifyToken, verifyAdmin, editStore);

// Admin: upload QRIS
router.post(
    "/qris",
    verifyToken,
    verifyAdmin,
    upload.single("image"),
    uploadStoreQris
);

export default router;
