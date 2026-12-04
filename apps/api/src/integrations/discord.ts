import { FastifyInstance } from "fastify";
import crypto from "node:crypto";
import { env } from "../env";
import { prisma } from "../db";
import { requireAuth } from "../auth/plugin";

const DISCORD_AUTHORIZE_URL = "https://discord.com/api/oauth2/authorize";
const DISCORD_TOKEN_URL = "https://discord.com/api/oauth2/token";
const DISCORD_ME_URL = "https://discord.com/api/users/@me";

interface DiscordTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
}

interface DiscordUserResponse {
  id: string;
  username: string;
  discriminator: string;
}

// In-memory state store: maps an OAuth `state` nonce to the authenticated
// user id that started the flow, so the callback knows who to attach the
// connected account to without trusting client-supplied data.
const pendingStates = new Map<string, { userId: string; expiresAt: number }>();

function rememberState(userId: string): string {
  const state = crypto.randomBytes(24).toString("hex");
  pendingStates.set(state, { userId, expiresAt: Date.now() + 10 * 60 * 1000 });
  return state;
}

function consumeState(state: string): string | null {
  const entry = pendingStates.get(state);
  pendingStates.delete(state);
  if (!entry || entry.expiresAt < Date.now()) return null;
  return entry.userId;
}

export async function discordIntegrationRoutes(app: FastifyInstance) {
  if (!env.discord.clientId || !env.discord.clientSecret) {
    app.log.warn(
      "DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET not set — Discord integration routes will return 503"
    );
  }

  app.get("/integrations/discord/authorize", { preHandler: requireAuth }, async (request, reply) => {
    if (!env.discord.clientId || !env.discord.clientSecret) {
      return reply.code(503).send({ error: "Discord integration is not configured on this server" });
    }

    const state = rememberState(request.user!.sub);
    const params = new URLSearchParams({
      client_id: env.discord.clientId,
      redirect_uri: env.discord.redirectUri,
      response_type: "code",
      scope: "identify",
      state,
      prompt: "consent",
    });

    return reply.send({ url: `${DISCORD_AUTHORIZE_URL}?${params.toString()}` });
  });

  app.get("/integrations/discord/callback", async (request, reply) => {
    const query = request.query as { code?: string; state?: string; error?: string };

    if (query.error) {
      return reply.redirect(`${env.webPublicUrl}/connections?error=${encodeURIComponent(query.error)}`);
    }
    if (!query.code || !query.state) {
      return reply.code(400).send({ error: "Missing code or state" });
    }

    const userId = consumeState(query.state);
    if (!userId) {
      return reply.code(400).send({ error: "Invalid or expired OAuth state" });
    }

    const tokenRes = await fetch(DISCORD_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.discord.clientId,
        client_secret: env.discord.clientSecret,
        grant_type: "authorization_code",
        code: query.code,
        redirect_uri: env.discord.redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      app.log.error(await tokenRes.text());
      return reply.redirect(`${env.webPublicUrl}/connections?error=token_exchange_failed`);
    }

    const token = (await tokenRes.json()) as DiscordTokenResponse;

    const meRes = await fetch(DISCORD_ME_URL, {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    if (!meRes.ok) {
      return reply.redirect(`${env.webPublicUrl}/connections?error=profile_fetch_failed`);
    }
    const me = (await meRes.json()) as DiscordUserResponse;

    await prisma.connectedAccount.upsert({
      where: { userId_provider: { userId, provider: "DISCORD" } },
      create: {
        userId,
        provider: "DISCORD",
        providerUserId: me.id,
        providerUsername: `${me.username}${me.discriminator !== "0" ? `#${me.discriminator}` : ""}`,
        accessToken: token.access_token,
        refreshToken: token.refresh_token,
        scope: token.scope,
        expiresAt: new Date(Date.now() + token.expires_in * 1000),
      },
      update: {
        providerUserId: me.id,
        providerUsername: `${me.username}${me.discriminator !== "0" ? `#${me.discriminator}` : ""}`,
        accessToken: token.access_token,
        refreshToken: token.refresh_token,
        scope: token.scope,
        expiresAt: new Date(Date.now() + token.expires_in * 1000),
      },
    });

    return reply.redirect(`${env.webPublicUrl}/connections?connected=discord`);
  });

  app.delete("/integrations/discord", { preHandler: requireAuth }, async (request, reply) => {
    await prisma.connectedAccount.deleteMany({
      where: { userId: request.user!.sub, provider: "DISCORD" },
    });
    return reply.send({ ok: true });
  });
}
