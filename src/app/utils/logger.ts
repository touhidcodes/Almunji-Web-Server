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
  try {
    const logsDirectory = path.join(process.cwd(), "logs");
    
    // Try to create logs folder gracefully
    if (!fs.existsSync(logsDirectory)) {
      try {
        fs.mkdirSync(logsDirectory, { recursive: true });
      } catch {
        // Ignore if folder creation fails - logs will still go to console
      }
    }

    // Use monthly log files with only error and warn levels
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const logFilename = `app-${year}-${month}.log`;
    const logPath = path.join(logsDirectory, logFilename);

    // Only log warn and error levels to file
    transports.push(
      new winston.transports.File({
        filename: logPath,
        level: "warn",
        maxsize: 50 * 1024 * 1024, // 50MB per file
        maxFiles: 12, // Keep 12 months of logs
      }),
    );
  } catch {
    // Ignore all errors - server should not crash if logging fails
  }
}

// Logger - only warn and error levels to file
const logger = winston.createLogger({
  level: "warn",

  format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), logFormat),

  transports,
});

export default logger;
