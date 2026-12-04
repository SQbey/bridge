const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? "Request failed");
  }
  return data as T;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface ConnectedAccount {
  id: string;
  provider: "DISCORD" | "GITHUB" | "GOOGLE" | "GITLAB" | "SLACK";
  providerUsername: string;
  scope: string | null;
  createdAt: string;
}

export const api = {
  register: (body: { email: string; password: string; displayName: string }) =>
    request<{ user: User }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<{ user: User }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  logout: () => request<{ ok: true }>("/auth/logout", { method: "POST" }),

  me: () => request<{ user: User }>("/auth/me"),

  connections: () => request<{ accounts: ConnectedAccount[] }>("/accounts/connections"),

  discordAuthorizeUrl: () =>
    request<{ url: string }>("/integrations/discord/authorize"),

  disconnectDiscord: () =>
    request<{ ok: true }>("/integrations/discord", { method: "DELETE" }),
};
