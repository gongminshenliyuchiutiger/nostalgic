import { NOSTALGIC_ITEMS, ITEM_MAP } from './itemsData.js';
import { initNostalgicScene } from './scene.js';
import { retroAudio } from './audio.js';
import { initMascotWidget } from './mascot.js';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('canvas-container');
  const loadingScreen = document.getElementById('loading-screen');
  const loaderProgress = document.getElementById('loader-progress');
  const hoverTooltip = document.getElementById('hover-tooltip');

  const immersiveToast = document.getElementById('immersive-toast');
  const toastIcon = document.getElementById('toast-icon');
  const toastTitle = document.getElementById('toast-title');
  const toastMsg = document.getElementById('toast-msg');
  const btnImmersive = document.getElementById('btn-immersive');
  const btnExitImmersive = document.getElementById('btn-exit-immersive');
  const btnAtmosphere = document.getElementById('btn-atmosphere');
  const btnMusic = document.getElementById('btn-toggle-music');

  const catalogDrawer = document.getElementById('catalog-drawer');
  const catalogList = document.getElementById('catalog-list');
  const btnToggleCatalog = document.getElementById('btn-toggle-catalog');
  const progressCount = document.getElementById('progress-count');

  const eraSlider = document.getElementById('era-slider');
  const timelineLabel = document.getElementById('timeline-label');
  const btnResetYear = document.getElementById('btn-reset-year');

  const inspectorCard = document.getElementById('inspector-card');
  const inspectorEra = document.getElementById('inspector-era');
  const inspectorGrade = document.getElementById('inspector-grade');
  const inspectorTitle = document.getElementById('inspector-title');
  const inspectorOrigin = document.querySelector('#inspector-origin span');
  const inspectorDesc = document.getElementById('inspector-desc');
  const inspectorTrivia = document.getElementById('inspector-trivia');
  const inspectorHowTo = document.getElementById('inspector-howto');
  const inspectorFeedback = document.getElementById('inspector-feedback');
  const feedbackText = document.getElementById('feedback-text');
  const interactBtnText = document.getElementById('interact-btn-text');

  const crtOverlay = document.getElementById('crt-overlay');
  const helpModal = document.getElementById('help-modal');

  if (window.innerWidth <= 960) {
    catalogDrawer.classList.add('collapsed');
    btnToggleCatalog.classList.remove('active');
  }

  let currentGradeFilter = 'all';
  let currentYearFilter = null; // null = 不限年份（由年級決定）
  let currentItemKey = null;
  let toastTimer = null;
  const exploredSet = new Set();

  setTimeout(() => {
    if (loaderProgress) loaderProgress.style.width = '78%';
  }, 150);

  const mascotApi = initMascotWidget();

  // ★ 全站 UI 按鈕統一加入清脆實體「喀喀」機械按鍵聲 ★
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') && !e.target.closest('#btn-interact-item')) {
      retroAudio.playUiKaka();
    }
  });

  function showDirectToast(item, msg) {
    if (!item || !msg) return;
    toastIcon.className = item.icon;
    toastTitle.textContent = item.shortName;
    toastMsg.textContent = msg;
    immersiveToast.classList.remove('hidden');

    feedbackText.textContent = msg;
    inspectorFeedback.classList.remove('hidden');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      immersiveToast.classList.add('hidden');
    }, 3600);
  }

  function getFilteredItems() {
    if (currentYearFilter !== null) {
      return NOSTALGIC_ITEMS.filter((i) => currentYearFilter >= i.startYear && currentYearFilter <= i.endYear);
    }
    if (currentGradeFilter === 'all') return NOSTALGIC_ITEMS;
    return NOSTALGIC_ITEMS.filter((item) => item.grades.includes(currentGradeFilter));
  }

  function updateProgressUI() {
    progressCount.textContent = `${exploredSet.size} / ${NOSTALGIC_ITEMS.length}`;
    if (exploredSet.size === NOSTALGIC_ITEMS.length) {
      retroAudio.playVictoryFanfare();
      if (mascotApi) {
        mascotApi.showBubble('太神啦！你已收集並玩遍全部 50 件 4–9 年級跨世代黃金回憶！');
      }
    }
  }

  function renderCatalog() {
    const items = getFilteredItems();
    catalogList.innerHTML = '';

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'catalog-item';
      if (item.key === currentItemKey) btn.classList.add('active');
      if (exploredSet.has(item.key)) btn.classList.add('explored');
      btn.dataset.key = item.key;

      const gradeBadge = item.grades.length >= 4
        ? `${item.grades[0]}–${item.grades[item.grades.length - 1]}年`
        : `${item.grades.join('/')}年`;

      btn.innerHTML = `
        <span class="catalog-item-left">
          <i class="${item.icon}"></i>
          <span class="catalog-item-name">${item.shortName}</span>
        </span>
        <span class="catalog-item-meta">
          <span class="mini-grade">${gradeBadge}</span>
          <i class="fa-solid fa-check done-check"></i>
        </span>
      `;

      btn.addEventListener('click', () => {
        sceneApi.focusItem(item.key, true);
        if (window.innerWidth <= 960) {
          catalogDrawer.classList.add('collapsed');
          btnToggleCatalog.classList.remove('active');
        }
      });

      catalogList.appendChild(btn);
    });
  }

  function showInspector(key) {
    const info = ITEM_MAP[key];
    if (!info) return;
    currentItemKey = key;
    hoverTooltip.classList.add('hidden');

    inspectorEra.textContent = info.era;
    inspectorGrade.textContent = info.gradeLabel;
    inspectorTitle.textContent = info.name;
    if (inspectorOrigin) inspectorOrigin.textContent = info.origin || `${info.zone}・懷舊典藏`;
    inspectorDesc.textContent = info.desc;
    if (inspectorTrivia) inspectorTrivia.textContent = info.trivia || info.desc;
    if (inspectorHowTo) inspectorHowTo.textContent = info.howToPlay || '直接點擊 3D 物品本體或按空白鍵就能連續玩！';
    interactBtnText.textContent = info.actionText;
    inspectorCard.classList.remove('hidden');

    renderCatalog();
  }

  const sceneApi = initNostalgicScene(container, {
    onSelectItem: showInspector,
    onHoverItem: (item, x, y, subAction) => {
      if (!item) {
        hoverTooltip.classList.add('hidden');
        return;
      }
      let extra = '';
      if (subAction && subAction.startsWith('key_')) extra = ` [按鍵 ${subAction.replace('key_', '')}]`;
      else if (subAction && subAction.startsWith('fan_')) extra = ` [琴鍵 ${subAction.replace('fan_', '')} 檔]`;
      else if (subAction === 'pc_dialup') extra = ' [56K 撥號數據機]';
      else if (subAction && subAction.startsWith('cd_')) extra = ' [CD 實體操控鍵]';
      else if (subAction && subAction.startsWith('chuo_')) extra = ` [戳破第 ${Number(subAction.split('_')[1]) + 1} 格！]`;
      else if (subAction && subAction.startsWith('gb_')) {
        const gbMap = {
          gb_left: '十字左移', gb_right: '十字右移', gb_up: '旋轉方塊', gb_down: '加速下落',
          gb_a: 'A 旋轉方塊', gb_b: 'B 瞬降落底', gb_start: 'START 暫停/重來', gb_select: 'SELECT 開新局'
        };
        extra = ` [${gbMap[subAction] || '實體鍵'}]`;
      } else if (subAction && subAction.startsWith('nokia_')) {
        const nkMap = { nokia_up: '2 向上', nokia_left: '4 向左', nokia_right: '6 向右', nokia_down: '8 向下' };
        extra = ` [貪食蛇 ${nkMap[subAction] || ''}]`;
      } else if (subAction && subAction.startsWith('abacus_')) {
        extra = ` [撥動第 ${Number(subAction.split('_')[1]) + 1} 欄算珠]`;
      } else if (subAction === 'ps1_power') extra = ' [POWER 開機鍵]';
      else if (subAction === 'ps1_open') extra = ' [OPEN 彈開光碟蓋]';

      hoverTooltip.textContent = `點擊直接玩・${item.shortName}${extra}`;
      hoverTooltip.style.left = `${x}px`;
      hoverTooltip.style.top = `${y}px`;
      hoverTooltip.classList.remove('hidden');
    },
    onInteracted: (key) => {
      if (!exploredSet.has(key)) {
        exploredSet.add(key);
        updateProgressUI();
        renderCatalog();
      }
    },
    onDirectFeedback: showDirectToast,
    onMusicChanged: (playing) => {
      btnMusic.classList.toggle('active', playing);
    }
  });

  /**
   * 同步更新 3D 房間內物件出現／消失與左側目錄清單！
   */
  function syncEraVisibility(announce = false) {
    const visibleCount = sceneApi.applyTimeFilter({ grade: currentGradeFilter, year: currentYearFilter });
    renderCatalog();

    if (currentYearFilter !== null) {
      const roc = currentYearFilter - 1911;
      timelineLabel.textContent = `${currentYearFilter} (民國${roc}年・${visibleCount}件)`;
      btnResetYear.classList.remove('hidden');
      if (announce) {
        showDirectToast(
          { icon: 'fa-solid fa-clock-rotate-left', shortName: `時光機：${currentYearFilter} 年` },
          `回到民國 ${roc} 年！房間中共有 ${visibleCount} 件當代藏品現身！`
        );
      }
    } else if (currentGradeFilter !== 'all') {
      timelineLabel.textContent = `${currentGradeFilter}年級時期 (${visibleCount}件)`;
      btnResetYear.classList.remove('hidden');
      if (announce) {
        showDirectToast(
          { icon: 'fa-solid fa-clock-rotate-left', shortName: `民國 ${currentGradeFilter} 年級時光` },
          `只顯示 ${currentGradeFilter} 年級專屬年代的 ${visibleCount} 件藏品（其餘時代物件已隱去）`
        );
      }
    } else {
      timelineLabel.textContent = `全年代 (${NOSTALGIC_ITEMS.length}件)`;
      btnResetYear.classList.add('hidden');
    }

    // 若當前聚焦物件在此年代消失則關閉資訊卡
    if (currentItemKey && !getFilteredItems().some((i) => i.key === currentItemKey)) {
      inspectorCard.classList.add('hidden');
      currentItemKey = null;
    }
  }

  renderCatalog();

  // ★ 年級篩選：同步控制 3D 房間內藏品真實出現與消失！★
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      currentGradeFilter = chip.dataset.grade;
      currentYearFilter = null;
      syncEraVisibility(true);
    });
  });

  // ★ 時光機年份滑桿：拖動滑桿實時讓 3D 空間物品隨年代出現或消失！★
  eraSlider.addEventListener('input', () => {
    currentYearFilter = Number(eraSlider.value);
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
    syncEraVisibility(false);
  });
  eraSlider.addEventListener('change', () => {
    retroAudio.playUiKaka();
    syncEraVisibility(true);
  });

  btnResetYear.addEventListener('click', () => {
    currentGradeFilter = 'all';
    currentYearFilter = null;
    eraSlider.value = '2019';
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.grade === 'all'));
    syncEraVisibility(false);
    showDirectToast(
      { icon: 'fa-solid fa-clock-rotate-left', shortName: '時光機全開' },
      '全部 50 件跨越 4–9 年級藏品完整現身！'
    );
  });

  // 四大展區快速切換
  document.querySelectorAll('.zone-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sceneApi.focusZone(btn.dataset.zone);
      inspectorCard.classList.add('hidden');
      if (window.innerWidth <= 960) {
        catalogDrawer.classList.add('collapsed');
        btnToggleCatalog.classList.remove('active');
      }
    });
  });

  btnToggleCatalog.addEventListener('click', () => {
    const collapsed = catalogDrawer.classList.toggle('collapsed');
    btnToggleCatalog.classList.toggle('active', !collapsed);
  });
  document.getElementById('btn-close-catalog').addEventListener('click', () => {
    catalogDrawer.classList.add('collapsed');
    btnToggleCatalog.classList.remove('active');
  });

  // 純淨沉浸模式
  function setImmersiveMode(enabled) {
    document.body.classList.toggle('immersive-mode', enabled);
    btnExitImmersive.classList.toggle('hidden', !enabled);
    btnImmersive.classList.toggle('active', enabled);
    if (enabled) {
      showDirectToast(
        { icon: 'fa-solid fa-expand', shortName: '純淨沉浸模式' },
        '直接點擊任何 3D 物品或按鈕即可互動！支援 WASD 漫遊'
      );
    }
  }
  btnImmersive.addEventListener('click', () => setImmersiveMode(true));
  btnExitImmersive.addEventListener('click', () => setImmersiveMode(false));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('immersive-mode')) {
      setImmersiveMode(false);
    }
  });

  btnAtmosphere.addEventListener('click', () => {
    const isSunset = sceneApi.toggleAtmosphere();
    btnAtmosphere.classList.toggle('active', isSunset);
    const icon = btnAtmosphere.querySelector('i');
    if (icon) icon.className = isSunset ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    showDirectToast(
      { icon: isSunset ? 'fa-solid fa-sun' : 'fa-solid fa-moon', shortName: '空間光影氛圍' },
      isSunset ? '已切換為：午後金色老家夕陽氛圍' : '已切換為：溫馨夜晚復古檯燈氛圍'
    );
  });

  document.getElementById('btn-close-inspector').addEventListener('click', () => {
    inspectorCard.classList.add('hidden');
    currentItemKey = null;
    renderCatalog();
  });

  document.getElementById('btn-interact-item').addEventListener('click', () => {
    const status = sceneApi.interactItem(currentItemKey);
    if (status && currentItemKey) showDirectToast(ITEM_MAP[currentItemKey], status);
  });

  function stepTour(delta) {
    const list = getFilteredItems();
    if (!list.length) return;
    const idx = list.findIndex((i) => i.key === currentItemKey);
    const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
    sceneApi.focusItem(list[nextIdx].key, true);
  }
  document.getElementById('btn-prev-item').addEventListener('click', () => stepTour(-1));
  document.getElementById('btn-next-item').addEventListener('click', () => stepTour(1));

  document.getElementById('btn-reset-cam').addEventListener('click', () => {
    sceneApi.resetCamera();
    inspectorCard.classList.add('hidden');
    currentItemKey = null;
    renderCatalog();
  });

  const btnLamp = document.getElementById('btn-toggle-lamp');
  btnLamp.addEventListener('click', () => {
    const isOn = sceneApi.toggleLamp();
    btnLamp.classList.toggle('active', isOn);
  });

  btnMusic.addEventListener('click', () => {
    const playing = retroAudio.toggleMusic();
    btnMusic.classList.toggle('active', playing);
  });

  const btnCrt = document.getElementById('btn-toggle-crt');
  btnCrt.addEventListener('click', () => {
    const disabled = crtOverlay.classList.toggle('disabled');
    btnCrt.classList.toggle('active', !disabled);
  });

  document.getElementById('btn-help').addEventListener('click', () => helpModal.classList.remove('hidden'));
  document.getElementById('btn-close-help').addEventListener('click', () => helpModal.classList.add('hidden'));
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) helpModal.classList.add('hidden');
  });

  setTimeout(() => {
    if (loaderProgress) loaderProgress.style.width = '100%';
    setTimeout(() => {
      loadingScreen.classList.add('fade-out');
    }, 240);
  }, 420);
});
