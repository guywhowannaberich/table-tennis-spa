import { playersData } from './data/players.js';

export const routes = {
  '#/': {
    title: 'Нүүр хуудас',
    view: () => `
      <section class="hero is-info is-bold">
        <div class="hero-body">
          <div class="container">
            <h1 class="title is-2">
              <i class="fas fa-table-tennis mr-2"></i>
              Ширээний Теннисний Клуб ба Тамирчдын Портал
            </h1>
            <h2 class="subtitle">
              Single Page Application (SPA) — Лабораторийн ажил №5 (Бүлэг 2.6–2.9)
            </h2>
            <div class="buttons mt-4">
              <a href="#/players" class="button is-light is-medium">
                <span class="icon"><i class="fas fa-search"></i></span>
                <span>Тамирчид ба Хайлт</span>
              </a>
              <a href="#/rating-calc" class="button is-dark is-medium">
                <span class="icon"><i class="fas fa-calculator"></i></span>
                <span>Чансаа тооцоолуур</span>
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
                <h3 class="title is-5"><i class="fas fa-database has-text-info"></i> Динамик өгөгдөл (2.6)</h3>
                <p>Тамирчдын чансаа, барилт, хэрэгслийн мэдээллийг тусдаа JS модулиас уншиж харуулна.</p>
              </div>
            </div>
            <div class="column">
              <div class="box">
                <h3 class="title is-5"><i class="fas fa-filter has-text-success"></i> Хайлт ба Шүүлтүүр (2.7–2.8)</h3>
                <p>Тамирчны нэрээр хайх болон спортын цол, зэргээр шүүх боломжтой.</p>
              </div>
            </div>
            <div class="column">
              <div class="box">
                <h3 class="title is-5"><i class="fas fa-chart-line has-text-warning"></i> Профайл ба Тооцоолуур (2.9)</h3>
                <p>Тамирчин бүрийн дэлгэрэнгүй профайл болон хожлын онооны өсөлтийг тооцоолно.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `
  },

  '#/players': {
    title: 'Тамирчдын чансаа',
    view: () => {
      const titles = ['Бүгд', ...new Set(playersData.map(p => p.rankTitle))];
      return `
        <section class="section">
          <div class="container">
            <h1 class="title is-3">Клубын шилдэг тамирчдын чансаа (2026)</h1>

            <!-- 2.7: Хайлт болон цол зэргээр шүүх хэсэг -->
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

            <div id="playerCount" class="mb-3 has-text-grey">Нийт: ${playersData.length} тамирчин</div>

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
                ${renderPlayerRows(playersData)}
              </tbody>
            </table>
          </div>
        </section>
      `;
    }
  },

  '#/player-detail': {
    title: 'Тамирчны профайл',
    view: (params) => {
      const id = Number(params?.get('id'));
      const player = playersData.find(p => p.id === id);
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
              <p class="subtitle is-5 has-text-grey">${player.bio}</p>
              <hr>
              <div class="columns has-text-centered mt-3">
                <div class="column"><div class="notification is-warning is-light"><strong>${player.rating} оноо</strong><br>Чансаа</div></div>
                <div class="column"><div class="notification is-info is-light"><strong>${player.matches} тоглолт</strong><br>Нийт тоглосон</div></div>
                <div class="column"><div class="notification is-success is-light"><strong>${player.wins} хожил (${winRate}%)</strong><br>Амжилт</div></div>
              </div>
              <div class="content mt-4">
                <p><strong>Үндсэн барилт:</strong> ${player.grip}</p>
                <p><strong>Ашигладаг мод (Blade):</strong> ${player.blade}</p>
                <p><strong>Ашигладаг резин (Rubber):</strong> ${player.rubber}</p>
              </div>
            </div>
          </div>
        </section>
      `;
    }
  },

  '#/rating-calc': {
    title: 'Чансааны оноо тооцоолуур',
    view: () => `
      <section class="section">
        <div class="container">
          <h1 class="title is-3">Тэмцээний чансааны оноо тооцоолох (2.9)</h1>
          <div class="box">
            <div class="columns">
              <div class="column is-5">
                <label class="label">Тамирчин сонгох:</label>
                <div class="select is-fullwidth">
                  <select id="calcPlayerSelect">
                    ${playersData.map(p => `<option value="${p.id}">${p.name} (${p.rating} оноо)</option>`).join('')}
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
    `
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
            <h1 class="title is-4">Лабораторийн ажил №5 — Төслийн мэдээлэл</h1>
            <p>
              Энэхүү <strong>"Ширээний Теннисний Клуб ба Тамирчдын Портал"</strong> SPA аппликейшнийг 
              <strong>Тэмүүлэн (swe2461078)</strong> миний бие SPA номын 2.6–2.9-р бүлгийн загварыг өөр сэдэв дээр 
              бүрэн өөрчлөн бие даан хөгжүүлэв.
            </p>
          </div>
        </div>
      </section>
    `
  },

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
        <a href="#/player-detail?id=${player.id}" class="button is-small is-info is-outlined">
          Дэлгэрэнгүй
        </a>
      </td>
    </tr>
  `
    )
    .join('');
}