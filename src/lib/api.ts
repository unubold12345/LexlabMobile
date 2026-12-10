import Constants from "expo-constants";
import { Platform } from "react-native";

// The Lexlab web app (LawTest) on its production domain. It serves the API and the web pages
// the app links to (registration, password recovery).
export const PRODUCTION_BASE = "https://lexlab.site";

function devApiBase(): string | null {
  if (!__DEV__) return null;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `http://${window.location.hostname}:3000`;
  }
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:3000` : null;
}

export const API_BASE = (
  process.env.EXPO_PUBLIC_API_URL ||
  devApiBase() ||
  PRODUCTION_BASE
).replace(/\/$/, "");

export function apiUrl(path: string): string {
  return path.startsWith("http") ? path : `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

// The API answers every route with 503 { maintenance: true } while an admin has the site in
// maintenance mode.
export const MAINTENANCE_MESSAGE = "Lexlab шинэчлэгдэж байна. Түр хүлээгээд дахин оролдоно уу.";

export async function isMaintenance(res: Response): Promise<boolean> {
  if (res.status !== 503) return false;
  try {
    const data = (await res.clone().json()) as { maintenance?: unknown };
    return data?.maintenance === true;
  } catch {
    return false;
  }
}
