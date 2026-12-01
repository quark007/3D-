/* 3D 入口兜底（2026-11-27）：章节入口优先进入全 12 章立体剧情场景 */
(() => {
  'use strict';
  const GU = () => { try { return typeof GameUI !== 'undefined' ? GameUI : null; } catch (e) { return null; } };
  const DOC = () => { try { return typeof Documentary92 !== 'undefined' ? Documentary92 : null; } catch (e) { return null; } };
  const ENTRY = () => { try { return typeof CZMarchEntry !== 'undefined' ? CZMarchEntry : null; } catch (e) { return null; } };
  const ROUTE = () => { try { return typeof RouteMap !== 'undefined' ? RouteMap : null; } catch (e) { return null; } };
  const scenesReady = () => !!(window.CZMarchWorldManifest && window.CZMarchWorldManifest.scenes && window.CZMarchWorldManifest.scenes.length >= 12 && window.CZMarchWorld && typeof window.CZMarchWorld.mount === 'function');
  function open3D(id) {
    try {
      const entry = ENTRY();
      if (entry && typeof entry.launch === 'function') return entry.launch(id, { fresh: true });
      const doc = DOC();
      if (doc && typeof doc.open === 'function') return doc.open(id);
    } catch (e) { console.info('[cz3d] 打开立体场景失败', e); }
    return false;
  }
  function wrap() {
    const t = GU();
    if (!t || typeof t.showDungeonPanel !== 'function') return;
    if (t.__cz3dWrapped && t.__cz3dLast === t.showDungeonPanel) return;
    const previous = t.showDungeonPanel;
    const wrapper = function (node) {
      const route = ROUTE();
      const id = Number(node && (node.id != null ? node.id : node.nodeId)) || Number(route && route.currentNodeId) || 1;
      if (!scenesReady()) return previous.apply(this, arguments);
      const out = open3D(id);
      if (out && typeof out.then === 'function') {
        out.then(ok => { if (ok === false) previous.apply(this, arguments); }).catch(() => previous.apply(this, arguments));
        return true;
      }
      if (out === false) {
        try {
          const doc = DOC();
          if (doc && typeof doc.open === 'function') { const alt = doc.open(id); if (alt !== false) return alt; }
        } catch (e) { console.info('[cz3d] 剧情入口回退失败', e); }
        return previous.apply(this, arguments);
      }
      return out;
    };
    t.showDungeonPanel = wrapper;
    t.__cz3dWrapped = true;
    t.__cz3dLast = wrapper;
  }
  /* 3D 场景内：滚动影像入口 */
  function filmEntry() {
    if (document.getElementById('cz3d-film')) return;
    const root = document.getElementById('march83-root');
    if (!root || root.hidden) return;
    const a = document.createElement('a');
    a.id = 'cz3d-film';
    a.href = '/films/long-march/';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = '长征 · 滚动影像 ↗';
    a.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;padding:9px 14px;border-radius:8px;background:rgba(18,24,20,.82);border:1px solid rgba(201,168,102,.55);color:#e8d9b5;font:14px/1.4 system-ui,"Microsoft YaHei",sans-serif;text-decoration:none;backdrop-filter:blur(4px)';
    document.body.append(a);
  }
  function hallEntry() {
    if (document.getElementById('cz3d-hall')) return;
    const root = document.getElementById('march83-root');
    if (!root || root.hidden) return;
    const a = document.createElement('a');
    a.id = 'cz3d-hall'; a.href = '/?play=3d&chapter=3&room=meeting';
    a.target = '_blank'; a.rel = 'noopener';
    a.textContent = '遵义会址 · 进二楼会议室 →';
    a.style.cssText = 'position:fixed;left:14px;bottom:58px;z-index:2147483000;padding:9px 14px;border-radius:8px;background:rgba(60,32,20,.85);border:1px solid rgba(201,168,102,.6);color:#f0e2c2;font:14px/1.4 system-ui,"Microsoft YaHei",sans-serif;text-decoration:none;backdrop-filter:blur(4px)';
    document.body.append(a);
  }
  setInterval(hallEntry, 800);
  setInterval(filmEntry, 800);
  let n = 0;
  const timer = setInterval(() => { wrap(); if (++n >= 600) clearInterval(timer); }, 250);
  window.addEventListener('load', wrap);
  document.addEventListener('DOMContentLoaded', wrap);
  wrap();
  /* 3D 场景 UI 侧边化（2026-11-30）：任务面板靠左右侧、底部条改右下角浮动、去掉移动设置、尽量不挡画面 */
  function tidyUI() {
    const root = document.getElementById('march83-root');
    if (!root || root.hidden) return;
    if (!document.getElementById('cz3d-ui-tidy')) {
      const st = document.createElement('style');
      st.id = 'cz3d-ui-tidy';
      st.textContent = [
        'header.march83-hud{position:fixed!important;left:0!important;right:0!important;top:0!important;height:42px!important;min-height:0!important;padding:4px 12px!important;background:rgba(10,16,12,.5)!important;backdrop-filter:blur(6px);z-index:10030!important;border-bottom:1px solid rgba(201,168,102,.18)}',
        '#march83-root{grid-template-rows:1fr!important}',
        '#march83-root>.march83-world{grid-row:1!important;height:100%!important}',
        'header.march83-hud small{display:none!important}',
        'header.march83-hud strong{font-size:14px!important;line-height:34px!important}',
        'header.march83-hud button{padding:4px 9px!important;font-size:12px!important;min-height:28px!important}',
        'footer.march83-bottom{display:none!important}',
        'footer.march83-bottom .march89-meter{display:none!important}',
        'footer.march83-bottom small[data-march-distance]{display:none!important}',
        'footer.march83-bottom .march87-steps{display:flex!important;flex-direction:column!important;gap:1px!important;font-size:11px!important;opacity:.8}',
        'footer.march83-bottom [data-march-status]{display:none!important}',
        'footer.march83-bottom .march90-details{display:none!important}',
        'footer.march83-bottom button{padding:3px 8px!important;font-size:12px!important;min-height:26px!important}',
        '.march93-task-hint{position:fixed!important;left:10px!important;top:52px!important;width:228px!important;max-width:46vw!important;padding:8px 10px!important;border-radius:10px!important;background:rgba(10,16,12,.66)!important;border:1px solid rgba(201,168,102,.25)!important;z-index:10025!important;font-size:12px!important}',
        '.march93-task-hint header{display:flex!important;justify-content:space-between!important;align-items:center!important;gap:6px}',
        '.march93-task-hint h3{font-size:12px!important;margin:4px 0!important;line-height:1.4}',
        '.march93-task-hint p{display:none!important}',
        '.march93-task-hint button{padding:2px 8px!important;font-size:11px!important}',
        '#cz3d-hall,#cz3d-film,body:not(.at-title) .chishui3d-entry{left:auto!important;bottom:auto!important;right:14px!important;width:184px!important;height:36px!important;min-height:36px!important;max-height:36px!important;padding:0 12px!important;box-sizing:border-box!important;border-radius:8px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;font:500 12.5px/1 system-ui,"Microsoft YaHei",sans-serif!important;letter-spacing:.03em!important;white-space:nowrap!important;opacity:.92!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 20px rgba(0,0,0,.38)!important}',
        '#cz3d-hall{top:calc(50% - 62px)!important;background:rgba(76,36,24,.88)!important;border:1px solid rgba(218,185,122,.62)!important;color:#f7ead0!important}',
        '#cz3d-film{top:calc(50% - 18px)!important;background:rgba(18,28,23,.84)!important;border:1px solid rgba(201,168,102,.5)!important;color:#efe2c4!important}',
        'body:not(.at-title) .chishui3d-entry{top:calc(50% + 26px)!important;background:rgba(18,28,23,.84)!important;border:1px solid rgba(201,168,102,.5)!important;color:#efe2c4!important}',
        '@media (max-width:700px){footer.march83-bottom{width:46vw!important;bottom:8px!important;right:8px!important}.march93-task-hint{width:44vw!important}#cz3d-hall,#cz3d-film,body:not(.at-title) .chishui3d-entry{right:10px!important;width:156px!important;height:34px!important;min-height:34px!important;max-height:34px!important;font-size:11.5px!important;padding:0 8px!important}#cz3d-hall{top:auto!important;bottom:164px!important}#cz3d-film{top:auto!important;bottom:122px!important}body:not(.at-title) .chishui3d-entry{top:auto!important;bottom:80px!important}}'
      ].join('\n');
      document.head.append(st);
    }
    document.querySelectorAll('.czmw-controls86 details').forEach(function (d) {
      if (/移动设置/.test(d.textContent || '')) d.remove();
    });
    document.querySelectorAll('.czmw-controls86 summary').forEach(function (sm) {
      if (/移动设置/.test(sm.textContent || '')) sm.remove();
    });
  }
  setInterval(tidyUI, 700);
})();
