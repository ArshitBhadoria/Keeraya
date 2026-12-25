"use client";

import { useSyncExternalStore } from "react";
import {
  AUTH_STORAGE_KEY,
  HOME_VISITED_KEY,
  INTERNAL_ORIGIN_KEY,
} from "./auth-keys";

export { AUTH_STORAGE_KEY, HOME_VISITED_KEY, INTERNAL_ORIGIN_KEY };
const AUTH_CHANGE_EVENT = "keeraya-auth-change";
const PICKUP_STORAGE_KEY = "keeraya:pickup-area";
const PICKUP_CHANGE_EVENT = "keeraya-pickup-change";
const LAST_BROWSE_URL_KEY = "keeraya:last-browse-url";
const CUSTOM_ITEMS_KEY = "keeraya:custom-items";

export const DEFAULT_PICKUP_AREA = "Pimpri-Chinchwad";

export const SUGGESTED_PICKUP_AREAS = [
  "Pimpri-Chinchwad",
  "Kothrud",
  "Baner",
  "Viman Nagar",
  "Wakad",
  "Shivajinagar",
];

// Single mock user profile & notification counts — swap for Supabase user data later.
export const MOCK_USER = {
  firstName: "Yash",
  unreadRequests: 0,
  unreadMessages: 0,
};

const NOTIF_STORAGE_KEY = "keeraya:notifications";
const NOTIF_CHANGE_EVENT = "keeraya-notifications-change";

function readNotifPair(): [number, number] {
  if (typeof window === "undefined") return [0, 0];
  try {
    const raw = window.sessionStorage.getItem(NOTIF_STORAGE_KEY);
    if (!raw) return [0, 0];
    const [req, msg] = raw.split(":").map((n) => Math.max(0, Number(n) || 0));
    return [req, msg];
  } catch {
    return [0, 0];
  }
}

function getRequestsCountSnapshot(): number {
  return readNotifPair()[0];
}

function getMessagesCountSnapshot(): number {
  return readNotifPair()[1];
}

function getZeroServerSnapshot(): number {
  return 0;
}

function subscribeNotifications(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(NOTIF_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(NOTIF_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function setNotificationCounts(requests: number, messages: number): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      NOTIF_STORAGE_KEY,
      `${Math.max(0, requests)}:${Math.max(0, messages)}`
    );
    window.dispatchEvent(new Event(NOTIF_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useNotifications() {
  const unreadRequests = useSyncExternalStore(
    subscribeNotifications,
    getRequestsCountSnapshot,
    getZeroServerSnapshot
  );
  const unreadMessages = useSyncExternalStore(
    subscribeNotifications,
    getMessagesCountSnapshot,
    getZeroServerSnapshot
  );
  return { unreadRequests, unreadMessages };
}

export interface CustomListedItem {
  id: string;
  title: string;
  category:
    | "cameras"
    | "tools"
    | "cycles"
    | "gaming"
    | "books"
    | "lab-gear"
    | "speakers"
    | "camping";
  price: number;
  deposit: number;
  rating: number;
  owner: string;
  condition: "Like new" | "Good" | "Fair";
  distance: number;
  photo: string;
  alt: string;
  availableDates: { from: string; to: string }[];
  createdAt: string;
}

/**
 * Only allows internal relative paths starting with a single "/".
 * Rejects protocol-relative ("//..."), backslash ("/\..."), and external URLs.
 */
export function getSafeNextUrl(
  next: string | null | undefined,
  fallback = "/"
): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }
  return trimmed;
}

export function buildLoginHref(nextPath: string): string {
  const safe = getSafeNextUrl(nextPath, "/");
  return `/login?next=${encodeURIComponent(safe)}`;
}

// Single mock auth store — swap for Supabase Auth session listener later.
function getAuthSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(AUTH_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function signInMock(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, "1");
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function signOutMock(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(HOME_VISITED_KEY);
    window.sessionStorage.removeItem(INTERNAL_ORIGIN_KEY);
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useAuth() {
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerSnapshot
  );

  return {
    isLoggedIn,
    user: isLoggedIn ? MOCK_USER : null,
    signIn: signInMock,
    signOut: signOutMock,
  };
}

// Shared Pickup Area store — accessible from Navbar and other pages.
function getPickupSnapshot(): string {
  if (typeof window === "undefined") return DEFAULT_PICKUP_AREA;
  try {
    return (
      window.sessionStorage.getItem(PICKUP_STORAGE_KEY) || DEFAULT_PICKUP_AREA
    );
  } catch {
    return DEFAULT_PICKUP_AREA;
  }
}

function getPickupServerSnapshot(): string {
  return DEFAULT_PICKUP_AREA;
}

function subscribePickup(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(PICKUP_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(PICKUP_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function setPickupAreaValue(area: string): void {
  if (typeof window === "undefined") return;
  const trimmed = area.trim() || DEFAULT_PICKUP_AREA;
  try {
    window.sessionStorage.setItem(PICKUP_STORAGE_KEY, trimmed);
    window.dispatchEvent(new Event(PICKUP_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function usePickupArea() {
  const pickupArea = useSyncExternalStore(
    subscribePickup,
    getPickupSnapshot,
    getPickupServerSnapshot
  );

  return {
    pickupArea,
    setPickupArea: setPickupAreaValue,
  };
}

export function saveLastBrowseUrl(url: string): void {
  if (typeof window === "undefined") return;
  const safe = getSafeNextUrl(url, "/browse");
  if (!safe.startsWith("/browse")) return;
  try {
    window.sessionStorage.setItem(LAST_BROWSE_URL_KEY, safe);
  } catch {
    // Ignore storage errors
  }
}

export function getLastBrowseUrl(): string {
  if (typeof window === "undefined") return "/browse";
  try {
    return getSafeNextUrl(
      window.sessionStorage.getItem(LAST_BROWSE_URL_KEY),
      "/browse"
    );
  } catch {
    return "/browse";
  }
}

export function saveCustomListedItem(item: CustomListedItem): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(CUSTOM_ITEMS_KEY);
    const list: CustomListedItem[] = raw ? JSON.parse(raw) : [];
    const next = [item, ...list.filter((entry) => entry.id !== item.id)];
    window.sessionStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export function getCustomListedItem(id: string): CustomListedItem | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CUSTOM_ITEMS_KEY);
    if (!raw) return null;
    const list: CustomListedItem[] = JSON.parse(raw);
    return list.find((entry) => entry.id === id) ?? null;
  } catch {
    return null;
  }
}
