
import crypto from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(crypto.scrypt);

export const hashPassword = async (password: string): Promise<string> => {
    const salt = crypto.randomBytes(16).toString("hex");

    const derivedKey = (await scryptAsync(
        password,
        salt,
        64
    )) as Buffer;

    return `${salt}:${derivedKey.toString("hex")}`;
};

export const verifyPassword = async (
    password: string,
    storedPassword: string
): Promise<boolean> => {
    const [salt, key] = storedPassword.split(":");

    if (!salt || !key) {
        return false;
    }

    const storedKey = Buffer.from(key, "hex");

    if (storedKey.length !== 64) {
        return false;
    }

    const derivedKey = (await scryptAsync(
        password,
        salt,
        64
    )) as Buffer;

    return crypto.timingSafeEqual(storedKey, derivedKey);
};
