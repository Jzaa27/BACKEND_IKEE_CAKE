
import { Request, Response } from "express";

import {
    getAllCategories,
    findCategoryById,
    findCategoryByName,
    createCategory,
    updateCategory,
    deleteCategory
} from "../models/categoryModel";

// GET SEMUA KATEGORI
export const getCategories = async (req: Request, res: Response) => {
    try {
        const categories = await getAllCategories();

        return res.status(200).json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error("Get categories error:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil kategori!"
        });
    }
};

// TAMBAH KATEGORI
export const addCategory = async (req: Request, res: Response) => {
    try {
        const { name, description } = req.body;

        if (!name || !String(name).trim()) {
            return res.status(400).json({
                success: false,
                message: "Nama kategori wajib diisi!"
            });
        }

        const categoryName = String(name).trim();

        const existingCategory = await findCategoryByName(categoryName);

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Nama kategori sudah digunakan!"
            });
        }

        const result = await createCategory(
            categoryName,
            description ? String(description).trim() : null
        );

        return res.status(201).json({
            success: true,
            message: "Kategori berhasil ditambahkan!",
            data: {
                id: result.insertId,
                name: categoryName,
                description: description || null
            }
        });
    } catch (error) {
        console.error("Add category error:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan kategori!"
        });
    }
};

// EDIT KATEGORI
export const editCategory = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);
        const { name, description } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID kategori tidak valid!"
            });
        }

        if (!name || !String(name).trim()) {
            return res.status(400).json({
                success: false,
                message: "Nama kategori wajib diisi!"
            });
        }

        const category = await findCategoryById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Kategori tidak ditemukan!"
            });
        }

        const categoryName = String(name).trim();
        const existingCategory = await findCategoryByName(categoryName);

        if (existingCategory && existingCategory.id !== id) {
            return res.status(409).json({
                success: false,
                message: "Nama kategori sudah digunakan!"
            });
        }

        await updateCategory(
            id,
            categoryName,
            description ? String(description).trim() : null
        );

        return res.status(200).json({
            success: true,
            message: "Kategori berhasil diperbarui!"
        });
    } catch (error) {
        console.error("Edit category error:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui kategori!"
        });
    }
};

// HAPUS KATEGORI
export const removeCategory = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID kategori tidak valid!"
            });
        }

        const category = await findCategoryById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Kategori tidak ditemukan!"
            });
        }

        await deleteCategory(id);

        return res.status(200).json({
            success: true,
            message: "Kategori berhasil dihapus!"
        });
    } catch (error) {
        console.error("Delete category error:", error);

        return res.status(400).json({
            success: false,
            message: "Kategori tidak dapat dihapus. Pastikan tidak ada produk yang menggunakan kategori ini!"
        });
    }
};
