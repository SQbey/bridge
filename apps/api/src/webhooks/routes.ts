import { FastifyInstance } from "fastify";
import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../db";
import { requireAuth } from "../auth/plugin";

const SENSITIVE_HEADER_NAMES = new Set(["authorization", "cookie", "x-api-key"]);

function redactHeaders(headers: Record<string, unknown>) {
  const redacted: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(headers)) {
    redacted[key] = SENSITIVE_HEADER_NAMES.has(key.toLowerCase()) ? "[redacted]" : value;
  }
  return redacted;
}

export async function webhookRoutes(app: FastifyInstance) {
  // --- Management API (requires auth) ---

  app.post("/webhooks/endpoints", { preHandler: requireAuth }, async (request, reply) => {
    const slug = crypto.randomBytes(8).toString("hex");
    const endpoint = await prisma.webhookEndpoint.create({
      data: { userId: request.user!.sub, slug },
    });
    return reply.code(201).send({ endpoint });
  });

  app.get("/webhooks/endpoints", { preHandler: requireAuth }, async (request, reply) => {
    const endpoints = await prisma.webhookEndpoint.findMany({
      where: { userId: request.user!.sub },
      orderBy: { createdAt: "desc" },
    });
    return reply.send({ endpoints });
  });

  app.get(
    "/webhooks/endpoints/:slug/events",
    { preHandler: requireAuth },
    async (request, reply) => {
      const { slug } = request.params as { slug: string };
      const endpoint = await prisma.webhookEndpoint.findFirst({
        where: { slug, userId: request.user!.sub },
      });
      if (!endpoint) {
        return reply.code(404).send({ error: "Webhook endpoint not found" });
      }
      const events = await prisma.webhookEvent.findMany({
        where: { endpointId: endpoint.id },
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return reply.send({ events });
    }
  );

  app.delete(
    "/webhooks/endpoints/:slug",
    { preHandler: requireAuth },
    async (request, reply) => {
      const { slug } = request.params as { slug: string };
      const result = await prisma.webhookEndpoint.deleteMany({
        where: { slug, userId: request.user!.sub },
      });
      if (result.count === 0) {
        return reply.code(404).send({ error: "Webhook endpoint not found" });
      }
      return reply.send({ ok: true });
    }
  );

  // --- Public ingestion endpoint: accepts any HTTP method/body and records it ---

  app.all("/hooks/:slug", async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const start = Date.now();

    const endpoint = await prisma.webhookEndpoint.findUnique({ where: { slug } });
    if (!endpoint) {
      return reply.code(404).send({ error: "Unknown webhook endpoint" });
    }

    await prisma.webhookEvent.create({
      data: {
        endpointId: endpoint.id,
        method: request.method,
        headers: redactHeaders(request.headers as Record<string, unknown>) as Prisma.InputJsonValue,
        query: request.query as Prisma.InputJsonValue,
        body: request.body === undefined ? Prisma.JsonNull : (request.body as Prisma.InputJsonValue),
        responseStatus: 200,
        durationMs: Date.now() - start,
      },
    });

    return reply.code(200).send({ received: true });
  });
}
