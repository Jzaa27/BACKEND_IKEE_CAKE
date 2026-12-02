
import { Request, Response } from "express";

import {
    createOrderFromCart,
    getOrdersByUserId,
    getOrderDetail,
    getAllOrders,
    updateOrderStatus,
    OrderError,
    getOrderStatusHistory,
    cancelOrderByUser,
    getAdminOrderDetail
} from "../models/orderModel";

// CHECKOUT
export const checkout = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user.id;

        const {
            pickup_at,
            notes,
            payment_method
        } = req.body;

        if (!pickup_at || !payment_method) {
            return res.status(400).json({
                success: false,
                message: "Tanggal pengambilan dan metode pembayaran wajib diisi!"
            });
        }

        // Validasi format tanggal
        const pickupAt = String(pickup_at);

        if (
            !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(pickupAt) ||
            Number.isNaN(
                Date.parse(pickupAt.replace(" ", "T") + "+07:00")
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Format tanggal pengambilan tidak valid!"
            });
        }

        // Memastikan tanggal belum lewat
        const pickupDate = new Date(
            pickupAt.replace(" ", "T") + "+07:00"
        );

        if (pickupDate.getTime() <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Tanggal pengambilan harus di masa depan!"
            });
        }

        // Validasi metode pembayaran
        const allowedMethods = [
            "bank_transfer",
            "qris",
            "cod"
        ];

        if (!allowedMethods.includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: "Metode pembayaran tidak valid!"
            });
        }

        const order = await createOrderFromCart(
            userId,
            pickupAt,
            notes || "",
            payment_method
        );

        return res.status(201).json({
            success: true,
            message: "Pesanan berhasil dibuat!",
            data: order
        });

    } catch (error) {
        console.error(error);

        if (error instanceof OrderError) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat membuat pesanan!"
        });
    }
};


// GET RIWAYAT PESANAN
export const getMyOrders = async (
    req: Request,
    res: Response
) => {
    try {
        const userId = res.locals.user.id;

        const orders = await getOrdersByUserId(userId);

        return res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil riwayat pesanan!"
        });
    }
};

// GET DETAIL PESANAN
export const getMyOrderDetail = async (
    req: Request,
    res: Response
) => {
    try {
        const userId = res.locals.user.id;
        const orderId = Number(req.params.id);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        const order = await getOrderDetail(orderId, userId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Pesanan tidak ditemukan!"
            });
        }

        return res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail pesanan!"
        });
    }
};


export const getAdminOrders = async (
    req: Request,
    res: Response
) => {
    try {
        const orders = await getAllOrders();

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil semua pesanan!",
            data: orders
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data pesanan!"
        });
    }
};

export const editOrderStatus = async (
    req: Request,
    res: Response
) => {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body;

        const validStatuses = [
            "processing",
            "preparing",
            "ready",
            "completed",
            "cancelled"
        ];

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status pesanan tidak valid!"
            });
        }

        const result = await updateOrderStatus(orderId, status);

        if (result === "not_found") {
            return res.status(404).json({
                success: false,
                message: "Pesanan tidak ditemukan!"
            });
        }

        if (result === "invalid_transition") {
            return res.status(400).json({
                success: false,
                message: "Perubahan status pesanan tidak diperbolehkan!"
            });
        }

        if (result === "unpaid") {
            return res.status(400).json({
                success: false,
                message: "Pesanan belum dibayar!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Status pesanan berhasil diperbarui!"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui status pesanan!"
        });
    }
};


export const getOrderHistory = async (
    req: Request,
    res: Response
) => {
    try {
        const orderId = Number(req.params.id);
        const user = res.locals.user;

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        // Admin boleh melihat riwayat semua pesanan.
        // User hanya boleh melihat riwayat pesanannya sendiri.
        const userId = user.role === "admin"
            ? null
            : Number(user.id);

        const history = await getOrderStatusHistory(
            orderId,
            userId
        );

        if (history.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Riwayat pesanan tidak ditemukan!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil riwayat pesanan!",
            data: history
        });

    } catch (error) {
        console.error("Gagal mengambil riwayat:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil riwayat pesanan!"
        });
    }
};


export const cancelMyOrder = async (
    req: Request,
    res: Response
) => {
    try {
        const orderId = Number(req.params.id);
        const userId = Number(res.locals.user.id);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        const result = await cancelOrderByUser(
            orderId,
            userId
        );

        if (result === "not_found") {
            return res.status(404).json({
                success: false,
                message: "Pesanan tidak ditemukan!"
            });
        }

        if (result === "cannot_cancel") {
            return res.status(400).json({
                success: false,
                message: "Pesanan tidak dapat dibatalkan karena sudah diproses!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Pesanan berhasil dibatalkan dan stok telah dikembalikan!"
        });

    } catch (error) {
        console.error("Gagal membatalkan pesanan:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat membatalkan pesanan!"
        });
    }
};


// ADMIN MELIHAT DETAIL SATU PESANAN
export const getAdminOrderDetailController = async (
    req: Request,
    res: Response
) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID pesanan tidak valid!"
            });
        }

        const order = await getAdminOrderDetail(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Pesanan tidak ditemukan!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Berhasil mengambil detail pesanan!",
            data: order
        });

    } catch (error) {
        console.error("Gagal mengambil detail pesanan:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail pesanan!"
        });
    }
};
