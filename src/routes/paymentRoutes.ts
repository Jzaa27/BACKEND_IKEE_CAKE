
import { Router } from "express";

import {
    uploadPaymentProof,
    getPayments,
    verifyPaymentController
} from "../controllers/paymentController";

import { verifyToken } from "../middlewares/authMiddleware";
import { verifyAdmin } from "../middlewares/adminMiddleware";
import upload from "../middlewares/uploadMiddleware";

const router = Router();

router.use(verifyToken);

// USER UPLOAD BUKTI PEMBAYARAN
router.post(
    "/:orderId/proof",
    upload.single("image"),
    uploadPaymentProof
);

// ADMIN MELIHAT SEMUA PEMBAYARAN
router.get(
    "/admin",
    verifyAdmin,
    getPayments
);

// ADMIN VERIFIKASI PEMBAYARAN
router.patch(
    "/:orderId/verify",
    verifyAdmin,
    verifyPaymentController
);

export default router;
