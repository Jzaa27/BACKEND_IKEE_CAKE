import { Request, Response } from "express";

import {
  getProfileById,
  findEmail,
  updateProfile,
  updateProfilePassword,
  updateProfileImage,
  deleteProfileImage,
} from "../models/profileModel";

import { uploadImage, deleteImage } from "../utils/cloudinaryUpload";

// MELIHAT PROFIL
export const getMyProfile = async (req: Request, res: Response) => {
  try {
    const userId = Number(res.locals.user.id);

    const profile = await getProfileById(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profil tidak ditemukan!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Berhasil mengambil profil!",
      data: profile,
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil profil!",
    });
  }
};

// MENGUBAH PROFIL
export const editMyProfile = async (req: Request, res: Response) => {
  try {
    const userId = Number(res.locals.user.id);
    const { username, email } = req.body;

    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      !username.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Username dan email wajib diisi!",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Format email tidak valid!",
      });
    }

    const emailExists = await findEmail(email.trim(), userId);

    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: "Email sudah digunakan!",
      });
    }

    await updateProfile(userId, username.trim(), email.trim());

    return res.status(200).json({
      success: true,
      message: "Profil berhasil diperbarui!",
    });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui profil!",
    });
  }
};

// MENGUBAH PASSWORD
export const editMyPassword = async (req: Request, res: Response) => {
  try {
    const userId = Number(res.locals.user.id);
    const { current_password, new_password } = req.body;

    const profile = await getProfileById(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan!",
      });
    }

    if (profile.password !== current_password) {
      return res.status(400).json({
        success: false,
        message: "Password lama tidak sesuai!",
      });
    }

    if (typeof new_password !== "string" || new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password baru minimal 6 karakter!",
      });
    }

    await updateProfilePassword(userId, new_password);

    return res.status(200).json({
      success: true,
      message: "Password berhasil diperbarui!",
    });
  } catch (error) {
    console.error("UPDATE PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui password!",
    });
  }
};

// UPLOAD FOTO PROFIL
export const uploadMyProfileImage = async (req: Request, res: Response) => {
  try {
    const userId = Number(res.locals.user.id);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Pilih foto profil terlebih dahulu!",
      });
    }

    const profile = await getProfileById(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan!",
      });
    }

    const result = await uploadImage(req.file, "cake-po/profiles");

    try {
      await updateProfileImage(userId, result.secure_url, result.public_id);
    } catch (error) {
      await deleteImage(result.public_id);
      throw error;
    }

    // HAPUS FOTO PROFIL LAMA
    if (profile.profile_image_public_id) {
      try {
        await deleteImage(profile.profile_image_public_id);
      } catch (error) {
        console.error("Gagal menghapus foto lama:", error);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Foto profil berhasil diperbarui!",
      data: {
        profile_image_url: result.secure_url,
      },
    });
  } catch (error) {
    console.error("UPLOAD PROFILE IMAGE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengunggah foto profil!",
    });
  }
};

// HAPUS FOTO PROFIL
export const removeMyProfileImage = async (req: Request, res: Response) => {
  try {
    const userId = Number(res.locals.user.id);

    const profile = await getProfileById(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan!",
      });
    }

    if (!profile.profile_image_public_id) {
      return res.status(400).json({
        success: false,
        message: "User belum memiliki foto profil!",
      });
    }

    await deleteProfileImage(userId);

    try {
      await deleteImage(profile.profile_image_public_id);
    } catch (error) {
      console.error("Gagal menghapus foto di Cloudinary:", error);
    }

    return res.status(200).json({
      success: true,
      message: "Foto profil berhasil dihapus!",
    });
  } catch (error) {
    console.error("DELETE PROFILE IMAGE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus foto profil!",
    });
  }
};
