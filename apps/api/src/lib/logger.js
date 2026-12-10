import pino from "pino";
const isDev = true;
export const logger = pino({
    level: process.env.LOG_LEVEL ?? (isDev ? "debug" : "info"),
    redact: ["req.headers.authorization", "req.headers.cookie"],
    transport: isDev
        ? { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } }
        : undefined,
});
