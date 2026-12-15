import { routes } from './routes.js';
import { renderLayout } from './layout/pageLayout.js';

export function router() {
  const hash = window.location.hash || '#/';
  const route = routes[hash] || routes['404'];
  const appContainer = document.getElementById('app');

  document.title = `${route.title} | Монголын Ширээний Теннис SPA`;
  appContainer.innerHTML = renderLayout(route.view());

  // Идэвхтэй цэсийг тодруулах
  document.querySelectorAll('.navbar-menu .navbar-item').forEach(item => {
    item.classList.toggle('is-active', item.getAttribute('href') === hash);
  });

  // Гар утасны burger цэс
  const burger = document.querySelector('.navbar-burger');
  const menu = document.querySelector('.navbar-menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('is-active');
      menu.classList.toggle('is-active');
    });
  }
}

export function initRouter() {
  window.addEventListener('hashchange', router);
  router();
}