
import { RowDataPacket, ResultSetHeader } from "mysql2";
import db from "../config/database";

interface Payment extends RowDataPacket {
    order_id: number;
    user_id: number;
    payment_method: string;
    payment_status: string;
    payment_proof_url: string | null;
    payment_proof_public_id: string | null;
}

// CARI PEMBAYARAN MILIK USER
export const findPaymentByOrderAndUser = async (
    orderId: number,
    userId: number
) => {
    const [rows] = await db.query<Payment[]>(
        `SELECT
            p.order_id,
            o.user_id,
            p.payment_method,
            p.payment_status,
            p.payment_proof_url,
            p.payment_proof_public_id
         FROM payments p
         JOIN orders o ON p.order_id = o.id
         WHERE p.order_id = ? AND o.user_id = ?`,
        [orderId, userId]
    );

    return rows[0] || null;
};

// SIMPAN BUKTI PEMBAYARAN
export const updatePaymentProof = async (
    orderId: number,
    imageUrl: string,
    publicId: string
) => {
    const [result] = await db.query<ResultSetHeader>(
        `UPDATE payments
         SET
            payment_proof_url = ?,
            payment_proof_public_id = ?,
            payment_status = 'waiting_verification'
         WHERE order_id = ?
         AND payment_method IN ('bank_transfer', 'qris')
         AND payment_status IN ('pending', 'rejected')`,
        [imageUrl, publicId, orderId]
    );

    return result.affectedRows;
};


// AMBIL SEMUA PEMBAYARAN UNTUK ADMIN
export const getAllPayments = async () => {
    const [rows] = await db.query<RowDataPacket[]>(
        `SELECT
            p.order_id,
            p.payment_method,
            p.payment_status,
            p.payment_proof_url,
            p.paid_at,
            o.order_code,
            o.total_price,
            o.pickup_at,
            u.username,
            u.email
         FROM payments p
         JOIN orders o ON p.order_id = o.id
         JOIN users u ON o.user_id = u.id
         ORDER BY p.created_at DESC`
    );

    return rows;
};

// VERIFIKASI PEMBAYARAN
export const verifyPayment = async (
    orderId: number,
    status: "paid" | "rejected"
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query<RowDataPacket[]>(
            `SELECT payment_status
             FROM payments
             WHERE order_id = ?
             FOR UPDATE`,
            [orderId]
        );

        if (
            rows.length === 0 ||
            rows[0].payment_status !== "waiting_verification"
        ) {
            await connection.rollback();
            return false;
        }

        await connection.query(
            `UPDATE payments
             SET payment_status = ?,
                 paid_at = ?
             WHERE order_id = ?`,
            [
                status,
                status === "paid" ? new Date() : null,
                orderId
            ]
        );

        // JIKA PEMBAYARAN DITERIMA
        if (status === "paid") {
            await connection.query(
                `UPDATE orders
                 SET status = 'processing'
                 WHERE id = ?`,
                [orderId]
            );

            await connection.query(
                `INSERT INTO order_status_history
                 (order_id, status, description)
                 VALUES (?, 'processing', ?)`,
                [
                    orderId,
                    "Pembayaran telah diverifikasi oleh admin."
                ]
            );
        }

        await connection.commit();
        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};
