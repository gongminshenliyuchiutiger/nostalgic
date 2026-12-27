import * as THREE from 'three';
import {
  createRoundedBoxGeometry,
  createFrameWithHoleGeometry,
  createCassetteSpool,
  createVhsReelAssembly,
  createScrew,
  createMicroGrainBumpMap,
  createBrushedMetalMap
} from './geometryUtils.js';
import {
  createWoodTexture,
  createFloorTexture,
  createRugTexture,
  createVhsCenterLabelTexture,
  createCassetteLabelTexture,
  createCassetteGlassScaleTexture,
  createVinylTexture,
  createFloppyLabelTexture,
  createCdDiscTexture,
  createKeycapTexture,
  createMouseBottomLabelTexture,
  createPosterTexture
} from './textures.js';
import {
  createCrtScreenController,
  createPcScreenController,
  createMp3ScreenController,
  createCdLcdController
} from './screens.js';

/**
 * 建構房間建築、三大傢俱（書桌、茶几、懷舊邊櫃）以及「展區 A：視聽與電腦書桌區」共 9 件超擬真 3D 藏品
 */
export function buildRoomAndDeskZone(scene, registerItem, controllers, parts) {
  const grainBump = createMicroGrainBumpMap(256, 20);
  const brushedMetalTex = createBrushedMetalMap(256);

  const brassMat = new THREE.MeshStandardMaterial({ color: '#cfa052', metalness: 0.85, roughness: 0.24 });
  const deskMat = new THREE.MeshStandardMaterial({ map: createWoodTexture('#5c3a21'), roughness: 0.42, metalness: 0.05 });
  const cabinetMat = new THREE.MeshStandardMaterial({ map: createWoodTexture('#4c2e19'), roughness: 0.45, metalness: 0.06 });
  const lightWoodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture('#7c5233'), roughness: 0.46, metalness: 0.05 });

  // =========================================================================
  // 1. 房間架構與三大展區傢俱
  // =========================================================================
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: createFloorTexture(), roughness: 0.65, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 4.4),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.92 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(2.4, 0.01, 2.45);
  rug.receiveShadow = true;
  scene.add(rug);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#1b1628', roughness: 0.88 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), wallMat);
  backWall.position.set(0, 6, -3.8);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-6.8, 6, 2);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  // 三張跨五世代海報
  [-3.8, -0.2, 3.4].forEach((x, idx) => {
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 2.35),
      new THREE.MeshStandardMaterial({ map: createPosterTexture(idx), roughness: 0.5 })
    );
    poster.position.set(x, 3.2, -3.76);
    scene.add(poster);
  });

  // 【展區 A】主書桌 (寬 9.6m x 深 3.3m，高度 0.8m)
  const deskTop = new THREE.Mesh(createRoundedBoxGeometry(9.6, 0.16, 3.3, 0.05, 0.015), deskMat);
  deskTop.position.set(-0.2, 0.72, -1.25);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  scene.add(deskTop);

  const legGeo = new THREE.BoxGeometry(0.16, 0.72, 0.16);
  [[-4.7, 0.36, -2.65], [4.3, 0.36, -2.65], [-4.7, 0.36, 0.15], [4.3, 0.36, 0.15]].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, deskMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    scene.add(leg);
  });

  // 【展區 B】右前客廳電玩矮茶几 (寬 4.8m x 深 2.6m，高度 0.48m)
  const tableTop = new THREE.Mesh(createRoundedBoxGeometry(4.8, 0.12, 2.6, 0.06, 0.015), lightWoodMat);
  tableTop.position.set(2.4, 0.42, 2.45);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  scene.add(tableTop);

  const tLegGeo = new THREE.BoxGeometry(0.12, 0.42, 0.12);
  [[0.25, 0.21, 1.35], [4.55, 0.21, 1.35], [0.25, 0.21, 3.55], [4.55, 0.21, 3.55]].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(tLegGeo, lightWoodMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    scene.add(leg);
  });

  // 【展區 C】左側懷舊木邊櫃（北緣從 z = +0.52 開始，與主書桌前緣 z = +0.40 清楚分離，絕不嵌入書桌！）
  const sideCabinet = new THREE.Mesh(createRoundedBoxGeometry(2.8, 0.72, 5.7, 0.05, 0.015), cabinetMat);
  sideCabinet.position.set(-4.35, 0.36, 3.38);
  sideCabinet.castShadow = true;
  sideCabinet.receiveShadow = true;
  scene.add(sideCabinet);

  // 銀行家復古檯燈（書桌最左後）
  const lampGroup = new THREE.Group();
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 32), brassMat);
  lampBase.position.y = 0.04;
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.28, 20), brassMat);
  lampStem.position.y = 0.68;
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.6, 16), brassMat);
  lampArm.position.set(0.2, 1.3, 0.1);
  lampArm.rotation.z = -0.6;
  const shadeMat = new THREE.MeshPhysicalMaterial({
    color: '#1b6b46',
    roughness: 0.18,
    metalness: 0.1,
    clearcoat: 0.85,
    side: THREE.DoubleSide
  });
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.28, 32, 1, true), shadeMat);
  lampShade.position.set(0.38, 1.34, 0.15);
  lampShade.rotation.z = -0.35;
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffe5a3' });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 20), bulbMat);
  lampBulb.position.set(0.38, 1.26, 0.15);
  lampGroup.add(lampBase, lampStem, lampArm, lampShade, lampBulb);
  lampGroup.position.set(-4.65, 0.8, -2.25);
  scene.add(lampGroup);

  // 動態螢幕控制器（全部來自即時高仿真實播引擎 screens.js）
  controllers.crt = createCrtScreenController();
  controllers.pc = createPcScreenController();
  controllers.mp3 = createMp3ScreenController();
  controllers.cdLcd = createCdLcdController();

  // =========================================================================
  // 展區 A：9 件超擬真 3D 藏品
  // =========================================================================

  // -------------------------------------------------------------------------
  // [1] 黑膠唱片留聲電唱機 (5、6 年級)
  // -------------------------------------------------------------------------
  const ttGroup = new THREE.Group();
  const ttPlinth = new THREE.Mesh(
    createRoundedBoxGeometry(1.52, 0.18, 1.24, 0.04, 0.015),
    new THREE.MeshStandardMaterial({ map: createWoodTexture('#6b3b1e'), roughness: 0.35, metalness: 0.08 })
  );
  ttPlinth.position.y = 0.09;

  // 金屬防滑轉盤底座
  const platterBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.51, 0.53, 0.055, 64),
    new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.88, roughness: 0.22 })
  );
  platterBase.position.set(-0.14, 0.205, 0);

  // 12 吋黑膠唱片（高反光微音軌）
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.495, 0.495, 0.012, 64),
    new THREE.MeshPhysicalMaterial({
      map: createVinylTexture(),
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16
    })
  );
  vinylDisc.position.set(-0.14, 0.238, 0);

  // 中央金屬軸心
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 20), brassMat);
  spindle.position.set(-0.14, 0.25, 0);

  // 右後側唱臂旋轉基座、配重錘、真實彎角唱臂與 U 型休息架
  const armPivot = new THREE.Group();
  armPivot.position.set(0.55, 0.245, -0.38);
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.1, 0.09, 28), brassMat);
  // 唱臂後方金屬配重錘 (Counterweight)
  const counterweight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.09, 20),
    new THREE.MeshStandardMaterial({ color: '#c8d0d8', metalness: 0.9, roughness: 0.2 })
  );
  counterweight.rotation.x = Math.PI / 2;
  counterweight.position.set(0, 0.052, -0.11);

  const armTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.78, 16),
    new THREE.MeshStandardMaterial({ color: '#dde3ea', metalness: 0.92, roughness: 0.15 })
  );
  armTube.rotation.x = Math.PI / 2;
  armTube.position.set(0, 0.052, 0.31);

  // 唱頭殼與紅色唱針（角度向內順切黑膠音軌！）
  const headshell = new THREE.Mesh(
    createRoundedBoxGeometry(0.055, 0.032, 0.11, 0.008, 0.004),
    new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.32 })
  );
  headshell.position.set(-0.024, 0.042, 0.69);
  headshell.rotation.y = -0.34;
  const stylus = new THREE.Mesh(
    new THREE.ConeGeometry(0.008, 0.026, 12),
    new THREE.MeshStandardMaterial({ color: '#e53935', roughness: 0.28 })
  );
  stylus.rotation.x = Math.PI;
  stylus.position.set(-0.032, 0.016, 0.715);
  armPivot.add(armBase, counterweight, armTube, headshell, stylus);
  armPivot.rotation.y = 0.04; // 預設停在右側休息架上

  // 唱臂休息支架支柱（位於唱臂右側停靠點）
  const armRest = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.11, 14), brassMat);
  armRest.position.set(0.57, 0.22, -0.08);
  ttGroup.add(armRest);

  // 轉速旋鈕
  const ttKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.04, 24), brassMat);
  ttKnob.position.set(0.56, 0.2, 0.42);

  ttGroup.add(ttPlinth, platterBase, vinylDisc, spindle, armPivot, ttKnob);
  ttGroup.position.set(-3.75, 0.8, -1.75);
  ttGroup.rotation.y = 0.15;
  parts.turntable = { disc: vinylDisc, armPivot };
  registerItem('turntable', ttGroup, new THREE.Vector3(0.25, 1.25, 1.55), new THREE.Vector3(0, 0.22, 0));

  // -------------------------------------------------------------------------
  // [2] ★ 100% 實物結構重鑄：VHS 錄影帶＋跑車倒帶機 ★
  // 雙透明下凹視窗＋內部 5 輻星形白捲盤＋真實深褐磁帶捲粗細消長＋可掀防塵蓋
  // -------------------------------------------------------------------------
  const vhsGroup = new THREE.Group();
  const carRedMat = new THREE.MeshPhysicalMaterial({
    color: '#b8141c',
    roughness: 0.16,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });
  // 流線圓角跑車倒帶機底座
  const rewinderBase = new THREE.Mesh(createRoundedBoxGeometry(1.38, 0.15, 0.88, 0.08, 0.02), carRedMat);
  rewinderBase.position.y = 0.075;
  // 車頭雙透明小頭燈
  const headlightMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
  [-0.45, 0.45].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.02), headlightMat);
    hl.position.set(hx, 0.09, 0.44);
    vhsGroup.add(hl);
  });

  // 倒帶機煙燻透明上蓋
  const rewinderLidPivot = new THREE.Group();
  rewinderLidPivot.position.set(0, 0.16, -0.42);
  const rewinderLid = new THREE.Mesh(
    createRoundedBoxGeometry(1.28, 0.035, 0.8, 0.06, 0.008),
    new THREE.MeshPhysicalMaterial({
      color: '#1b2029',
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.58,
      transparent: true,
      opacity: 0.55,
      clearcoat: 0.9
    })
  );
  rewinderLid.position.set(0, 0.15, 0.4);
  rewinderLidPivot.add(rewinderLid);
  rewinderLidPivot.rotation.x = -0.62;

  // === 真實 VHS 錄影帶本體 ===
  const vhsTape = new THREE.Group();
  const vhsShellMat = new THREE.MeshStandardMaterial({
    color: '#16171a',
    roughness: 0.54,
    metalness: 0.08,
    bumpMap: grainBump,
    bumpScale: 0.004
  });
  // 下底殼＋側框（中空形成真實內部腔體容納雙捲盤）
  const vhsBottom = new THREE.Mesh(createRoundedBoxGeometry(1.16, 0.03, 0.68, 0.025, 0.005), vhsShellMat);
  vhsBottom.position.y = 0.015;
  // 四周邊框牆
  const vhsBackWall = new THREE.Mesh(createRoundedBoxGeometry(1.16, 0.145, 0.08, 0.02, 0.005), vhsShellMat);
  vhsBackWall.position.set(0, 0.08, 0.3);
  // 前緣真實「防塵保護蓋 Flap」（帶銀色壓條細節）
  const vhsFlap = new THREE.Mesh(
    createRoundedBoxGeometry(1.16, 0.15, 0.095, 0.015, 0.005),
    new THREE.MeshStandardMaterial({ color: '#1f2025', roughness: 0.38, metalness: 0.12 })
  );
  vhsFlap.position.set(0, 0.082, -0.295);
  const vhsSideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.56), vhsShellMat);
  vhsSideL.position.set(-0.55, 0.08, 0.02);
  const vhsSideR = vhsSideL.clone();
  vhsSideR.position.x = 0.55;

  // 中央紙標籤實體平臺（夾在左右雙透明視窗之間！）
  const vhsCenterDeck = new THREE.Mesh(createRoundedBoxGeometry(0.38, 0.15, 0.54, 0.015, 0.004), vhsShellMat);
  vhsCenterDeck.position.set(0, 0.08, 0.03);
  const vhsCenterLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.45),
    new THREE.MeshStandardMaterial({ map: createVhsCenterLabelTexture(), roughness: 0.65 })
  );
  vhsCenterLabel.rotation.x = -Math.PI / 2;
  vhsCenterLabel.position.set(0, 0.157, 0.03);

  // ★ 內部真實左右雙捲盤（白色 5 輻星形軸心＋深褐氧化鐵磁帶捲！）★
  const vhsReelLObj = createVhsReelAssembly(0.18, 0.09, 0.082);
  vhsReelLObj.group.position.set(-0.34, 0.075, 0.02);
  const vhsReelRObj = createVhsReelAssembly(0.21, 0.09, 0.082);
  vhsReelRObj.group.position.set(0.34, 0.075, 0.02);

  // 左右兩個真實透明反光壓克力視窗（覆蓋在捲盤上方！）
  const vhsWindowMat = new THREE.MeshPhysicalMaterial({
    color: '#eef6ff',
    roughness: 0.06,
    metalness: 0.04,
    transmission: 0.84,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0
  });
  const winL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.008, 0.48), vhsWindowMat);
  winL.position.set(-0.35, 0.151, 0.02);
  const winR = winL.clone();
  winR.position.x = 0.35;

  // 兩側視窗的黑色上邊框壓條（讓透明窗有真實下凹層次）
  const rimFrameL = new THREE.Mesh(createFrameWithHoleGeometry(0.38, 0.54, 0.31, 0.42, 0.014, 0.03), vhsShellMat);
  rimFrameL.position.set(-0.36, 0.152, 0.02);
  const rimFrameR = rimFrameL.clone();
  rimFrameR.position.x = 0.36;

  vhsTape.add(
    vhsBottom, vhsBackWall, vhsFlap, vhsSideL, vhsSideR,
    vhsCenterDeck, vhsCenterLabel,
    vhsReelLObj.group, vhsReelRObj.group,
    winL, winR, rimFrameL, rimFrameR
  );
  vhsTape.position.y = 0.15;

  const vhsLedMat = new THREE.MeshBasicMaterial({ color: '#3b0b0b' });
  const vhsLed = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 16), vhsLedMat);
  vhsLed.position.set(0.56, 0.16, 0.36);

  vhsGroup.add(rewinderBase, rewinderLidPivot, vhsTape, vhsLed);
  vhsGroup.position.set(-3.45, 0.8, -0.35);
  vhsGroup.rotation.y = 0.22;
  parts.vhs = {
    lidPivot: rewinderLidPivot,
    reelL: vhsReelLObj.group,
    reelR: vhsReelRObj.group,
    tapeL: vhsReelLObj.tapeMesh,
    tapeR: vhsReelRObj.tapeMesh,
    ledMat: vhsLedMat
  };
  registerItem('vhs', vhsGroup, new THREE.Vector3(0.1, 1.05, 1.38), new THREE.Vector3(0, 0.22, 0));

  // -------------------------------------------------------------------------
  // [3] ★ 100% 實物結構重鑄：卡式錄音帶＋黃色六角木鉛筆 ★
  // 磨砂塑膠殼＋5顆銀螺絲＋梯形底部磁頭護罩＋鏤空貼紙＋透明刻度窗＋真實6齒空心白齒輪＋深褐磁帶捲
  // -------------------------------------------------------------------------
  const cassetteGroup = new THREE.Group();
  const casShellMat = new THREE.MeshStandardMaterial({
    color: '#181a1f',
    roughness: 0.48,
    metalness: 0.08,
    bumpMap: grainBump,
    bumpScale: 0.0035
  });

  // 下半層實心底殼（挖深色內腔底板）
  const casBase = new THREE.Mesh(createRoundedBoxGeometry(0.84, 0.025, 0.53, 0.022, 0.005), casShellMat);
  casBase.position.y = 0.0125;

  // 帶真正鏤空長方形觀察窗的上殼框（rotateX(-PI/2) 後 Shape +Y 對應 -Z，故 +0.028 精準對齊 z = -0.028 雙齒輪！）
  const casUpperFrame = new THREE.Mesh(
    createFrameWithHoleGeometry(0.84, 0.53, 0.48, 0.168, 0.072, 0.022, 0.028),
    casShellMat
  );
  casUpperFrame.position.y = 0.06;

  // 底部經典「梯形凸起磁頭護罩區」（真實卡式錄音帶最經典特徵！）
  const trapShape = new THREE.Shape();
  trapShape.moveTo(-0.27, -0.055);
  trapShape.lineTo(0.27, -0.055);
  trapShape.lineTo(0.22, 0.055);
  trapShape.lineTo(-0.22, 0.055);
  trapShape.closePath();
  const trapGeo = new THREE.ExtrudeGeometry(trapShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2
  });
  trapGeo.rotateX(-Math.PI / 2);
  const casTrapezoid = new THREE.Mesh(trapGeo, casShellMat);
  casTrapezoid.position.set(0, 0.095, 0.21);

  // 梯形護罩上的 4 個圓形定位孔
  const holeDarkMat = new THREE.MeshBasicMaterial({ color: '#050507' });
  [[-0.14, 0.22], [-0.07, 0.205], [0.07, 0.205], [0.14, 0.22]].forEach(([hx, hz]) => {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 16), holeDarkMat);
    hole.position.set(hx, 0.12, hz);
    cassetteGroup.add(hole);
  });

  // 5 顆真實銀色十字螺絲釘（四角＋下緣中央！）
  [[-0.38, -0.225], [0.38, -0.225], [-0.38, 0.225], [0.38, 0.225], [0, 0.23]].forEach(([sx, sz]) => {
    const screw = createScrew(0.013);
    screw.position.set(sx, 0.099 + (sz > 0.22 ? 0.02 : 0), sz);
    cassetteGroup.add(screw);
  });

  // ★ 內腔深褐磁帶捲（左右各一卷，真實位於觀察窗內部！）★
  const casTapeMat = new THREE.MeshStandardMaterial({ color: '#2b1b13', roughness: 0.35, metalness: 0.14 });
  const casTapeL = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.044, 40), casTapeMat);
  casTapeL.position.set(-0.175, 0.055, -0.028);
  const casTapeR = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.044, 40), casTapeMat);
  casTapeR.position.set(0.175, 0.055, -0.028);

  // ★ 兩顆真正空心 6 齒白色齒輪轉軸 (createCassetteSpool)！★
  const casSpoolL = createCassetteSpool(0.064, 0.041, 0.058);
  casSpoolL.position.set(-0.175, 0.06, -0.028);
  const casSpoolR = createCassetteSpool(0.064, 0.041, 0.058);
  casSpoolR.position.set(0.175, 0.06, -0.028);

  // 鏤空紙貼紙（中間透明洞精準露出現實齒輪與磁帶，絕不蓋住齒輪！）
  const casLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.74, 0.37),
    new THREE.MeshStandardMaterial({
      map: createCassetteLabelTexture(),
      roughness: 0.62,
      transparent: true,
      alphaTest: 0.4
    })
  );
  casLabel.rotation.x = -Math.PI / 2;
  casLabel.position.set(0, 0.098, -0.036);

  // 覆蓋在觀察窗上方的透明反光刻度壓克力玻璃
  const casGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.148),
    new THREE.MeshPhysicalMaterial({
      map: createCassetteGlassScaleTexture(),
      transparent: true,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      depthWrite: false
    })
  );
  casGlass.rotation.x = -Math.PI / 2;
  casGlass.position.set(0, 0.095, -0.028);

  // 經典黃色六角木鉛筆（flatShading: true 呈現極度銳利的 6 條六角稜線！外接半徑 0.031 精準卡入 6 齒齒谷！）
  const pencilPivot = new THREE.Group();
  const pencilBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.031, 0.62, 6),
    new THREE.MeshStandardMaterial({
      color: '#f2b10c',
      roughness: 0.28,
      metalness: 0.08,
      flatShading: true
    })
  );
  const pencilTipWood = new THREE.Mesh(
    new THREE.ConeGeometry(0.031, 0.085, 6),
    new THREE.MeshStandardMaterial({ color: '#e6c299', roughness: 0.72, flatShading: true })
  );
  pencilTipWood.position.y = -0.352;
  pencilTipWood.rotation.x = Math.PI;
  const pencilLead = new THREE.Mesh(
    new THREE.ConeGeometry(0.01, 0.032, 6),
    new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.4, metalness: 0.2, flatShading: true })
  );
  pencilLead.position.y = -0.394;
  pencilLead.rotation.x = Math.PI;
  const pencilFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.055, 16), brassMat);
  pencilFerrule.position.y = 0.335;
  const pencilEraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: '#f28ca8', roughness: 0.78 })
  );
  pencilEraser.position.y = 0.39;
  pencilPivot.add(pencilBody, pencilTipWood, pencilLead, pencilFerrule, pencilEraser);
  pencilPivot.position.set(0.04, 0.031, 0.38);
  pencilPivot.rotation.set(0, 0.14, Math.PI / 2);

  cassetteGroup.add(
    casBase, casUpperFrame, casTrapezoid,
    casTapeL, casTapeR, casSpoolL, casSpoolR,
    casLabel, casGlass, pencilPivot
  );
  cassetteGroup.position.set(-1.95, 0.8, -0.25);
  cassetteGroup.rotation.y = -0.14;
  parts.cassette = { spoolL: casSpoolL, spoolR: casSpoolR, tapeL: casTapeL, tapeR: casTapeR, pencil: pencilPivot };
  registerItem('cassette', cassetteGroup, new THREE.Vector3(0.05, 0.88, 1.02));

  // -------------------------------------------------------------------------
  // [4] CRT 曲面映像管電視 (圓角機殼＋曲面微凸螢幕＋喇叭格柵＋刻度旋鈕)
  // -------------------------------------------------------------------------
  const tvGroup = new THREE.Group();
  const tvCaseMat = new THREE.MeshStandardMaterial({
    color: '#39363c',
    roughness: 0.52,
    bumpMap: grainBump,
    bumpScale: 0.003
  });
  const tvFront = new THREE.Mesh(createRoundedBoxGeometry(1.76, 1.38, 0.84, 0.07, 0.02), tvCaseMat);
  tvFront.position.y = 0.69;
  const tvBack = new THREE.Mesh(createRoundedBoxGeometry(1.16, 0.94, 0.54, 0.08, 0.02), tvCaseMat);
  tvBack.position.set(0, 0.65, -0.6);

  // 凹入式深灰螢幕內框
  const tvBezel = new THREE.Mesh(
    createRoundedBoxGeometry(1.38, 1.04, 0.06, 0.05, 0.01),
    new THREE.MeshStandardMaterial({ color: '#1b1b1f', roughness: 0.45 })
  );
  tvBezel.position.set(-0.1, 0.71, 0.4);

  // 真實微凸曲面 CRT 玻璃螢幕
  const tvScreenGeo = new THREE.PlaneGeometry(1.28, 0.94, 16, 12);
  const posAttr = tvScreenGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i) / 0.64;
    const y = posAttr.getY(i) / 0.47;
    const bulge = Math.max(0, 1 - (x * x + y * y) * 0.42) * 0.055;
    posAttr.setZ(i, bulge);
  }
  tvScreenGeo.computeVertexNormals();
  const tvScreen = new THREE.Mesh(
    tvScreenGeo,
    new THREE.MeshPhysicalMaterial({
      map: controllers.crt.texture,
      emissiveMap: controllers.crt.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.72,
      roughness: 0.1,
      clearcoat: 1.0
    })
  );
  tvScreen.position.set(-0.1, 0.71, 0.422);

  // 右側兩顆刻度旋鈕與橫向喇叭孔
  const knobGeo = new THREE.CylinderGeometry(0.065, 0.072, 0.06, 28);
  const k1 = new THREE.Mesh(knobGeo, brassMat);
  k1.rotation.x = Math.PI / 2;
  k1.position.set(0.71, 0.98, 0.43);
  const k2 = k1.clone();
  k2.position.y = 0.76;
  for (let i = 0; i < 6; i++) {
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.02), new THREE.MeshBasicMaterial({ color: '#111' }));
    slit.position.set(0.71, 0.34 + i * 0.045, 0.42);
    tvGroup.add(slit);
  }

  // V 型金屬伸縮天線
  const antMat = new THREE.MeshStandardMaterial({ color: '#dce2e8', metalness: 0.94, roughness: 0.14 });
  const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.86, 12), antMat);
  antL.position.set(-0.22, 1.66, -0.1);
  antL.rotation.z = 0.48;
  const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.86, 12), antMat);
  antR.position.set(0.22, 1.66, -0.1);
  antR.rotation.z = -0.48;

  tvGroup.add(tvFront, tvBack, tvBezel, tvScreen, k1, k2, antL, antR);
  tvGroup.position.set(-1.65, 0.8, -1.9);
  tvGroup.rotation.y = 0.12;
  parts.tv = { group: tvGroup, knob1: k1, knob2: k2 };
  registerItem('tv', tvGroup, new THREE.Vector3(0.18, 1.15, 2.3), new THREE.Vector3(0, 0.65, 0));

  // -------------------------------------------------------------------------
  // [5] ★ 實物重鑄：經典 Sony 風格 CD 隨身聽 Discman（弧形操控下巴＋動態小LCD＋5顆立體按鈕！）★
  // -------------------------------------------------------------------------
  const cdGroup = new THREE.Group();
  const cdShellMat = new THREE.MeshPhysicalMaterial({
    color: '#2d527c',
    metalness: 0.62,
    roughness: 0.22,
    clearcoat: 0.95
  });
  const cdSilverMat = new THREE.MeshStandardMaterial({
    map: brushedMetalTex,
    color: '#e6ecf2',
    metalness: 0.88,
    roughness: 0.18
  });

  // 圓形主底座＋前方延伸的弧形按鈕操控臺下巴！
  const cdBase = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.39, 0.085, 48), cdShellMat);
  cdBase.position.y = 0.042;
  const cdControlDeck = new THREE.Mesh(createRoundedBoxGeometry(0.56, 0.072, 0.22, 0.07, 0.015), cdSilverMat);
  cdControlDeck.position.set(0, 0.038, 0.31);

  // 內部彩虹燒錄 CD-R 光碟與中央金屬軸心
  const cdDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.312, 0.312, 0.01, 48),
    new THREE.MeshPhysicalMaterial({
      map: createCdDiscTexture(),
      metalness: 0.78,
      roughness: 0.12,
      iridescence: 1.0,
      clearcoat: 1.0
    })
  );
  cdDisc.position.y = 0.089;
  const cdHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.032, 24), new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.35 }));
  cdHub.position.y = 0.098;

  // 可掀開銀框透明視窗上蓋
  const cdLidPivot = new THREE.Group();
  cdLidPivot.position.set(0, 0.09, -0.36);
  const cdLidRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 16, 48), cdSilverMat);
  cdLidRim.rotation.x = Math.PI / 2;
  cdLidRim.position.set(0, 0.018, 0.36);
  const cdLidGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.33, 0.33, 0.012, 48),
    new THREE.MeshPhysicalMaterial({
      color: '#dceeff',
      roughness: 0.06,
      transparent: true,
      opacity: 0.32,
      clearcoat: 1.0
    })
  );
  cdLidGlass.position.set(0, 0.018, 0.36);
  cdLidPivot.add(cdLidRim, cdLidGlass);

  // ★ 操控下巴上的動態單色小 LCD 螢幕！★
  const cdLcdFrame = new THREE.Mesh(
    createRoundedBoxGeometry(0.24, 0.014, 0.085, 0.012, 0.004),
    new THREE.MeshStandardMaterial({ color: '#1c242e', roughness: 0.3 })
  );
  cdLcdFrame.position.set(-0.11, 0.078, 0.34);
  const cdLcdMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.065),
    new THREE.MeshBasicMaterial({ map: controllers.cdLcd.texture })
  );
  cdLcdMesh.rotation.x = -Math.PI / 2;
  cdLcdMesh.position.set(-0.11, 0.087, 0.34);

  // ★ 4 顆真實可獨立點按、會下壓喀喀發聲的立體電鍍操控按鈕（▶/❚❚、■、⏮、⏭）＋ OPEN 彈蓋滑鍵！★
  const cdButtons = {};
  const cdBtnDefs = [
    { id: 'cd_play', x: 0.12, z: 0.335, r: 0.036, color: '#ff9800', label: '▶' },
    { id: 'cd_stop', x: 0.195, z: 0.335, r: 0.024, color: '#dce4ec', label: '■' },
    { id: 'cd_prev', x: 0.06, z: 0.375, r: 0.022, color: '#dce4ec', label: '⏮' },
    { id: 'cd_next', x: 0.175, z: 0.375, r: 0.022, color: '#dce4ec', label: '⏭' }
  ];
  cdBtnDefs.forEach((b) => {
    const btnMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(b.r, b.r * 1.06, 0.024, 24),
      new THREE.MeshPhysicalMaterial({ color: b.color, metalness: 0.65, roughness: 0.2, clearcoat: 0.85 })
    );
    btnMesh.position.set(b.x, 0.084, b.z);
    btnMesh.userData.subAction = b.id;
    cdGroup.add(btnMesh);
    cdButtons[b.id] = { mesh: btnMesh, baseY: 0.084, pressTimer: 0 };
  });

  // 右側邊緣經典銀色 OPEN 彈蓋滑動撥桿與耳機孔＋音量小滾輪
  const cdOpenSlider = new THREE.Mesh(createRoundedBoxGeometry(0.035, 0.028, 0.075, 0.008, 0.004), cdSilverMat);
  cdOpenSlider.position.set(0.38, 0.055, 0.08);
  cdOpenSlider.userData.subAction = 'cd_open';
  const cdVolWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 20), new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.6 }));
  cdVolWheel.position.set(-0.375, 0.05, 0.1);

  cdGroup.add(cdBase, cdControlDeck, cdDisc, cdHub, cdLidPivot, cdLcdFrame, cdLcdMesh, cdOpenSlider, cdVolWheel);
  cdGroup.position.set(-0.78, 0.8, -0.35);
  parts.cdplayer = { disc: cdDisc, lidPivot: cdLidPivot, buttons: cdButtons, openSlider: cdOpenSlider };
  registerItem('cdplayer', cdGroup, new THREE.Vector3(0.02, 0.85, 0.96), new THREE.Vector3(0, 0.08, 0.1));

  // -------------------------------------------------------------------------
  // [6] 金屬鋁拉絲口紅型 MP3 隨身聽
  // -------------------------------------------------------------------------
  const mp3Group = new THREE.Group();
  const mp3Body = new THREE.Mesh(
    createRoundedBoxGeometry(0.48, 0.11, 0.19, 0.032, 0.012),
    new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.88, roughness: 0.22 })
  );
  mp3Body.position.y = 0.055;
  const mp3GlassBezel = new THREE.Mesh(
    createRoundedBoxGeometry(0.31, 0.012, 0.135, 0.012, 0.004),
    new THREE.MeshPhysicalMaterial({ color: '#0a1426', roughness: 0.08, clearcoat: 1.0 })
  );
  mp3GlassBezel.position.set(-0.04, 0.11, 0);
  const mp3Screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.105),
    new THREE.MeshBasicMaterial({ map: controllers.mp3.texture })
  );
  mp3Screen.rotation.x = -Math.PI / 2;
  mp3Screen.position.set(-0.04, 0.118, 0);
  // 銀色五向控制搖桿
  const mp3Joy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.025, 24),
    new THREE.MeshStandardMaterial({ color: '#29b6f6', metalness: 0.5, roughness: 0.2 })
  );
  mp3Joy.position.set(0.165, 0.118, 0);

  mp3Group.add(mp3Body, mp3GlassBezel, mp3Screen, mp3Joy);
  mp3Group.position.set(0.08, 0.8, -0.15);
  mp3Group.rotation.y = 0.22;
  parts.mp3 = { group: mp3Group, joystick: mp3Joy };
  registerItem('mp3', mp3Group, new THREE.Vector3(0, 0.7, 0.8));

  // -------------------------------------------------------------------------
  // [7] ★ 實物結構重鑄：3.5 吋軟碟磁片（45°切角＋拉絲金屬帶開孔滑蓋＋防寫鎖＋箭頭浮雕）★
  // -------------------------------------------------------------------------
  const floppyGroup = new THREE.Group();
  const fShape = new THREE.Shape();
  // 真實 3.5 吋磁片右上角防插反 45 度斜切角！
  fShape.moveTo(-0.31, -0.325);
  fShape.lineTo(0.24, -0.325);
  fShape.lineTo(0.31, -0.255);
  fShape.lineTo(0.31, 0.325);
  fShape.lineTo(-0.31, 0.325);
  fShape.closePath();
  const fGeo = new THREE.ExtrudeGeometry(fShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2
  });
  fGeo.rotateX(-Math.PI / 2);
  const floppyBody = new THREE.Mesh(
    fGeo,
    new THREE.MeshStandardMaterial({
      color: '#1b4f9c',
      roughness: 0.45,
      bumpMap: grainBump,
      bumpScale: 0.0025
    })
  );
  floppyBody.position.y = 0.004;

  // 貼紙區（微高於頂面 0.036，避免共平面閃爍）
  const floppyLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.47, 0.35),
    new THREE.MeshStandardMaterial({ map: createFloppyLabelTexture(), roughness: 0.55 })
  );
  floppyLabel.rotation.x = -Math.PI / 2;
  floppyLabel.position.set(0, 0.0385, 0.13);

  // ★ 真實 3.5 吋磁片讀寫窗機構（徹底杜絕 Z-fighting 與露黑邊！）★
  // 讀寫窗口固定位於 x = +0.048（寬 0.068 x 長 0.145），高於藍殼頂面 0.036 位於 y = 0.0382，
  // 關閉時被金屬滑蓋實心右半部 100% 遮住不露黑邊；滑蓋向右推開時，滑蓋開孔對準 x = +0.048 露出深棕磁性碟片！
  const windowFrame = new THREE.Mesh(
    new THREE.PlaneGeometry(0.072, 0.15),
    new THREE.MeshStandardMaterial({ color: '#0d192b', roughness: 0.7 })
  );
  windowFrame.rotation.x = -Math.PI / 2;
  windowFrame.position.set(0.048, 0.0378, -0.208);

  const innerDisk = new THREE.Mesh(
    new THREE.PlaneGeometry(0.064, 0.142),
    new THREE.MeshStandardMaterial({ color: '#2b1a10', roughness: 0.28, metalness: 0.3 })
  );
  innerDisk.rotation.x = -Math.PI / 2;
  innerDisk.position.set(0.048, 0.0386, -0.208);

  // ★ 真實帶「長方形讀寫窗孔」的拉絲銀色金屬滑蓋（頂面高度 y = 0.041，清楚包覆不閃爍！）★
  // 滑蓋關閉於 x = -0.025（涵蓋 x: -0.155 ~ +0.105，完全蓋住 +0.048 的磁片窗口！開孔位於滑蓋左側 x_local = -0.045）
  const shutterGeo = createFrameWithHoleGeometry(0.26, 0.22, 0.066, 0.146, 0.042, 0.008, 0.01);
  // 將開孔微偏往滑蓋左側，以呈現真實 3.5 吋磁片不對稱金屬滑蓋造型
  const floppyShutter = new THREE.Mesh(
    shutterGeo,
    new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.92, roughness: 0.2 })
  );
  floppyShutter.position.set(-0.025, 0.021, -0.215);

  // 左下角紅色防寫保護小方塊
  const writeProtect = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.032, 0.036),
    new THREE.MeshStandardMaterial({ color: '#d32f2f', roughness: 0.4 })
  );
  writeProtect.position.set(-0.265, 0.018, 0.27);

  floppyGroup.add(floppyBody, floppyLabel, windowFrame, innerDisk, floppyShutter, writeProtect);
  floppyGroup.position.set(0.95, 0.8, -0.22);
  floppyGroup.rotation.y = -0.14;
  parts.floppy = { shutter: floppyShutter };
  registerItem('floppy', floppyGroup, new THREE.Vector3(0, 0.82, 0.96));

  // -------------------------------------------------------------------------
  // [8] ★ 實物重鑄：復古 Win98/XP 電腦（超仿真 MSN）＋全真 45 鍵 3D 立體可打字機械鍵盤＋56K 數據機！★
  // -------------------------------------------------------------------------
  const pcGroup = new THREE.Group();
  const beigeMat = new THREE.MeshStandardMaterial({
    color: '#dcd4c0',
    roughness: 0.48,
    bumpMap: grainBump,
    bumpScale: 0.0025
  });
  const pcStand = new THREE.Mesh(createRoundedBoxGeometry(1.48, 0.28, 0.94, 0.03, 0.01), beigeMat);
  pcStand.position.y = 0.14;
  // 主機正面軟碟機插槽與電源綠燈
  const floppySlot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.02), new THREE.MeshBasicMaterial({ color: '#111' }));
  floppySlot.position.set(0.4, 0.16, 0.472);

  const pcMon = new THREE.Mesh(createRoundedBoxGeometry(1.36, 1.1, 0.88, 0.06, 0.02), beigeMat);
  pcMon.position.set(0, 0.84, -0.02);
  const pcScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.82),
    new THREE.MeshPhysicalMaterial({
      map: controllers.pc.texture,
      emissiveMap: controllers.pc.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.72,
      roughness: 0.08,
      clearcoat: 1.0
    })
  );
  pcScreen.position.set(0, 0.86, 0.425);

  // ★ 全真 3D 立體機械鍵盤（每顆立體鍵帽都帶清晰字母，滑鼠點擊或實體打字都會真實下壓並打進 MSN！）★
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0, 0.035, 0.78);
  kbGroup.rotation.x = 0.08;
  const kbChassis = new THREE.Mesh(createRoundedBoxGeometry(1.38, 0.058, 0.49, 0.025, 0.01), beigeMat);
  const kbRecess = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.012, 0.39),
    new THREE.MeshStandardMaterial({ color: '#9c9582', roughness: 0.65 })
  );
  kbRecess.position.set(0, 0.028, 0.01);
  kbGroup.add(kbChassis, kbRecess);

  // 右上角 3 顆經典綠燈指示燈（Num / Caps / Scroll Lock）
  [0.48, 0.54, 0.6].forEach((lx, i) => {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.008, 0.012),
      new THREE.MeshBasicMaterial({ color: i === 0 ? '#00e676' : '#263829' })
    );
    led.position.set(lx, 0.031, -0.205);
    kbGroup.add(led);
  });

  // 建立 40 顆真實立體可點按 3D 鍵帽（數字列 + QWERTY + ASDF + ZXCV + 空白鍵 + ENTER + BKSP！）
  const pcKeys = {};
  const keySideMat = new THREE.MeshStandardMaterial({ color: '#cfc7b2', roughness: 0.48 });
  const keyRows = [
    { z: -0.135, x0: -0.56, keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'BKSP'] },
    { z: -0.052, x0: -0.52, keys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'] },
    { z: 0.031, x0: -0.49, keys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'ENTER'] },
    { z: 0.114, x0: -0.43, keys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M'] }
  ];

  keyRows.forEach((row) => {
    let curX = row.x0;
    row.keys.forEach((lbl) => {
      const isWide = lbl === 'BKSP' || lbl === 'ENTER';
      const kw = isWide ? 0.155 : 0.088;
      const kd = 0.068;
      const kh = 0.034;
      const bg = lbl === 'ENTER' ? '#d4ccb6' : '#f1ebda';
      const topMat = new THREE.MeshStandardMaterial({ map: createKeycapTexture(lbl, bg), roughness: 0.42 });
      const capGeo = new THREE.BoxGeometry(kw, kh, kd);
      // 6 面材質陣列：索引 2 是頂面 (+Y)，其餘為側面米白色
      const mats = [keySideMat, keySideMat, topMat, keySideMat, keySideMat, keySideMat];
      const capMesh = new THREE.Mesh(capGeo, mats);
      const cx = curX + kw / 2;
      capMesh.position.set(cx, 0.044, row.z);
      capMesh.userData.subAction = `key_${lbl}`;
      kbGroup.add(capMesh);
      pcKeys[lbl] = { mesh: capMesh, baseY: 0.044, pressTimer: 0 };
      curX += kw + 0.015;
    });
  });

  // 最底排超長立體空白鍵 (SPACE)
  const spaceTopMat = new THREE.MeshStandardMaterial({ map: createKeycapTexture('SPACE', '#ebe5d4'), roughness: 0.42 });
  const spaceMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.034, 0.068),
    [keySideMat, keySideMat, spaceTopMat, keySideMat, keySideMat, keySideMat]
  );
  spaceMesh.position.set(-0.04, 0.044, 0.195);
  spaceMesh.userData.subAction = 'key_SPACE';
  kbGroup.add(spaceMesh);
  pcKeys.SPACE = { mesh: spaceMesh, baseY: 0.044, pressTimer: 0 };

  // 56K 撥接數據機（獨立點擊可播 3.5 秒完整經典 56K 撥接握手交響曲！）
  const modemGroup = new THREE.Group();
  modemGroup.position.set(1.06, 0.045, 0.18);
  const modemBox = new THREE.Mesh(
    createRoundedBoxGeometry(0.46, 0.095, 0.36, 0.025, 0.008),
    new THREE.MeshStandardMaterial({ color: '#2b2f38', roughness: 0.38 })
  );
  modemBox.userData.subAction = 'pc_dialup';
  const modemLeds = [];
  ['#00ff66', '#ffaa00', '#00ff66', '#ff3d00'].forEach((c, i) => {
    const mLedMat = new THREE.MeshBasicMaterial({ color: i === 0 ? c : '#202624' });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), mLedMat);
    led.position.set(-0.14 + i * 0.075, 0.012, 0.182);
    led.userData.subAction = 'pc_dialup';
    modemGroup.add(led);
    modemLeds.push(mLedMat);
  });
  modemGroup.add(modemBox);

  pcGroup.add(pcStand, floppySlot, pcMon, pcScreen, kbGroup, modemGroup);
  pcGroup.position.set(1.75, 0.8, -1.85);
  pcGroup.rotation.y = -0.14;
  parts.pc = { modemLeds, keys: pcKeys };
  registerItem('pc', pcGroup, new THREE.Vector3(-0.06, 1.38, 2.38), new THREE.Vector3(0, 0.56, 0.18));

  // -------------------------------------------------------------------------
  // [9] ★ 實物重鑄：流線密閉米白三鍵滾球滑鼠（零裂縫＋3鍵下壓＋底部腳墊銘牌＋深槽滾軸！）★
  // -------------------------------------------------------------------------
  const mouseGroup = new THREE.Group();
  const mousePivot = new THREE.Group();
  mousePivot.position.y = 0.075;

  // 一體成型密閉流線滑鼠主體（絕不再出現上下裂開縫隙！）
  const mouseMainBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.32, 0.11, 0.52, 0.13, 0.032, 16),
    beigeMat
  );
  mouseMainBody.position.y = 0.01;

  // 前端獨立微傾的左／中／右三顆立體微動按鍵
  const mBtnGeo = createRoundedBoxGeometry(0.088, 0.022, 0.165, 0.02, 0.005);
  const mBtnMat = new THREE.MeshStandardMaterial({ color: '#d0c8b2', roughness: 0.42 });
  const mBtnL = new THREE.Mesh(mBtnGeo, mBtnMat);
  mBtnL.position.set(-0.092, 0.068, -0.14);
  mBtnL.rotation.x = 0.12;
  const mBtnM = new THREE.Mesh(createRoundedBoxGeometry(0.064, 0.022, 0.155, 0.015, 0.005), mBtnMat);
  mBtnM.position.set(0, 0.068, -0.14);
  mBtnM.rotation.x = 0.12;
  const mBtnR = mBtnL.clone();
  mBtnR.position.x = 0.092;

  // 底部細節（翻肚朝上時清晰可見：4 顆黑色防滑腳墊＋序號銘牌＋深暗凹槽＋X/Y金屬滾軸！）
  const footMat = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.7 });
  [[-0.09, -0.16], [0.09, -0.16], [-0.09, 0.18], [0.09, 0.18]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 16), footMat);
    foot.position.set(fx, -0.048, fz);
    mousePivot.add(foot);
  });

  const bottomLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.085),
    new THREE.MeshStandardMaterial({ map: createMouseBottomLabelTexture(), roughness: 0.6 })
  );
  bottomLabel.rotation.x = Math.PI / 2;
  bottomLabel.position.set(0, -0.047, -0.14);

  // 深黑凹陷滾球腔穴與內部 X/Y 金屬編碼滾軸
  const ballWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.01, 28),
    new THREE.MeshBasicMaterial({ color: '#141518' })
  );
  ballWell.position.set(0, -0.046, 0.05);
  const rollerX = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 12), brassMat);
  rollerX.rotation.z = Math.PI / 2;
  rollerX.position.set(0, -0.044, -0.01);
  const rollerY = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 12), brassMat);
  rollerY.rotation.x = Math.PI / 2;
  rollerY.position.set(0.055, -0.044, 0.05);

  // 可旋轉彈開的圓形鎖定底蓋環（帶兩顆凸耳）
  const mouseCoverGroup = new THREE.Group();
  mouseCoverGroup.position.set(0, -0.052, 0.05);
  const coverRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.082, 0.014, 14, 32),
    new THREE.MeshStandardMaterial({ color: '#aba492', roughness: 0.45 })
  );
  coverRing.rotation.x = Math.PI / 2;
  const tab1 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 0.025), new THREE.MeshStandardMaterial({ color: '#8f8877' }));
  tab1.position.set(0.085, 0, 0);
  const tab2 = tab1.clone();
  tab2.position.x = -0.085;
  mouseCoverGroup.add(coverRing, tab1, tab2);

  // 重重的霧面灰色橡膠包鋼芯滾球
  const mouseBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.064, 28, 28),
    new THREE.MeshStandardMaterial({ color: '#58606a', roughness: 0.88, bumpMap: grainBump, bumpScale: 0.004 })
  );
  mouseBall.position.set(0, -0.022, 0.05);

  mousePivot.add(mouseMainBody, mBtnL, mBtnM, mBtnR, bottomLabel, ballWell, rollerX, rollerY, mouseCoverGroup, mouseBall);
  mouseGroup.add(mousePivot);
  mouseGroup.position.set(3.48, 0.8, -0.78);
  mouseGroup.rotation.y = -0.25;
  parts.ballmouse = { pivot: mousePivot, ball: mouseBall, cover: mouseCoverGroup, btnL: mBtnL, btnR: mBtnR };
  registerItem('ballmouse', mouseGroup, new THREE.Vector3(0, 0.82, 0.92));

  return { bulbMat, grainBump, brushedMetalTex, brassMat };
}
