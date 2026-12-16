import { DEFAULT_ROUTE } from "./routes.js";
import { setActiveNavLink } from "./components/navbar.js";
import { t } from "./i18n/i18n.js";

// URL-ийн # (hash) хэсэг өөрчлөгдөхөд тохирох хуудсыг зурна.
// Жишээ: index.html#/tournaments → routes["#/tournaments"].render()
//   - "#/tournament?id=..." гэх мэт query-тэй hash-ийг таньдаг
//   - "#/" эсвэл хоосон hash ирвэл нүүр хуудас руу шилжүүлнэ
//   - renderRoute-ийг буцаадаг — хэл солигдоход app.js тухайн хуудсыг дахин зурна
export function initRouter(routes) {
  function renderRoute({ keepScroll = false } = {}) {
    const hash = (window.location.hash || DEFAULT_ROUTE).split("?")[0];
    if (hash === "#/" || hash === "#") {
      window.location.replace(DEFAULT_ROUTE);
      return;
    }

    const route = routes[hash] || routes["#/404"];
    // Зарим хуудас өгөгдлөө async ачаалдаг — алдааг консолд гаргаж, хуудас эвдрэхээс сэргийлнэ
    Promise.resolve(route.render()).catch((err) => console.error(err));

    document.title = `${route.title ? route.title() : t(route.titleKey)} | Ping Pong MN`;
    setActiveNavLink(hash);
    if (!keepScroll) window.scrollTo({ top: 0 });
  }

  renderRoute();
  window.addEventListener("hashchange", () => renderRoute());
  return renderRoute;
}
