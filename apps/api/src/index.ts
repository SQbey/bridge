import Fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import { env } from "./env";
import { authRoutes } from "./auth/routes";
import { accountRoutes } from "./accounts/routes";
import { discordIntegrationRoutes } from "./integrations/discord";
import { webhookRoutes } from "./webhooks/routes";

async function main() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: env.webPublicUrl,
    credentials: true,
  });
  await app.register(cookie);

  app.get("/health", async () => ({ status: "ok", service: "bridge-api" }));

  await app.register(authRoutes);
  await app.register(accountRoutes);
  await app.register(discordIntegrationRoutes);
  await app.register(webhookRoutes);

  await app.listen({ port: env.apiPort, host: "0.0.0.0" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
