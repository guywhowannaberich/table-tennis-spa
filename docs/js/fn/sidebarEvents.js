// Mobile sidebar-ийг нээх/хаах event-үүд.
// keydown, resize listener-ийг нэг л удаа бүртгэж, sidebar байхгүй үед юу ч хийхгүй.
let globalBound = false;

export function setSidebarOpen(open) {
  document.getElementById("appSidebar")?.classList.toggle("is-open", open);
  document.getElementById("sidebarOverlay")?.classList.toggle("is-active", open);
  document.body.style.overflow = open ? "hidden" : "";
}

export function bindSidebar() {
  document.getElementById("openSidebar")?.addEventListener("click", () => setSidebarOpen(true));
  document.getElementById("closeSidebar")?.addEventListener("click", () => setSidebarOpen(false));
  document.getElementById("sidebarOverlay")?.addEventListener("click", () => setSidebarOpen(false));

  if (globalBound) return;
  globalBound = true;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setSidebarOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setSidebarOpen(false);
  });
  window.addEventListener("hashchange", () => setSidebarOpen(false));
}
