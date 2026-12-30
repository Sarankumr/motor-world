/**
 * MMKV Storage Wrapper for Language Selection, JWT, Refresh Token & Session Timeout.
 * Requires `react-native-mmkv` in a dev-build / prebuilt native app.
 * Falls back safely to an in-memory Map when running inside Expo Go.
 */
type StorageLike = {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
  delete: (key: string) => void;
};

function createStorage(): StorageLike {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { MMKV } = require("react-native-mmkv");
    return new MMKV({ id: "motor-world-driver-storage" });
  } catch {
    const mem = new Map<string, string>();
    return {
      getString: (k) => mem.get(k),
      set: (k, v) => mem.set(k, v),
      delete: (k) => mem.delete(k),
    };
  }
}

export const mmkv = createStorage();

export const STORAGE_KEYS = {
  LANGUAGE: "mw.lang",
  ACCESS_TOKEN: "mw.jwt.access",
  REFRESH_TOKEN: "mw.jwt.refresh",
  SESSION_EXPIRES_AT: "mw.session.expiresAt",
  FCM_TOKEN: "mw.fcm.token",
} as const;

export const getSavedLanguage = () => mmkv.getString(STORAGE_KEYS.LANGUAGE) || "en";
export const saveLanguage = (lang: string) => mmkv.set(STORAGE_KEYS.LANGUAGE, lang);

export function saveSession(accessToken: string, refreshToken?: string, ttlMs = 30 * 60 * 1000) {
  mmkv.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) mmkv.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  mmkv.set(STORAGE_KEYS.SESSION_EXPIRES_AT, String(Date.now() + ttlMs));
}

export function clearSession() {
  mmkv.delete(STORAGE_KEYS.ACCESS_TOKEN);
  mmkv.delete(STORAGE_KEYS.REFRESH_TOKEN);
  mmkv.delete(STORAGE_KEYS.SESSION_EXPIRES_AT);
}

export function isSessionExpired(): boolean {
  const raw = mmkv.getString(STORAGE_KEYS.SESSION_EXPIRES_AT);
  if (!raw) return false;
  return Date.now() > Number(raw);
}
