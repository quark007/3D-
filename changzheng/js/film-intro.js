/* 长征·星火：首访强制开场——滚动影像（2026-11-28 v2） */
(() => {
  'use strict';
  const KEY = 'cz_film_intro_v2';
  const SESSION_KEY = 'cz_film_intro_redirects';
  if (/[?&]play=3d/.test(location.search)) return;
  let done = null;
  try { done = localStorage.getItem(KEY); } catch (e) {}
  if (done) return;
  try {
    const n = Number(sessionStorage.getItem(SESSION_KEY) || '0');
    if (n >= 2) return;
    sessionStorage.setItem(SESSION_KEY, String(n + 1));
  } catch (e) {}
  location.replace('/films/long-march/?intro=1&t=' + Date.now());
})();
