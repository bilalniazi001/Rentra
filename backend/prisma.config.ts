import "dotenv/config";
import { defineConfig } from "prisma/config";

// This file is used to configure the Prisma CLI and migrations.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL || "file:./dev.db",
  },
});
