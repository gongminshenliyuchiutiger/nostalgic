import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRoomAndDeskZone } from './modelsDesk.js';
import { buildLoungeAndCabinetZones } from './modelsLounge.js';
import { buildExtra20ShowcaseZone } from './modelsExtra20.js';
import { ITEM_MAP } from './itemsData.js';
import { retroAudio } from './audio.js';

export function initNostalgicScene(container, callbacks = {}) {
  const { onSelectItem, onHoverItem, onInteracted, onDirectFeedback, onMusicChanged } = callbacks;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0914');
  scene.fog = new THREE.FogExp2('#0c0914', 0.022);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.05, 100);
  const defaultCamPos = new THREE.Vector3(0.3, 5.2, 9.6);
  const defaultTarget = new THREE.Vector3(0.2, 0.9, 0.8);
  camera.position.copy(defaultCamPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // 真實室內環境反射光 (IBL)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.58;
  pmremGenerator.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 0.55;
  controls.maxDistance = 17;
  controls.target.copy(defaultTarget);

  // =========================================================================
  // 四大展區電影級燈光＋溫暖漂浮塵埃粒子
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight('#a8c4ff', '#3a281c', 0.76);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight('#d0e2ff', 0.78);
  dirLight.position.set(-5, 9, 6);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.bias = -0.0004;
  scene.add(dirLight);

  const lampLight = new THREE.SpotLight('#ffbf6e', 24, 15, Math.PI / 2.4, 0.5, 1.3);
  lampLight.position.set(-4.2, 2.8, -1.8);
  lampLight.target.position.set(-1.2, 0.8, -0.8);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  scene.add(lampLight);
  scene.add(lampLight.target);

  const loungeLight = new THREE.PointLight('#ffd29c', 16, 12, 1.35);
  loungeLight.position.set(2.4, 3.3, 2.45);
  scene.add(loungeLight);

  const cabinetLight = new THREE.PointLight('#ffca88', 15, 12, 1.35);
  cabinetLight.position.set(-3.0, 3.0, 3.2);
  scene.add(cabinetLight);

  const showcaseLight = new THREE.PointLight('#ffe0b2', 16, 12, 1.3);
  showcaseLight.position.set(3.8, 3.1, 1.35);
  scene.add(showcaseLight);

  // 溫暖空氣塵埃微粒
  const dustCount = 180;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 15;
    dustPositions[i * 3 + 1] = 0.6 + Math.random() * 4.2;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 12 + 0.8;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#ffe2ad', size: 0.042, transparent: true, opacity: 0.42,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  // =========================================================================
  // 建構全館 50 件超擬真 3D 藏品（書桌 + 茶几 + 邊櫃 + 四層展示櫃）
  // =========================================================================
  const interactables = {};
  const controllers = {};
  const parts = {};

  function registerItem(key, group, camOffset, lookOffset = new THREE.Vector3(0, 0.12, 0)) {
    group.userData.itemKey = key;
    group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.itemKey = key;
      }
    });
    interactables[key] = { group, camOffset, lookOffset, targetScale: 1, visibleInEra: true };
    scene.add(group);
  }

  const shared = buildRoomAndDeskZone(scene, registerItem, controllers, parts);
  buildLoungeAndCabinetZones(scene, registerItem, controllers, parts, shared);
  buildExtra20ShowcaseZone(scene, registerItem, parts, shared);
  const { bulbMat } = shared;

  // =========================================================================
  // 50 件藏品實體按鈕＋物理動畫狀態機
  // =========================================================================
  const state = {
    isSunsetMode: false,
    // 4 年級
    rcCooking: false, rcTimer: 0,
    radioStation: -1,
    thermosOpen: false, thermosSteamTimer: 0,
    woodTopSpeed: 0, woodTopPrecess: 0,
    // 5 年級
    phoneDialTimer: 0,
    turntablePlaying: false,
    fanLevel: 1, fanPhase: 0,
    pinballTimer: 0, pinballSlot: 2,
    // 6-8 年級
    vhsRewinding: false, vhsTimer: 0, vhsTapeRatio: 0.35,
    cassettePencilMode: false, pencilAngle: 0, casTapeRatio: 0.65,
    cdPlaying: false, cdLidOpen: true,
    floppySpringTimer: 0, floppyVelocity: 0,
    modemBlinkTimer: 0,
    pagerShakeTimer: 0, pagerBtnTimer: 0,
    nokiaBounceTimer: 0, nokiaKeyTimer: 0,
    mouseFlipped: false,
    famiBlowTimer: 0,
    gbBounceTimer: 0, gbBtnTimer: 0,
    tamaBounceTimer: 0, tamaBtnTimer: 0,
    beybladeSpeed: 0, beybladeOrbit: 0,
    cardRevealed: false,
    ramunePopped: false, ramuneBubbleTimer: 0,
    pencilBoxOpen: false, pbBtnTimer: 0,
    tvSlapTimer: 0, tvKnobRot: 0,
    mp3JoyTimer: 0,
    chuoBounceTimer: 0,
    // 9 年級
    ndsOpen: true,
    spinnerSpeed: 0,
    mini4wdRunning: false,
    // 新增 20 件展示櫃深度互動狀態
    fwOpen: false, fwMistTimer: 0,
    alarmTimer: 0,
    abacusTotal: 0,
    candyOpen: false, candyTaken: 0,
    sharpenerTimer: 0, sharpenerDraws: 0,
    frogHopTimer: 0,
    camFlashTimer: 0, filmRemain: 36,
    polaroidEjected: false, polaroidIdx: 0, polaroidDev: 1,
    comicOpen: false, comicPage: 0,
    fcPadBtnTimer: 0, fcKonamiStep: 0,
    multiPenIdx: 0,
    corShakeTimer: 0, corUncapped: false,
    ps1Open: false, ps1On: false,
    diceRollTimer: 0, monoStep: 0,
    edOpen: true, edWordIdx: 0,
    flipOpen: true,
    ipodSpinTimer: 0, ipodTrackIdx: 0,
    pspBounceTimer: 0, pspGameIdx: 0,
    kkBounceTimer: 0, kkBlessIdx: 0
  };

  let desiredCamPos = null;
  let desiredTarget = null;
  let selectedKey = null;

  /**
   * ★ 3D 時光機篩選：依年級或指定年份，讓房間內 50 件 3D 藏品真實出現與消失！★
   */
  function applyTimeFilter({ grade = 'all', year = null }) {
    let visibleCount = 0;
    Object.entries(interactables).forEach(([key, entry]) => {
      const info = ITEM_MAP[key];
      if (!info) return;
      let match = true;
      if (year !== null) {
        match = year >= info.startYear && year <= info.endYear;
      } else if (grade !== 'all') {
        match = info.grades.includes(grade);
      }
      entry.visibleInEra = match;
      entry.targetScale = match ? 1 : 0.001;
      if (match) {
        entry.group.visible = true;
        visibleCount++;
      }
    });
    return visibleCount;
  }

  function focusItem(key, triggerPlay = false, subAction = null) {
    const entry = interactables[key];
    if (!entry || !entry.visibleInEra) return;
    selectedKey = key;

    const worldPos = new THREE.Vector3();
    entry.group.getWorldPosition(worldPos);
    desiredTarget = worldPos.clone().add(entry.lookOffset);
    desiredCamPos = worldPos.clone().add(entry.camOffset);

    if (onSelectItem) onSelectItem(key);
    if (triggerPlay) {
      const msg = interactItem(key, subAction);
      if (msg && onDirectFeedback) onDirectFeedback(ITEM_MAP[key], msg);
    }
  }

  function focusZone(zone) {
    selectedKey = null;
    if (zone === 'desk') {
      desiredCamPos = new THREE.Vector3(-0.3, 3.2, 3.2);
      desiredTarget = new THREE.Vector3(-0.3, 0.95, -1.1);
    } else if (zone === 'lounge') {
      desiredCamPos = new THREE.Vector3(2.4, 2.8, 5.5);
      desiredTarget = new THREE.Vector3(2.4, 0.55, 2.45);
    } else if (zone === 'cabinet') {
      desiredCamPos = new THREE.Vector3(-0.1, 3.1, 4.1);
      desiredTarget = new THREE.Vector3(-4.2, 0.95, 3.15);
    } else if (zone === 'showcase') {
      desiredCamPos = new THREE.Vector3(1.1, 2.35, 1.35);
      desiredTarget = new THREE.Vector3(5.6, 1.45, 1.35);
    } else {
      desiredCamPos = defaultCamPos.clone();
      desiredTarget = defaultTarget.clone();
    }
  }

  function resetCamera() {
    focusZone('all');
  }

  function notifyMusicUI() {
    if (onMusicChanged) onMusicChanged(retroAudio.isPlayingAnyMusic());
  }

  /**
   * ★ 戳戳樂精準「點哪格破哪格」：撕破該格薄紙並讓 4 片鋸齒紙瓣向內折破、洞內獎品彈跳！★
   */
  const CHUO_PRIZES = [
    '特獎！古早味鐵皮發條小賽車',
    '抽中！大顆彩色玻璃彈珠 × 5',
    '抽中！嗶嗶逼真口哨糖兩包',
    '抽中！夜光橡膠小恐龍公仔',
    '抽中！酸甘甜梅子綠豆糕',
    '抽中！經典塑膠放大鏡一個',
    '頭獎！柑仔店王哥柳哥迷你公仔',
    '抽中！七彩彈力橡膠彈跳球',
    '抽中！懷舊橡皮擦小汽車',
    '抽中！可樂口味跳跳糖一包',
    '抽中！復古鐵製迷你萬花筒',
    '大獎！老闆再送你多戳一格券！'
  ];

  function pokeChuoCell(idx) {
    const cell = parts.chuo.cells[idx];
    if (!cell) return '';
    if (cell.poked) {
      // 如果全 12 格都戳破了，點擊任意已破格即自動換新盒
      if (parts.chuo.cells.every((c) => c.poked)) {
        parts.chuo.cells.forEach((c) => {
          c.poked = false;
          c.intactMesh.visible = true;
          c.flaps.forEach((f) => { f.pivot.visible = false; f.pivot.rotation.x = 0; });
          c.prizeMesh.position.y = 0.068;
        });
        retroAudio.playPlasticLatchClick();
        return '全部 12 格都戳破囉！老闆立刻換上全新一盒戳戳樂！';
      }
      retroAudio.playUiKaka();
      return `第 ${idx + 1} 格已經戳破拿走獎品啦！點選其他未破的數字格試試！`;
    }
    cell.poked = true;
    cell.intactMesh.visible = false;
    cell.flaps.forEach((f) => {
      f.pivot.visible = true;
      f.pivot.rotation.x = 0;
    });
    cell.popTimer = 24;
    state.chuoBounceTimer = 14;
    retroAudio.playChuoPoke();
    const remain = parts.chuo.cells.filter((c) => !c.poked).length;
    return `啵—唰！戳破第 ${idx + 1} 格薄紙 → ${CHUO_PRIZES[idx % CHUO_PRIZES.length]}！（尚餘 ${remain} 格）`;
  }

  /**
   * 觸發指定藏品（或其上特定實體按鈕 subAction）的互動動作與專屬音樂音效！
   */
  function interactItem(key = selectedKey, subAction = null) {
    if (!key) return '';
    if (onInteracted) onInteracted(key);

    // ===== 特殊子部件實體按鍵精準處理 =====
    // ★ 1. Game Boy 俄羅斯方塊 8 顆實體按鍵真正實玩！★
    if (key === 'gameboy' && subAction && subAction.startsWith('gb_')) {
      const bObj = parts.gameboy.buttons[subAction];
      if (bObj) bObj.pressTimer = 9;
      if (retroAudio.currentTrackId !== 'gameboy') {
        retroAudio.playDeviceMusic('gameboy');
        notifyMusicUI();
      }
      if (subAction === 'gb_left') {
        const r = controllers.gameboy.move(-1);
        retroAudio.playGbMove();
        return r.moved ? '← 俄羅斯方塊左移一格！' : '已貼左牆！（按 A 旋轉 / B 瞬降）';
      }
      if (subAction === 'gb_right') {
        const r = controllers.gameboy.move(1);
        retroAudio.playGbMove();
        return r.moved ? '→ 俄羅斯方塊右移一格！' : '已貼右牆！（按 A 旋轉 / B 瞬降）';
      }
      if (subAction === 'gb_up' || subAction === 'gb_a') {
        const r = controllers.gameboy.rotate();
        retroAudio.playGbRotate();
        return r.rotated ? '喀！旋轉方塊 90°！' : '旋轉位置受阻（可先左右移動）';
      }
      if (subAction === 'gb_down') {
        const r = controllers.gameboy.softDrop();
        if (r.gameOver) { retroAudio.playGbGameOver(); return `GAME OVER！總分 ${r.score}・按 START 重開新局！`; }
        if (r.cleared > 0) { retroAudio.playGbLineClear(r.cleared); return `太神啦！一口氣消除 ${r.cleared} 行！得分 ${r.score}（共 ${r.lines} 行）`; }
        if (r.locked) { retroAudio.playGbDrop(); return `方塊落底鎖定！目前得分 ${r.score}`; }
        retroAudio.playGbMove();
        return '↓ 加速下降一格！';
      }
      if (subAction === 'gb_b') {
        const r = controllers.gameboy.hardDrop();
        if (r.gameOver) { retroAudio.playGbGameOver(); return `GAME OVER！總分 ${r.score}・按 START 重開新局！`; }
        if (r.cleared > 0) { retroAudio.playGbLineClear(r.cleared); return `BOOM！瞬降消除 ${r.cleared} 行！總分 ${r.score}（共 ${r.lines} 行）`; }
        retroAudio.playGbDrop();
        return `啪！方塊瞬間落底！目前得分 ${r.score}`;
      }
      if (subAction === 'gb_start') {
        const r = controllers.gameboy.toggleStart();
        retroAudio.playUiKaka();
        return r.restarted ? 'START！開始全新一局俄羅斯方塊！' : (r.paused ? '已暫停俄羅斯方塊（再按 START 繼續）' : '繼續俄羅斯方塊實戰！');
      }
      if (subAction === 'gb_select') {
        controllers.gameboy.resetGame();
        retroAudio.playGameboyBlip();
        notifyMusicUI();
        return 'SELECT！清空棋盤重新挑戰最高分！';
      }
    }

    // ★ 2. Nokia 3310 貪食蛇 2/4/6/8 鍵真正實玩！★
    if (key === 'nokia' && subAction && subAction.startsWith('nokia_')) {
      const dirMap = {
        nokia_up: [0, -1, 1, '↑ 向上轉向'],
        nokia_left: [-1, 0, 3, '← 向左轉向'],
        nokia_right: [1, 0, 5, '→ 向右轉向'],
        nokia_down: [0, 1, 7, '↓ 向下轉向']
      };
      const cfg = dirMap[subAction];
      if (cfg) {
        parts.nokia.keys[cfg[2]].pressTimer = 10;
        const r = controllers.nokia.setDir(cfg[0], cfg[1]);
        if (r.ate) {
          retroAudio.playSnakeEat();
          return `嗶啵！貪食蛇吃到蘋果變長了！目前分數 ${r.score} 分！`;
        }
        if (r.crashed) {
          retroAudio.playGbGameOver();
          return `哎呀撞到自己尾巴！最終分數 ${r.score} 分，已自動重開一局！`;
        }
        retroAudio.playUiKaka();
        return `貪食蛇 ${cfg[3]}！（鍵盤方向鍵也可直接操控！）`;
      }
    }

    // ★ 3. 實木二五珠算盤：點哪一欄撥哪一欄珠並即時計算真實金額！★
    if (key === 'abacus' && subAction && subAction.startsWith('abacus_')) {
      const colIdx = Number(subAction.split('_')[1]);
      const colObj = parts.abacus.columns[colIdx];
      if (colObj) {
        colObj.value = (colObj.value + 1) % 10;
        retroAudio.playAbacusClack();
        let total = 0;
        parts.abacus.columns.forEach((c, i) => {
          total += c.value * Math.pow(10, 6 - i);
        });
        state.abacusTotal = total;
        return `劈哩啪啦！撥動第 ${colIdx + 1} 欄（值=${colObj.value}）→ 目前算盤總金額：NT$ ${total.toLocaleString()} 元！`;
      }
    }

    // ★ 4. PS1 主機獨立 POWER / OPEN 雙鍵！★
    if (key === 'ps1' && (subAction === 'ps1_power' || subAction === 'ps1_open')) {
      if (subAction === 'ps1_power') {
        state.ps1On = !state.ps1On;
        if (state.ps1On) {
          state.ps1Open = false;
          retroAudio.playPs1Boot();
          return '喀！按下 POWER 鍵：綠燈亮起，奏響最神聖空靈的 PS1 開機交響和弦！';
        }
        retroAudio.playUiKaka();
        return '喀！按下 POWER 鍵關閉 PS1 主機電源';
      }
      state.ps1Open = !state.ps1Open;
      retroAudio.playPlasticLatchClick();
      return state.ps1Open ? '喀噠！按下 OPEN 鍵彈開圓蓋，露出招牌純黑底片光碟！' : '喀！闔上 PS1 圓形光碟蓋！';
    }
    if (key === 'retrofan' && subAction && subAction.startsWith('fan_')) {
      const targetLvl = Number(subAction.split('_')[1]);
      state.fanLevel = targetLvl;
      retroAudio.playFanSwitch(targetLvl);
      const labels = [
        '喀！按下【0 關】紅鍵，所有風速琴鍵彈起！',
        '喀—咔！按下【1 弱】白鍵鎖定，微風徐徐擺頭中！',
        '喀—咔！按下【2 中】淺藍鍵鎖定，對著網罩喊啊——！',
        '喀—咔！按下【3 強】深藍鍵鎖定，強風呼呼狂吹！'
      ];
      return labels[targetLvl];
    }

    if (key === 'pc' && subAction && subAction.startsWith('key_')) {
      const lbl = subAction.replace('key_', '');
      const kObj = parts.pc.keys[lbl];
      if (kObj) kObj.pressTimer = 10;
      retroAudio.playMechanicalKey((lbl.charCodeAt(0) % 7) - 3);
      const res = controllers.pc.typeKey(lbl);
      if (res.sent) {
        setTimeout(() => retroAudio.playMsnOnlineAndNudge(), 180);
        return '喀答！已送出 MSN 訊息！小美秒回並傳來電震動！';
      }
      return `喀答！按下 3D 鍵帽 [${lbl}] → MSN 輸入中：${res.buffer || '（已清除）'}`;
    }

    if (key === 'pc' && subAction === 'pc_dialup') {
      state.modemBlinkTimer = 220;
      retroAudio.playDialupModem();
      setTimeout(() => retroAudio.playMsnOnlineAndNudge(), 3350);
      return '56K 數據機撥號中（412-5678）... 嗶啵嘎滋握手連線！';
    }

    if (key === 'cdplayer' && subAction && subAction.startsWith('cd_')) {
      if (parts.cdplayer.buttons[subAction]) {
        parts.cdplayer.buttons[subAction].pressTimer = 10;
      }
      if (subAction === 'cd_open') {
        state.cdLidOpen = !state.cdLidOpen;
        if (state.cdLidOpen) state.cdPlaying = false;
        controllers.cdLcd.setState(state.cdPlaying, 0);
        retroAudio.playCdSpin(state.cdPlaying);
        notifyMusicUI();
        return state.cdLidOpen ? '喀噠！滑動 OPEN 鍵彈開透明防震蓋！' : '已蓋上透明蓋，按 ▶ 鍵即可播放音樂！';
      }
      if (subAction === 'cd_play') {
        state.cdLidOpen = false;
        state.cdPlaying = !state.cdPlaying;
        controllers.cdLcd.setState(state.cdPlaying, 0);
        retroAudio.playCdSpin(state.cdPlaying);
        notifyMusicUI();
        return state.cdPlaying ? '喀！按下 ▶ 鍵：40秒防震播放畢業精選輯！' : '喀！按下 ❚❚ 鍵：已暫停 CD 播放';
      }
      if (subAction === 'cd_stop') {
        state.cdPlaying = false;
        controllers.cdLcd.setState(false, 0);
        retroAudio.playUiKaka();
        retroAudio.stopDeviceMusic();
        notifyMusicUI();
        return '喀！按下 ■ 停止鍵，光碟停止轉動';
      }
      if (subAction === 'cd_prev' || subAction === 'cd_next') {
        const delta = subAction === 'cd_next' ? 1 : -1;
        state.cdLidOpen = false;
        state.cdPlaying = true;
        const info = controllers.cdLcd.setState(true, delta);
        retroAudio.playUiKaka();
        retroAudio.playDeviceMusic(`mp3_${(info.track - 1) % 5}`);
        notifyMusicUI();
        return `喀！切至第 0${info.track} 首精選金曲播放中！`;
      }
    }

    if (key === 'chuo' && subAction && subAction.startsWith('chuo_')) {
      const idx = Number(subAction.split('_')[1]);
      return pokeChuoCell(idx);
    }

    // ===== 主互動分發（全部 50 件！） =====
    switch (key) {
      case 'ricecooker':
        if (!state.rcCooking) {
          state.rcCooking = true; state.rcTimer = 155;
          retroAudio.playRiceCookerPress();
          return '喀！壓下開關煮飯中，鍋蓋喀達喀達冒飯香...';
        }
        state.rcCooking = false; state.rcTimer = 0;
        retroAudio.playRiceCookerPop();
        return '「ㄉㄚ！」開關跳起，熱騰騰白飯煮好囉！';

      case 'tuberadio': {
        state.radioStation = (state.radioStation + 1) % 5;
        if (state.radioStation === 4) {
          retroAudio.playTvDialClunk();
          retroAudio.stopDeviceMusic();
          notifyMusicUI();
          return '喀！已關閉老式真空管木殼收音機';
        }
        retroAudio.playTubeRadioTune(state.radioStation);
        setTimeout(notifyMusicUI, 380);
        const stations = [
          'AM 650：傳統真空管廣播播放臺灣名曲《望春風》！',
          'AM 800：懷舊電臺播放鄧雨賢經典《雨夜花》！',
          'AM 1120：警廣 70s 校園民歌木吉他點播！',
          'AM 1480：深夜老木箱說書古箏雅樂！'
        ];
        return stations[state.radioStation];
      }

      case 'thermos':
        state.thermosOpen = !state.thermosOpen;
        if (state.thermosOpen) {
          state.thermosSteamTimer = 220;
          retroAudio.playThermosCork();
          return '「啵！」拔開天然軟木塞，滾燙熱氣升騰！';
        }
        retroAudio.playFloppyClick();
        return '已塞回軟木塞，保溫阿嬤的泡茶熱水';

      case 'woodtop':
        state.woodTopSpeed = 0.88;
        retroAudio.playWoodTopSpin();
        return '咻——甩開麻繩！實木釘心大陀螺原地定軸狂轉！';

      case 'rotaryphone':
        state.phoneDialTimer = 95;
        retroAudio.playRotaryDial();
        return '喀啦啦啦— 撥號盤回彈，雙鈴聲叮鈴鈴響起！';

      case 'turntable':
        state.turntablePlaying = !state.turntablePlaying;
        if (state.turntablePlaying) {
          retroAudio.playVinylPlay();
          notifyMusicUI();
          return '喀！唱針輕落黑膠，炒豆底噪＋懷舊華爾滋播放中！';
        }
        retroAudio.playUiKaka();
        retroAudio.stopDeviceMusic();
        notifyMusicUI();
        return '已抬起金屬唱臂，暫停黑膠唱片';

      case 'retrofan': {
        state.fanLevel = (state.fanLevel + 1) % 4;
        retroAudio.playFanSwitch(state.fanLevel);
        const labels = [
          '喀！切至【0 關】紅鍵，琴鍵全彈起停止送風',
          '喀—咔！【1 弱】白鍵下壓鎖定，微風徐徐擺頭中！',
          '喀—咔！【2 中】淺藍鍵下壓鎖定，涼風呼呼吹！',
          '喀—咔！【3 強】深藍鍵下壓鎖定，強風狂吹！（亦可直接點各色琴鍵）'
        ];
        return labels[state.fanLevel];
      }

      case 'pinball': {
        state.pinballTimer = 110;
        state.pinballSlot = Math.floor(Math.random() * 5);
        retroAudio.playPinballLaunch();
        const rewards = ['掉進 x1 格', '掉進 x2 格！', '中啦！x5 頭獎格換香腸！', '掉進 x2 格！', '掉進 x1 格'];
        return `咚！鋼珠彈射！${rewards[state.pinballSlot]}`;
      }

      case 'vhs':
        if (!state.vhsRewinding) {
          state.vhsRewinding = true; state.vhsTimer = 180;
          retroAudio.playVhsRewind();
          return '喀噠！跑車蓋下高速倒帶中（左右磁帶捲消長）';
        }
        state.vhsRewinding = false; state.vhsTimer = 0;
        retroAudio.playVhsEject();
        return '已停止倒帶並彈起透明蓋！';

      case 'cassette':
        state.cassettePencilMode = !state.cassettePencilMode;
        if (state.cassettePencilMode) {
          retroAudio.playPencilWind();
          return '銳利六角鉛筆精準卡進 6 齒圓孔 1:1 同步轉帶！';
        }
        retroAudio.playVhsEject();
        return '收好六角鉛筆，絞帶已完美捲緊！';

      case 'tv': {
        const ch = controllers.crt.nextChannel();
        state.tvKnobRot += Math.PI / 5; // 黃銅頻道旋鈕真實轉一格！
        retroAudio.playTvSwitch(ch);
        notifyMusicUI();
        if (ch === 0) state.tvSlapTimer = 18;
        const names = [
          '喀咚！切回老三臺 PM5544 圓形檢驗圖（附 1kHz 測試音）',
          '喀咚！CH-08 紅白機實況捲軸遊戲（8-bit 冒險 BGM！）',
          '喀咚！VIDEO-1 1995 灌籃高手投籃 VHS（熱血搖滾音軌！）',
          '喀咚！深夜無訊號真實雪花雜訊（沙——點一下拍打電視！）',
          '喀！CRT 映像管關機！中央亮白點咻一聲收縮！'
        ];
        return names[ch];
      }

      case 'cdplayer':
        state.cdLidOpen = false;
        state.cdPlaying = !state.cdPlaying;
        controllers.cdLcd.setState(state.cdPlaying, 0);
        if (parts.cdplayer.buttons.cd_play) parts.cdplayer.buttons.cd_play.pressTimer = 10;
        retroAudio.playCdSpin(state.cdPlaying);
        notifyMusicUI();
        return state.cdPlaying ? '喀！40秒防震播放畢業精選輯（也可直接按面板各實體鍵！）' : '喀！已暫停 CD 隨身聽';

      case 'mp3': {
        state.mp3JoyTimer = 12;
        const res = controllers.mp3.nextTrack();
        retroAudio.playMp3Track(res.idx);
        notifyMusicUI();
        return `喀！撥動五向搖桿 → 播放 ${res.title}（10軌動態頻譜！）`;
      }

      case 'floppy':
        state.floppySpringTimer = 54;
        retroAudio.playFloppyClick();
        return '刷—推開拉絲金屬滑蓋露出磁盤，放手彈簧「啪！」自動彈回！';

      case 'pc': {
        const mode = controllers.pc.nextMode();
        state.modemBlinkTimer = 200;
        if (mode === 1) {
          retroAudio.playMsnOnlineAndNudge();
          return 'MSN Messenger 7.5 上線！直接點下方 3D 鍵盤即可打字聊天！';
        } else if (mode === 2) {
          retroAudio.playDialupModem();
          setTimeout(() => retroAudio.playMsnDing(), 3350);
          return '56K 撥接握手音效全開！上線 Yahoo 即時通「叮咚！」';
        } else if (mode === 3) {
          retroAudio.playMsnDing();
          return '進入無名小站相簿・今日人氣 +1！';
        } else if (mode === 4) {
          retroAudio.playUiKaka();
          return '啟動 Windows 98 經典「宇宙星空＋變形線條」螢幕保護程式！';
        } else if (mode === 5) {
          retroAudio.playTvDialClunk();
          return '慘了！Windows 98 藍色當機畫面 BSOD！';
        }
        retroAudio.playUiKaka();
        return '回到 Windows 98 桌面（正在讀取 3.5 吋軟碟檔案）';
      }

      case 'pager': {
        state.pagerShakeTimer = 28;
        state.pagerBtnTimer = 10;
        retroAudio.playPagerBeep();
        const msg = controllers.pager.nextMessage();
        return `喀！嗶嗶！${msg.num}（${msg.meaning}）`;
      }

      case 'nokia': {
        state.nokiaBounceTimer = 18;
        state.nokiaKeyTimer = 12;
        retroAudio.playNokiaRing();
        const score = controllers.nokia.advance();
        return `喀！貪食蛇實戰啟動（目前 ${score} 分）！點 3D 鍵盤 2/4/6/8 或用方向鍵真玩！`;
      }

      case 'ballmouse':
        state.mouseFlipped = !state.mouseFlipped;
        retroAudio.playMouseTwist();
        return state.mouseFlipped ? '喀！翻肚旋轉底環蓋，拿出霧面橡膠滾球清灰塵！' : '喀！裝回滾球與鎖環，三鍵微動滑順如飛！';

      case 'famicom':
        state.famiBlowTimer = 75;
        retroAudio.playBlowCartridge();
        return '呼——呼——吹 18 條金手指除塵成功！';

      case 'gameboy': {
        state.gbBounceTimer = 12;
        parts.gameboy.buttons.gb_a.pressTimer = 10;
        controllers.gameboy.startManual();
        const r = controllers.gameboy.rotate();
        retroAudio.playGameboyBlip();
        notifyMusicUI();
        return r.rotated
          ? '俄羅斯方塊實戰開始！直接點 3D 十字鍵／A旋轉／B瞬降，或用鍵盤方向鍵＋空白鍵！'
          : '俄羅斯方塊實戰中！用 3D 實體鍵或鍵盤 ←→移動、↑旋轉、↓軟降、空白鍵瞬降！';
      }

      case 'tamagotchi': {
        state.tamaBounceTimer = 22;
        state.tamaBtnTimer = 10;
        retroAudio.playTamagotchi();
        const food = controllers.tamagotchi.feed();
        return `喀！按下小黃鈕餵食點心！電子雞飽足度 ${food}/5 顆星`;
      }

      case 'beyblade':
        state.beybladeSpeed = 0.74;
        retroAudio.playBeybladeLaunch();
        return '3-2-1 戰鬥射擊！高速飄移旋轉中！';

      case 'cards':
        state.cardRevealed = !state.cardRevealed;
        retroAudio.playCardFlip();
        return state.cardRevealed ? '發動！翻開傳說級青眼蒼龍雷射閃卡！' : '將卡片重新覆蓋在場上';

      case 'ramune':
        state.ramunePopped = !state.ramunePopped;
        if (state.ramunePopped) {
          state.ramuneBubbleTimer = 180;
          retroAudio.playRamunePop();
          return '「啵！」藍色玻璃彈珠落入束腰瓶頸，氣泡直衝瓶口！';
        }
        retroAudio.playFloppyClick();
        return '換上一瓶全新未開的冰涼彈珠汽水';

      case 'pencilbox':
        state.pencilBoxOpen = !state.pencilBoxOpen;
        state.pbBtnTimer = 12;
        retroAudio.playPencilBoxPop();
        return state.pencilBoxOpen ? '喀—啪嗒！壓下彩色按鈕，彈出隱藏削鉛筆機與秘密上蓋！' : '喀！已收起所有鉛筆盒機關';

      case 'chuo': {
        // 若點擊卡片按鈕或盒緣：戳下一個未破的格子；全部戳完自動換全新一盒！
        const unpoked = parts.chuo.cells.find((c) => !c.poked);
        if (!unpoked) {
          parts.chuo.cells.forEach((c) => {
            c.poked = false;
            c.intactMesh.visible = true;
            c.flaps.forEach((f) => { f.pivot.visible = false; f.pivot.rotation.x = 0; });
            c.prizeMesh.position.y = 0.068;
          });
          retroAudio.playPlasticLatchClick();
          return '全部 12 格都戳完啦！老闆換上全新一盒戳戳樂！';
        }
        return pokeChuoCell(unpoked.idx);
      }

      case 'ndsl':
        state.ndsOpen = !state.ndsOpen;
        retroAudio.playNdsOpen();
        return state.ndsOpen ? '喀噠！掀開珍珠白上蓋＋抽出白色觸控筆！' : '喀噠！闔上折疊上蓋待機';

      case 'spinner':
        state.spinnerSpeed = 0.96;
        retroAudio.playSpinnerWhir();
        return '手指一彈！三葉培林極速空轉中！';

      case 'iphone4': {
        const s = controllers.iphone4.next();
        retroAudio.playPhoneUnlock();
        const names = ['喀！鎖定畫面（看「滑動來解鎖」銀白流光！）', '喀噠！滑動解鎖進入擬物化主畫面', '啟動拋物線彈弓怒鳥實況手遊！'];
        return names[s];
      }

      case 'mini4wd':
        state.mini4wdRunning = !state.mini4wdRunning;
        if (state.mini4wdRunning) {
          retroAudio.playMini4wdMotor();
          return '喀！衝啊旋風衝鋒！改裝馬達四輪全速狂飆！';
        }
        retroAudio.playUiKaka();
        return '喀！撥回底盤開關停止馬達';

      // ===== 新增 20 件四層展示櫃深度互動 =====
      case 'floridawater':
        state.fwOpen = !state.fwOpen;
        if (state.fwOpen) state.fwMistTimer = 80;
        retroAudio.playSprayMist();
        return state.fwOpen ? '嗤——旋開明星花露水銀蓋，噴出經典清香驅蚊醒腦（越陳越香）！' : '已轉緊銀蓋，收好阿嬤梳妝臺的鎮宅寶瓶';

      case 'alarmclock':
        state.alarmTimer = 72;
        retroAudio.playAlarmBell();
        return '叮鈴鈴鈴鈴！！雙銅鈴大鬧鐘瘋狂跳動敲響，快起床要遲到啦！';

      case 'abacus': {
        // 若點擊框架則自動往左推進一欄撥珠算錢，也可直接點任一單獨算珠欄！
        const colObj = parts.abacus.columns[state.abacusTotal % 7];
        colObj.value = (colObj.value + 3) % 10;
        retroAudio.playAbacusClack();
        let total = 0;
        parts.abacus.columns.forEach((c, i) => { total += c.value * Math.pow(10, 6 - i); });
        state.abacusTotal = total;
        return `劈哩啪啦！三下五除二（也可單獨點每一欄撥珠）→ 算盤現值：NT$ ${total.toLocaleString()} 元！`;
      }

      case 'candyjar':
        state.candyOpen = !state.candyOpen;
        retroAudio.playPlasticLatchClick();
        if (state.candyOpen) {
          state.candyTaken++;
          return `啵！旋開紅蓋偷抓出第 ${state.candyTaken} 顆 1 元黑白足球巧克力！（再點蓋回）`;
        }
        return '已旋緊柑仔店紅蓋玻璃糖果罐！';

      case 'handsharpener':
        state.sharpenerTimer = 60;
        state.sharpenerDraws = (state.sharpenerDraws + 1) % 3;
        retroAudio.playSharpenerCrank();
        return state.sharpenerDraws === 2
          ? '嘎啦嘎啦！鉛筆削得像針一樣尖，順便拉出透明集屑盒倒木屑！'
          : '嘎啦嘎啦嘎啦！右側手搖把狂轉，黃色六角鉛筆越削越尖！';

      case 'windupfrog':
        state.frogHopTimer = 60;
        retroAudio.playFrogHop();
        return '喀答喀答！側邊發條轉緊，彩繪鐵皮青蛙在層板上連跳三步！';

      case 'filmcamera':
        state.camFlashTimer = 18;
        retroAudio.playCameraShutter();
        state.filmRemain--;
        if (state.filmRemain <= 0) {
          state.filmRemain = 36;
          return '喀嚓！36 張底片全拍完囉！馬達嗡嗡自動回捲，裝上全新一捲底片！';
        }
        return `喀嚓！閃光燈亮白一閃＋過片完成（本捲尚餘 ${state.filmRemain} / 36 張底片！）`;

      case 'polaroid':
        state.polaroidEjected = !state.polaroidEjected;
        retroAudio.playCameraShutter();
        if (state.polaroidEjected) {
          state.polaroidIdx = (state.polaroidIdx + 1) % 4;
          state.polaroidDev = 0.05; // 從全黑開始化學漸明顯影！
          parts.polaroid.drawPhoto(state.polaroidIdx, state.polaroidDev);
          const names = ['1994 畢業旅行紀念', '1996 淡水暮色夕陽', '1992 國小校慶大隊接力', '1998 巷口柑仔店合照'];
          return `喀嚓！前方吐出新相紙，正在慢慢顯影出《${names[state.polaroidIdx]}》！`;
        }
        return '已收好顯影完畢的白邊相紙，準備拍下一張！';

      case 'comicbook':
        if (!state.comicOpen) {
          state.comicOpen = true;
          state.comicPage = 0;
          parts.comicbook.drawPage(0);
          retroAudio.playCardFlip();
          return '翻開巷口租書店塑膠書套漫畫！第 1 頁：《七龍珠》龜派氣功！！（再點翻下一頁）';
        }
        state.comicPage++;
        if (state.comicPage >= 3) {
          state.comicOpen = false;
          retroAudio.playCardFlip();
          return '闔上漫畫單行本，記得期限內拿回租書店才不會罰滯納金！';
        }
        parts.comicbook.drawPage(state.comicPage);
        retroAudio.playCardFlip();
        return state.comicPage === 1
          ? '翻至第 2 頁：《灌籃高手》「教練，我想打球！」經典名場面！'
          : '翻至第 3 頁：《名偵探柯南》「真相永遠只有一個！」（再點闔書）';

      case 'fcgamepad': {
        state.fcPadBtnTimer = 12;
        const seq = ['↑', '↑', '↓', '↓', '←', '→', '←', '→', 'B', 'A'];
        const cur = seq[state.fcKonamiStep];
        state.fcKonamiStep++;
        if (state.fcKonamiStep >= seq.length) {
          state.fcKonamiStep = 0;
          retroAudio.playVictoryFanfare();
          return '叮咚！完整輸入「↑↑↓↓←→←→BA」科樂美秘技成功！魂斗羅直接獲得 30 條命！';
        }
        retroAudio.playGbMove();
        return `喀！按出秘技第 ${state.fcKonamiStep}/10 碼 [${cur}] → 已輸入：${seq.slice(0, state.fcKonamiStep).join('')}`;
      }

      case 'multicolorpen': {
        state.multiPenIdx = (state.multiPenIdx + 1) % 6;
        retroAudio.playHeavySwitchKaka();
        const cols = ['經典紅芯', '活力橘芯', '螢光黃芯', '青草綠芯', '原子藍芯', '極黑筆芯'];
        const sl = parts.multicolorpen.sliders[state.multiPenIdx];
        if (sl && parts.multicolorpen.nibMat) parts.multicolorpen.nibMat.color.set(sl.color);
        return `喀！啪！上一顆彈起，推出【${cols[state.multiPenIdx]}】筆尖！`;
      }

      case 'correction':
        state.corShakeTimer = 46;
        state.corUncapped = !state.corUncapped;
        retroAudio.playCorrectionShake();
        return state.corUncapped
          ? '喀啦喀啦喀啦！猛搖立可白聽鋼珠撞擊聲，拔開白蓋露出金屬針嘴！'
          : '喀啦喀啦！搖勻修正液後蓋緊白蓋避免筆頭乾掉！';

      case 'ps1':
        if (!state.ps1On) {
          state.ps1On = true;
          state.ps1Open = false;
          retroAudio.playPs1Boot();
          return '喀！PS1 開機綠燈亮起：響起最神聖空靈的開機交響和弦！（也可單點左 POWER／右 OPEN 鍵）';
        }
        state.ps1Open = !state.ps1Open;
        retroAudio.playPlasticLatchClick();
        return state.ps1Open
          ? '喀噠！彈開圓形光碟蓋，看見旋轉中的招牌純黑光碟片！'
          : '喀！蓋上圓蓋，讀取太空戰士 VII 中！';

      case 'monopoly': {
        state.diceRollTimer = 38;
        retroAudio.playDiceRoll();
        const d = 2 + Math.floor(Math.random() * 11);
        state.monoStep = (state.monoStep + d) % 12;
        const tiles = [
          '起點（經過領 2000 元！）', '臺北忠孝東路（蓋一棟旅館！）', '命運格（中統一發票＋1000元！）',
          '臺中逢甲商圈', '機會格（前進三步！）', '臺南赤崁樓',
          '免費停車場休息一回合', '高雄愛河景觀區', '命運格（超速罰款 500 元！）',
          '花蓮太魯閣', '機會格（銀行配息＋1500元！）', '阿里山神木風景區'
        ];
        return `喀啦！雙骰擲出 ${d} 點 → 紅棋子走到【${tiles[state.monoStep]}】！`;
      }

      case 'edictionary':
        if (!state.edOpen) {
          state.edOpen = true;
          retroAudio.playUiKaka();
          return '喀噠！翻開無敵電子辭典上蓋！';
        }
        state.edWordIdx = (state.edWordIdx + 1) % 5;
        if (state.edWordIdx === 4) {
          state.edOpen = false;
          retroAudio.playPlasticLatchClick();
          return '啪！老師走過來了！火速蓋上電子辭典裝沒事！';
        }
        parts.edictionary.drawWord(state.edWordIdx);
        retroAudio.playUiKaka();
        return state.edWordIdx === 3
          ? '嘿嘿！切進電子辭典內建《黑白棋》偷玩（再點一下快蓋上怕被老師抓！）'
          : '喀！查詢懷舊單字與真人語音發音！';

      case 'flipphone':
        state.flipOpen = !state.flipOpen;
        retroAudio.playPlasticLatchClick();
        if (state.flipOpen) retroAudio.playMsnDing();
        return state.flipOpen ? '啪！單手帥氣甩開粉紅貝殼機接起「小美來電」！' : '啪！帥氣單手闔蓋掛電話，串珠吊飾晃啊晃！';

      case 'ipod': {
        state.ipodSpinTimer = 34;
        state.ipodTrackIdx = (state.ipodTrackIdx + 1) % 4;
        parts.ipod.drawScreen(state.ipodTrackIdx);
        retroAudio.playIpodWheelClick();
        setTimeout(() => {
          retroAudio.playDeviceMusic(`mp3_${state.ipodTrackIdx}`);
          notifyMusicUI();
        }, 380);
        const songs = ['《七里香》', '《倔強》', '《江南》', '《晴天》'];
        return `嗒、嗒、嗒！滑動白色 Click Wheel 切歌播放 ${songs[state.ipodTrackIdx]}！`;
      }

      case 'psp': {
        state.pspBounceTimer = 18;
        state.pspGameIdx = (state.pspGameIdx + 1) % 3;
        parts.psp.drawScreen(state.pspGameIdx);
        retroAudio.playPs1Boot();
        const games = ['《魔物獵人 2nd G》C字手屠龍！', '《真・三國無雙》虎牢關無雙！', '《太鼓之達人 DX》全連段！'];
        return `喀！切換 PSP XMB 選單 → 啟動 ${games[state.pspGameIdx]}`;
      }

      case 'rubik':
        parts.rubik.targetRotY += Math.PI / 2;
        retroAudio.playRubikTurn();
        return '喀啦！標準六色黑核魔術方塊頂層流暢旋轉 90°！';

      case 'kuaikuai': {
        state.kkBounceTimer = 20;
        state.kkBlessIdx = (state.kkBlessIdx + 1) % 4;
        parts.kuaikuai.drawBlessing(state.kkBlessIdx);
        retroAudio.playBagCrinkle();
        const msgs = ['機臺乖乖・絕不當機！', '系統穩定・無 Bug！', '網路順暢・永不斷線！', '期中期末・全部歐趴！'];
        return `沙啦！拍打澎澎綠色乖乖袋並寫上祈福：【${msgs[state.kkBlessIdx]}】`;
      }

      default:
        return '';
    }
  }

  // =========================================================================
  // ★ Raycaster 支援子部件精準點擊（電扇各琴鍵 / 3D鍵盤各鍵帽 / CD按鈕 / 數據機）★
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const allMeshes = [];
  Object.values(interactables).forEach(({ group }) => {
    group.traverse((obj) => {
      if (obj.isMesh) allMeshes.push(obj);
    });
  });

  let downPos = { x: 0, y: 0 };
  let lastHoveredKey = null;

  function pickAt(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const activeMeshes = allMeshes.filter((m) => {
      const k = m.userData.itemKey;
      return k && interactables[k] && interactables[k].visibleInEra;
    });
    const hits = raycaster.intersectObjects(activeMeshes, false);
    if (!hits.length) return null;
    const hitObj = hits[0].object;
    return { key: hitObj.userData.itemKey, subAction: hitObj.userData.subAction || null };
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const picked = pickAt(e.clientX, e.clientY);
    const key = picked ? picked.key : null;
    renderer.domElement.style.cursor = key ? 'pointer' : 'grab';
    if (key !== lastHoveredKey || key) {
      lastHoveredKey = key;
      if (onHoverItem) onHoverItem(key ? ITEM_MAP[key] : null, e.clientX, e.clientY, picked?.subAction);
    }
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    desiredCamPos = null;
    desiredTarget = null;
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 6) return;
    const picked = pickAt(e.clientX, e.clientY);
    if (picked && picked.key) {
      if (selectedKey === picked.key || picked.subAction) {
        // 如果已聚焦此物件，或直接點到特定子按鈕（鍵盤按鍵／電扇琴鍵／CD按鈕），立刻精準觸發！
        const msg = interactItem(picked.key, picked.subAction);
        if (selectedKey !== picked.key) focusItem(picked.key, false);
        if (msg && onDirectFeedback) onDirectFeedback(ITEM_MAP[picked.key], msg);
      } else {
        focusItem(picked.key, true);
      }
    }
  });

  // ★ 實體電腦鍵盤連動：聚焦 PC 打 MSN、聚焦 Game Boy 真玩俄羅斯方塊、聚焦 Nokia 真玩貪食蛇！★
  const keysPressed = {};
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (selectedKey === 'pc') {
      const upper = e.key.toUpperCase();
      let mapped = null;
      if (/^[A-Z0-9]$/.test(upper)) mapped = upper;
      else if (e.code === 'Space') mapped = 'SPACE';
      else if (e.code === 'Enter') mapped = 'ENTER';
      else if (e.code === 'Backspace') mapped = 'BKSP';
      if (mapped && parts.pc.keys[mapped]) {
        e.preventDefault();
        const msg = interactItem('pc', `key_${mapped}`);
        if (msg && onDirectFeedback) onDirectFeedback(ITEM_MAP.pc, msg);
        return;
      }
    }

    // ★ Game Boy 實體鍵盤直接操作俄羅斯方塊！★
    if (selectedKey === 'gameboy') {
      const gbKeyMap = {
        ArrowLeft: 'gb_left', KeyA: 'gb_left',
        ArrowRight: 'gb_right', KeyD: 'gb_right',
        ArrowDown: 'gb_down', KeyS: 'gb_down',
        ArrowUp: 'gb_a', KeyW: 'gb_a', KeyX: 'gb_a', KeyK: 'gb_a',
        Space: 'gb_b', KeyZ: 'gb_b', KeyJ: 'gb_b',
        Enter: 'gb_start', ShiftRight: 'gb_select'
      };
      const act = gbKeyMap[e.code];
      if (act) {
        e.preventDefault();
        const msg = interactItem('gameboy', act);
        if (msg && onDirectFeedback) onDirectFeedback(ITEM_MAP.gameboy, msg);
        return;
      }
    }

    // ★ Nokia 3310 實體鍵盤直接操作貪食蛇！★
    if (selectedKey === 'nokia') {
      const nkKeyMap = {
        ArrowUp: 'nokia_up', KeyW: 'nokia_up', Digit2: 'nokia_up',
        ArrowLeft: 'nokia_left', KeyA: 'nokia_left', Digit4: 'nokia_left',
        ArrowRight: 'nokia_right', KeyD: 'nokia_right', Digit6: 'nokia_right',
        ArrowDown: 'nokia_down', KeyS: 'nokia_down', Digit8: 'nokia_down'
      };
      const act = nkKeyMap[e.code];
      if (act) {
        e.preventDefault();
        const msg = interactItem('nokia', act);
        if (msg && onDirectFeedback) onDirectFeedback(ITEM_MAP.nokia, msg);
        return;
      }
    }

    keysPressed[e.code] = true;
    if (e.code === 'Space' && selectedKey) {
      e.preventDefault();
      const msg = interactItem(selectedKey);
      if (msg && onDirectFeedback) onDirectFeedback(ITEM_MAP[selectedKey], msg);
    }
  });
  window.addEventListener('keyup', (e) => {
    keysPressed[e.code] = false;
  });

  // =========================================================================
  // 主動畫迴圈（50 件藏品物理動畫 + 9 塊即時動態實播螢幕 + 時光機縮放過渡）
  // =========================================================================
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // 1. 3D 時光機篩選平滑彈性縮放（出現 / 消失！）
    Object.values(interactables).forEach((entry) => {
      const cur = entry.group.scale.x;
      const target = entry.targetScale;
      if (Math.abs(cur - target) > 0.002) {
        const next = cur + (target - cur) * 0.16;
        entry.group.scale.setScalar(next);
        if (!entry.visibleInEra && next < 0.02) {
          entry.group.visible = false;
        }
      }
    });

    // 2. WASD 鍵盤漫遊（聚焦 PC/Game Boy/Nokia 操作時鎖定漫遊，不干擾打字與打電動！）
    const moveSpd = 0.06;
    const isPlayingKeyboardItem = selectedKey === 'pc' || selectedKey === 'gameboy' || selectedKey === 'nokia';
    if (!isPlayingKeyboardItem && (keysPressed.KeyW || keysPressed.KeyS || keysPressed.KeyA || keysPressed.KeyD)) {
      desiredCamPos = null; desiredTarget = null;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0; forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      const delta = new THREE.Vector3();
      if (keysPressed.KeyW) delta.addScaledVector(forward, moveSpd);
      if (keysPressed.KeyS) delta.addScaledVector(forward, -moveSpd);
      if (keysPressed.KeyD) delta.addScaledVector(right, moveSpd);
      if (keysPressed.KeyA) delta.addScaledVector(right, -moveSpd);
      camera.position.add(delta); controls.target.add(delta);
    }

    // 3. 溫暖光塵飄浮
    const dPos = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3 + 1] += 0.0014 + (i % 3) * 0.0004;
      dPos[i * 3] += Math.sin(frame * 0.008 + i) * 0.0007;
      if (dPos[i * 3 + 1] > 4.9) dPos[i * 3 + 1] = 0.6;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // 4. ★ 9 塊 3D 電子螢幕高仿真即時實播更新！★
    if (frame % 3 === 0) {
      controllers.crt.update();
      controllers.pc.update();
      controllers.mp3.update();
      controllers.iphone4.update();
      controllers.pager.update();
    }
    if (frame % 6 === 0) {
      controllers.nds.update();
    }
    if (frame % 12 === 0) {
      const gbRes = controllers.gameboy.tick();
      if (selectedKey === 'gameboy' && gbRes && gbRes.cleared > 0) {
        retroAudio.playGbLineClear(gbRes.cleared);
      }
      const nkRes = controllers.nokia.tick();
      if (selectedKey === 'nokia' && nkRes && nkRes.ate) {
        retroAudio.playSnakeEat();
      }
      controllers.tamagotchi.tick();
    }
    if (frame % 60 === 0) {
      controllers.cdLcd.tick();
    }

    // 5. 全館實體按鈕下壓回彈（鍵盤 40 鍵、CD 4 鍵、電風扇 4 顆互鎖琴鍵、各類掌機與鉛筆盒按鈕！）
    Object.values(parts.pc.keys).forEach((k) => {
      if (k.pressTimer > 0) {
        k.pressTimer--;
        k.mesh.position.y = k.baseY - 0.014;
      } else {
        k.mesh.position.y += (k.baseY - k.mesh.position.y) * 0.3;
      }
    });

    Object.values(parts.cdplayer.buttons).forEach((b) => {
      if (b.pressTimer > 0) {
        b.pressTimer--;
        b.mesh.position.y = b.baseY - 0.01;
      } else {
        b.mesh.position.y += (b.baseY - b.mesh.position.y) * 0.28;
      }
    });

    // ★ 古早味鐵殼電風扇 4 顆互鎖琴鍵：目前選中的檔位鍵真實深深壓下鎖住，其餘 3 顆彈起！★
    parts.retrofan.keys.forEach((fk) => {
      const targetY = fk.level === state.fanLevel ? fk.downY : fk.upY;
      fk.mesh.position.y += (targetY - fk.mesh.position.y) * 0.28;
    });
    const fanSpeeds = [0, 0.14, 0.28, 0.48];
    const fSpd = fanSpeeds[state.fanLevel];
    if (fSpd > 0) {
      parts.retrofan.bladePivot.rotation.z -= fSpd;
      state.fanPhase += 0.012 + state.fanLevel * 0.004;
      parts.retrofan.headPivot.rotation.y = Math.sin(state.fanPhase) * 0.55;
    }

    // CRT 電視旋鈕真實轉格
    parts.tv.knob1.rotation.y += (state.tvKnobRot - parts.tv.knob1.rotation.y) * 0.22;
    // MP3 搖桿撥動回彈
    if (state.mp3JoyTimer > 0) {
      state.mp3JoyTimer--;
      parts.mp3.joystick.position.x = 0.165 + Math.sin(state.mp3JoyTimer * 0.6) * 0.012;
    } else {
      parts.mp3.joystick.position.x = 0.165;
    }
    // 機關鉛筆盒按鈕下陷
    if (state.pbBtnTimer > 0) {
      state.pbBtnTimer--;
      parts.pencilbox.buttons[0].mesh.position.z = parts.pencilbox.buttons[0].baseZ - 0.018;
    } else {
      parts.pencilbox.buttons[0].mesh.position.z += (parts.pencilbox.buttons[0].baseZ - parts.pencilbox.buttons[0].mesh.position.z) * 0.25;
    }
    // Game Boy 8 顆實體鍵 / Nokia 12 鍵 / BB Call / 電子雞 實體小按鈕逐顆下壓回彈！
    Object.values(parts.gameboy.buttons).forEach((b) => {
      if (b.pressTimer > 0) {
        b.pressTimer--;
        b.mesh.position.y = b.baseY - 0.011;
      } else {
        b.mesh.position.y += (b.baseY - b.mesh.position.y) * 0.3;
      }
    });
    parts.pager.btns[0].mesh.position.y = state.pagerBtnTimer > 0 ? (--state.pagerBtnTimer, 0.141) : 0.15;
    parts.tamagotchi.btns[1].mesh.position.y = state.tamaBtnTimer > 0 ? (--state.tamaBtnTimer, 0.146) : 0.155;
    parts.nokia.keys.forEach((nk, idx) => {
      if (nk.pressTimer > 0) {
        nk.pressTimer--;
        nk.mesh.position.y = nk.baseY - 0.01;
      } else if (idx === 4 && state.nokiaKeyTimer > 0) {
        state.nokiaKeyTimer--;
        nk.mesh.position.y = nk.baseY - 0.01;
      } else {
        nk.mesh.position.y += (nk.baseY - nk.mesh.position.y) * 0.28;
      }
    });

    // 6. 大同電鍋 / 收音機 / 熱水瓶 / 木陀螺
    if (state.rcCooking) {
      parts.ricecooker.leverPivot.rotation.x += (0.28 - parts.ricecooker.leverPivot.rotation.x) * 0.25;
      parts.ricecooker.cookLightMat.color.set('#ff1744');
      parts.ricecooker.warmLightMat.color.set('#4a3510');
      parts.ricecooker.lid.position.y = 0.475 + Math.abs(Math.sin(frame * 0.7)) * 0.014;
      parts.ricecooker.lid.rotation.z = Math.sin(frame * 0.55) * 0.025;
      parts.ricecooker.steams.forEach((s, idx) => {
        const p = ((frame + idx * 14) % 70) / 70;
        s.position.y = 0.56 + p * 0.65;
        const sz = 0.22 + p * 0.36;
        s.scale.set(sz, sz, 1);
        s.material.opacity = Math.sin(p * Math.PI) * 0.52;
      });
      state.rcTimer--;
      if (state.rcTimer <= 0) {
        state.rcCooking = false;
        retroAudio.playRiceCookerPop();
        if (onDirectFeedback) onDirectFeedback(ITEM_MAP.ricecooker, '「ㄉㄚ！」大同電鍋跳起來了！熱騰騰開飯囉！');
      }
    } else {
      parts.ricecooker.leverPivot.rotation.x += (-0.35 - parts.ricecooker.leverPivot.rotation.x) * 0.25;
      parts.ricecooker.cookLightMat.color.set('#451212');
      parts.ricecooker.warmLightMat.color.set('#ffab00');
      parts.ricecooker.lid.position.y = 0.475;
      parts.ricecooker.lid.rotation.z = 0;
      parts.ricecooker.steams.forEach((s) => { s.material.opacity = 0; });
    }

    const isRadioOn = state.radioStation >= 0 && state.radioStation < 4;
    const needleTargets = [0.06, 0.18, 0.3, 0.42];
    parts.tuberadio.needle.position.x += ((isRadioOn ? needleTargets[state.radioStation] : 0.04) - parts.tuberadio.needle.position.x) * 0.14;
    parts.tuberadio.knobR.rotation.y += ((isRadioOn ? state.radioStation * 0.9 : 0) - parts.tuberadio.knobR.rotation.y) * 0.14;
    parts.tuberadio.dialMat.emissiveIntensity += ((isRadioOn ? 0.95 : 0.15) - parts.tuberadio.dialMat.emissiveIntensity) * 0.1;
    parts.tuberadio.glowLight.intensity += ((isRadioOn ? 3.2 : 0) - parts.tuberadio.glowLight.intensity) * 0.1;

    parts.thermos.cork.position.y += ((state.thermosOpen ? 1.0 : 0.79) - parts.thermos.cork.position.y) * 0.16;
    parts.thermos.cork.rotation.z += ((state.thermosOpen ? 0.28 : 0) - parts.thermos.cork.rotation.z) * 0.16;
    if (state.thermosOpen && state.thermosSteamTimer > 0) {
      state.thermosSteamTimer--;
      parts.thermos.steams.forEach((st, idx) => {
        const p = ((frame + idx * 12) % 60) / 60;
        st.position.y = 0.88 + p * 0.56;
        st.position.x = Math.sin(frame * 0.06 + idx) * 0.045;
        const sz = 0.14 + p * 0.26;
        st.scale.set(sz, sz, 1);
        st.material.opacity = Math.sin(p * Math.PI) * 0.48 * Math.min(1, state.thermosSteamTimer / 40);
      });
    } else {
      parts.thermos.steams.forEach((st) => { st.material.opacity = 0; });
    }

    if (state.woodTopSpeed > 0.01) {
      parts.woodtop.spinner.rotation.y += state.woodTopSpeed;
      state.woodTopPrecess += 0.09;
      const tilt = Math.max(0.03, (1 - Math.min(1, state.woodTopSpeed * 1.4)) * 0.34);
      parts.woodtop.spinner.rotation.z = Math.cos(state.woodTopPrecess) * tilt;
      parts.woodtop.spinner.rotation.x = Math.sin(state.woodTopPrecess) * tilt;
      state.woodTopSpeed *= 0.993;
    } else {
      parts.woodtop.spinner.rotation.z += (0.42 - parts.woodtop.spinner.rotation.z) * 0.08;
      parts.woodtop.spinner.rotation.x *= 0.9;
    }

    // 7. 黑電話 / 黑膠 / 彈珠臺 / VHS / 卡帶六角鉛筆 / CD / 3.5磁片彈簧 / 數據機 / 滾球滑鼠 / 紅白機 / 陀螺 / 閃卡 / 彈珠汽水 / NDS / 指尖陀螺 / 四驅車
    if (state.phoneDialTimer > 0) {
      state.phoneDialTimer--;
      const progress = 1 - state.phoneDialTimer / 95;
      parts.rotaryphone.dialWheel.rotation.y = progress < 0.25 ? -(progress / 0.25) * 3.1 : -(1 - (progress - 0.25) / 0.75) * 3.1;
      parts.rotaryphone.handset.position.y = 0.47 + (state.phoneDialTimer < 45 ? Math.abs(Math.sin(frame * 1.4)) * 0.025 : 0);
    } else {
      parts.rotaryphone.dialWheel.rotation.y = 0;
      parts.rotaryphone.handset.position.y = 0.47;
    }

    // ★ 黑膠唱臂精準左擺落軌（rotation.y = -0.45 精準落在 12 吋黑膠外圈音軌上，並真實抬針／落針！）★
    const targetArmY = state.turntablePlaying ? -0.46 : 0.04;
    const targetArmPitch = state.turntablePlaying ? 0.032 : -0.03;
    parts.turntable.armPivot.rotation.y += (targetArmY - parts.turntable.armPivot.rotation.y) * 0.09;
    parts.turntable.armPivot.rotation.x += (targetArmPitch - parts.turntable.armPivot.rotation.x) * 0.1;
    if (state.turntablePlaying) parts.turntable.disc.rotation.y -= 0.035;

    // ★ 工藝夜市木頭彈珠臺：拉桿壓縮螺旋彈簧 → 鋼珠沿右側軌道繞過圓弧頂牆 → 叮噹撞釘落入實體木格＋亮起中獎燈泡！★
    if (state.pinballTimer > 0) {
      state.pinballTimer--;
      const p = 1 - state.pinballTimer / 110;
      if (p < 0.18) {
        parts.pinball.plunger.position.z = 0.62 + (p / 0.18) * 0.14;
        parts.pinball.ball.position.set(0.355, 0.068, 0.38 + (p / 0.18) * 0.09);
      } else {
        parts.pinball.plunger.position.z += (0.62 - parts.pinball.plunger.position.z) * 0.28;
        const t = (p - 0.18) / 0.82;
        if (t < 0.28) {
          // 沿右側發射軌道衝上圓弧頂牆
          const u = t / 0.28;
          const arcAngle = u * Math.PI * 0.55;
          parts.pinball.ball.position.set(0.355 * Math.cos(arcAngle), 0.068, 0.44 - u * 0.96);
        } else {
          // 在黃銅釘陣間左右彈跳落下，最後掉進有實體木隔板的得獎槽！
          const u = (t - 0.28) / 0.72;
          const targetSlotX = -0.306 + state.pinballSlot * 0.128;
          const wobble = Math.sin(u * Math.PI * 7.5) * 0.15 * (1 - u);
          parts.pinball.ball.position.set(targetSlotX * u + wobble, 0.068, -0.52 + u * 0.96);
        }
      }
      // 中獎小燈泡閃爍慶祝
      if (parts.pinball.slotBulbs) {
        parts.pinball.slotBulbs.forEach((bm, idx) => {
          bm.color.set(idx === state.pinballSlot && frame % 8 < 4 ? '#ffffff' : (idx === 2 ? '#ffeb3b' : '#ff6f00'));
        });
      }
    }

    if (state.vhsRewinding) {
      parts.vhs.lidPivot.rotation.x += (0 - parts.vhs.lidPivot.rotation.x) * 0.16;
      parts.vhs.reelL.rotation.y += 0.4; parts.vhs.reelR.rotation.y += 0.4;
      state.vhsTapeRatio = Math.min(1, state.vhsTapeRatio + 0.004);
      parts.vhs.ledMat.color.set(frame % 10 < 5 ? '#ff2a2a' : '#770000');
      state.vhsTimer--;
      if (state.vhsTimer <= 0) { state.vhsRewinding = false; retroAudio.playVhsEject(); }
    } else {
      parts.vhs.lidPivot.rotation.x += (-0.62 - parts.vhs.lidPivot.rotation.x) * 0.12;
      parts.vhs.ledMat.color.set('#3b0b0b');
    }
    parts.vhs.tapeL.scale.set(0.72 + state.vhsTapeRatio * 0.42, 1, 0.72 + state.vhsTapeRatio * 0.42);
    parts.vhs.tapeR.scale.set(1.12 - state.vhsTapeRatio * 0.36, 1, 1.12 - state.vhsTapeRatio * 0.36);

    if (state.cassettePencilMode) {
      state.pencilAngle += 0.18;
      parts.cassette.pencil.position.x += (0.175 - parts.cassette.pencil.position.x) * 0.22;
      parts.cassette.pencil.position.y += (0.39 - parts.cassette.pencil.position.y) * 0.18;
      parts.cassette.pencil.position.z += (-0.028 - parts.cassette.pencil.position.z) * 0.22;
      parts.cassette.pencil.rotation.x += (0 - parts.cassette.pencil.rotation.x) * 0.22;
      parts.cassette.pencil.rotation.z += (0 - parts.cassette.pencil.rotation.z) * 0.22;
      parts.cassette.pencil.rotation.y = -state.pencilAngle;
      parts.cassette.spoolL.rotation.y = -state.pencilAngle;
      parts.cassette.spoolR.rotation.y = -state.pencilAngle;
      state.casTapeRatio = 0.4 + Math.sin(state.pencilAngle * 0.08) * 0.25 + 0.25;
      parts.cassette.tapeL.scale.set(0.75 + state.casTapeRatio * 0.35, 1, 0.75 + state.casTapeRatio * 0.35);
      parts.cassette.tapeR.scale.set(1.1 - state.casTapeRatio * 0.32, 1, 1.1 - state.casTapeRatio * 0.32);
    } else {
      parts.cassette.pencil.position.x += (0.04 - parts.cassette.pencil.position.x) * 0.12;
      parts.cassette.pencil.position.y += (0.031 - parts.cassette.pencil.position.y) * 0.12;
      parts.cassette.pencil.position.z += (0.38 - parts.cassette.pencil.position.z) * 0.12;
      parts.cassette.pencil.rotation.x += (0 - parts.cassette.pencil.rotation.x) * 0.12;
      parts.cassette.pencil.rotation.y += (0.14 - parts.cassette.pencil.rotation.y) * 0.12;
      parts.cassette.pencil.rotation.z += (Math.PI / 2 - parts.cassette.pencil.rotation.z) * 0.12;
    }

    parts.cdplayer.lidPivot.rotation.x += ((state.cdLidOpen ? -0.82 : 0) - parts.cdplayer.lidPivot.rotation.x) * 0.14;
    if (state.cdPlaying) parts.cdplayer.disc.rotation.y += 0.28;

    // 3.5 吋磁片彈簧回彈
    const closedX = -0.025;
    const openX = 0.048;
    if (state.floppySpringTimer > 0) {
      state.floppySpringTimer--;
      parts.floppy.shutter.position.x += (openX - parts.floppy.shutter.position.x) * 0.26;
      if (state.floppySpringTimer === 0) { state.floppyVelocity = -0.032; retroAudio.playFloppyClick(); }
    } else {
      const diff = closedX - parts.floppy.shutter.position.x;
      state.floppyVelocity = (state.floppyVelocity + diff * 0.34) * 0.62;
      parts.floppy.shutter.position.x += state.floppyVelocity;
      if (parts.floppy.shutter.position.x < closedX) {
        parts.floppy.shutter.position.x = closedX;
        state.floppyVelocity = Math.abs(state.floppyVelocity) * 0.28;
      }
    }

    // 56K 數據機 4 顆紅綠指示燈瘋狂閃爍
    if (state.modemBlinkTimer > 0) {
      state.modemBlinkTimer--;
      parts.pc.modemLeds.forEach((m, i) => m.color.set((frame + i * 3) % 8 < 4 ? (i === 3 ? '#ff3d00' : '#00ff66') : '#1c2420'));
    } else {
      parts.pc.modemLeds.forEach((m, i) => m.color.set(i === 0 ? '#00cc55' : '#1c2420'));
    }

    parts.pager.group.position.x = state.pagerShakeTimer > 0 ? parts.pager.baseX + Math.sin(frame * 1.8) * (--state.pagerShakeTimer > 0 ? 0.024 : 0) : parts.pager.baseX;
    parts.nokia.group.position.y = state.nokiaBounceTimer > 0 ? 0.72 + Math.sin((--state.nokiaBounceTimer / 22) * Math.PI) * 0.1 : 0.72;
    parts.gameboy.group.position.y = state.gbBounceTimer > 0 ? 0.48 + Math.sin((--state.gbBounceTimer / 16) * Math.PI) * 0.07 : 0.48;
    parts.tamagotchi.group.position.y = state.tamaBounceTimer > 0 ? 0.48 + Math.sin((--state.tamaBounceTimer / 22) * Math.PI * 2) * 0.055 : 0.48;
    parts.tv.group.rotation.z = state.tvSlapTimer > 0 ? Math.sin(frame * 1.6) * (--state.tvSlapTimer > 0 ? 0.03 : 0) : 0;
    parts.chuo.group.position.y = state.chuoBounceTimer > 0 ? 0.48 - Math.sin((--state.chuoBounceTimer / 14) * Math.PI) * 0.024 : 0.48;
    // ★ 戳戳樂 12 格獨立 3D 鋸齒薄紙撕裂向內下折動畫＋洞內獎品彈跳！★
    parts.chuo.cells.forEach((cell) => {
      if (cell.poked) {
        cell.flaps.forEach((f) => {
          f.pivot.rotation.x += (f.targetFold - f.pivot.rotation.x) * 0.26;
        });
        if (cell.popTimer > 0) {
          cell.popTimer--;
          cell.prizeMesh.position.y = 0.068 + Math.sin((cell.popTimer / 22) * Math.PI) * 0.14;
          cell.prizeMesh.rotation.y += 0.22;
        } else {
          cell.prizeMesh.position.y = 0.068;
        }
      }
    });

    // 滾球滑鼠密閉翻肚清球
    parts.ballmouse.pivot.rotation.z += ((state.mouseFlipped ? Math.PI : 0) - parts.ballmouse.pivot.rotation.z) * 0.14;
    parts.ballmouse.pivot.position.y += ((state.mouseFlipped ? 0.11 : 0.075) - parts.ballmouse.pivot.position.y) * 0.14;
    parts.ballmouse.ball.position.y += ((state.mouseFlipped ? -0.15 : -0.022) - parts.ballmouse.ball.position.y) * 0.14;
    parts.ballmouse.cover.position.x += ((state.mouseFlipped ? 0.19 : 0) - parts.ballmouse.cover.position.x) * 0.14;
    if (state.mouseFlipped) {
      parts.ballmouse.ball.rotation.x += 0.14;
      parts.ballmouse.cover.rotation.y += 0.06;
    }

    if (state.famiBlowTimer > 0) {
      state.famiBlowTimer--;
      parts.famicom.pivot.position.y += (0.34 - parts.famicom.pivot.position.y) * 0.15;
      parts.famicom.pivot.rotation.x += (-0.58 - parts.famicom.pivot.rotation.x) * 0.15;
      parts.famicom.puffs.forEach((p, idx) => {
        const ph = ((75 - state.famiBlowTimer + idx * 5) % 25) / 25;
        p.position.z = 0.25 + ph * 0.36; p.scale.setScalar(0.6 + ph * 1.15);
        p.material.opacity = Math.sin(ph * Math.PI) * 0.68;
      });
    } else {
      parts.famicom.pivot.position.y += (0 - parts.famicom.pivot.position.y) * 0.12;
      parts.famicom.pivot.rotation.x += (0 - parts.famicom.pivot.rotation.x) * 0.12;
      parts.famicom.puffs.forEach((p) => { p.material.opacity = 0; });
    }

    if (state.beybladeSpeed > 0.005) {
      parts.beyblade.spinner.rotation.y += state.beybladeSpeed;
      state.beybladeOrbit += 0.11;
      parts.beyblade.spinner.position.x = Math.cos(state.beybladeOrbit) * state.beybladeSpeed * 0.22;
      parts.beyblade.spinner.position.z = Math.sin(state.beybladeOrbit) * state.beybladeSpeed * 0.22;
      state.beybladeSpeed *= 0.992;
    } else {
      parts.beyblade.spinner.position.x *= 0.9; parts.beyblade.spinner.position.z *= 0.9;
    }

    const cardTargetRot = state.cardRevealed ? 0 : Math.PI;
    parts.cards.flipCard.rotation.z += (cardTargetRot - parts.cards.flipCard.rotation.z) * 0.14;
    parts.cards.flipCard.position.y = 0.015 + Math.sin(Math.min(Math.abs(cardTargetRot - parts.cards.flipCard.rotation.z), Math.PI)) * 0.22;

    parts.ramune.marble.position.y += ((state.ramunePopped ? 0.48 : 0.67) - parts.ramune.marble.position.y) * 0.18;
    if (state.ramuneBubbleTimer > 0) {
      state.ramuneBubbleTimer--;
      parts.ramune.bubbles.forEach((b, idx) => {
        b.position.y += 0.013 + (idx % 3) * 0.004;
        if (b.position.y > 0.66) b.position.y = 0.12;
        b.material.opacity = Math.min(0.88, state.ramuneBubbleTimer / 35);
      });
    } else {
      parts.ramune.bubbles.forEach((b) => { b.material.opacity = 0; });
    }

    parts.pencilbox.drawer.position.z += ((state.pencilBoxOpen ? 0.28 : 0.04) - parts.pencilbox.drawer.position.z) * 0.16;
    parts.pencilbox.popLid.rotation.x += ((state.pencilBoxOpen ? -1.15 : 0) - parts.pencilbox.popLid.rotation.x) * 0.16;

    parts.ndsl.lidPivot.rotation.x += ((state.ndsOpen ? -2.15 : 0) - parts.ndsl.lidPivot.rotation.x) * 0.12;
    parts.ndsl.stylus.position.z += ((state.ndsOpen ? 0.26 : 0.02) - parts.ndsl.stylus.position.z) * 0.12;

    if (state.spinnerSpeed > 0.004) { parts.spinner.rotor.rotation.y += state.spinnerSpeed; state.spinnerSpeed *= 0.994; }
    if (state.mini4wdRunning) {
      parts.mini4wd.wheels.forEach((w) => { w.rotation.x -= 0.55; });
      parts.mini4wd.body.position.y = Math.abs(Math.sin(frame * 1.4)) * 0.012;
    } else { parts.mini4wd.body.position.y = 0; }

    // 8. 新增 20 件四層展示櫃深度互動動畫（全面零穿頂零穿板！）
    parts.floridawater.cap.position.y += ((state.fwOpen ? 0.53 : 0.45) - parts.floridawater.cap.position.y) * 0.16;
    if (state.fwMistTimer > 0) {
      state.fwMistTimer--;
      parts.floridawater.mists.forEach((m, i) => {
        const p = ((80 - state.fwMistTimer + i * 6) % 40) / 40;
        m.position.y = 0.44 + p * 0.16;
        m.position.z = 0.04 + p * 0.14;
        m.material.opacity = Math.sin(p * Math.PI) * 0.55;
      });
    } else {
      parts.floridawater.mists.forEach((m) => { m.material.opacity = 0; });
    }

    // 雙鈴大鬧鐘：秒針每幀真實走動＋響鈴敲擊！
    parts.alarmclock.secPivot.rotation.z = -(frame * 0.015);
    if (state.alarmTimer > 0) {
      state.alarmTimer--;
      parts.alarmclock.pivot.rotation.z = Math.sin(frame * 2.2) * 0.09;
      parts.alarmclock.pivot.position.y = Math.abs(Math.sin(frame * 1.8)) * 0.024;
      parts.alarmclock.hammer.rotation.z = Math.sin(frame * 3.2) * 0.52;
    } else {
      parts.alarmclock.pivot.rotation.z = 0;
      parts.alarmclock.pivot.position.y = 0;
      parts.alarmclock.hammer.rotation.z = 0;
    }

    // 實木算盤：7 欄真實二五珠按數值上下精準歸位！
    parts.abacus.columns.forEach((colObj) => {
      const hasFive = colObj.value >= 5;
      const ones = colObj.value % 5;
      const targetUpperY = hasFive ? 0.088 : 0.138;
      colObj.upperBead.position.y += (targetUpperY - colObj.upperBead.position.y) * 0.22;
      colObj.lowerBeads.forEach((lb, bi) => {
        // 下 4 珠由上往下數：前 ones 顆往上靠橫樑（+0.042），其餘留在底部
        const isUp = (3 - bi) < ones;
        const ty = (-0.145 + bi * 0.036) + (isUp ? 0.042 : 0);
        lb.position.y += (ty - lb.position.y) * 0.22;
      });
    });

    // 足球巧克力糖果罐（安全開蓋高度 0.495，距離頂板 0.65 還有大把安全空間絕不穿頂！）
    parts.candyjar.cap.position.y += ((state.candyOpen ? 0.495 : 0.372) - parts.candyjar.cap.position.y) * 0.16;
    parts.candyjar.heroCandy.position.y += ((state.candyOpen ? 0.415 : 0.19) - parts.candyjar.heroCandy.position.y) * 0.16;

    // 鐵殼手搖削鉛筆機：轉柄＋鉛筆自轉＋拉出集屑盒！
    if (state.sharpenerTimer > 0) {
      state.sharpenerTimer--;
      parts.handsharpener.crank.rotation.x -= 0.35;
      parts.handsharpener.pencil.rotation.y += 0.3;
    }
    parts.handsharpener.drawer.position.z += ((state.sharpenerDraws === 2 ? 0.18 : 0.04) - parts.handsharpener.drawer.position.z) * 0.16;

    // 鐵皮發條青蛙：上鍊＋向前連跳三步！
    if (state.frogHopTimer > 0) {
      state.frogHopTimer--;
      parts.windupfrog.key.rotation.x += 0.3;
      const hopPhase = Math.sin(state.frogHopTimer * 0.22);
      parts.windupfrog.body.position.y = Math.abs(hopPhase) * 0.13;
      parts.windupfrog.body.position.z = Math.sin((state.frogHopTimer / 60) * Math.PI) * 0.18;
    } else {
      parts.windupfrog.body.position.y = 0;
      parts.windupfrog.body.position.z *= 0.85;
    }

    // 底片單眼相機：真實強光白閃＋快門下壓！
    if (state.camFlashTimer > 0) {
      state.camFlashTimer--;
      parts.filmcamera.flashMat.color.set('#ffffff');
      parts.filmcamera.flashLight.intensity = (state.camFlashTimer / 18) * 14;
      parts.filmcamera.shutterBtn.position.y = 0.312;
    } else {
      parts.filmcamera.flashMat.color.set('#b8c4cf');
      parts.filmcamera.flashLight.intensity = 0;
      parts.filmcamera.shutterBtn.position.y = 0.325;
    }

    // 彩虹拍立得：吐出相紙＋漸層化學顯影！
    parts.polaroid.photo.position.z += ((state.polaroidEjected ? 0.36 : 0.05) - parts.polaroid.photo.position.z) * 0.1;
    if (state.polaroidEjected && state.polaroidDev < 1) {
      state.polaroidDev = Math.min(1, state.polaroidDev + 0.012);
      if (frame % 3 === 0 || state.polaroidDev >= 1) {
        parts.polaroid.drawPhoto(state.polaroidIdx, state.polaroidDev);
      }
    }

    parts.comicbook.coverPivot.rotation.z += ((state.comicOpen ? 2.45 : 0) - parts.comicbook.coverPivot.rotation.z) * 0.12;
    parts.fcgamepad.btnA.position.y = state.fcPadBtnTimer > 0 ? (--state.fcPadBtnTimer, 0.042) : 0.052;
    parts.multicolorpen.sliders.forEach((sl, i) => {
      sl.mesh.position.x += ((i === state.multiPenIdx ? sl.baseX - 0.075 : sl.baseX) - sl.mesh.position.x) * 0.25;
    });
    if (state.corShakeTimer > 0) {
      state.corShakeTimer--;
      parts.correction.pivot.position.y = Math.sin(frame * 1.9) * 0.07;
    } else { parts.correction.pivot.position.y *= 0.85; }
    parts.correction.cap.position.y += ((state.corUncapped ? 0.45 : 0.355) - parts.correction.cap.position.y) * 0.16;

    // PS1 主機：圓蓋開闔＋純黑光碟旋轉！
    parts.ps1.lidPivot.rotation.x += ((state.ps1Open ? -1.05 : 0) - parts.ps1.lidPivot.rotation.x) * 0.14;
    parts.ps1.ledMat.color.set(state.ps1On ? '#00ff66' : '#1a3822');
    if (state.ps1On) parts.ps1.disc.rotation.y += 0.22;

    // 臺灣大富翁：雙骰彈跳＋紅棋子沿四邊格子真實步進！
    if (state.diceRollTimer > 0) {
      state.diceRollTimer--;
      parts.monopoly.die1.rotation.x += 0.35; parts.monopoly.die1.rotation.y += 0.28;
      parts.monopoly.die2.rotation.z += 0.38; parts.monopoly.die2.rotation.x += 0.24;
      const h = Math.sin((state.diceRollTimer / 38) * Math.PI) * 0.2;
      parts.monopoly.die1.position.y = 0.125 + h; parts.monopoly.die2.position.y = 0.125 + h;
    } else { parts.monopoly.die1.position.y = 0.125; parts.monopoly.die2.position.y = 0.125; }
    const monoPath = [
      [-0.26, 0.18], [-0.09, 0.18], [0.09, 0.18], [0.26, 0.18],
      [0.26, 0.0], [0.26, -0.18], [0.09, -0.18], [-0.09, -0.18],
      [-0.26, -0.18], [-0.26, 0.0], [-0.26, 0.1], [-0.18, 0.18]
    ];
    const targetTile = monoPath[state.monoStep % monoPath.length];
    parts.monopoly.pawn.position.x += (targetTile[0] - parts.monopoly.pawn.position.x) * 0.14;
    parts.monopoly.pawn.position.z += (targetTile[1] - parts.monopoly.pawn.position.z) * 0.14;

    parts.edictionary.lidPivot.rotation.x += ((state.edOpen ? -1.95 : 0) - parts.edictionary.lidPivot.rotation.x) * 0.14;
    parts.flipphone.lidPivot.rotation.x += ((state.flipOpen ? -2.1 : 0) - parts.flipphone.lidPivot.rotation.x) * 0.16;
    if (state.ipodSpinTimer > 0) { state.ipodSpinTimer--; parts.ipod.wheel.rotation.z -= 0.25; }
    parts.psp.holder.position.y = state.pspBounceTimer > 0 ? 0.175 + Math.sin((--state.pspBounceTimer / 18) * Math.PI) * 0.05 : 0.175;
    parts.rubik.topLayer.rotation.y += (parts.rubik.targetRotY - parts.rubik.topLayer.rotation.y) * 0.18;
    parts.kuaikuai.pivot.scale.y = state.kkBounceTimer > 0 ? 1 - Math.sin((--state.kkBounceTimer / 20) * Math.PI) * 0.12 : 1;

    // 9. 相機平滑飛向
    if (desiredCamPos && desiredTarget) {
      camera.position.lerp(desiredCamPos, 0.08);
      controls.target.lerp(desiredTarget, 0.08);
      if (camera.position.distanceTo(desiredCamPos) < 0.025) {
        desiredCamPos = null; desiredTarget = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return {
    focusItem,
    focusZone,
    resetCamera,
    interactItem,
    applyTimeFilter,
    toggleLamp() {
      const on = lampLight.intensity > 0;
      lampLight.intensity = on ? 0 : 24;
      loungeLight.intensity = on ? 4 : 16;
      cabinetLight.intensity = on ? 4 : 15;
      showcaseLight.intensity = on ? 4 : 16;
      bulbMat.color.set(on ? '#4a4336' : '#ffe5a3');
      return !on;
    },
    toggleAtmosphere() {
      state.isSunsetMode = !state.isSunsetMode;
      if (state.isSunsetMode) {
        scene.background.set('#2c1c18'); scene.fog.color.set('#2c1c18');
        hemiLight.color.set('#ffd29d'); hemiLight.groundColor.set('#5e3b24'); hemiLight.intensity = 1.15;
        dirLight.color.set('#ffaa55'); dirLight.intensity = 1.45;
        dustMat.color.set('#ffd27d'); dustMat.opacity = 0.6;
      } else {
        scene.background.set('#0c0914'); scene.fog.color.set('#0c0914');
        hemiLight.color.set('#a8c4ff'); hemiLight.groundColor.set('#3a281c'); hemiLight.intensity = 0.76;
        dirLight.color.set('#d0e2ff'); dirLight.intensity = 0.78;
        dustMat.color.set('#ffe2ad'); dustMat.opacity = 0.42;
      }
      return state.isSunsetMode;
    }
  };
}
