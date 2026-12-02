
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";

interface Cart extends RowDataPacket {
    id: number;
    user_id: number;
}

interface CartItem extends RowDataPacket {
    id: number;
    cart_id: number;
    product_id: number;
    quantity: number;
    product_name: string;
    price: number;
    stock: number;
    image_url: string | null;
    subtotal: number;
}

// MENCARI ATAU MEMBUAT KERANJANG
export const getOrCreateCart = async (userId: number) => {
    await db.execute(
        "INSERT IGNORE INTO carts (user_id) VALUES (?)",
        [userId]
    );

    const [rows] = await db.execute<Cart[]>(
        "SELECT * FROM carts WHERE user_id = ?",
        [userId]
    );

    return rows[0];
};

// MENGAMBIL ISI KERANJANG
export const getCartByUserId = async (userId: number) => {
    const cart = await getOrCreateCart(userId);

    const [items] = await db.execute<CartItem[]>(
        `SELECT
            cart_items.id,
            cart_items.cart_id,
            cart_items.product_id,
            cart_items.quantity,
            products.name AS product_name,
            products.price,
            products.stock,
            products.image_url,
            (cart_items.quantity * products.price) AS subtotal
        FROM cart_items
        INNER JOIN products
            ON cart_items.product_id = products.id
        WHERE cart_items.cart_id = ?
        ORDER BY cart_items.id DESC`,
        [cart.id]
    );

    const total = items.reduce(
        (sum, item) => sum + Number(item.subtotal),
        0
    );

    return {
        cart_id: cart.id,
        items,
        total
    };
};

// MENCARI ITEM DI KERANJANG
export const findCartItem = async (
    cartId: number,
    productId: number
) => {
    const [rows] = await db.execute<CartItem[]>(
        `SELECT * FROM cart_items
         WHERE cart_id = ? AND product_id = ?`,
        [cartId, productId]
    );

    return rows[0];
};

// MENAMBAHKAN ITEM
export const addCartItem = async (
    cartId: number,
    productId: number,
    quantity: number
) => {
    const [result] = await db.execute<ResultSetHeader>(
        `INSERT INTO cart_items (cart_id, product_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
        [cartId, productId, quantity, quantity]
    );

    return result;
};

// MENGUBAH JUMLAH ITEM
export const updateCartItem = async (
    cartId: number,
    itemId: number,
    quantity: number
) => {
    const [result] = await db.execute<ResultSetHeader>(
        `UPDATE cart_items
         SET quantity = ?
         WHERE id = ? AND cart_id = ?`,
        [quantity, itemId, cartId]
    );

    return result;
};

// MENGHAPUS SATU ITEM
export const deleteCartItem = async (
    cartId: number,
    itemId: number
) => {
    const [result] = await db.execute<ResultSetHeader>(
        `DELETE FROM cart_items
         WHERE id = ? AND cart_id = ?`,
        [itemId, cartId]
    );

    return result;
};

// MENGOSONGKAN KERANJANG
export const clearCart = async (cartId: number) => {
    const [result] = await db.execute<ResultSetHeader>(
        "DELETE FROM cart_items WHERE cart_id = ?",
        [cartId]
    );

    return result;
};


export const findCartItemById = async (
    cartId: number,
    itemId: number
) => {
    const [rows] = await db.execute<CartItem[]>(
        `SELECT
            cart_items.*,
            products.stock
         FROM cart_items
         INNER JOIN products
            ON cart_items.product_id = products.id
         WHERE cart_items.id = ? AND cart_items.cart_id = ?`,
        [itemId, cartId]
    );

    return rows[0];
};
