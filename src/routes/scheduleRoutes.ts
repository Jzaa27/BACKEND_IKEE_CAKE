
import { Router } from "express";

import {
    getSchedules,
    addSchedule,
    editSchedule,
    removeSchedule
} from "../controllers/scheduleController";

import { verifyToken } from "../middlewares/authMiddleware";
import { verifyAdmin } from "../middlewares/adminMiddleware";

const router = Router();

// Pelanggan dapat melihat jadwal
router.get("/", getSchedules);

// Khusus admin
router.post("/", verifyToken, verifyAdmin, addSchedule);
router.put("/:id", verifyToken, verifyAdmin, editSchedule);
router.delete("/:id", verifyToken, verifyAdmin, removeSchedule);

export default router;
