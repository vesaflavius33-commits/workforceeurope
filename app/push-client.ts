"use client";

import { supabase } from "./supabase";

// Notificările pe dispozitivul acesta: pornite, oprite, ținute la zi.
export type PushState = "loading" | "ios" | "old" | "denied" | "off" | "on";

// Se trimite când notificările pornesc sau se opresc, ca secțiunea și fereastra să arate la fel.
export const PUSH_CHANGED = "fidelis-push-changed";
const changed = () => window.dispatchEvent(new Event(PUSH_CHANGED));

export async function askPush(body: Record<string, unknown>): Promise<{ result?: string; key?: string } | null> {
  const { data } = await supabase.auth.getSession();
  const res = await fetch("/api/push", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, accessToken: data.session?.access_token }),
  }).catch(() => null);
  return (await res?.json().catch(() => null)) ?? null;
}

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

// Cine avea notificările pornite când a ieșit din cont: la următoarea intrare pornesc singure,
// fără altă întrebare. Doar pentru același cont, nu pentru altcineva de pe același dispozitiv.
const BACK = "fidelis-push-back";
const userId = async () => (await supabase.auth.getSession()).data.session?.user.id;
export async function pushComesBack() {
  try {
    const id = localStorage.getItem(BACK);
    return !!id && supported() && Notification.permission === "granted" && id === (await userId());
  } catch {
    return false;
  }
}

export const pushKey = async () => (await askPush({ action: "key" }))?.key ?? null;

const bytes = (key: string) =>
  Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

// Întrebarea telefonului trebuie să vină imediat după apăsare, deci permisiunea se cere prima.
export async function enablePush(language: string, getKey: () => Promise<string | null>): Promise<PushState | "failed"> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return permission === "denied" ? "denied" : "off";
    // Dacă browserul nu răspunde, omul vede că nu a mers și poate încerca din nou.
    return await Promise.race([
      subscribe(language, getKey),
      new Promise<"failed">((done) => setTimeout(() => done("failed"), 20_000)),
    ]);
  } catch {
    return "failed";
  }
}

async function subscribe(language: string, getKey: () => Promise<string | null>): Promise<PushState | "failed"> {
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
  if (await save(subscription, language)) {
    try {
      localStorage.removeItem(BACK);
    } catch {}
    changed();
    return "on";
  }
  await subscription.unsubscribe();
  return "failed";
}

// La ieșirea din cont se opresc, ca să nu ajungă la altcineva pe același telefon.
export async function pausePush() {
  try {
    const id = (await current()) && (await userId());
    if (id) localStorage.setItem(BACK, id);
  } catch {}
  return disablePush();
}

export async function disablePush() {
  try {
    const subscription = await current();
    if (!subscription) return true;
    const [stopped] = await Promise.all([
      subscription.unsubscribe(),
      supabase.rpc("push_remove", { p_endpoint: subscription.endpoint }),
    ]);
    changed();
    return stopped;
  } catch {
    return false;
  }
}

let resuming = false;
// La deschiderea contului: dispozitivul ține de contul conectat și de limba folosită acum.
export async function syncPush(language: string) {
  try {
    const subscription = await current();
    if (subscription) {
      if (Notification.permission === "granted") await save(subscription, language);
    } else if (!resuming && (await pushComesBack())) {
      resuming = true;
      await subscribe(language, pushKey).finally(() => (resuming = false));
    }
  } catch {}
}

export const pushEndpoint = async () => (await current())?.endpoint;
