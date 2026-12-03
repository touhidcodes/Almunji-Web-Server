import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import logger from "@/utils/logger";
import "dotenv/config";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Parse DATABASE_URL to extract connection parameters
const url = process.env.DATABASE_URL!;
const urlObj = new URL(url);
const isSSL = urlObj.searchParams.get("sslaccept") === "strict";

// MariaDB Adapter for TiDB Cloud
const adapter = new PrismaMariaDb({
  host: urlObj.hostname,
  port: Number(urlObj.port),
  user: urlObj.username,
  password: urlObj.password,
  database: urlObj.pathname.replace("/", ""),
  ssl: isSSL ? { rejectUnauthorized: true } : undefined,
});

// Prisma Base Client
const prismaBase =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: [
      { level: "error", emit: "event" },
      { level: "warn", emit: "event" },
    ],
  });

const getPrismaErrorMessage = (error: any) => {
  if (error?.message?.includes("Argument `where` is missing")) {
    return 'Missing required "where" argument';
  }

  if (error?.code === "P2025") {
    return "Record not found";
  }

  if (error?.code === "P2002") {
    return "Duplicate record";
  }

  return "Database operation failed";
};

(prismaBase as any).$on?.("error", (e: any) => {
  logger.error(`[DB ERROR] ${e.message}`);
});

(prismaBase as any).$on?.("warn", (e: any) => {
  logger.warn(`[DB WARN] ${e.message}`);
});

const prisma = prismaBase.$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const start = Date.now();

        try {
          const result = await query(args);
          const duration = Date.now() - start;

          if (
            operation === "create" ||
            operation === "createMany" ||
            operation === "update" ||
            operation === "updateMany" ||
            operation === "delete" ||
            operation === "deleteMany" ||
            operation === "upsert"
          ) {
            let count = 1;
            if (
              result &&
              typeof result === "object" &&
              "count" in (result as object)
            ) {
              count = (result as { count: number }).count;
            }

            const actionLabel: Record<string, string> = {
              create: "CREATED",
              createMany: "CREATED",
              update: "UPDATED",
              updateMany: "UPDATED",
              delete: "DELETED",
              deleteMany: "DELETED",
              upsert: "UPSERTED",
            };

            logger.info(
              `[DB] ${actionLabel[operation]} ${count} row(s) in [${model}] — ${duration}ms`
            );
          }

          return result;
        } catch (error: any) {
          const duration = Date.now() - start;
          const cleanMessage = getPrismaErrorMessage(error);

          logger.error(
            `[DB ERROR] ${operation.toUpperCase()} on [${model}] failed (${duration}ms) — ${cleanMessage}`
          );

          throw error;
        }
      },
    },
  },
}) as unknown as PrismaClient;

// GLOBAL SINGLETON
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prismaBase;
}

// PROCESS ERROR HANDLING
process.on("unhandledRejection", (reason: any) => {
  logger.error(`[UNHANDLED REJECTION] ${reason}`);
});

process.on("uncaughtException", (error: Error) => {
  logger.error(`[UNCAUGHT EXCEPTION] ${error.message}`);
});

export default prisma;
