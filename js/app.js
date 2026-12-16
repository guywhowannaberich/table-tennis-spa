import { initRouter } from './router.js';
import { loadBasePlayers } from './storage/storage.js';
import { loadCsharpLab } from './services/csharpService.js';

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([loadBasePlayers(), loadCsharpLab()]);
  initRouter();
});