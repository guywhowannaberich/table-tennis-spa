import { getAllPlayers, getSquad } from './storage/storage.js';
import { csharpRoutes } from './pages/csharpPages.js';

export const routes = {
  '#/': {
    title: 'Нүүр хуудас',
    view: () => {
      const totalPlayers = getAllPlayers().length;
      const squadCount = getSquad().length;
      return `
        <section class="hero is-info is-bold">
          <div class="hero-body">
            <div class="container">
              <h1 class="title is-2">
                <i class="fas fa-table-tennis mr-2"></i>
                Ширээний Теннисний Клуб ба Тамирчдын Портал
              </h1>
              <h2 class="subtitle">
                Single Page Application (SPA) — Лабораторийн ажил №6 (Бүлэг 2.10–2.13)
              </h2>
              <div class="buttons mt-4">
                <a href="#/players" class="button is-light is-medium">
                  <span class="icon"><i class="fas fa-users"></i></span>
                  <span>Тамирчид (${totalPlayers})</span>
                </a>
                <a href="#/squad" class="button is-warning is-medium">
                  <span class="icon"><i class="fas fa-trophy"></i></span>
                  <span>Шигшээ баг (${squadCount})</span>
                </a>
                <a href="#/add-player" class="button is-dark is-medium">
                  <span class="icon"><i class="fas fa-user-plus"></i></span>
                  <span>Тамирчин нэмэх</span>
                </a>
                <a href="#/csharp" class="button is-link is-medium">
                  <span class="icon"><i class="fas fa-code"></i></span>
                  <span>C# Лаб 6</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="columns">
              <div class="column">
                <div class="box">
                  <h3 class="title is-5"><i class="fas fa-hdd has-text-info"></i> LocalStorage хадгалалт (2.10)</h3>
                  <p>Шинээр бүртгэсэн тамирчин болон багийн бүрэлдэхүүн хөтчийн санах ойд хадгалагдаж хуудас сэргээхэд устахгүй.</p>
                </div>
              </div>
              <div class="column">
                <div class="box">
                  <h3 class="title is-5"><i class="fas fa-users-cog has-text-success"></i> Шигшээ баг бүрдүүлэх (2.11 & 2.13)</h3>
                  <p>Тэмцээнд оролцох багийн бүрэлдэхүүнийг сонгож, багийн дундаж чансаа болон хожлын хувийг нэгтгэн хянана.</p>
                </div>
              </div>
              <div class="column">
                <div class="box">
                  <h3 class="title is-5"><i class="fas fa-user-edit has-text-warning"></i> Тамирчин бүртгэх (2.12)</h3>
                  <p>Клубт шинээр элссэн тамирчны мэдээллийг баталгаажуулалттай (Validation) формоор бүртгэнэ.</p>
                </div>
              </div>
              <div class="column">
                <a href="#/csharp" class="box" style="display:block;height:100%">
                  <h3 class="title is-5"><i class="fas fa-code has-text-link"></i> C# Лаб 6</h3>
                  <p class="has-text-dark">Функц заагч, программын алдаа, индекс, parameter — 14 жишээний код, үр дүн, тайлбар.</p>
                </a>
              </div>
            </div>
          </div>
        </section>
      `;
    }
  },

  '#/players': {
    title: 'Тамирчдын чансаа',
    view: () => {
      const players = getAllPlayers();
      const titles = ['Бүгд', ...new Set(players.map(p => p.rankTitle))];
      return `
        <section class="section">
          <div class="container">
            <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
              <h1 class="title is-3 mb-0">Клубын шилдэг тамирчдын чансаа (2026)</h1>
              <a href="#/add-player" class="button is-info">
                <span class="icon"><i class="fas fa-user-plus"></i></span>
                <span>Тамирчин нэмэх</span>
              </a>
            </div>

            <div class="box has-background-light">
              <div class="columns">
                <div class="column is-7">
                  <label class="label">Тамирчны нэрээр хайх:</label>
                  <div class="control has-icons-left">
                    <input id="playerSearchInput" class="input" type="text" placeholder="Жишээ нь: Эрдэнэбаяр, Тэмүүлэн...">
                    <span class="icon is-left"><i class="fas fa-search"></i></span>
                  </div>
                </div>
                <div class="column is-5">
                  <label class="label">Спортын цол / зэргээр шүүх:</label>
                  <div class="select is-fullwidth">
                    <select id="rankFilter">
                      ${titles.map(t => `<option value="${t}">${t}</option>`).join('')}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div id="playerCount" class="mb-3 has-text-grey">Нийт: ${players.length} тамирчин</div>

            <table class="table is-fullwidth is-striped is-hoverable is-bordered">
              <thead>
                <tr class="has-background-info-light">
                  <th>Байр</th>
                  <th>Тамирчны нэр</th>
                  <th>Цол / Зэрэг</th>
                  <th>Үндсэн барилт</th>
                  <th>Чансааны оноо</th>
                  <th>Хожлын хувь</th>
                  <th>Үйлдэл</th>
                </tr>
              </thead>
              <tbody id="playersTableBody">
                ${renderPlayerRows(players)}
              </tbody>
            </table>
          </div>
        </section>
      `;
    }
  },

  '#/squad': {
    title: 'Шигшээ багийн бүрэлдэхүүн',
    view: () => {
      const squad = getSquad();
      const count = squad.length;
      const totalRating = squad.reduce((sum, p) => sum + p.rating, 0);
      const avgRating = count > 0 ? (totalRating / count).toFixed(0) : 0;
      const avgWinRate = count > 0 ? (squad.reduce((sum, p) => sum + p.winRate, 0) / count).toFixed(1) : 0;

      return `
        <section class="section">
          <div class="container">
            <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
              <h1 class="title is-3 mb-0">Тэмцээний шигшээ багийн бүрэлдэхүүн (2.11 & 2.13)</h1>
              ${count > 0 ? `<button id="clearSquadBtn" class="button is-danger is-outlined">Бүрэлдэхүүн цэвэрлэх</button>` : ''}
            </div>

            <!-- 2.13: Багийн нэгдсэн статистик хянах самбар -->
            <div class="columns has-text-centered mb-5">
              <div class="column"><div class="notification is-info is-light"><strong class="is-size-4">${count} тамирчин</strong><br>Багийн бүрэлдэхүүн</div></div>
              <div class="column"><div class="notification is-warning is-light"><strong class="is-size-4">${totalRating} оноо</strong><br>Нийт чансааны оноо</div></div>
              <div class="column"><div class="notification is-success is-light"><strong class="is-size-4">${avgRating} оноо</strong><br>Дундаж чансаа</div></div>
              <div class="column"><div class="notification is-danger is-light"><strong class="is-size-4">${avgWinRate}%</strong><br>Дундаж хожлын хувь</div></div>
            </div>

            ${
              count === 0
                ? `<div class="box has-text-centered py-6">
                    <p class="subtitle has-text-grey">Шигшээ багт тамирчин сонгогдоогүй байна.</p>
                    <a href="#/players" class="button is-info">Тамирчдын жагсаалтаас нэмэх</a>
                   </div>`
                : `<table class="table is-fullwidth is-striped is-bordered">
                    <thead>
                      <tr class="has-background-warning-light">
                        <th>№</th>
                        <th>Тамирчны нэр</th>
                        <th>Цол / Зэрэг</th>
                        <th>Үүрэг</th>
                        <th>Чансаа</th>
                        <th>Хожлын хувь</th>
                        <th>Хасах</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${squad
                        .map(
                          (item, idx) => `
                        <tr>
                          <td>${idx + 1}</td>
                          <td><strong>${item.name}</strong></td>
                          <td><span class="tag is-info is-light">${item.rankTitle}</span></td>
                          <td>${item.role}</td>
                          <td><strong>${item.rating}</strong></td>
                          <td>${item.winRate}%</td>
                          <td>
                            <button class="button is-small is-danger is-light remove-squad-btn" data-id="${item.entryId}">
                              <i class="fas fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      `
                        )
                        .join('')}
                    </tbody>
                  </table>`
            }
          </div>
        </section>
      `;
    }
  },

  '#/add-player': {
    title: 'Шинэ тамирчин бүртгэх',
    view: () => `
      <section class="section">
        <div class="container" style="max-width: 720px;">
          <h1 class="title is-3">Клубт шинэ тамирчин бүртгэх (2.12)</h1>
          <form id="addPlayerForm" class="box">
            <div class="field">
              <label class="label">Тамирчны овог, нэр *</label>
              <div class="control">
                <input id="newPlayerName" class="input" type="text" placeholder="Жишээ нь: Б. Төгөлдөр" required>
              </div>
            </div>

            <div class="columns">
              <div class="column">
                <label class="label">Спортын цол / зэрэг *</label>
                <div class="select is-fullwidth">
                  <select id="newPlayerRank">
                    <option value="ОУХМ">ОУХМ</option>
                    <option value="Спортын мастер">Спортын мастер</option>
                    <option value="I зэрэг">I зэрэг</option>
                    <option value="II зэрэг">II зэрэг</option>
                    <option value="III зэрэг">III зэрэг</option>
                  </select>
                </div>
              </div>
              <div class="column">
                <label class="label">Үндсэн барилт *</label>
                <div class="select is-fullwidth">
                  <select id="newPlayerGrip">
                    <option value="Shakehand (Довтлогч)">Shakehand (Довтлогч)</option>
                    <option value="Shakehand (Хосолсон)">Shakehand (Хосолсон)</option>
                    <option value="Shakehand (Хамгаалагч)">Shakehand (Хамгаалагч)</option>
                    <option value="Penhold (Төв талбайн)">Penhold (Төв талбайн)</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="columns">
              <div class="column">
                <label class="label">Чансааны оноо *</label>
                <input id="newPlayerRating" class="input" type="number" min="1000" max="3000" placeholder="1950" required>
              </div>
              <div class="column">
                <label class="label">Нийт тоглолт *</label>
                <input id="newPlayerMatches" class="input" type="number" min="1" max="1000" placeholder="40" required>
              </div>
              <div class="column">
                <label class="label">Хожсон тоо *</label>
                <input id="newPlayerWins" class="input" type="number" min="0" max="1000" placeholder="28" required>
              </div>
            </div>

            <div class="columns">
              <div class="column">
                <label class="label">Мод (Blade)</label>
                <input id="newPlayerBlade" class="input" type="text" placeholder="Butterfly Petr Korbel">
              </div>
              <div class="column">
                <label class="label">Резин (Rubber)</label>
                <input id="newPlayerRubber" class="input" type="text" placeholder="Tenergy 05 / Rozena">
              </div>
            </div>

            <div class="field">
              <label class="label">Товч танилцуулга</label>
              <textarea id="newPlayerBio" class="textarea" rows="2" placeholder="Тамирчны амжилт, тоглолтын онцлог..."></textarea>
            </div>

            <div id="playerFormMsg" class="mb-3"></div>

            <div class="buttons">
              <button type="submit" class="button is-info">
                <span class="icon"><i class="fas fa-save"></i></span>
                <span>Бүртгэх</span>
              </button>
              <a href="#/players" class="button is-light">Буцах</a>
            </div>
          </form>
        </div>
      </section>
    `
  },

  '#/player-detail': {
    title: 'Тамирчны профайл',
    view: (params) => {
      const id = Number(params?.get('id'));
      const player = getAllPlayers().find(p => p.id === id);
      if (!player) {
        return `
          <section class="section has-text-centered">
            <h2 class="title is-4 has-text-danger">Тамирчны мэдээлэл олдсонгүй</h2>
            <a href="#/players" class="button is-info">Жагсаалт руу буцах</a>
          </section>
        `;
      }
      const winRate = ((player.wins / player.matches) * 100).toFixed(1);
      return `
        <section class="section">
          <div class="container">
            <a href="#/players" class="button is-light mb-4">
              <span class="icon"><i class="fas fa-arrow-left"></i></span>
              <span>Буцах</span>
            </a>
            <div class="box">
              <span class="tag is-info is-medium mb-2">${player.rankTitle}</span>
              <h1 class="title is-2">${player.name}</h1>
              <p class="subtitle is-5 has-text-grey">${player.bio || 'Клубын тамирчин.'}</p>
              <hr>
              <div class="columns has-text-centered mt-3">
                <div class="column"><div class="notification is-warning is-light"><strong>${player.rating} оноо</strong><br>Чансаа</div></div>
                <div class="column"><div class="notification is-info is-light"><strong>${player.matches} тоглолт</strong><br>Нийт тоглосон</div></div>
                <div class="column"><div class="notification is-success is-light"><strong>${player.wins} хожил (${winRate}%)</strong><br>Амжилт</div></div>
              </div>
              <div class="content mt-4">
                <p><strong>Үндсэн барилт:</strong> ${player.grip}</p>
                <p><strong>Ашигладаг мод (Blade):</strong> ${player.blade || 'Тодорхойгүй'}</p>
                <p><strong>Ашигладаг резин (Rubber):</strong> ${player.rubber || 'Тодорхойгүй'}</p>
              </div>
              <div class="field has-addons mt-4">
                <div class="control">
                  <div class="select">
                    <select id="squadRoleSelect">
                      <option value="Үндсэн тоглогч (Ганцаарчилсан)">Үндсэн тоглогч (Ганцаарчилсан)</option>
                      <option value="Хосын төрөл">Хосын төрөл</option>
                      <option value="Нөөц тоглогч">Нөөц тоглогч</option>
                    </select>
                  </div>
                </div>
                <div class="control">
                  <button id="addDetailSquadBtn" data-id="${player.id}" class="button is-warning">
                    <span class="icon"><i class="fas fa-plus"></i></span>
                    <span>Шигшээ багт нэмэх</span>
                  </button>
                </div>
              </div>
              <div id="detailSquadMsg" class="mt-2"></div>
            </div>
          </div>
        </section>
      `;
    }
  },

  '#/rating-calc': {
    title: 'Чансааны оноо тооцоолуур',
    view: () => {
      const players = getAllPlayers();
      return `
        <section class="section">
          <div class="container">
            <h1 class="title is-3">Тэмцээний чансааны оноо тооцоолох</h1>
            <div class="box">
              <div class="columns">
                <div class="column is-5">
                  <label class="label">Тамирчин сонгох:</label>
                  <div class="select is-fullwidth">
                    <select id="calcPlayerSelect">
                      ${players.map(p => `<option value="${p.id}">${p.name} (${p.rating} оноо)</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="column is-3">
                  <label class="label">Хожсон тоглолт:</label>
                  <input id="calcWinsInput" class="input" type="number" value="4" min="0" max="50">
                </div>
                <div class="column is-2">
                  <label class="label">Хожигдсон:</label>
                  <input id="calcLossesInput" class="input" type="number" value="1" min="0" max="50">
                </div>
                <div class="column is-2 is-flex is-align-items-flex-end">
                  <button id="calcRatingBtn" class="button is-info is-fullwidth">Тооцоолох</button>
                </div>
              </div>
              <div id="ratingCalcResult" class="mt-4"></div>
            </div>
          </div>
        </section>
      `;
    }
  },

  '#/equipment': {
    title: 'Цохиур ба Хэрэгсэл',
    view: () => `
      <section class="section">
        <div class="container">
          <h1 class="title is-3">Мэргэжлийн ширээний теннисний хэрэгслийн танилцуулга</h1>
          <div class="columns mt-4">
            <div class="column">
              <div class="card">
                <div class="card-content">
                  <span class="tag is-info mb-2">Мод (Blade)</span>
                  <p class="title is-4">Butterfly Viscaria ALC</p>
                  <p class="subtitle is-6 has-text-grey">Arylate-Carbon давхаргатай довтолгооны мод</p>
                  <div class="content">Хурд болон хяналтын тэнцвэрийг дээд зэргээр хангадаг дэлхийн шилдэг тамирчдын сонголт.</div>
                </div>
              </div>
            </div>
            <div class="column">
              <div class="card">
                <div class="card-content">
                  <span class="tag is-danger mb-2">Резин (Rubber)</span>
                  <p class="title is-4">Butterfly Tenergy 05 / Dignics 09C</p>
                  <p class="subtitle is-6 has-text-grey">Өндөр эргэлттэй (Spin) мэргэжлийн резин</p>
                  <div class="content">Топспин болон ширээний ойроос хүчтэй эргэлттэй цохилт хийхэд зориулагдсан.</div>
                </div>
              </div>
            </div>
            <div class="column">
              <div class="card">
                <div class="card-content">
                  <span class="tag is-warning mb-2">Бөмбөг (Ball)</span>
                  <p class="title is-4">DHS D40+ 3-Star ITTF</p>
                  <p class="subtitle is-6 has-text-grey">Олон улсын тэмцээний стандарт 40мм ABS бөмбөг</p>
                  <div class="content">Ойлт жигд, эдэлгээ сайтай олон улсын ширээний теннисний холбооноос баталгаажсан бөмбөг.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `
  },

  '#/about': {
    title: 'Клубын тухай',
    view: () => `
      <section class="section">
        <div class="container">
          <div class="notification is-info is-light">
            <h1 class="title is-4">Лабораторийн ажил №6 — Төслийн мэдээлэл</h1>
            <p>
              Энэхүү <strong>"Ширээний Теннисний Клуб ба Тамирчдын Портал"</strong> SPA аппликейшнийг 
              <strong>Тэмүүлэн (swe2461078)</strong> миний бие SPA номын 2.10–2.13-р бүлгийн загварыг өөр сэдэв дээр 
              бүрэн өөрчлөн бие даан хөгжүүлэв.
            </p>
          </div>
        </div>
      </section>
    `
  },

  ...csharpRoutes,

  '404': {
    title: 'Хуудас олдсонгүй',
    view: () => `
      <section class="section has-text-centered">
        <h1 class="title is-1 has-text-danger">404</h1>
        <p class="subtitle">Уучлаарай, таны хайсан хуудас олдсонгүй.</p>
        <a href="#/" class="button is-info">Нүүр хуудас руу буцах</a>
      </section>
    `
  }
};

export function renderPlayerRows(list) {
  if (list.length === 0) {
    return `<tr><td colspan="7" class="has-text-centered has-text-grey">Тохирох тамирчин олдсонгүй.</td></tr>`;
  }
  return list
    .map(
      (player, index) => `
    <tr>
      <td><strong>${index + 1}</strong></td>
      <td>${player.name}</td>
      <td><span class="tag is-info is-light">${player.rankTitle}</span></td>
      <td>${player.grip}</td>
      <td><strong>${player.rating}</strong></td>
      <td>${((player.wins / player.matches) * 100).toFixed(0)}%</td>
      <td>
        <div class="buttons are-small">
          <a href="#/player-detail?id=${player.id}" class="button is-info is-outlined">Профайл</a>
          <button class="button is-warning is-light quick-add-squad" data-id="${player.id}">+ Баг</button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}