import { FastifyReply, FastifyRequest } from "fastify";
import { verifyAuthToken } from "./jwt";

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : request.cookies?.bridge_token;

  if (!token) {
    return reply.code(401).send({ error: "Not authenticated" });
  }

  try {
    const payload = verifyAuthToken(token);
    request.user = payload;
  } catch {
    return reply.code(401).send({ error: "Invalid or expired token" });
  }
}
