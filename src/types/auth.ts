export interface GuestSession {
  role: "guest";
  name: string;
  phone: string;
  loggedInAt: string;
}

export interface AdminSession {
  role: "admin";
  loggedInAt: string;
}

export type AuthSession = GuestSession | AdminSession;

export const AUTH_STORAGE_KEY = "cha_casa_nova_session";
