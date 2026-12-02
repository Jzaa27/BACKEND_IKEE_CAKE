
import { Request, Response, NextFunction } from "express";

export const verifyAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const user = res.locals.user;

    if (!user || user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Akses ditolak! Khusus admin."
        });
    }

    next();
};
