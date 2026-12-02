
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const caPath = path.resolve(
    process.cwd(),
    process.env.DB_CA_PATH || "certs/ca.pem"
);

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        ca: fs.readFileSync(caPath, "utf8")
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
