import { routes, renderPlayerRows } from './routes.js';
import { renderCsSearch } from './pages/csharpPages.js';
import { toggleDone, getDoneList, getAllExamples } from './services/csharpService.js';
import { renderLayout } from './layout/pageLayout.js';
import {
  getAllPlayers,
  saveNewPlayer,
  addToSquad,
  removeFromSquad,
  clearSquad
} from './storage/storage.js';

export function router() {
  const fullHash = window.location.hash || '#/';
  const [path, queryString] = fullHash.split('?');
  const params = new URLSearchParams(queryString || '');

  const route = routes[path] || routes['404'];
  const appContainer = document.getElementById('app');

  document.title = `${route.title} | Монголын Ширээний Теннис SPA`;
  appContainer.innerHTML = renderLayout(route.view(params));

  // Идэвхтэй цэс тодруулах
  document.querySelectorAll('.navbar-menu .navbar-item').forEach(item => {
    item.classList.toggle('is-active', item.getAttribute('href') === path);
  });

  initCsharpPage(params);

  // Burger цэс
  const burger = document.querySelector('.navbar-burger');
  const menu = document.querySelector('.navbar-menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('is-active');
      menu.classList.toggle('is-active');
    });
  }

  // Хайлт, шүүлтүүр болон жагсаалтаас шууд багт нэмэх
  const searchInput = document.getElementById('playerSearchInput');
  const rankFilter = document.getElementById('rankFilter');
  const tableBody = document.getElementById('playersTableBody');

  if (searchInput && rankFilter && tableBody) {
    const filterPlayers = () => {
      const keyword = searchInput.value.toLowerCase().trim();
      const selectedRank = rankFilter.value;
      const filtered = getAllPlayers().filter(player => {
        const matchesName = player.name.toLowerCase().includes(keyword);
        const matchesRank = selectedRank === 'Бүгд' || player.rankTitle === selectedRank;
        return matchesName && matchesRank;
      });
      tableBody.innerHTML = renderPlayerRows(filtered);
      document.getElementById('playerCount').textContent = `Олдсон: ${filtered.length} тамирчин`;
    };

    searchInput.addEventListener('input', filterPlayers);
    rankFilter.addEventListener('change', filterPlayers);

    tableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('.quick-add-squad');
      if (!btn) return;
      const player = getAllPlayers().find(p => p.id === Number(btn.dataset.id));
      if (player) {
        const added = addToSquad(player);
        btn.textContent = added ? '✓ Нэмэгдлээ' : 'Бүртгэлтэй';
        btn.classList.replace('is-warning', added ? 'is-success' : 'is-light');
        setTimeout(() => {
          btn.textContent = '+ Баг';
          btn.classList.remove('is-success', 'is-light');
          btn.classList.add('is-warning');
        }, 1200);
      }
    });
  }

  // 2.12: Шинэ тамирчин бүртгэх форм
  const addPlayerForm = document.getElementById('addPlayerForm');
  if (addPlayerForm) {
    addPlayerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newPlayerName').value.trim();
      const rankTitle = document.getElementById('newPlayerRank').value;
      const grip = document.getElementById('newPlayerGrip').value;
      const rating = Number(document.getElementById('newPlayerRating').value);
      const matches = Number(document.getElementById('newPlayerMatches').value);
      const wins = Number(document.getElementById('newPlayerWins').value);
      const blade = document.getElementById('newPlayerBlade').value.trim();
      const rubber = document.getElementById('newPlayerRubber').value.trim();
      const bio = document.getElementById('newPlayerBio').value.trim();

      if (wins > matches) {
        document.getElementById('playerFormMsg').innerHTML =
          `<div class="notification is-danger is-light">Хожсон тоо нийт тоглолтоос их байж болохгүй!</div>`;
        return;
      }

      saveNewPlayer({ name, rankTitle, grip, rating, matches, wins, blade, rubber, bio });
      window.location.hash = '#/players';
    });
  }

  // 2.11: Профайл хуудаснаас шигшээ багт нэмэх
  const addDetailSquadBtn = document.getElementById('addDetailSquadBtn');
  if (addDetailSquadBtn) {
    addDetailSquadBtn.addEventListener('click', () => {
      const player = getAllPlayers().find(p => p.id === Number(addDetailSquadBtn.dataset.id));
      const role = document.getElementById('squadRoleSelect').value;
      if (player) {
        const added = addToSquad(player, role);
        document.getElementById('detailSquadMsg').innerHTML = added
          ? `<span class="tag is-success is-medium">✓ "${player.name}" шигшээ багт амжилттай нэмэгдлээ!</span>`
          : `<span class="tag is-warning is-medium">Энэ тамирчин аль хэдийн шигшээ багт бүртгэгдсэн байна.</span>`;
      }
    });
  }

  // 2.11 & 2.13: Шигшээ багаас хасах болон цэвэрлэх
  document.querySelectorAll('.remove-squad-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      removeFromSquad(btn.dataset.id);
      router();
    });
  });

  const clearSquadBtn = document.getElementById('clearSquadBtn');
  if (clearSquadBtn) {
    clearSquadBtn.addEventListener('click', () => {
      clearSquad();
      router();
    });
  }

  // Чансаа тооцоолуур
  const calcBtn = document.getElementById('calcRatingBtn');
  if (calcBtn) {
    const calculateRating = () => {
      const playerId = Number(document.getElementById('calcPlayerSelect').value);
      const wins = Number(document.getElementById('calcWinsInput').value) || 0;
      const losses = Number(document.getElementById('calcLossesInput').value) || 0;
      const player = getAllPlayers().find(p => p.id === playerId);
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

// C# Лаб 6 хуудсуудын үйлдэл: кодын өнгө, хуулах, туршсан тэмдэглэгээ, хайлт
function initCsharpPage(params) {
  if (window.hljs) {
    document.querySelectorAll('pre.cs-code code').forEach(el => window.hljs.highlightElement(el));
  }

  const exNo = params.get('ex');
  if (exNo) {
    document.getElementById('ex' + exNo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('.cs-copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const label = btn.querySelector('span:last-child');
      const text = document.getElementById('code' + btn.dataset.no).textContent;
      try {
        await navigator.clipboard.writeText(text);
        label.textContent = 'Хуулагдлаа ✓';
      } catch {
        label.textContent = 'Хуулж чадсангүй';
      }
      setTimeout(() => { label.textContent = 'Хуулах'; }, 1500);
    });
  });

  document.querySelectorAll('.cs-done-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const done = toggleDone(Number(btn.dataset.no));
      btn.classList.toggle('is-success', done);
      btn.classList.toggle('is-light', !done);
      btn.innerHTML = `<span class="icon"><i class="fas ${done ? 'fa-check-circle' : 'fa-circle'}"></i></span><span>${done ? 'Туршсан' : 'Туршаагүй'}</span>`;
    });
  });

  const searchInput = document.getElementById('csSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      document.getElementById('csSearchResult').innerHTML = renderCsSearch(searchInput.value);
    });
  }

  const bar = document.getElementById('csDoneBar');
  if (bar) {
    bar.value = getDoneList().length;
    document.getElementById('csDoneCount').textContent = `${getDoneList().length} / ${getAllExamples().length}`;
  }
}

export function initRouter() {
  window.addEventListener('hashchange', router);
  router();
}