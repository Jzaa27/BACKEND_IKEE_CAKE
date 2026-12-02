
import { Router } from "express";

import {
    getAdminOrders,
    editOrderStatus,
    getAdminOrderDetailController
} from "../controllers/orderController";

import { verifyAdmin } from "../middlewares/adminMiddleware";

import { getOrderHistory } from "../controllers/orderController";

import { cancelMyOrder } from "../controllers/orderController";

import {
    checkout,
    getMyOrders,
    getMyOrderDetail
} from "../controllers/orderController";

import { verifyToken } from "../middlewares/authMiddleware";

const router = Router();

router.use(verifyToken);

// CHECKOUT
router.post("/checkout", checkout);

// RIWAYAT PESANAN
router.get("/my-orders", getMyOrders);

// DETAIL PESANAN
router.get("/my-orders/:id", getMyOrderDetail);

// ADMIN MELIHAT SEMUA PESANAN
router.get(
    "/admin",
    verifyAdmin,
    getAdminOrders
);

// ADMIN MENGUBAH STATUS PESANAN
router.patch(
    "/admin/:id/status",
    verifyAdmin,
    editOrderStatus
);

// MELIHAT RIWAYAT PERUBAHAN STATUS
router.get(
    "/:id/history",
    getOrderHistory
);

// USER MEMBATALKAN PESANAN
router.patch(
    "/:id/cancel",
    cancelMyOrder
);

// ADMIN MELIHAT DETAIL PESANAN
router.get(
    "/admin/:id",
    verifyAdmin,
    getAdminOrderDetailController
);

export default router;
