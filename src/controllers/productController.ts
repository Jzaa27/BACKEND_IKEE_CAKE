
import { Request, Response } from "express";
import { uploadImage, deleteImage } from "../utils/cloudinaryUpload";


import {
    getAllProducts,
    getActiveProducts,
    findProductById,
    createProduct,
    updateProduct,
    deactivateProduct,
    activateProduct
} from "../models/productModel";

import { findCategoryById } from "../models/categoryModel";
import db from "../config/database";

// GET SEMUA PRODUK
export const getProducts = async (req: Request, res: Response) => {
    try {
        const products = await getAllProducts();

        return res.status(200).json({
            success: true,
            data: products
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil produk!"
        });
    }
};

// GET PRODUK YANG TERSEDIA
export const getAvailableProducts = async (
    req: Request,
    res: Response
) => {
    try {
        const products = await getActiveProducts();

        return res.status(200).json({
            success: true,
            data: products
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil produk!"
        });
    }
};

// GET DETAIL PRODUK
export const getProductDetail = async (
    req: Request,
    res: Response
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid!"
            });
        }

        const product = await findProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan!"
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail produk!"
        });
    }
};

// TAMBAH PRODUK
export const addProduct = async (req: Request, res: Response) => {
    try {
        const {
            category_id,
            name,
            description,
            price,
            stock,
            preparation_days
        } = req.body;

        if (
            !category_id ||
            !name ||
            price === undefined ||
            stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Data produk belum lengkap!"
            });
        }

        const category = await findCategoryById(Number(category_id));

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Kategori tidak ditemukan!"
            });
        }

        const productPrice = Number(price);
        const productStock = Number(stock);
        const preparationDays = Number(preparation_days ?? 1);

        if (
            !Number.isFinite(productPrice) ||
            productPrice <= 0 ||
            !Number.isInteger(productStock) ||
            productStock < 0 ||
            !Number.isInteger(preparationDays) ||
            preparationDays < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Harga, stok, atau waktu persiapan tidak valid!"
            });
        }

        const result = await createProduct({
            category_id: Number(category_id),
            name,
            description: description || "",
            price: productPrice,
            stock: productStock,
            image_url: null,
            image_public_id: null,
            preparation_days: preparationDays
        });

        return res.status(201).json({
            success: true,
            message: "Produk berhasil ditambahkan!",
            product_id: result.insertId
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan produk!"
        });
    }
};

// EDIT PRODUK
export const editProduct = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid!"
            });
        }

        const product = await findProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan!"
            });
        }

        const {
            category_id,
            name,
            description,
            price,
            stock,
            preparation_days
        } = req.body;

        if (
            !category_id ||
            !name ||
            price === undefined ||
            stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Data produk belum lengkap!"
            });
        }

        const category = await findCategoryById(Number(category_id));

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Kategori tidak ditemukan!"
            });
        }

        const productPrice = Number(price);
        const productStock = Number(stock);
        const preparationDays = Number(preparation_days ?? 1);

        if (
            !Number.isFinite(productPrice) ||
            productPrice <= 0 ||
            !Number.isInteger(productStock) ||
            productStock < 0 ||
            !Number.isInteger(preparationDays) ||
            preparationDays < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Harga, stok, atau waktu persiapan tidak valid!"
            });
        }

        await updateProduct(id, {
            category_id: Number(category_id),
            name,
            description: description || "",
            price: productPrice,
            stock: productStock,
            preparation_days: preparationDays
        });

        return res.status(200).json({
            success: true,
            message: "Produk berhasil diperbarui!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui produk!"
        });
    }
};

// NONAKTIFKAN PRODUK
export const removeProduct = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid!"
            });
        }

        const product = await findProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan!"
            });
        }

        await deactivateProduct(id);

        return res.status(200).json({
            success: true,
            message: "Produk berhasil dinonaktifkan!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal menonaktifkan produk!"
        });
    }
};

// AKTIFKAN PRODUK
export const restoreProduct = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid!"
            });
        }

        const product = await findProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan!"
            });
        }

        await activateProduct(id);

        return res.status(200).json({
            success: true,
            message: "Produk berhasil diaktifkan!"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengaktifkan produk!"
        });
    }
};


// UPLOAD GAMBAR PRODUK
export const uploadProductImage = async (
    req: Request,
    res: Response
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid!"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Pilih gambar terlebih dahulu!"
            });
        }

        const product = await findProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan!"
            });
        }

        const uploaded = await uploadImage(
            req.file,
            "cake-po/products"
        );

        // Hapus gambar lama jika ada
        if (product.image_public_id) {
            try {
                await deleteImage(product.image_public_id);
            } catch (error) {
                console.error("Gagal menghapus gambar lama:", error);
            }
        }

        await db.execute(
            `UPDATE products
             SET image_url = ?, image_public_id = ?
             WHERE id = ?`,
            [uploaded.secure_url, uploaded.public_id, id]
        );

        return res.status(200).json({
            success: true,
            message: "Gambar produk berhasil diunggah!",
            data: {
                image_url: uploaded.secure_url,
                public_id: uploaded.public_id
            }
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengunggah gambar produk!"
        });
    }
};
