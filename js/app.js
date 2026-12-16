import { initRouter } from './router.js';
import { loadBasePlayers } from './storage/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  await loadBasePlayers();
  initRouter();
});