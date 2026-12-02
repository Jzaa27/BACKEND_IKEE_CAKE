
import { Request, Response } from "express";

import {
    getAllSchedules,
    findScheduleById,
    findScheduleByDay,
    createSchedule,
    updateSchedule,
    deleteSchedule
} from "../models/scheduleModel";

// GET SEMUA JADWAL
export const getSchedules = async (req: Request, res: Response) => {
    try {
        const schedules = await getAllSchedules();

        return res.status(200).json({
            success: true,
            data: schedules
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil jadwal toko!"
        });
    }
};

// TAMBAH JADWAL
export const addSchedule = async (req: Request, res: Response) => {
    try {
        const {
            day_of_week,
            open_time,
            close_time,
            is_open,
            max_orders
        } = req.body;

        const day = Number(day_of_week);
        const maxOrders = Number(max_orders);
        const isOpen = Number(is_open);

        if (
            !Number.isInteger(day) ||
            day < 1 ||
            day > 7 ||
            !Number.isInteger(maxOrders) ||
            maxOrders < 0 ||
            ![0, 1].includes(isOpen)
        ) {
            return res.status(400).json({
                success: false,
                message: "Data jadwal tidak valid!"
            });
        }

        if (
            isOpen === 1 &&
            (!open_time || !close_time || open_time >= close_time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Jam buka dan tutup tidak valid!"
            });
        }

        const existing = await findScheduleByDay(day);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Jadwal untuk hari tersebut sudah tersedia!"
            });
        }

        await createSchedule({
            day_of_week: day,
            open_time: isOpen ? open_time : null,
            close_time: isOpen ? close_time : null,
            is_open: isOpen,
            max_orders: maxOrders
        });

        return res.status(201).json({
            success: true,
            message: "Jadwal berhasil ditambahkan!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan jadwal!"
        });
    }
};

// EDIT JADWAL
export const editSchedule = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID jadwal tidak valid!"
            });
        }

        const schedule = await findScheduleById(id);

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: "Jadwal tidak ditemukan!"
            });
        }

        const {
            open_time,
            close_time,
            is_open,
            max_orders
        } = req.body;

        const isOpen = Number(is_open);
        const maxOrders = Number(max_orders);

        if (
            ![0, 1].includes(isOpen) ||
            !Number.isInteger(maxOrders) ||
            maxOrders < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Data jadwal tidak valid!"
            });
        }

        if (
            isOpen === 1 &&
            (!open_time || !close_time || open_time >= close_time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Jam buka dan tutup tidak valid!"
            });
        }

        await updateSchedule(id, {
            open_time: isOpen ? open_time : null,
            close_time: isOpen ? close_time : null,
            is_open: isOpen,
            max_orders: maxOrders
        });

        return res.status(200).json({
            success: true,
            message: "Jadwal berhasil diperbarui!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui jadwal!"
        });
    }
};

// HAPUS JADWAL
export const removeSchedule = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID jadwal tidak valid!"
            });
        }

        const schedule = await findScheduleById(id);

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: "Jadwal tidak ditemukan!"
            });
        }

        await deleteSchedule(id);

        return res.status(200).json({
            success: true,
            message: "Jadwal berhasil dihapus!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal menghapus jadwal!"
        });
    }
};
