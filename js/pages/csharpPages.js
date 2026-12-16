import { getCsharpLab, getTopic, getAllExamples, getDoneList } from '../services/csharpService.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const topicColors = { delegate: 'is-info', exception: 'is-danger', indexer: 'is-success', param: 'is-warning' };

function progressBar() {
  const total = getAllExamples().length;
  const done = getDoneList().length;
  return `
    <div class="box">
      <div class="is-flex is-justify-content-space-between mb-2">
        <strong>Туршсан жишээ</strong>
        <span id="csDoneCount">${done} / ${total}</span>
      </div>
      <progress id="csDoneBar" class="progress is-success mb-0" value="${done}" max="${total}"></progress>
    </div>
  `;
}

function topicTabs(activeId) {
  const lab = getCsharpLab();
  return `
    <div class="tabs is-boxed is-medium">
      <ul>
        <li class="${activeId === null ? 'is-active' : ''}"><a href="#/csharp"><span class="icon"><i class="fas fa-house"></i></span><span>Ерөнхий</span></a></li>
        ${lab.topics.map(t => `
          <li class="${t.id === activeId ? 'is-active' : ''}">
            <a href="#/csharp-topic?id=${t.id}"><span class="icon"><i class="fas ${t.icon}"></i></span><span>${t.short}</span></a>
          </li>`).join('')}
        <li class="${activeId === 'conclusion' ? 'is-active' : ''}"><a href="#/csharp-conclusion"><span class="icon"><i class="fas fa-flag-checkered"></i></span><span>Дүгнэлт</span></a></li>
      </ul>
    </div>
  `;
}

function hero(subtitle) {
  const lab = getCsharpLab();
  return `
    <section class="hero is-link is-bold">
      <div class="hero-body">
        <div class="container">
          <p class="tag is-light mb-3"><i class="fab fa-microsoft mr-1"></i> .NET SDK ${lab.sdk} · Visual Studio · C# console</p>
          <h1 class="title is-2"><i class="fas fa-code mr-2"></i> C# Лабораторийн ажил №6</h1>
          <h2 class="subtitle">${subtitle}</h2>
        </div>
      </div>
    </section>
  `;
}

function exampleCard(ex, color) {
  const done = getDoneList().includes(ex.no);
  return `
    <div class="card mb-5 cs-example" id="ex${ex.no}">
      <header class="card-header">
        <p class="card-header-title">
          <span class="tag ${color} mr-3">Жишээ ${ex.no}</span> ${ex.title}
        </p>
        <div class="card-header-icon">
          <button class="button is-small cs-done-btn ${done ? 'is-success' : 'is-light'}" data-no="${ex.no}">
            <span class="icon"><i class="fas ${done ? 'fa-check-circle' : 'fa-circle'}"></i></span>
            <span>${done ? 'Туршсан' : 'Туршаагүй'}</span>
          </button>
        </div>
      </header>
      <div class="card-content">
        <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
          <code class="has-text-grey">${ex.file}</code>
          <button class="button is-small is-dark is-outlined cs-copy-btn" data-no="${ex.no}">
            <span class="icon"><i class="fas fa-copy"></i></span><span>Хуулах</span>
          </button>
        </div>
        <pre class="cs-code"><code class="language-csharp" id="code${ex.no}">${esc(ex.code)}</code></pre>

        <p class="has-text-weight-semibold mt-4 mb-2">
          <i class="fas fa-terminal mr-1"></i> Үр дүн
          <span class="has-text-grey is-size-7 ml-2">dotnet run -- ${ex.no}</span>
        </p>
        <pre class="cs-output">${esc(ex.output)}</pre>

        <div class="notification is-light ${color} mt-4 mb-0">
          <strong>Кодын тайлбар.</strong> ${ex.explain}
        </div>
      </div>
    </div>
  `;
}

export const csharpRoutes = {
  '#/csharp': {
    title: 'C# Лаб 6',
    view: () => {
      const lab = getCsharpLab();
      return `
        ${hero('Функц заагч, Программын алдаа, Индекс, Parameter тохируулах')}
        <section class="section">
          <div class="container">
            ${topicTabs(null)}
            <div class="columns">
              <div class="column is-8">
                <div class="content">
                  <h3>Зорилго</h3>
                  <p>Программчлалын C# хэлний <strong>delegate (функц заагч)</strong>, <strong>exception (программын алдаа)</strong>,
                  <strong>indexer (индекс)</strong>, <strong>parameter</strong> дамжуулах аргуудыг жишээгээр туршиж, код, үр дүн, тайлбарыг гаргах.</p>
                  <h3>Орчин</h3>
                  <ul>
                    <li>Visual Studio / VS Code, .NET SDK ${lab.sdk}</li>
                    <li>Төсөл: <code>csharp/Lab6.sln</code> — Visual Studio-оор нээгээд <kbd>Ctrl</kbd>+<kbd>F5</kbd></li>
                    <li>Нэг жишээ ажиллуулах: <code>dotnet run -- 5</code></li>
                    <li>Үр дүнг шинэчлэх: <code>node tools/build-csharp-data.js</code></li>
                  </ul>
                </div>
              </div>
              <div class="column is-4">${progressBar()}</div>
            </div>

            <div class="columns is-multiline">
              ${lab.topics.map(t => `
                <div class="column is-6">
                  <a href="#/csharp-topic?id=${t.id}" class="box cs-topic-box">
                    <h3 class="title is-5"><span class="icon has-text-link mr-2"><i class="fas ${t.icon}"></i></span>${t.title}</h3>
                    <p class="mb-3">${t.examples.length} жишээ</p>
                    <div class="tags">${t.examples.map(e => `<span class="tag ${topicColors[t.id]} is-light">${e.no}. ${e.title}</span>`).join('')}</div>
                  </a>
                </div>`).join('')}
            </div>

            <div class="box has-background-light">
              <label class="label">Жишээ хайх:</label>
              <div class="control has-icons-left">
                <input id="csSearchInput" class="input" type="text" placeholder="Жишээ нь: lambda, ref, finally...">
                <span class="icon is-left"><i class="fas fa-search"></i></span>
              </div>
              <div id="csSearchResult" class="mt-3"></div>
            </div>
          </div>
        </section>
      `;
    }
  },

  '#/csharp-topic': {
    title: 'C# Лаб 6 — Сэдэв',
    view: (params) => {
      const topic = getTopic(params?.get('id'));
      if (!topic) {
        return `<section class="section has-text-centered">
          <h2 class="title is-4 has-text-danger">Сэдэв олдсонгүй</h2>
          <a href="#/csharp" class="button is-link">C# Лаб 6 руу буцах</a></section>`;
      }
      const color = topicColors[topic.id];
      return `
        ${hero(topic.title)}
        <section class="section">
          <div class="container">
            ${topicTabs(topic.id)}
            <article class="message ${color.replace('is-', 'is-')}">
              <div class="message-header"><p><i class="fas fa-book-open mr-2"></i>Онолын товч</p></div>
              <div class="message-body content">${topic.theory}</div>
            </article>
            <div class="buttons mb-4">
              ${topic.examples.map(e => `<a class="button is-small is-light" href="#/csharp-topic?id=${topic.id}&ex=${e.no}">${e.no}. ${e.title}</a>`).join('')}
            </div>
            ${topic.examples.map(e => exampleCard(e, color)).join('')}
          </div>
        </section>
      `;
    }
  },

  '#/csharp-conclusion': {
    title: 'C# Лаб 6 — Дүгнэлт',
    view: () => `
      ${hero('Онолын дүгнэлт')}
      <section class="section">
        <div class="container">
          ${topicTabs('conclusion')}
          <div class="content box">
            <h3><i class="fas fa-arrow-right-arrow-left has-text-info mr-2"></i>Функц заагч (delegate)</h3>
            <p>Delegate нь функцийг хувьсагч шиг хадгалж, параметрээр дамжуулж, олон функцийг нэг дор дуудах боломж олгодог.
            Энэ нь callback, event, LINQ зэрэг C#-ийн олон боломжийн суурь болдог. Lambda илэрхийлэл болон <code>Func</code>/<code>Action</code> ашиглахад
            код богино, уншигдахуйц болж байгааг туршлагаар харлаа.</p>
            <h3><i class="fas fa-bug has-text-danger mr-2"></i>Программын алдаа</h3>
            <p>Exception механизм нь алдааг програмын хэвийн урсгалаас тусгаарлаж, програмыг гэнэт зогсохоос хамгаална.
            Тусгай төрлийн <code>catch</code>-ийг ерөнхийгөөс өмнө бичих, нөөц чөлөөлөхөд <code>finally</code> ашиглах, бизнес логикийн алдаанд өөрийн exception
            класс үүсгэх нь зөв дадал юм. <code>checked</code> нь тооны хэтрэлт шиг чимээгүй логикийн алдааг илрүүлэхэд тустай.</p>
            <h3><i class="fas fa-list-ol has-text-success mr-2"></i>Индекс</h3>
            <p>Индексатор нь объектыг массив шиг хэрэглэх боломж олгохын зэрэгцээ доторх өгөгдлийг нууж, хандалт бүрт шалгалт хийх боломжтой.
            Индекс нь <code>int</code>-ээс гадна <code>string</code> болон олон хэмжээст байж болдгийг туршив.</p>
            <h3><i class="fas fa-sliders has-text-warning mr-2"></i>Parameter</h3>
            <p>Утгаар дамжуулах нь аюулгүй, <code>ref</code>/<code>out</code> нь эх хувьсагчийг өөрчлөх эсвэл олон утга буцаахад, <code>in</code> нь том
            бүтцийг хуулбарлахгүй уншихад, <code>params</code> нь хувьсах тооны аргументад, optional/named параметр нь overload-ын тоог багасгаж дуудлагыг
            ойлгомжтой болгоход хэрэглэгдэнэ.</p>
            <div class="notification is-success is-light">
              Нийт ${getAllExamples().length} жишээг бичиж ажиллуулахад бүгд алдаагүй хөрвүүлэгдэж, хүлээсэн үр дүнг гаргалаа.
            </div>
          </div>
        </div>
      </section>
    `
  }
};

// Хайлтын үр дүн (C# Лаб 6 нүүр хуудсанд)
export function renderCsSearch(keyword) {
  const k = keyword.toLowerCase().trim();
  if (!k) return '';
  const found = getAllExamples().filter(e =>
    e.title.toLowerCase().includes(k) || e.code.toLowerCase().includes(k) || e.explain.toLowerCase().includes(k));
  if (found.length === 0) return '<p class="has-text-grey">Тохирох жишээ олдсонгүй.</p>';
  return `<p class="has-text-grey mb-2">Олдсон: ${found.length} жишээ</p>` + found.map(e => `
    <a class="button is-small is-light mr-2 mb-2" href="#/csharp-topic?id=${e.topicId}&ex=${e.no}">
      <span class="tag ${topicColors[e.topicId]} mr-2">${e.topicShort}</span>${e.no}. ${e.title}
    </a>`).join('');
}
