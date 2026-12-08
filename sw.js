// 공주소방서 뉴스 상황판 - 알림 받기 (웹 푸시)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  const title = d.title || "공주소방서 뉴스 상황판";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || "새 기사가 있습니다.",
    icon: "icon-192.png?v=2",
    badge: "badge.png?v=2",
    tag: "gongju-news",
    renotify: true,
    data: { url: d.url || "./" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const page = new URL("./", self.registration.scope).href;
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    // 상황판으로 가는 알림이면 열려 있는 상황판 창을 앞으로
    if (url === page) for (const w of wins) if (w.url.startsWith(page)) { await w.focus(); w.postMessage("reload"); return; }
    await self.clients.openWindow(url);
  })());
});
