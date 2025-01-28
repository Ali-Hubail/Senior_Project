import { defineConfig } from "drizzle-kit";
import type { Config } from "drizzle-kit";




export default defineConfig({
  out: "./drizzle",
  schema: "./src/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DB_URL!}
}) satisfies Config;
