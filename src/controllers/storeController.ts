
import { Request, Response } from "express";

import {
    getStoreProfile,
    updateStoreProfile,
    updateStoreQris
} from "../models/storeModel";

import {
    uploadImage,
    deleteImage
} from "../utils/cloudinaryUpload";

// GET PROFIL TOKO
export const getStore = async (req: Request, res: Response) => {
    try {
        const store = await getStoreProfile();

        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Profil toko belum tersedia!"
            });
        }

        return res.status(200).json({
            success: true,
            data: store
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil profil toko!"
        });
    }
};

// UPDATE PROFIL TOKO
export const editStore = async (req: Request, res: Response) => {
    try {
        const {
            store_name,
            description,
            address,
            phone,
            latitude,
            longitude,
            bank_name,
            bank_account_name,
            bank_account_number
        } = req.body;

        if (!store_name || !String(store_name).trim()) {
            return res.status(400).json({
                success: false,
                message: "Nama toko wajib diisi!"
            });
        }

        const store = await getStoreProfile();

        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Profil toko belum tersedia!"
            });
        }

        const result = await updateStoreProfile({
            store_name: String(store_name).trim(),
            description: description || "",
            address: address || "",
            phone: phone || "",
            latitude: latitude === "" || latitude == null
                ? null
                : Number(latitude),
            longitude: longitude === "" || longitude == null
                ? null
                : Number(longitude),
            bank_name: bank_name || "",
            bank_account_name: bank_account_name || "",
            bank_account_number: bank_account_number || ""
        });

        return res.status(200).json({
            success: true,
            message: "Profil toko berhasil diperbarui!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui profil toko!"
        });
    }
};

// UPLOAD GAMBAR QRIS
export const uploadStoreQris = async (
    req: Request,
    res: Response
) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Pilih gambar QRIS terlebih dahulu!"
            });
        }

        const store = await getStoreProfile();

        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Profil toko belum tersedia!"
            });
        }

        const uploaded = await uploadImage(
            req.file,
            "cake-po/qris"
        );

        if (store.qris_image_public_id) {
            try {
                await deleteImage(store.qris_image_public_id);
            } catch (error) {
                console.error("Gagal menghapus QRIS lama:", error);
            }
        }

        await updateStoreQris(
            uploaded.secure_url,
            uploaded.public_id
        );

        return res.status(200).json({
            success: true,
            message: "Gambar QRIS berhasil diunggah!",
            data: {
                qris_image_url: uploaded.secure_url,
                qris_image_public_id: uploaded.public_id
            }
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengunggah QRIS!"
        });
    }
};
