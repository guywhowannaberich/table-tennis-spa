import { routes, renderPlayerRows } from './routes.js';
import { renderLayout } from './layout/pageLayout.js';
import { playersData } from './data/players.js';

export function router() {
  const fullHash = window.location.hash || '#/';
  const [path, queryString] = fullHash.split('?');
  const params = new URLSearchParams(queryString || '');

  const route = routes[path] || routes['404'];
  const appContainer = document.getElementById('app');

  document.title = `${route.title} | Монголын Ширээний Теннис SPA`;
  appContainer.innerHTML = renderLayout(route.view(params));

  // Идэвхтэй цэсийг тодруулах
  document.querySelectorAll('.navbar-menu .navbar-item').forEach(item => {
    item.classList.toggle('is-active', item.getAttribute('href') === path);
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

  // 2.7–2.8: Тамирчны нэрээр хайх ба цолоор шүүх
  const searchInput = document.getElementById('playerSearchInput');
  const rankFilter = document.getElementById('rankFilter');
  if (searchInput && rankFilter) {
    const filterPlayers = () => {
      const keyword = searchInput.value.toLowerCase().trim();
      const selectedRank = rankFilter.value;

      const filtered = playersData.filter(player => {
        const matchesName = player.name.toLowerCase().includes(keyword);
        const matchesRank = selectedRank === 'Бүгд' || player.rankTitle === selectedRank;
        return matchesName && matchesRank;
      });

      document.getElementById('playersTableBody').innerHTML = renderPlayerRows(filtered);
      document.getElementById('playerCount').textContent = `Олдсон: ${filtered.length} тамирчин`;
    };

    searchInput.addEventListener('input', filterPlayers);
    rankFilter.addEventListener('change', filterPlayers);
  }

  // 2.9: Чансааны оноо тооцоолох эвент
  const calcBtn = document.getElementById('calcRatingBtn');
  if (calcBtn) {
    const calculateRating = () => {
      const playerId = Number(document.getElementById('calcPlayerSelect').value);
      const wins = Number(document.getElementById('calcWinsInput').value) || 0;
      const losses = Number(document.getElementById('calcLossesInput').value) || 0;
      const player = playersData.find(p => p.id === playerId);
      if (!player) return;

      const delta = wins * 12 - losses * 8;
      const newRating = player.rating + delta;
      const sign = delta >= 0 ? `+${delta}` : `${delta}`;

      document.getElementById('ratingCalcResult').innerHTML = `
        <div class="notification is-info is-light">
          <h4 class="title is-5">${player.name} — Тэмцээний дараах чансааны тооцоо:</h4>
          <p>
            <strong>Өмнөх оноо:</strong> ${player.rating} |
            <strong>Өөрчлөлт:</strong> ${sign} оноо (${wins} хожил, ${losses} хожигдол) |
            <strong>Шинэ чансаа:</strong> <span class="tag is-info is-medium">${newRating} оноо</span>
          </p>
        </div>
      `;
    };
    calcBtn.addEventListener('click', calculateRating);
    calculateRating();
  }
}

export function initRouter() {
  window.addEventListener('hashchange', router);
  router();
}