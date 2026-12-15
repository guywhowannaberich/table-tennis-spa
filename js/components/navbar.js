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