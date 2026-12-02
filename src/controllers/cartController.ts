
import { Request, Response } from "express";

import {
    getOrCreateCart,
    getCartByUserId,
    findCartItem,
    findCartItemById,
    addCartItem,
    updateCartItem,
    deleteCartItem,
    clearCart
} from "../models/cartModel";

import { findProductById } from "../models/productModel";

// GET KERANJANG
export const getCart = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user.id;

        const cart = await getCartByUserId(userId);

        return res.status(200).json({
            success: true,
            data: cart
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil keranjang!"
        });
    }
};

// TAMBAH PRODUK KE KERANJANG
export const addToCart = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user.id;

        const productId = Number(req.body.product_id);
        const quantity = Number(req.body.quantity);

        if (
            !Number.isInteger(productId) ||
            productId <= 0 ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "ID produk atau jumlah tidak valid!"
            });
        }

        const product = await findProductById(productId);

        if (!product || !product.is_available) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak tersedia!"
            });
        }

        const cart = await getOrCreateCart(userId);

        const existingItem = await findCartItem(
            cart.id,
            productId
        );

        const currentQuantity = existingItem
            ? Number(existingItem.quantity)
            : 0;

        if (currentQuantity + quantity > Number(product.stock)) {
            return res.status(400).json({
                success: false,
                message: "Jumlah produk melebihi stok yang tersedia!"
            });
        }

        await addCartItem(cart.id, productId, quantity);

        return res.status(200).json({
            success: true,
            message: "Produk berhasil ditambahkan ke keranjang!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan produk ke keranjang!"
        });
    }
};

// UBAH JUMLAH PRODUK
export const editCartItem = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user.id;
        const itemId = Number(req.params.itemId);
        const quantity = Number(req.body.quantity);

        if (
            !Number.isInteger(itemId) ||
            itemId <= 0 ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "ID item atau jumlah tidak valid!"
            });
        }

        const cart = await getOrCreateCart(userId);

        const item = await findCartItemById(cart.id, itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item keranjang tidak ditemukan!"
            });
        }

        if (quantity > Number(item.stock)) {
            return res.status(400).json({
                success: false,
                message: "Jumlah melebihi stok yang tersedia!"
            });
        }

        await updateCartItem(cart.id, itemId, quantity);

        return res.status(200).json({
            success: true,
            message: "Jumlah produk berhasil diperbarui!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengubah keranjang!"
        });
    }
};

// HAPUS SATU ITEM
export const removeCartItem = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user.id;
        const itemId = Number(req.params.itemId);

        if (!Number.isInteger(itemId) || itemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID item tidak valid!"
            });
        }

        const cart = await getOrCreateCart(userId);

        const result = await deleteCartItem(cart.id, itemId);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Item keranjang tidak ditemukan!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Produk berhasil dihapus dari keranjang!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal menghapus produk!"
        });
    }
};

// KOSONGKAN KERANJANG
export const removeAllCartItems = async (
    req: Request,
    res: Response
) => {
    try {
        const userId = res.locals.user.id;

        const cart = await getOrCreateCart(userId);

        await clearCart(cart.id);

        return res.status(200).json({
            success: true,
            message: "Keranjang berhasil dikosongkan!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengosongkan keranjang!"
        });
    }
};
