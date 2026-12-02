
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";

interface UserProfile extends RowDataPacket {
    id: number;
    username: string;
    email: string;
    password: string;
    role: string;
    profile_image_url: string | null;
    profile_image_public_id: string | null;
}

// MENGAMBIL PROFIL USER
export const getProfileById = async (userId: number) => {
    const [rows] = await db.query<UserProfile[]>(
        `SELECT
            id,
            username,
            email,
            role,
            profile_image_url,
            profile_image_public_id,
            created_at
         FROM users
         WHERE id = ?`,
        [userId]
    );

    return rows[0] || null;
};

// MENGECEK EMAIL
export const findEmail = async (
    email: string,
    userId: number
) => {
    const [rows] = await db.query<RowDataPacket[]>(
        `SELECT id
         FROM users
         WHERE email = ? AND id != ?`,
        [email, userId]
    );

    return rows.length > 0;
};

// UPDATE PROFIL
export const updateProfile = async (
    userId: number,
    username: string,
    email: string
) => {
    const [result] = await db.query<ResultSetHeader>(
        `UPDATE users
         SET username = ?, email = ?
         WHERE id = ?`,
        [username, email, userId]
    );

    return result.affectedRows;
};

// UPDATE PASSWORD
export const updateProfilePassword = async (
    userId: number,
    password: string
) => {
    const [result] = await db.query<ResultSetHeader>(
        `UPDATE users
         SET password = ?
         WHERE id = ?`,
        [password, userId]
    );

    return result.affectedRows;
};

// UPDATE FOTO PROFIL
export const updateProfileImage = async (
    userId: number,
    imageUrl: string,
    publicId: string
) => {
    const [result] = await db.query<ResultSetHeader>(
        `UPDATE users
         SET profile_image_url = ?,
             profile_image_public_id = ?
         WHERE id = ?`,
        [imageUrl, publicId, userId]
    );

    return result.affectedRows;
};

// HAPUS FOTO PROFIL
export const deleteProfileImage = async (userId: number) => {
    const [result] = await db.query<ResultSetHeader>(
        `UPDATE users
         SET profile_image_url = NULL,
             profile_image_public_id = NULL
         WHERE id = ?`,
        [userId]
    );

    return result.affectedRows;
};


export const getUserPasswordById = async (userId: number) => {
    const [rows] = await db.query<RowDataPacket[]>(
        `SELECT password
         FROM users
         WHERE id = ?`,
        [userId]
    );

    return rows[0] || null;
};
