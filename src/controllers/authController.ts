
import { Request, Response } from "express";
import {
    findUserByEmail,
    createUser
} from "../models/authModel";

import { generateToken } from "../utils/jwt";

// REGISTER
export const register = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Semua field wajib diisi!"
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password minimal 6 karakter!"
            });
        }

        const existingUser = await findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email sudah terdaftar!"
            });
        }

        await createUser(username, email, password);

        return res.status(201).json({
            success: true,
            message: "Register berhasil!"
        });

    } catch (error) {
        console.error("Register error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server!"
        });
    }
};

// LOGIN
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email dan password wajib diisi!"
            });
        }

        const user = await findUserByEmail(email);

        if (!user || user.password !== password) {
            return res.status(401).json({
                success: false,
                message: "Email atau password salah!"
            });
        }

        const token = generateToken(user.id, user.role);

        return res.status(200).json({
            success: true,
            message: "Login berhasil!",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                profile_image_url: user.profile_image_url
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server!"
        });
    }
};
