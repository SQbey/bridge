import { FastifyInstance } from "fastify";
import { prisma } from "../db";
import { requireAuth } from "../auth/plugin";

export async function accountRoutes(app: FastifyInstance) {
  app.get("/accounts/connections", { preHandler: requireAuth }, async (request, reply) => {
    const accounts = await prisma.connectedAccount.findMany({
      where: { userId: request.user!.sub },
      select: {
        id: true,
        provider: true,
        providerUsername: true,
        scope: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return reply.send({ accounts });
  });
}
