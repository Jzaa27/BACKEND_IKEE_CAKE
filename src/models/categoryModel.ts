
import { RowDataPacket, ResultSetHeader } from "mysql2";
import db from "../config/database";

export interface Category extends RowDataPacket {
    id: number;
    name: string;
    description: string | null;
    created_at: Date;
    updated_at: Date;
}

// GET SEMUA KATEGORI
export const getAllCategories = async () => {
    const [rows] = await db.execute<Category[]>(
        "SELECT * FROM categories ORDER BY id DESC"
    );

    return rows;
};

// CARI KATEGORI BERDASARKAN ID
export const findCategoryById = async (id: number) => {
    const [rows] = await db.execute<Category[]>(
        "SELECT * FROM categories WHERE id = ?",
        [id]
    );

    return rows[0];
};

// CARI KATEGORI BERDASARKAN NAMA
export const findCategoryByName = async (name: string) => {
    const [rows] = await db.execute<Category[]>(
        "SELECT * FROM categories WHERE name = ?",
        [name]
    );

    return rows[0];
};

// TAMBAH KATEGORI
export const createCategory = async (
    name: string,
    description: string | null
) => {
    const [result] = await db.execute<ResultSetHeader>(
        "INSERT INTO categories (name, description) VALUES (?, ?)",
        [name, description]
    );

    return result;
};

// EDIT KATEGORI
export const updateCategory = async (
    id: number,
    name: string,
    description: string | null
) => {
    const [result] = await db.execute<ResultSetHeader>(
        "UPDATE categories SET name = ?, description = ? WHERE id = ?",
        [name, description, id]
    );

    return result;
};

// HAPUS KATEGORI
export const deleteCategory = async (id: number) => {
    const [result] = await db.execute<ResultSetHeader>(
        "DELETE FROM categories WHERE id = ?",
        [id]
    );

    return result;
};
