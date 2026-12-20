"use client";

import { supabase } from "./supabase";

// Notificările pe dispozitivul acesta: pornite, oprite, ținute la zi.
export type PushState = "loading" | "ios" | "old" | "denied" | "off" | "on";

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

async function current() {
  if (!supported()) return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

async function save(subscription: PushSubscription, language: string) {
  const { keys } = subscription.toJSON();
  const { data } = await supabase.rpc("push_save", {
    p_endpoint: subscription.endpoint, p_p256dh: keys?.p256dh, p_auth: keys?.auth, p_language: language,
  });
  return data === "ok";
}

export async function pushState(): Promise<PushState> {
  // Pe iPhone merg doar din aplicația pusă pe ecranul principal (iOS 16.4 sau mai nou).
  if (!supported()) return isIOS() && !isInstalled() ? "ios" : "old";
  if (Notification.permission === "denied") return "denied";
  return Notification.permission === "granted" && (await current()) ? "on" : "off";
}

const bytes = (key: string) =>
  Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

// Întrebarea telefonului trebuie să vină imediat după apăsare, deci permisiunea se cere prima.
export async function enablePush(language: string, getKey: () => Promise<string | null>): Promise<PushState | "failed"> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return permission === "denied" ? "denied" : "off";
    await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
    const registration = await navigator.serviceWorker.ready;
    const key = await getKey();
    if (!key) return "failed";
    const options = { userVisibleOnly: true, applicationServerKey: bytes(key) };
    const subscription = await registration.pushManager.subscribe(options).catch(async () => {
      // O înscriere veche, făcută cu altă cheie.
      await (await registration.pushManager.getSubscription())?.unsubscribe();
      return registration.pushManager.subscribe(options);
    });
    if (await save(subscription, language)) return "on";
    await subscription.unsubscribe();
    return "failed";
  } catch {
    return "failed";
  }
}

// Și la ieșirea din cont, ca notificările să nu ajungă la altcineva pe același telefon.
export async function disablePush() {
  try {
    const subscription = await current();
    if (!subscription) return true;
    const [stopped] = await Promise.all([
      subscription.unsubscribe(),
      supabase.rpc("push_remove", { p_endpoint: subscription.endpoint }),
    ]);
    return stopped;
  } catch {
    return false;
  }
}

// La deschiderea contului: dispozitivul ține de contul conectat și de limba folosită acum.
export async function syncPush(language: string) {
  try {
    const subscription = await current();
    if (subscription && Notification.permission === "granted") await save(subscription, language);
  } catch {}
}

export const pushEndpoint = async () => (await current())?.endpoint;
