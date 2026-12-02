
import cloudinary from "../config/cloudinary";
import { UploadApiResponse } from "cloudinary";

export const uploadImage = (
    file: Express.Multer.File,
    folder: string
): Promise<UploadApiResponse> => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                if (!result) {
                    return reject(new Error("Upload gambar gagal!"));
                }

                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

export const deleteImage = async (publicId: string) => {
    return cloudinary.uploader.destroy(publicId);
};
