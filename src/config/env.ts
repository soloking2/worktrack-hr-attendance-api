import dotenv from "dotenv"

dotenv.config();

export const env = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT || 5000,
    DATABASE_URL: process.env.DATABASE_URL || "",
    JWT_SECRET: process.env.JWT_SECRET || "your_secret_key",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '3d',
    REDIS_URL: process.env.REDIS_URL || "localhost:6379",
    REDIS_HOST: process.env.REDIS_HOST || "localhost",
    REDIS_PORT: Number.parseInt(process.env.REDIS_PORT || "6379", 10),
    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
    ANGULAR_URL: process.env.ANGULAR_URL || "http://localhost:4200"

}