
import { RowDataPacket, ResultSetHeader } from "mysql2";
import db from "../config/database";

export interface User extends RowDataPacket {
    id: number;
    username: string;
    email: string;
    password: string;
    role: string;
    profile_image_url: string | null;
    profile_image_public_id: string | null;
}

// MENCARI USER BERDASARKAN EMAIL
export const findUserByEmail = async (email: string) => {
    const [rows] = await db.execute<User[]>(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    return rows[0];
};

// MENCARI USER BERDASARKAN ID
export const findUserById = async (id: number) => {
    const [rows] = await db.execute<User[]>(
        "SELECT * FROM users WHERE id = ?",
        [id]
    );

    return rows[0];
};

// REGISTER USER
export const createUser = async (
    username: string,
    email: string,
    password: string
) => {
    const [result] = await db.execute<ResultSetHeader>(
        `INSERT INTO users (username, email, password, role)
         VALUES (?, ?, ?, 'user')`,
        [username, email, password]
    );

    return result;
};
