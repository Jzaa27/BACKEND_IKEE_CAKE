
import { Router } from "express";

import {
    getMyProfile,
    editMyProfile,
    editMyPassword,
    uploadMyProfileImage,
    removeMyProfileImage
} from "../controllers/profileController";

import { verifyToken } from "../middlewares/authMiddleware";
import upload from "../middlewares/uploadMiddleware";

const router = Router();

router.use(verifyToken);

// MELIHAT PROFIL
router.get("/", getMyProfile);

// MENGUBAH PROFIL
router.put("/", editMyProfile);

// MENGUBAH PASSWORD
router.put("/password", editMyPassword);

// UPLOAD FOTO PROFIL
router.post(
    "/image",
    upload.single("image"),
    uploadMyProfileImage
);

// HAPUS FOTO PROFIL
router.delete("/image", removeMyProfileImage);

export default router;
