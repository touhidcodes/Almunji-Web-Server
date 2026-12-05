import winston from "winston";
import fs from "fs";
import path from "path";

const { combine, timestamp, printf } = winston.format;

// Log format
const logFormat = printf(
  ({ timestamp, level, message, method, url, statusCode, ip }) => {
    return `${timestamp} [${level.toUpperCase()}]: [${
      method || "-"
    }] ${url || "-"} ${statusCode || "-"} ${message} (IP: ${ip || "-"})`;
  }
);

// Vercel/serverless filesystems are read-only. Keep logs on stdout there and
// use one bounded error file only for local or writable deployments.
const isServerless = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME,
);
const enableFileLogging = !isServerless && process.env.LOG_TO_FILE !== "false";

const transports: winston.transport[] = [
  new winston.transports.Console({
    level: "error",
    format: combine(
      winston.format.colorize({ all: true }),
      timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
      logFormat,
    ),
  }),
];

if (enableFileLogging) {
  const logsDirectory = path.join(process.cwd(), "logs");
  fs.mkdirSync(logsDirectory, { recursive: true });

  transports.push(
    new winston.transports.File({
      filename: path.join(logsDirectory, "error.log"),
      level: "error",
      maxsize: 20 * 1024 * 1024,
      maxFiles: 2,
    }),
  );
}

// Logger
const logger = winston.createLogger({
  level: "error",

  format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), logFormat),

  transports,
});

export default logger;
