// Arată notificările trimise de app/api/push.ts. Nu păstrează pagini și nu schimbă cum se încarcă site-ul.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let note = {};
  try {
    note = event.data.json();
  } catch {}
  event.waitUntil(
    self.registration.showNotification(note.title || "Fidelis WorkForce", {
      body: note.body || "",
      icon: "/aplicatie/glob-192.png",
      badge: "/aplicatie/semn-notificare.png",
      tag: note.tag || "fidelis",
      renotify: true,
      data: { url: note.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Doar pagini de pe site.
  const url = new URL(event.notification.data?.url || "/", self.location.origin);
  const href = url.origin === self.location.origin ? url.href : self.location.origin;
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of open) {
        try {
          const page = await client.navigate(href);
          if (page) return await page.focus();
        } catch {}
      }
      return self.clients.openWindow(href);
    })()
  );
});
