import { seedAdmin } from "@/seed/seedAdmin";
import { seedPara } from "@/seed/seedPara";
import { seedPermissions } from "@/seed/seedPermissions";
import { seedSuperAdmin } from "@/seed/seedSuperAdmin";
import { seedSurah } from "@/seed/seedSurah";
import logger from "@/utils/logger";
import prisma from "@/utils/prisma";

// Connect once at the start
let isConnected = false;
const getPrisma = async () => {
  if (!isConnected) {
    await prisma.$connect();
    isConnected = true;
  }
  return prisma;
};

export const seed = async () => {
  try {
    // Connect to database once
    await getPrisma();
    console.log("Database connected successfully.");
    
    await seedSuperAdmin();
    await seedPermissions();
    await seedAdmin();
    await seedSurah();
    await seedPara();
    
    console.log("Database seeding completed successfully!");
  } catch (err) {
    logger.error("Database seeding failed:", { err });
    process.exit(1);
  } finally {
    if (isConnected) {
      await prisma.$disconnect();
      console.log("Database connection closed.");
    }
  }
};

seed();