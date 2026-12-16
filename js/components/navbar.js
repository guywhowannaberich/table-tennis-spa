export function renderNavbar() {
  return `
    <nav class="navbar is-dark" role="navigation" aria-label="main navigation">
      <div class="container">
        <div class="navbar-brand">
          <a class="navbar-item has-text-weight-bold" href="#/">
            <i class="fas fa-table-tennis has-text-info mr-2"></i>
            TABLE TENNIS SPA
          </a>
          <a role="button" class="navbar-burger" aria-label="menu" aria-expanded="false">
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
          </a>
        </div>
        <div class="navbar-menu">
          <div class="navbar-start">
            <a class="navbar-item" href="#/">Нүүр</a>
            <a class="navbar-item" href="#/players">Тамирчид</a>
            <a class="navbar-item" href="#/squad">Шигшээ баг</a>
            <a class="navbar-item" href="#/add-player">Тамирчин нэмэх</a>
            <a class="navbar-item" href="#/rating-calc">Тооцоолуур</a>
            <div class="navbar-item has-dropdown is-hoverable">
              <a class="navbar-link" href="#/csharp"><i class="fas fa-code mr-1"></i> C# Лаб 6</a>
              <div class="navbar-dropdown">
                <a class="navbar-item" href="#/csharp">Ерөнхий</a>
                <hr class="navbar-divider">
                <a class="navbar-item" href="#/csharp-topic?id=delegate">Функц заагч</a>
                <a class="navbar-item" href="#/csharp-topic?id=exception">Программын алдаа</a>
                <a class="navbar-item" href="#/csharp-topic?id=indexer">Индекс</a>
                <a class="navbar-item" href="#/csharp-topic?id=param">Parameter</a>
                <hr class="navbar-divider">
                <a class="navbar-item" href="#/csharp-conclusion">Дүгнэлт</a>
              </div>
            </div>
            <a class="navbar-item" href="#/about">Төслийн тухай</a>
          </div>
          <div class="navbar-end">
            <div class="navbar-item">
              <span class="tag is-info is-light">Оюутан: Тэмүүлэн</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `;
}