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
              Single Page Application (SPA) — Бие даасан төсөл (Бүлэг 2.1–2.5)
            </h2>
            <div class="buttons mt-4">
              <a href="#/players" class="button is-light is-medium">
                <span class="icon"><i class="fas fa-trophy"></i></span>
                <span>Тамирчдын чансаа</span>
              </a>
              <a href="#/equipment" class="button is-dark is-medium">
                <span class="icon"><i class="fas fa-medal"></i></span>
                <span>Цохиур ба Хэрэгсэл</span>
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
                <h3 class="title is-5"><i class="fas fa-bolt has-text-info"></i> Хурдан хуудас шилжилт</h3>
                <p>Hash Router ашиглан хуудсыг дахин ачаалахгүйгээр тамирчдын мэдээлэл болон хэрэгслийн хэсэг рүү шууд шилжинэ.</p>
              </div>
            </div>
            <div class="column">
              <div class="box">
                <h3 class="title is-5"><i class="fas fa-users has-text-success"></i> Клубын чансаа</h3>
                <p>Дотоодын болон олон улсын тэмцээнд оролцож буй шилдэг тамирчдын оноо, зэрэглэлийг нэг дор харуулна.</p>
              </div>
            </div>
            <div class="column">
              <div class="box">
                <h3 class="title is-5"><i class="fas fa-layer-group has-text-warning"></i> Модульчлагдсан SPA</h3>
                <p>Navbar, Footer, Page Layout болон Routes модулиудыг цэвэр ES6 JavaScript дээр зохион байгуулсан.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `
  },

  '#/players': {
    title: 'Тамирчдын чансаа',
    view: () => `
      <section class="section">
        <div class="container">
          <h1 class="title is-3">Клубын шилдэг тамирчдын чансаа (2026)</h1>
          <p class="subtitle is-6 has-text-grey">Улсын аварга шалгаруулах болон клубын дотоод лигийн онооны нэгдсэн хүснэгт</p>
          <table class="table is-fullwidth is-striped is-hoverable is-bordered">
            <thead>
              <tr class="has-background-info-light">
                <th>Байр</th>
                <th>Тамирчны нэр</th>
                <th>Цол / Зэрэг</th>
                <th>Үндсэн барилт</th>
                <th>Чансааны оноо</th>
                <th>Хожлын хувь</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1</strong></td>
                <td>Б. Эрдэнэбаяр</td>
                <td><span class="tag is-warning">ОУХМ</span></td>
                <td>Shakehand (Довтлогч)</td>
                <td>2450</td>
                <td>84%</td>
              </tr>
              <tr>
                <td><strong>2</strong></td>
                <td>Г. Тэмүүлэн</td>
                <td><span class="tag is-info">Спортын мастер</span></td>
                <td>Shakehand (Хосолсон)</td>
                <td>2310</td>
                <td>79%</td>
              </tr>
              <tr>
                <td><strong>3</strong></td>
                <td>С. Номин-Эрдэнэ</td>
                <td><span class="tag is-info">Спортын мастер</span></td>
                <td>Shakehand (Хурдны довтолгоо)</td>
                <td>2240</td>
                <td>76%</td>
              </tr>
              <tr>
                <td><strong>4</strong></td>
                <td>Д. Бат-Оргил</td>
                <td><span class="tag is-success is-light">I зэрэг</span></td>
                <td>Penhold (Төв талбайн)</td>
                <td>2085</td>
                <td>68%</td>
              </tr>
              <tr>
                <td><strong>5</strong></td>
                <td>О. Анужин</td>
                <td><span class="tag is-success is-light">I зэрэг</span></td>
                <td>Shakehand (Хамгаалагч)</td>
                <td>1990</td>
                <td>65%</td>
              </tr>
            </tbody>
          </table>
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
                  <div class="content">
                    Хурд болон хяналтын тэнцвэрийг дээд зэргээр хангадаг дэлхийн шилдэг тамирчдын сонголт.
                  </div>
                </div>
              </div>
            </div>
            <div class="column">
              <div class="card">
                <div class="card-content">
                  <span class="tag is-danger mb-2">Резин (Rubber)</span>
                  <p class="title is-4">Butterfly Tenergy 05 / Dignics 09C</p>
                  <p class="subtitle is-6 has-text-grey">Өндөр эргэлттэй (Spin) мэргэжлийн резин</p>
                  <div class="content">
                    Топспин (Topspin) болон ширээний ойроос хүчтэй эргэлттэй цохилт хийхэд зориулагдсан.
                  </div>
                </div>
              </div>
            </div>
            <div class="column">
              <div class="card">
                <div class="card-content">
                  <span class="tag is-warning mb-2">Бөмбөг (Ball)</span>
                  <p class="title is-4">DHS D40+ 3-Star ITTF</p>
                  <p class="subtitle is-6 has-text-grey">Олон улсын тэмцээний стандарт 40мм ABS бөмбөг</p>
                  <div class="content">
                    Ойлт жигд, эдэлгээ сайтай олон улсын ширээний теннисний холбооноос баталгаажсан бөмбөг.
                  </div>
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
            <h1 class="title is-4">Төслийн танилцуулга</h1>
            <p>
              Энэхүү <strong>"Ширээний Теннисний Клуб ба Тамирчдын Портал"</strong> Single Page Application-ийг 
              <strong>Тэмүүлэн (swe2461078)</strong> миний бие SPA архитектурын 2.1–2.5-р бүлгийн зарчим дээр 
              тулгуурлан өөрийн сэдвээр бие даан зохион бүтээв.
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