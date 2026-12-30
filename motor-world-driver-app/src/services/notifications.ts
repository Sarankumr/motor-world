/**
 * Realtime Push Notifications (Firebase Cloud Messaging) & Deep Linking handler.
 * Works with scheme: `motorworld-driver://jobs/:id` or `motorworld-driver://orders/:id`
 */
import { Linking } from "react-native";
import { mmkv, STORAGE_KEYS } from "../storage/mmkv";

export function parseDeepLink(url: string | null): { screen: string; id?: string } | null {
  if (!url) return null;
  const cleaned = url.replace(/^motorworld-driver:\/\//, "");
  const [screen, id] = cleaned.split("/");
  if (!screen) return null;
  return { screen, id };
}

export async function registerForPushNotifications(): Promise<string | null> {
  try {
    // When Firebase native modules are installed:
    // const messaging = require("@react-native-firebase/messaging").default;
    // await messaging().requestPermission();
    // const token = await messaging().getToken();
    const token = mmkv.getString(STORAGE_KEYS.FCM_TOKEN) || null;
    if (token) mmkv.set(STORAGE_KEYS.FCM_TOKEN, token);
    return token;
  } catch {
    return null;
  }
}

export function subscribeDeepLinks(onRoute: (route: { screen: string; id?: string }) => void) {
  Linking.getInitialURL().then((url) => {
    const parsed = parseDeepLink(url);
    if (parsed) onRoute(parsed);
  });
  const sub = Linking.addEventListener("url", ({ url }) => {
    const parsed = parseDeepLink(url);
    if (parsed) onRoute(parsed);
  });
  return () => sub.remove();
}
