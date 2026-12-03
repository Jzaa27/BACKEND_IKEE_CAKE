
import express from "express";
import cors from "cors";
import cloudinary from "./config/cloudinary";
import authRoutes from "./routes/authRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import productRoutes from "./routes/productRoutes";
import storeRoutes from "./routes/storeRoutes";
import scheduleRoutes from "./routes/scheduleRoutes";
import cartRoutes from "./routes/cartRoutes";
import orderRoutes from "./routes/orderRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import profileRoutes from "./routes/profileRoutes";

const app = express();
                                    
// MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/profile", profileRoutes);

// ROUTE UTAMA
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Cake PO API is running!"
    });
});

// TEST API
app.get("/api/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API Cake PO berhasil berjalan!"
    });
});


app.get("/api/cloudinary-test", async (req, res) => {
    try {
        const result = await cloudinary.api.ping();

        res.status(200).json({
            success: true,
            message: "Cloudinary berhasil terhubung!",
            result
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Cloudinary gagal terhubung!",
            error
        });
    }
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Api jalan jek bodoh idiot"
    })
})
// ERROR HANDLER
app.use((
    error: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
) => {
    console.error("EXPRESS ERROR:", error);

    // ERROR MULTER
    if (error?.name === "MulterError") {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                success: false,
                message: "Ukuran foto maksimal 5 MB!"
            });
        }

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    // ERROR VALIDASI FILE
    if (error instanceof Error &&
        error.message === "File harus berupa gambar!") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server!",
        error: error instanceof Error
            ? error.message
            : "Unknown error"
    });
});

export default app;
