(() => {
  'use strict';
  const M = window.CZMarchWorld._;

  function wrapCanvas(view) {
    view.project = (x, y, height) => M.proj.project(view.cam, x, y, height);
    view.unproject = (sx, sy) => M.proj.unproject(view.cam, sx, sy);
    view.headPoint = player => player.headPoint(view.cam);
    view.stats.backend = 'canvas';
    return view;
  }

  async function create(container, scene, options = {}) {
    if (options.signal?.aborted) return null;
    if (!M.visual3d.requested(scene) || !M.renderer3d || !M.actors3d) {
      return wrapCanvas(M.renderer.create(container, scene));
    }
    const CHAPTER_TIPS = {
      3: [
        { tag: '历史考据 · 遵义会议', body: '1935年1月15日至17日，中共中央在贵州遵义柏辉章公馆二楼召开政治局扩大会议，确立了毛泽东同志在党中央和红军的领导地位。' },
        { tag: '展品线索 · 二楼会议室', body: '会议室中央长约3.3米、宽约1.1米的板栗色长桌与二十把折椅，按历史记载复原了二十位与会者的座次格局。' },
        { tag: '操作提示 · 自由漫游', body: '进入场景后使用 WASD 移动，按 V 键或右上角按钮切换第一/第三人称视角，靠近人物与展品按 E 键交谈或查阅考据。' }
      ]
    };
    const GENERAL_TIPS = [
      { tag: '历史背景 · 战略转移', body: '1934年10月，中央红军从瑞金、于都等地出发踏上漫漫征途，历时两年行程约二万五千里，最终实现三大主力会师。' },
      { tag: '研学指南 · 史料实证', body: '场景中的关键对话、实物考据与决策选项均配有史料出处，完成章节后可在「个人行记」中回顾你的判断依据。' },
      { tag: '操作提示 · 快捷探索', body: '支持 WASD 移动、Shift 疾跑、C 键漫步与空格跳跃；也可按住右键拖动环顾四周，或按 Ctrl + 点击地面自动寻路。' }
    ];
    const tipPool = [...(CHAPTER_TIPS[scene?.chapterId] || []), ...GENERAL_TIPS];
    const chapterNum = scene?.chapterId ? String(scene.chapterId).padStart(2, '0') : '';
    const sceneTitle = scene?.title ? (chapterNum ? `第 ${chapterNum} 幕 · ${scene.title}` : scene.title) : '正在进入历史现场';

    const loading = document.createElement('div');
    loading.className = 'czmw-loading3d';
    loading.setAttribute('role', 'status');
    loading.setAttribute('aria-live', 'polite');

    const panel = document.createElement('div');
    panel.className = 'czmw-load-panel';

    const eyebrow = document.createElement('span');
    eyebrow.className = 'czmw-load-eyebrow';
    eyebrow.textContent = '1934 — 1936 · 实时三维数字研学现场';

    const titleEl = document.createElement('h2');
    titleEl.className = 'czmw-load-title';
    titleEl.textContent = sceneTitle;

    const text = document.createElement('span');
    text.className = 'czmw-load-stage';
    text.textContent = '正在准备实时 3D 场景与历史建筑模型…';

    const bar = document.createElement('div');
    bar.className = 'czmw-load-bar';
    const fill = document.createElement('div');
    fill.className = 'czmw-load-fill';
    bar.append(fill);

    const meta = document.createElement('div');
    meta.className = 'czmw-load-meta';
    const metaHint = document.createElement('span');
    metaHint.textContent = '首次加载三维模型与材质，请稍候';
    const metaPct = document.createElement('span');
    metaPct.textContent = '12%';
    meta.append(metaHint, metaPct);

    const tipBox = document.createElement('div');
    tipBox.className = 'czmw-load-tipbox';
    const tipLabel = document.createElement('span');
    tipLabel.className = 'czmw-load-tip-label';
    const tipText = document.createElement('p');
    tipText.className = 'czmw-load-tip-text';
    tipLabel.textContent = tipPool[0].tag;
    tipText.textContent = tipPool[0].body;
    tipBox.append(tipLabel, tipText);

    const fallbackButton = document.createElement('button');
    fallbackButton.type = 'button';
    fallbackButton.className = 'czmw-load-fallback';
    fallbackButton.textContent = '使用兼容画质';
    fallbackButton.dataset.czmwUi = 'true';

    panel.append(eyebrow, titleEl, text, bar, meta, tipBox, fallbackButton);
    loading.append(panel);
    container.append(loading);

    const STAGES = [
      { pct: 26, stage: '正在载入三维地形与街区建筑…' },
      { pct: 48, stage: '正在解码建筑 PBR 材质与光影环境…' },
      { pct: 70, stage: '正在布置人物角色与史料交互锚点…' },
      { pct: 88, stage: '即将进入实时三维研学现场…' }
    ];
    let stageIdx = 0;
    let tipIdx = 0;
    const progressTimer = setInterval(() => {
      if (stageIdx < STAGES.length) {
        const cur = STAGES[stageIdx++];
        fill.style.width = cur.pct + '%';
        metaPct.textContent = cur.pct + '%';
        text.textContent = cur.stage;
      } else {
        const curPct = parseFloat(fill.style.width) || 88;
        if (curPct < 95) {
          const nextPct = Math.min(95, curPct + 1);
          fill.style.width = nextPct + '%';
          metaPct.textContent = nextPct + '%';
        }
      }
    }, 1600);
    const tipTimer = setInterval(() => {
      if (tipPool.length <= 1) return;
      tipIdx = (tipIdx + 1) % tipPool.length;
      tipText.classList.add('is-fading');
      setTimeout(() => {
        if (!loading.isConnected) return;
        tipLabel.textContent = tipPool[tipIdx].tag;
        tipText.textContent = tipPool[tipIdx].body;
        tipText.classList.remove('is-fading');
      }, 240);
    }, 4200);

    const controller = new AbortController();
    return new Promise((resolve, reject) => {
      let settled = false;
      const timeout = setTimeout(fallback, 120000);
      function cleanup(smooth = false) {
        settled = true;
        clearTimeout(timeout);
        clearInterval(progressTimer);
        clearInterval(tipTimer);
        options.signal?.removeEventListener('abort', cancel);
        if (smooth && loading.isConnected) {
          fill.style.width = '100%';
          metaPct.textContent = '100%';
          text.textContent = '场景就绪，正在进入…';
          loading.classList.add('is-leaving');
          setTimeout(() => loading.remove(), 340);
        } else {
          loading.remove();
        }
      }
      function cancel() {
        if (settled) return;
        cleanup(false);
        controller.abort();
        resolve(null);
      }
      function fallback() {
        if (settled) return;
        cleanup(false);
        controller.abort();
        try { resolve(wrapCanvas(M.renderer.create(container, scene))); }
        catch (error) { reject(error); }
      }
      options.signal?.addEventListener('abort', cancel, { once: true });
      fallbackButton.addEventListener('click', fallback);
      Promise.resolve().then(() => {
        if (settled) return null;
        return M.renderer3d.create(container, scene, { ...options, signal: controller.signal });
      }).then(view => {
        if (settled) { view?.dispose(); return; }
        cleanup(true);
        resolve(view);
      }).catch(error => {
        if (settled) return;
        if (error.name !== 'AbortError') console.warn('实时 3D 已切换兼容画质：', error.message);
        fallback();
      });
    });
  }

  M.view = { create, wrapCanvas };
})();
