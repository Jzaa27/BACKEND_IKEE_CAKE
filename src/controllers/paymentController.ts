
import { Request, Response } from "express";
import {
    findPaymentByOrderAndUser,
    updatePaymentProof,
    getAllPayments,
    verifyPayment
} from "../models/paymentModel";

import { uploadImage, deleteImage } from "../utils/cloudinaryUpload";



export const uploadPaymentProof = async (
    req: Request,
    res: Response
) => {
    try {
        const orderId = Number(req.params.orderId);
        const userId = Number(res.locals.user.id);

        // VALIDASI ID
        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        // VALIDASI FILE
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Silakan pilih foto bukti pembayaran!"
            });
        }

        // CARI PEMBAYARAN
        const payment = await findPaymentByOrderAndUser(
            orderId,
            userId
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Pembayaran tidak ditemukan!"
            });
        }

        // COD TIDAK MEMERLUKAN BUKTI TRANSFER
        if (
            payment.payment_method !== "bank_transfer" &&
            payment.payment_method !== "qris"
        ) {
            return res.status(400).json({
                success: false,
                message: "Metode pembayaran ini tidak memerlukan bukti transfer!"
            });
        }

        // CEK STATUS PEMBAYARAN
        if (
            payment.payment_status !== "pending" &&
            payment.payment_status !== "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: "Bukti pembayaran tidak dapat diunggah pada status ini!"
            });
        }

        // UPLOAD KE CLOUDINARY
        const result = await uploadImage(
            req.file,
            "cake-po/payment-proofs"
        );

        try {
            const affectedRows = await updatePaymentProof(
                orderId,
                result.secure_url,
                result.public_id
            );

            if (affectedRows === 0) {
                await deleteImage(result.public_id);

                return res.status(400).json({
                    success: false,
                    message: "Pembayaran sudah berubah. Silakan periksa kembali!"
                });
            }

            // HAPUS FOTO LAMA JIKA ADA
            if (payment.payment_proof_public_id) {
                try {
                    await deleteImage(
                        payment.payment_proof_public_id
                    );
                } catch (error) {
                    console.error("Gagal menghapus foto lama:", error);
                }
            }

            return res.status(200).json({
                success: true,
                message: "Bukti pembayaran berhasil diunggah dan menunggu verifikasi admin!",
                data: {
                    order_id: orderId,
                    payment_status: "waiting_verification",
                    payment_proof_url: result.secure_url
                }
            });

        } catch (error) {
            // HAPUS FOTO BARU JIKA DATABASE GAGAL
            await deleteImage(result.public_id);
            throw error;
        }

    } catch (error) {
        console.error("Upload bukti pembayaran gagal:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat mengunggah bukti pembayaran!"
        });
    }
};


// ADMIN MELIHAT SEMUA PEMBAYARAN
export const getPayments = async (
    req: Request,
    res: Response
) => {
    try {
        const payments = await getAllPayments();

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil data pembayaran!",
            data: payments
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data pembayaran!"
        });
    }
};

// ADMIN MENERIMA ATAU MENOLAK PEMBAYARAN
export const verifyPaymentController = async (
    req: Request,
    res: Response
) => {
    try {
        const orderId = Number(req.params.orderId);
        const { status } = req.body;

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        if (status !== "paid" && status !== "rejected") {
            return res.status(400).json({
                success: false,
                message: "Status harus paid atau rejected!"
            });
        }

        const result = await verifyPayment(orderId, status);

        if (!result) {
            return res.status(400).json({
                success: false,
                message: "Pembayaran tidak ditemukan atau belum menunggu verifikasi!"
            });
        }

        return res.status(200).json({
            success: true,
            message: status === "paid"
                ? "Pembayaran berhasil diterima!"
                : "Pembayaran berhasil ditolak!"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal memverifikasi pembayaran!"
        });
    }
};
