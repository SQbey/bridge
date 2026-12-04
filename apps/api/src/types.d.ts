import { AuthTokenPayload } from "./auth/jwt";

declare module "fastify" {
  interface FastifyRequest {
    user?: AuthTokenPayload;
  }
}
