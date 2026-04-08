import dotenv from "dotenv";

dotenv.config();

const getEnv = (key: string, fallback?: string) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

export const env = {
  port: Number(getEnv("PORT", "4000")),
  databaseUrl: getEnv("DATABASE_URL"),
  frontendUrl: getEnv("FRONTEND_URL", "http://localhost:3000"),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? getEnv("FRONTEND_URL", "http://localhost:3000"))
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
};
