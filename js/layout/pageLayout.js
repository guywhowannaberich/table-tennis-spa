import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';

export function renderLayout(content) {
  return `
    <div class="is-flex is-flex-direction-column" style="min-height: 100vh;">
      ${renderNavbar()}
      <main class="is-flex-grow-1">
        ${content}
      </main>
      ${renderFooter()}
    </div>
  `;
}