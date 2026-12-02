
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";

export interface Store extends RowDataPacket {
    id: number;
    store_name: string;
    description: string | null;
    address: string | null;
    phone: string | null;
    latitude: number | null;
    longitude: number | null;
    bank_name: string | null;
    bank_account_name: string | null;
    bank_account_number: string | null;
    qris_image_url: string | null;
    qris_image_public_id: string | null;
}

// MENGAMBIL PROFIL TOKO
export const getStoreProfile = async () => {
    const [rows] = await db.execute<Store[]>(
        "SELECT * FROM store_profile WHERE id = 1"
    );

    return rows[0];
};

// MEMPERBARUI PROFIL TOKO
export const updateStoreProfile = async (data: {
    store_name: string;
    description: string;
    address: string;
    phone: string;
    latitude: number | null;
    longitude: number | null;
    bank_name: string;
    bank_account_name: string;
    bank_account_number: string;
}) => {
    const [result] = await db.execute<ResultSetHeader>(
        `UPDATE store_profile SET
            store_name = ?,
            description = ?,
            address = ?,
            phone = ?,
            latitude = ?,
            longitude = ?,
            bank_name = ?,
            bank_account_name = ?,
            bank_account_number = ?
        WHERE id = 1`,
        [
            data.store_name,
            data.description,
            data.address,
            data.phone,
            data.latitude,
            data.longitude,
            data.bank_name,
            data.bank_account_name,
            data.bank_account_number
        ]
    );

    return result;
};

// MEMPERBARUI GAMBAR QRIS
export const updateStoreQris = async (
    imageUrl: string,
    publicId: string
) => {
    const [result] = await db.execute<ResultSetHeader>(
        `UPDATE store_profile SET
            qris_image_url = ?,
            qris_image_public_id = ?
         WHERE id = 1`,
        [imageUrl, publicId]
    );

    return result;
};
