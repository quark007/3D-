/* 长征·星火：影像页 ↔ 3D 章节 互相跳转（2026-11-28） */
(() => {
  'use strict';
  if (window.__czFilmJump) return;
  window.__czFilmJump = true;
  const isMap = /map\.html/.test(location.pathname);
  const style = document.createElement('style');
  style.textContent = [
    '#cz-3d-jump{position:fixed;left:14px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;font:14px/1.4 system-ui,"Microsoft YaHei",sans-serif}',
    '#cz-3d-jump a,#cz-3d-jump summary{display:inline-block;padding:8px 14px;border-radius:8px;background:rgba(18,24,20,.78);border:1px solid rgba(201,168,102,.5);color:#e8d9b5;text-decoration:none;cursor:pointer;backdrop-filter:blur(4px);list-style:none}',
    '#cz-3d-jump a:hover,#cz-3d-jump summary:hover{background:rgba(44,58,48,.9);border-color:rgba(201,168,102,.85)}',
    '#cz-3d-jump .cz3d-main{background:rgba(90,32,24,.82);border-color:rgba(201,168,102,.7);font-weight:600}',
    '#cz-3d-jump details{margin:0}',
    '#cz-3d-jump .cz3d-nums{display:grid;grid-template-columns:repeat(4,68px);gap:6px;margin-top:8px}',
    '#cz-3d-jump .cz3d-nums a{text-align:center;padding:6px 0;font-size:13px}',
    '#cz-3d-jump summary::-webkit-details-marker{display:none}'
  ].join('\n');
  document.head.append(style);
  const dock = document.createElement('div');
  dock.id = 'cz-3d-jump';
  dock.style.top = (isMap ? 98 : 140) + 'px';
  const main = document.createElement('a');
  main.className = 'cz3d-main';
  main.href = '/?play=3d&chapter=3';
  main.textContent = '进入 3D 剧情（第3章 · 遵义会议）→';
  const det = document.createElement('details');
  const sum = document.createElement('summary');
  sum.textContent = '选择 3D 章节 ▾';
  const nums = document.createElement('div');
  nums.className = 'cz3d-nums';
  for (let i = 1; i <= 12; i++) {
    const a = document.createElement('a');
    a.href = '/?play=3d&chapter=' + i;
    a.textContent = '第' + i + '章';
    nums.append(a);
  }
  det.append(sum, nums);
  const hall = document.createElement('a');
  hall.href = '/?play=3d&chapter=3&room=meeting';
  hall.textContent = '遵义会议 · 进二楼会议室 ↗';
  dock.append(main, hall, det);
  document.body.append(dock);
  // 首访强制开场模式：大号「跳过开场 · 进入游戏」
  if (/[?&]intro=1/.test(location.search)) {
    const skip = document.createElement('a');
    skip.id = 'cz-film-skip';
    skip.href = '/';
    skip.textContent = '跳过开场 · 进入长征·星火 →';
    skip.style.cssText = 'position:fixed;right:16px;top:14px;z-index:2147483001;padding:12px 20px;border-radius:10px;background:rgba(90,32,24,.9);border:1px solid rgba(232,201,138,.75);color:#f6e7c8;font:600 15px/1.4 system-ui,"Microsoft YaHei",sans-serif;text-decoration:none;box-shadow:0 8px 30px #0007;backdrop-filter:blur(6px)';
    skip.addEventListener('click', () => { try { localStorage.setItem('cz_film_intro_v2', '1'); } catch (e) {} });
    document.body.append(skip);
    // 点击影片自带的「开启长征」也视为已看开场，下次不再强制
    const markWatched = () => {
      try { localStorage.setItem('cz_film_intro_v2', '1'); } catch (e) {}
    };
    document.addEventListener('click', ev => {
      const t = ev.target && ev.target.closest ? ev.target.closest('button,a') : null;
      if (t && /开启长征/.test(t.textContent || '')) markWatched();
    }, true);
  }
})();
