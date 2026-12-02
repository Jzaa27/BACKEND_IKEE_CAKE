import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";

export interface Product extends RowDataPacket {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  image_public_id: string | null;
  is_available: number;
  preparation_days: number;
  created_at: Date;
  updated_at: Date;
}

// Mengambil semua produk
export const getAllProducts = async () => {
  const [rows] = await db.execute<Product[]>(
    `SELECT products.*, categories.name AS category_name
         FROM products
         LEFT JOIN categories ON products.category_id = categories.id
         ORDER BY products.id DESC`,
  );

  return rows;
};

// Mengambil produk yang tersedia
export const getActiveProducts = async () => {
  const [rows] = await db.execute<Product[]>(
    `SELECT products.*, categories.name AS category_name
         FROM products
         LEFT JOIN categories ON products.category_id = categories.id
         WHERE products.is_available = 1
         ORDER BY products.id DESC`,
  );

  return rows;
};

// Mengambil produk berdasarkan ID
export const findProductById = async (id: number) => {
  const [rows] = await db.execute<Product[]>(
    "SELECT * FROM products WHERE id = ?",
    [id],
  );

  return rows[0];
};

// Menambahkan produk
export const createProduct = async (data: {
  category_id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string | null;
  image_public_id: string | null;
  preparation_days: number;
}) => {
  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO products
        (category_id, name, description, price, stock,
         image_url, image_public_id, preparation_days)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.category_id,
      data.name,
      data.description,
      data.price,
      data.stock,
      data.image_url,
      data.image_public_id,
      data.preparation_days,
    ],
  );

  return result;
};

// Mengubah produk
export const updateProduct = async (
  id: number,
  data: {
    category_id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    preparation_days: number;
  },
) => {
  const [result] = await db.execute<ResultSetHeader>(
    `UPDATE products SET
         category_id = ?,
         name = ?,
         description = ?,
         price = ?,
         stock = ?,
         preparation_days = ?
         WHERE id = ?`,
    [
      data.category_id,
      data.name,
      data.description,
      data.price,
      data.stock,
      data.preparation_days,
      id,
    ],
  );

  return result;
};

// Menonaktifkan produk
export const deactivateProduct = async (id: number) => {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE products SET is_available = 0 WHERE id = ?",
    [id],
  );

  return result;
};

// Mengaktifkan produk
export const activateProduct = async (id: number) => {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE products SET is_available = 1 WHERE id = ?",
    [id],
  );

  return result;
};
