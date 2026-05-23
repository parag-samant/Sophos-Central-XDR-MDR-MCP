import { z } from "zod";

const ConfigSchema = z.object({
  SOPHOS_CLIENT_ID: z.string().min(1, "SOPHOS_CLIENT_ID is required"),
  SOPHOS_CLIENT_SECRET: z.string().min(1, "SOPHOS_CLIENT_SECRET is required"),
});

export type Config = z.infer<typeof ConfigSchema>;

let _config: Config | null = null;

export function getConfig(): Config {
  if (_config) return _config;

  const result = ConfigSchema.safeParse(process.env);
  if (!result.success) {
    const errors = result.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    console.error(
      `\n❌ Sophos MCP Server configuration error:\n${errors}\n\nPlease set the required environment variables.\nSee .env.example for details.\n`
    );
    process.exit(1);
  }

  _config = result.data;
  return _config;
}
