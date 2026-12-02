
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { randomBytes } from "crypto";
import db from "../config/database";


interface CartProduct extends RowDataPacket {
    product_id: number;
    quantity: number;
    name: string;
    price: number;
    stock: number;
    is_available: number;
}

interface Schedule extends RowDataPacket {
    is_open: number;
    open_time: string;
    close_time: string;
    max_orders: number;
}

export class OrderError extends Error {}

// MEMBUAT PESANAN DARI KERANJANG
export const createOrderFromCart = async (
    userId: number,
    pickupAt: string,
    notes: string,
    paymentMethod: "bank_transfer" | "qris" | "cod"
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // 1. MENCARI KERANJANG
        const [carts] = await connection.execute<RowDataPacket[]>(
            "SELECT id FROM carts WHERE user_id = ?",
            [userId]
        );

        if (carts.length === 0) {
            throw new OrderError("Keranjang masih kosong!");
        }

        const cartId = carts[0].id;

        // 2. MENGAMBIL PRODUK DALAM KERANJANG
        const [items] = await connection.execute<CartProduct[]>(
            `SELECT
                cart_items.product_id,
                cart_items.quantity,
                products.name,
                products.price,
                products.stock,
                products.is_available
             FROM cart_items
             INNER JOIN products
                ON cart_items.product_id = products.id
             WHERE cart_items.cart_id = ?
             FOR UPDATE`,
            [cartId]
        );

        if (items.length === 0) {
            throw new OrderError("Keranjang masih kosong!");
        }

        // 3. MEMERIKSA STOK DAN KETERSEDIAAN
        let totalPrice = 0;

        for (const item of items) {
            if (!item.is_available) {
                throw new OrderError(
                    `Produk ${item.name} sudah tidak tersedia!`
                );
            }

            if (Number(item.quantity) > Number(item.stock)) {
                throw new OrderError(
                    `Stok produk ${item.name} tidak mencukupi!`
                );
            }

            totalPrice += Number(item.price) * Number(item.quantity);
        }

        // 4. MEMERIKSA JADWAL TOKO
        const [dayRows] = await connection.execute<RowDataPacket[]>(
            "SELECT WEEKDAY(?) + 1 AS day_of_week",
            [pickupAt]
        );

        const dayOfWeek = Number(dayRows[0].day_of_week);

        const [schedules] = await connection.execute<Schedule[]>(
            `SELECT *
             FROM store_schedules
             WHERE store_id = 1 AND day_of_week = ?
             FOR UPDATE`,
            [dayOfWeek]
        );

        const schedule = schedules[0];

        if (!schedule || !schedule.is_open) {
            throw new OrderError("Toko tutup pada hari tersebut!");
        }

        const [timeRows] = await connection.execute<RowDataPacket[]>(
            `SELECT
                TIME(?) >= ? AND TIME(?) < ? AS valid_time`,
            [
                pickupAt,
                schedule.open_time,
                pickupAt,
                schedule.close_time
            ]
        );

        if (!timeRows[0].valid_time) {
            throw new OrderError(
                "Jam pengambilan di luar jam operasional toko!"
            );
        }

        // 5. MEMERIKSA BATAS PESANAN HARIAN
        const [orderCounts] = await connection.execute<RowDataPacket[]>(
            `SELECT COUNT(*) AS total
             FROM orders
             WHERE store_id = 1
             AND DATE(pickup_at) = DATE(?)
             AND status != 'cancelled'`,
            [pickupAt]
        );

        if (
            Number(orderCounts[0].total) >=
            Number(schedule.max_orders)
        ) {
            throw new OrderError(
                "Kuota pesanan pada tanggal tersebut sudah penuh!"
            );
        }

        // 6. MENGURANGI STOK PRODUK
        for (const item of items) {
            const [stockResult] =
                await connection.execute<ResultSetHeader>(
                    `UPDATE products
                     SET stock = stock - ?
                     WHERE id = ?
                     AND stock >= ?
                     AND is_available = 1`,
                    [
                        item.quantity,
                        item.product_id,
                        item.quantity
                    ]
                );

            if (stockResult.affectedRows === 0) {
                throw new OrderError(
                    `Stok produk ${item.name} sudah berubah!`
                );
            }
        }

        // 7. MENENTUKAN STATUS PESANAN
        const orderStatus =
            paymentMethod === "cod"
                ? "waiting_confirmation"
                : "awaiting_payment";

        const paymentStatus =
            paymentMethod === "cod"
                ? "unpaid"
                : "pending";

        // 8. MEMBUAT KODE PESANAN
        const orderCode =
            "CPO-" +
            Date.now() +
            "-" +
            randomBytes(3).toString("hex").toUpperCase();

        // 9. MENYIMPAN PESANAN
        const [orderResult] =
            await connection.execute<ResultSetHeader>(
                `INSERT INTO orders
                (
                    user_id,
                    store_id,
                    order_code,
                    total_price,
                    pickup_at,
                    notes,
                    status
                )
                VALUES (?, 1, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    orderCode,
                    totalPrice,
                    pickupAt,
                    notes || null,
                    orderStatus
                ]
            );

        const orderId = orderResult.insertId;

        // 10. MENYIMPAN DETAIL PESANAN
        for (const item of items) {
            const subtotal =
                Number(item.price) * Number(item.quantity);

            await connection.execute(
                `INSERT INTO order_items
                (
                    order_id,
                    product_id,
                    product_name,
                    price,
                    quantity,
                    subtotal
                )
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.name,
                    item.price,
                    item.quantity,
                    subtotal
                ]
            );
        }

        // 11. MEMBUAT DATA PEMBAYARAN
        await connection.execute(
            `INSERT INTO payments
            (
                order_id,
                payment_method,
                payment_status
            )
            VALUES (?, ?, ?)`,
            [
                orderId,
                paymentMethod,
                paymentStatus
            ]
        );

        // 12. MENGOSONGKAN KERANJANG
        await connection.execute(
            "DELETE FROM cart_items WHERE cart_id = ?",
            [cartId]
        );

        // 13. MENYIMPAN SEMUA PERUBAHAN
        await connection.commit();

        return {
            order_id: orderId,
            order_code: orderCode,
            total_price: totalPrice,
            pickup_at: pickupAt,
            payment_method: paymentMethod,
            order_status: orderStatus,
            payment_status: paymentStatus
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// MENGAMBIL RIWAYAT PESANAN PELANGGAN
export const getOrdersByUserId = async (userId: number) => {
    const [rows] = await db.execute<RowDataPacket[]>(
        `SELECT
            orders.id,
            orders.order_code,
            orders.total_price,
            orders.pickup_at,
            orders.notes,
            orders.status,
            orders.created_at,
            payments.payment_method,
            payments.payment_status
        FROM orders
        LEFT JOIN payments
            ON orders.id = payments.order_id
        WHERE orders.user_id = ?
        ORDER BY orders.created_at DESC`,
        [userId]
    );

    return rows;
};

// MENGAMBIL DETAIL PESANAN
export const getOrderDetail = async (
    orderId: number,
    userId: number
) => {
    const [orders] = await db.execute<RowDataPacket[]>(
        `SELECT
            orders.id,
            orders.user_id,
            orders.order_code,
            orders.total_price,
            orders.pickup_at,
            orders.notes,
            orders.status,
            orders.created_at,
            payments.payment_method,
            payments.payment_status,
            payments.payment_proof_url,
            payments.paid_at
        FROM orders
        LEFT JOIN payments
            ON orders.id = payments.order_id
        WHERE orders.id = ?
        AND orders.user_id = ?`,
        [orderId, userId]
    );

    if (orders.length === 0) {
        return null;
    }

    const [items] = await db.execute<RowDataPacket[]>(
        `SELECT
            product_name,
            price,
            quantity,
            subtotal
        FROM order_items
        WHERE order_id = ?`,
        [orderId]
    );

    return {
        ...orders[0],
        items
    };
};


const allowedOrderTransitions: Record<string, string[]> = {
    waiting_confirmation: ["processing", "cancelled"],
    awaiting_payment: ["cancelled"],
    processing: ["preparing"],
    preparing: ["ready"],
    ready: ["completed"]
};

// ADMIN MELIHAT SEMUA PESANAN
export const getAllOrders = async () => {
    const [rows] = await db.query<RowDataPacket[]>(
        `SELECT
            o.id,
            o.order_code,
            o.user_id,
            u.username,
            u.email,
            o.total_price,
            o.pickup_at,
            o.notes,
            o.status,
            o.created_at,
            p.payment_method,
            p.payment_status,
            p.payment_proof_url
         FROM orders o
         JOIN users u ON o.user_id = u.id
         LEFT JOIN payments p ON p.order_id = o.id
         ORDER BY o.created_at DESC`
    );

    return rows;
};

// ADMIN MENGUBAH STATUS PESANAN
export const updateOrderStatus = async (
    orderId: number,
    newStatus: string
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query<RowDataPacket[]>(
            `SELECT status
             FROM orders
             WHERE id = ?
             FOR UPDATE`,
            [orderId]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return "not_found";
        }

        const currentStatus = rows[0].status;
        const allowedStatuses = allowedOrderTransitions[currentStatus] || [];

        if (!allowedStatuses.includes(newStatus)) {
            await connection.rollback();
            return "invalid_transition";
        }

        // PESANAN TRANSFER/QRIS HARUS SUDAH DIBAYAR
        if (newStatus === "processing" && currentStatus !== "waiting_confirmation") {
            const [paymentRows] = await connection.query<RowDataPacket[]>(
                `SELECT payment_status
                 FROM payments
                 WHERE order_id = ?`,
                [orderId]
            );

            if (
                paymentRows.length === 0 ||
                paymentRows[0].payment_status !== "paid"
            ) {
                await connection.rollback();
                return "unpaid";
            }
        }

        await connection.query(
            `UPDATE orders
             SET status = ?
             WHERE id = ?`,
            [newStatus, orderId]
        );

        await connection.query(
            `INSERT INTO order_status_history
             (order_id, status, description)
             VALUES (?, ?, ?)`,
            [
                orderId,
                newStatus,
                `Status pesanan diubah dari ${currentStatus} menjadi ${newStatus} oleh admin.`
            ]
        );

        await connection.commit();
        return "success";

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};


export const getOrderStatusHistory = async (
    orderId: number,
    userId: number | null
) => {
    const [rows] = await db.query<RowDataPacket[]>(
        `SELECT
            h.id,
            h.order_id,
            h.status,
            h.description,
            h.created_at
         FROM order_status_history h
         JOIN orders o ON h.order_id = o.id
         WHERE o.id = ?
         AND (? IS NULL OR o.user_id = ?)
         ORDER BY h.created_at ASC`,
        [orderId, userId, userId]
    );

    return rows;
};


export const cancelOrderByUser = async (
    orderId: number,
    userId: number
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // CARI PESANAN DAN KUNCI ROW
        const [orderRows] = await connection.query<RowDataPacket[]>(
            `SELECT id, status
             FROM orders
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [orderId, userId]
        );

        if (orderRows.length === 0) {
            await connection.rollback();
            return "not_found";
        }

        const currentStatus = orderRows[0].status;

        // HANYA PESANAN YANG BELUM DIPROSES
        if (
            currentStatus !== "awaiting_payment" &&
            currentStatus !== "waiting_confirmation"
        ) {
            await connection.rollback();
            return "cannot_cancel";
        }

        // AMBIL ITEM PESANAN
        const [items] = await connection.query<RowDataPacket[]>(
            `SELECT product_id, quantity
             FROM order_items
             WHERE order_id = ?`,
            [orderId]
        );

        // KEMBALIKAN STOK PRODUK
        for (const item of items) {
            if (item.product_id !== null) {
                await connection.query(
                    `UPDATE products
                     SET stock = stock + ?
                     WHERE id = ?`,
                    [item.quantity, item.product_id]
                );
            }
        }

        // UBAH STATUS PESANAN
        await connection.query(
            `UPDATE orders
             SET status = 'cancelled'
             WHERE id = ?`,
            [orderId]
        );

        // CATAT RIWAYAT
        await connection.query(
            `INSERT INTO order_status_history
             (order_id, status, description)
             VALUES (?, 'cancelled', ?)`,
            [
                orderId,
                "Pesanan dibatalkan oleh pelanggan."
            ]
        );

        await connection.commit();
        return "success";

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};


// ADMIN MELIHAT DETAIL PESANAN
export const getAdminOrderDetail = async (orderId: number) => {
    // AMBIL DATA PESANAN
    const [orderRows] = await db.query<RowDataPacket[]>(
        `SELECT
            o.id,
            o.order_code,
            o.user_id,
            u.username,
            u.email,
            u.profile_image_url,
            o.total_price,
            o.pickup_at,
            o.notes,
            o.status,
            o.created_at,
            p.payment_method,
            p.payment_status,
            p.payment_proof_url,
            p.paid_at
         FROM orders o
         JOIN users u ON o.user_id = u.id
         LEFT JOIN payments p ON p.order_id = o.id
         WHERE o.id = ?`,
        [orderId]
    );

    if (orderRows.length === 0) {
        return null;
    }

    // AMBIL ITEM PESANAN
    const [itemRows] = await db.query<RowDataPacket[]>(
        `SELECT
            id,
            product_id,
            product_name,
            price,
            quantity,
            subtotal
         FROM order_items
         WHERE order_id = ?
         ORDER BY id ASC`,
        [orderId]
    );

    return {
        ...orderRows[0],
        items: itemRows
    };
};
