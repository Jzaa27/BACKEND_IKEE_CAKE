
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const ca = process.env.DB_SSL_CA?.replace(/\n/g, "\n");

if (!ca) {
    throw new Error("DB_SSL_CA enviorment variable is missing")
}
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        ca,
        rejectUnauthorized: true
    },
    
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export const connectDB = async () => {
    try {
        const connection = await db.getConnection();

        console.log("Database Aiven berhasil terhubung!");

        connection.release();
    } catch (error) {
        console.error("Koneksi database gagal:", error);
        process.exit(1);
    }
};

export default db;
