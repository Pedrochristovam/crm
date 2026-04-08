"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const getEnv = (key, fallback) => {
    const value = process.env[key] ?? fallback;
    if (value === undefined) {
        throw new Error(`Missing environment variable: ${key}`);
    }
    return value;
};
exports.env = {
    port: Number(getEnv("PORT", "4000")),
    databaseUrl: getEnv("DATABASE_URL"),
    frontendUrl: getEnv("FRONTEND_URL", "http://localhost:3000"),
    allowedOrigins: (process.env.ALLOWED_ORIGINS ?? getEnv("FRONTEND_URL", "http://localhost:3000"))
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean),
};
