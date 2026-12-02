
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";

export interface Schedule extends RowDataPacket {
    id: number;
    store_id: number;
    day_of_week: number;
    open_time: string | null;
    close_time: string | null;
    is_open: number;
    max_orders: number;
}

// MENGAMBIL SEMUA JADWAL
export const getAllSchedules = async () => {
    const [rows] = await db.execute<Schedule[]>(
        `SELECT * FROM store_schedules
         WHERE store_id = 1
         ORDER BY day_of_week ASC`
    );

    return rows;
};

// MENGAMBIL JADWAL BERDASARKAN ID
export const findScheduleById = async (id: number) => {
    const [rows] = await db.execute<Schedule[]>(
        `SELECT * FROM store_schedules
         WHERE id = ? AND store_id = 1`,
        [id]
    );

    return rows[0];
};

// MENGAMBIL JADWAL BERDASARKAN HARI
export const findScheduleByDay = async (day: number) => {
    const [rows] = await db.execute<Schedule[]>(
        `SELECT * FROM store_schedules
         WHERE day_of_week = ? AND store_id = 1`,
        [day]
    );

    return rows[0];
};

// MENAMBAHKAN JADWAL
export const createSchedule = async (data: {
    day_of_week: number;
    open_time: string | null;
    close_time: string | null;
    is_open: number;
    max_orders: number;
}) => {
    const [result] = await db.execute<ResultSetHeader>(
        `INSERT INTO store_schedules
        (store_id, day_of_week, open_time, close_time, is_open, max_orders)
        VALUES (1, ?, ?, ?, ?, ?)`,
        [
            data.day_of_week,
            data.open_time,
            data.close_time,
            data.is_open,
            data.max_orders
        ]
    );

    return result;
};

// MEMPERBARUI JADWAL
export const updateSchedule = async (
    id: number,
    data: {
        open_time: string | null;
        close_time: string | null;
        is_open: number;
        max_orders: number;
    }
) => {
    const [result] = await db.execute<ResultSetHeader>(
        `UPDATE store_schedules SET
            open_time = ?,
            close_time = ?,
            is_open = ?,
            max_orders = ?
        WHERE id = ? AND store_id = 1`,
        [
            data.open_time,
            data.close_time,
            data.is_open,
            data.max_orders,
            id
        ]
    );

    return result;
};

// MENGHAPUS JADWAL
export const deleteSchedule = async (id: number) => {
    const [result] = await db.execute<ResultSetHeader>(
        `DELETE FROM store_schedules
         WHERE id = ? AND store_id = 1`,
        [id]
    );

    return result;
};
