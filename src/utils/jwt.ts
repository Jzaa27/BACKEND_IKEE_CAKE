
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET belum diatur di .env");
}

export const generateToken = (id: number, role: string) => {
    return jwt.sign(
        { id, role },
        JWT_SECRET,
        { expiresIn: "1d" }
    );
};
