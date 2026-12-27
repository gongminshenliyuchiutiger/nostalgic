import * as THREE from 'three';
import {
  createRoundedBoxGeometry,
  createScrew
} from './geometryUtils.js';
import {
  createRotaryDialTexture,
  createPinballBoardTexture,
  createFamicomLabelTexture,
  createCardTextures,
  createRamuneLabelTexture,
  createMini4wdTexture,
  createTubeRadioDialTexture,
  createRadioGrillTexture,
  createThermosFloralTexture,
  createWoodTopTexture,
  createRiceCookerBadgeTexture,
  createCorkTexture,
  createFanKeyTexture,
  createChuoBoardController
} from './textures.js';
import {
  createPagerScreenController,
  createNokiaScreenController,
  createGameboyScreenController,
  createTamagotchiScreenController,
  createNdsScreensController,
  createSmartphoneScreenController
} from './screens.js';

/**
 * 建構「展區 C：左側懷舊邊櫃區（5–9年級古早味＋通訊＋柑仔店）」(9 件)
 * 與「展區 B：右前客廳茶几（電玩＋玩具＋9年級潮物）」(8 件)
 * 共 17 件超擬真 3D 藏品
 */
export function buildLoungeAndCabinetZones(scene, registerItem, controllers, parts, shared) {
  const { grainBump, brushedMetalTex, brassMat } = shared;

  controllers.pager = createPagerScreenController();
  controllers.nokia = createNokiaScreenController();
  controllers.gameboy = createGameboyScreenController();
  controllers.tamagotchi = createTamagotchiScreenController();
  controllers.chuo = createChuoBoardController();
  controllers.iphone4 = createSmartphoneScreenController();
  controllers.nds = createNdsScreensController();

  // =========================================================================
  // 展區 C：左側懷舊邊櫃區（y = 0.72m，共 9 件）
  // =========================================================================

  // -------------------------------------------------------------------------
  // [10] ★ 實物重鑄：5 年級復古旋轉撥盤黑電話（單塊斜坡電木機身＋零穿模10孔透明撥盤＋彎弧話筒！）★
  // -------------------------------------------------------------------------
  const phoneGroup = new THREE.Group();
  const bakeliteMat = new THREE.MeshPhysicalMaterial({
    color: '#121317',
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  // 1. 以側面剖面 ExtrudeGeometry 打造一體成型「後高前低」流線斜坡電木主機殼！
  //    斜坡從 (z = -0.04, y = 0.35) 平滑傾斜到 (z = +0.42, y = 0.10)，絕無雙盒穿模！
  const phoneProfile = new THREE.Shape();
  phoneProfile.moveTo(-0.42, 0.0);
  phoneProfile.lineTo(0.44, 0.0);
  phoneProfile.lineTo(0.44, 0.09);
  phoneProfile.lineTo(-0.04, 0.35);
  phoneProfile.lineTo(-0.34, 0.35);
  phoneProfile.lineTo(-0.42, 0.18);
  phoneProfile.closePath();

  const phoneBodyGeo = new THREE.ExtrudeGeometry(phoneProfile, {
    depth: 0.68,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.032,
    bevelThickness: 0.032
  });
  // 將擠出方向對齊 X 軸，使側面輪廓的 X 對應世界 +Z（前低）、Y 對應世界 +Y（上高）
  phoneBodyGeo.rotateY(-Math.PI / 2);
  phoneBodyGeo.translate(0.34, 0.032, 0);
  const phoneBodyMesh = new THREE.Mesh(phoneBodyGeo, bakeliteMat);
  phoneGroup.add(phoneBodyMesh);

  // 2. 計算斜坡正中央座標與斜角：從 (-0.04, 0.382) 到 (+0.44, 0.122)
  //    斜坡角度 slopeAngle = atan2(0.26, 0.48) ≈ 0.496 rad (28.4°)，中點 z=0.20, y=0.252
  const slopeAngle = Math.atan2(0.26, 0.48);
  const dialAssembly = new THREE.Group();
  // 沿斜面法線方向 (+sin*0.035, +cos*0.035) 略為凸出於表面，100% 零穿模！
  dialAssembly.position.set(0, 0.252 + Math.cos(slopeAngle) * 0.028, 0.2 + Math.sin(slopeAngle) * 0.028);
  dialAssembly.rotation.x = slopeAngle;

  // 撥盤外框金屬底座環
  const dialBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.228, 0.242, 0.034, 48),
    new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.3, metalness: 0.35 })
  );
  dialBezel.position.y = 0.005;
  const dialChromeRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.228, 0.011, 14, 48),
    new THREE.MeshStandardMaterial({ color: '#dce2e8', metalness: 0.94, roughness: 0.14 })
  );
  dialChromeRim.rotation.x = Math.PI / 2;
  dialChromeRim.position.y = 0.024;

  // 正向象牙白數字盤（使用 CircleGeometry 確保文字 100% 正向不歪！）
  const dialFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 48),
    new THREE.MeshStandardMaterial({ map: createRotaryDialTexture(), roughness: 0.35 })
  );
  dialFace.rotation.x = -Math.PI / 2;
  dialFace.position.y = 0.024;

  // 可旋轉的「真正挖出 10 個手指洞」透明壓克力指撥盤 (dialWheel)！
  const dialWheel = new THREE.Group();
  dialWheel.position.y = 0.034;

  const wheelRadius = 0.215;
  const holeOrbit = wheelRadius * (178 / 250); // 與貼圖比例 178/250 完全一致！
  const holeRadius = wheelRadius * (27 / 250);
  const wheelShape = new THREE.Shape();
  wheelShape.absarc(0, 0, wheelRadius, 0, Math.PI * 2, false);

  for (let i = 0; i < 10; i++) {
    // 嚴格對應 createRotaryDialTexture 的 10 個數字位置：angle = -0.55 - i*0.45
    const a = -0.55 - i * 0.45;
    const h = new THREE.Path();
    // Shape 經 rotateX(-PI/2) 後 (sx, sy) -> (sx, 0, -sy)，故 sy = -sin(a) 精準同心對齊！
    h.absarc(Math.cos(a) * holeOrbit, -Math.sin(a) * holeOrbit, holeRadius, 0, Math.PI * 2, true);
    wheelShape.holes.push(h);
  }
  const wheelGeo = new THREE.ExtrudeGeometry(wheelShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.002,
    bevelSegments: 2,
    curveSegments: 28
  });
  wheelGeo.rotateX(-Math.PI / 2);
  const clearWheelMesh = new THREE.Mesh(
    wheelGeo,
    new THREE.MeshPhysicalMaterial({
      color: '#e8f2fc',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0
    })
  );
  // 中央銀色壓蓋圓盤（保護號碼牌）
  const centerHubRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.008, 12, 36),
    new THREE.MeshStandardMaterial({ color: '#d8dee6', metalness: 0.92, roughness: 0.16 })
  );
  centerHubRing.rotation.x = Math.PI / 2;
  centerHubRing.position.y = 0.015;
  dialWheel.add(clearWheelMesh, centerHubRing);

  // 經典彎曲銀色金屬擋指片 (Finger Stop，停在右下方 1 與 0 之間)
  const fingerStop = new THREE.Mesh(
    createRoundedBoxGeometry(0.11, 0.014, 0.026, 0.006, 0.003),
    new THREE.MeshStandardMaterial({ color: '#dfe5ec', metalness: 0.94, roughness: 0.14 })
  );
  fingerStop.position.set(0.17, 0.052, 0.06);
  fingerStop.rotation.y = -0.35;

  dialAssembly.add(dialBezel, dialChromeRim, dialFace, dialWheel, fingerStop);
  phoneGroup.add(dialAssembly);

  // 3. 頂部聽筒叉簧支架＋一體彎弧電木話筒
  [-0.2, 0.2].forEach((px) => {
    const saddle = new THREE.Mesh(createRoundedBoxGeometry(0.08, 0.08, 0.14, 0.02, 0.008), bakeliteMat);
    saddle.position.set(px, 0.41, -0.19);
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 16), brassMat);
    prong.position.set(px * 0.72, 0.42, -0.19);
    phoneGroup.add(saddle, prong);
  });

  const handset = new THREE.Group();
  handset.position.set(0, 0.47, -0.19);
  // 用真實微彎拱形曲線打造經典話筒手把
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.36, 0.01, 0),
    new THREE.Vector3(0, 0.12, 0),
    new THREE.Vector3(0.36, 0.01, 0)
  );
  const handleMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.04, 16, false), bakeliteMat);
  const earCupL = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.11, 32), bakeliteMat);
  earCupL.position.set(-0.37, -0.03, 0);
  earCupL.rotation.z = 0.28;
  const earCupR = earCupL.clone();
  earCupR.position.x = 0.37;
  earCupR.rotation.z = -0.28;
  handset.add(handleMesh, earCupL, earCupR);

  phoneGroup.add(handset);
  // 調整擺放於左側邊櫃前緣偏南位置，與書桌前緣完全分離零碰撞！
  phoneGroup.position.set(-3.62, 0.72, 1.25);
  phoneGroup.rotation.y = 0.85;
  parts.rotaryphone = { dialWheel, handset };
  registerItem('rotaryphone', phoneGroup, new THREE.Vector3(1.12, 0.92, 0.95), new THREE.Vector3(0, 0.28, 0));

  // -------------------------------------------------------------------------
  // [11] ★ 實物重鑄：5、6 年級古早味鐵殼電風扇（16段超平滑底座＋4顆獨立印字互鎖琴鍵 0/1/2/3！）★
  // -------------------------------------------------------------------------
  const fanGroup = new THREE.Group();
  const fanGreenMat = new THREE.MeshPhysicalMaterial({
    color: '#265445',
    metalness: 0.48,
    roughness: 0.22,
    clearcoat: 0.9
  });
  // curveSegments: 18 徹底消除底座邊緣折面！
  const fanBase = new THREE.Mesh(createRoundedBoxGeometry(0.62, 0.125, 0.66, 0.14, 0.028, 18), fanGreenMat);
  fanBase.position.y = 0.062;

  // 琴鍵凹槽黑框
  const keySlot = new THREE.Mesh(
    createRoundedBoxGeometry(0.42, 0.018, 0.15, 0.02, 0.004),
    new THREE.MeshStandardMaterial({ color: '#141c18', roughness: 0.7 })
  );
  keySlot.position.set(0, 0.122, 0.185);
  fanGroup.add(keySlot);

  // ★ 4 顆獨立可按、真實互鎖上下彈跳的琴鍵開關：紅(0關) / 白(1弱) / 淺藍(2中) / 深藍(3強)！★
  const fanKeys = [];
  const fanKeyDefs = [
    { level: 0, label: '0', sub: '關', bg: '#e53935', fg: '#ffffff' },
    { level: 1, label: '1', sub: '弱', bg: '#f5f5f5', fg: '#1e272e' },
    { level: 2, label: '2', sub: '中', bg: '#4fc3f7', fg: '#0d2638' },
    { level: 3, label: '3', sub: '強', bg: '#1565c0', fg: '#ffffff' }
  ];
  fanKeyDefs.forEach((kd, idx) => {
    const keySideMat = new THREE.MeshPhysicalMaterial({ color: kd.bg, roughness: 0.22, clearcoat: 0.85 });
    const keyTopMat = new THREE.MeshPhysicalMaterial({
      map: createFanKeyTexture(kd.label, kd.sub, kd.bg, kd.fg),
      roughness: 0.2,
      clearcoat: 0.85
    });
    const keyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.082, 0.052, 0.118),
      [keySideMat, keySideMat, keyTopMat, keySideMat, keySideMat, keySideMat]
    );
    keyMesh.position.set(-0.144 + idx * 0.096, 0.146, 0.185);
    keyMesh.userData.subAction = `fan_${kd.level}`;
    fanGroup.add(keyMesh);
    fanKeys.push({ mesh: keyMesh, level: kd.level, upY: 0.146, downY: 0.122 });
  });

  const fanNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.075, 0.56, 24), fanGreenMat);
  fanNeck.position.set(0, 0.38, -0.06);

  // 可左右擺頭的馬達與鐵絲網頭組
  const fanHeadPivot = new THREE.Group();
  fanHeadPivot.position.set(0, 0.72, -0.04);
  const motorShell = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), fanGreenMat);
  motorShell.scale.set(1, 1, 1.35);
  motorShell.position.z = -0.08;

  // 旋轉中的 4 片半透明／金屬藍色扇葉
  const bladePivot = new THREE.Group();
  bladePivot.position.z = 0.09;
  const bladeMat = new THREE.MeshPhysicalMaterial({
    color: '#2a9df4',
    roughness: 0.2,
    metalness: 0.25,
    clearcoat: 0.8,
    side: THREE.DoubleSide
  });
  const bladeHub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 24), new THREE.MeshStandardMaterial({ color: '#e0e6ed', metalness: 0.85, roughness: 0.2 }));
  bladeHub.rotation.x = Math.PI / 2;
  bladePivot.add(bladeHub);
  for (let i = 0; i < 4; i++) {
    const bShape = new THREE.Shape();
    bShape.ellipse(0, 0.18, 0.095, 0.17, 0, Math.PI * 2, false, 0);
    const blade = new THREE.Mesh(new THREE.ShapeGeometry(bShape, 20), bladeMat);
    const holder = new THREE.Group();
    blade.rotation.y = 0.36; // 真實風扇傾角！
    holder.add(blade);
    holder.rotation.z = (i * Math.PI) / 2;
    bladePivot.add(holder);
  }

  // 細密放射狀鐵絲外網罩
  const wireMat = new THREE.MeshStandardMaterial({ color: '#c8d2dc', metalness: 0.88, roughness: 0.2 });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.012, 12, 48), wireMat);
  outerRing.position.z = 0.1;
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.007, 8, 36), wireMat);
  innerRing.position.z = 0.14;
  const centerBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.018, 24), brassMat);
  centerBadge.rotation.x = Math.PI / 2;
  centerBadge.position.z = 0.16;
  fanHeadPivot.add(motorShell, bladePivot, outerRing, innerRing, centerBadge);

  for (let i = 0; i < 16; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.41, 6), wireMat);
    const a = (i * Math.PI * 2) / 16;
    spoke.position.set(Math.cos(a) * 0.205, Math.sin(a) * 0.205, 0.13);
    spoke.rotation.z = a + Math.PI / 2;
    spoke.rotation.y = 0.12;
    fanHeadPivot.add(spoke);
  }

  fanGroup.add(fanBase, fanNeck, fanHeadPivot);
  fanGroup.position.set(-5.02, 0.72, 2.55);
  fanGroup.rotation.y = 1.25;
  parts.retrofan = { bladePivot, headPivot: fanHeadPivot, keys: fanKeys };
  registerItem('retrofan', fanGroup, new THREE.Vector3(1.45, 0.95, 0.85), new THREE.Vector3(0, 0.48, 0));

  // -------------------------------------------------------------------------
  // [12] ★ 工藝重鑄：5、6、7 年級夜市古早味木頭彈珠臺 ★
  // 圓弧導球頂拱牆＋右側獨立發射軌道＋30 顆黃銅大頭釘與紅藍彈跳橡皮圈＋
  // 5 格立體木隔板與發光燈泡＋真實螺旋彈簧拉桿＋待機鋼珠槽＋透明反光壓克力蓋！
  // -------------------------------------------------------------------------
  const pinGroup = new THREE.Group();
  const pinWoodMat = new THREE.MeshStandardMaterial({ color: '#6b3e1d', roughness: 0.44, metalness: 0.05 });
  const pinTrimWoodMat = new THREE.MeshStandardMaterial({ color: '#8a552b', roughness: 0.38 });

  // 後方兩隻立體斜撐木腳（撐起真實彈珠臺斜度！）
  [-0.36, 0.36].forEach((lx) => {
    const rearLeg = new THREE.Mesh(createRoundedBoxGeometry(0.06, 0.24, 0.08, 0.01, 0.004), pinWoodMat);
    rearLeg.position.set(lx, 0.12, -0.5);
    pinGroup.add(rearLeg);
  });

  const pinTilt = new THREE.Group();
  pinTilt.rotation.x = 0.19;
  pinTilt.position.y = 0.14;

  // 主實木厚底箱＋復古彩繪檜木底板
  const pinBox = new THREE.Mesh(createRoundedBoxGeometry(0.92, 0.085, 1.28, 0.03, 0.01), pinWoodMat);
  const pinBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 1.18),
    new THREE.MeshStandardMaterial({ map: createPinballBoardTexture(), roughness: 0.45 })
  );
  pinBoard.rotation.x = -Math.PI / 2;
  pinBoard.position.y = 0.045;

  // 四周厚實圓角外框護欄（前框留出集球槽與拉桿套管孔！）
  const wallL = new THREE.Mesh(createRoundedBoxGeometry(0.055, 0.11, 1.28, 0.015, 0.005), pinTrimWoodMat);
  wallL.position.set(-0.435, 0.068, 0);
  const wallR = wallL.clone();
  wallR.position.x = 0.435;
  const wallTop = new THREE.Mesh(createRoundedBoxGeometry(0.92, 0.11, 0.055, 0.015, 0.005), pinTrimWoodMat);
  wallTop.position.set(0, 0.068, -0.615);
  const wallBot = new THREE.Mesh(createRoundedBoxGeometry(0.92, 0.095, 0.06, 0.015, 0.005), pinTrimWoodMat);
  wallBot.position.set(0, 0.058, 0.612);

  // ★ 頂部半圓弧形導彈珠金屬／木頭彎道拱牆（讓彈珠從右側發射道沿弧頂滑入釘陣！）★
  const archWall = new THREE.Mesh(
    new THREE.TorusGeometry(0.41, 0.022, 12, 32, Math.PI),
    brassMat
  );
  archWall.rotation.x = Math.PI / 2;
  archWall.rotation.z = Math.PI;
  archWall.position.set(0, 0.075, -0.18);

  // ★ 右側獨立發射軌道實木隔板（區隔右側拉桿道與左側遊戲區！）★
  const laneDivider = new THREE.Mesh(createRoundedBoxGeometry(0.028, 0.075, 0.86, 0.008, 0.003), pinTrimWoodMat);
  laneDivider.position.set(0.285, 0.072, 0.14);

  // ★ 底部 5 個倍率槽的 6 道立體實木隔板＋頂部 5 顆夜市發光指示燈泡！★
  const slotBulbs = [];
  for (let i = 0; i <= 5; i++) {
    const gx = -0.37 + i * 0.128;
    const divider = new THREE.Mesh(createRoundedBoxGeometry(0.02, 0.068, 0.21, 0.006, 0.002), pinTrimWoodMat);
    divider.position.set(gx, 0.072, 0.435);
    pinTilt.add(divider);
    if (i < 5) {
      const bulbMat = new THREE.MeshBasicMaterial({ color: i === 2 ? '#ffeb3b' : '#ff6f00' });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), bulbMat);
      bulb.position.set(gx + 0.064, 0.065, 0.305);
      pinTilt.add(bulb);
      slotBulbs.push(bulbMat);
    }
  }

  // ★ 閃亮亮黃銅大頭釘陣（帶圓帽頭！）＋ 3 顆經典夜市紅／藍橡皮彈跳圈！★
  const brassPinStem = new THREE.CylinderGeometry(0.0065, 0.0065, 0.052, 12);
  const brassPinHead = new THREE.SphereGeometry(0.0135, 14, 10);
  const rubberRedMat = new THREE.MeshStandardMaterial({ color: '#e53935', roughness: 0.4 });
  const rubberBlueMat = new THREE.MeshStandardMaterial({ color: '#1e88e5', roughness: 0.4 });
  for (let r = 0; r < 6; r++) {
    const count = r % 2 === 0 ? 5 : 4;
    for (let c = 0; c < count; c++) {
      const nx = (c - (count - 1) / 2) * 0.132 - 0.05;
      const nz = -0.32 + r * 0.108;
      const stem = new THREE.Mesh(brassPinStem, brassMat);
      stem.position.set(nx, 0.068, nz);
      const head = new THREE.Mesh(brassPinHead, brassMat);
      head.scale.set(1, 0.55, 1);
      head.position.set(nx, 0.095, nz);
      pinTilt.add(stem, head);

      // 中間三顆經典彈力橡皮圈護套（撞到超彈！）
      if ((r === 1 && c === 1) || (r === 2 && c === 2) || (r === 3 && c === 1)) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.022, 0.008, 10, 20),
          r === 2 ? rubberRedMat : rubberBlueMat
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(nx, 0.068, nz);
        pinTilt.add(ring);
      }
    }
  }

  // ★ 真實帶「金屬軸套＋螺旋彈簧線圈＋經典紅圓拉頭」的發射拉桿！★
  const chromeMat = new THREE.MeshStandardMaterial({ map: brushedMetalTex, color: '#eef3f8', metalness: 0.96, roughness: 0.1 });
  const plungerCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.035, 20), brassMat);
  plungerCollar.rotation.x = Math.PI / 2;
  plungerCollar.position.set(0.355, 0.065, 0.642);
  pinTilt.add(plungerCollar);

  const plunger = new THREE.Group();
  plunger.position.set(0.355, 0.065, 0.62);
  const pRod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 16), chromeMat);
  pRod.rotation.x = Math.PI / 2;
  const pTip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 16), rubberRedMat);
  pTip.rotation.x = Math.PI / 2;
  pTip.position.z = -0.17;
  // 8 圈真實螺旋金屬彈簧環
  for (let s = 0; s < 8; s++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0038, 8, 18), chromeMat);
    coil.position.z = -0.13 + s * 0.02;
    plunger.add(coil);
  }
  const pKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 24, 20),
    new THREE.MeshPhysicalMaterial({ color: '#d32f2f', roughness: 0.14, clearcoat: 1.0 })
  );
  pKnob.position.z = 0.18;
  plunger.add(pRod, pTip, pKnob);

  // ★ 鏡面亮銀鋼珠（主角彈珠）＋ 底部 3 顆備用亮銀彈珠！★
  const steelBallMat = new THREE.MeshPhysicalMaterial({ color: '#f2f7fc', metalness: 0.96, roughness: 0.06, clearcoat: 1.0 });
  const pinBall = new THREE.Mesh(new THREE.SphereGeometry(0.025, 24, 24), steelBallMat);
  pinBall.position.set(0.355, 0.068, 0.38);

  [-0.24, -0.17, -0.1].forEach((bx) => {
    const spare = new THREE.Mesh(new THREE.SphereGeometry(0.024, 18, 18), steelBallMat);
    spare.position.set(bx, 0.068, 0.545);
    pinTilt.add(spare);
  });

  // 頂部透明反光壓克力玻璃蓋板（覆蓋於護欄頂端，映照真實環境光澤！）
  const pinGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.83, 1.18),
    new THREE.MeshPhysicalMaterial({
      color: '#eef8ff',
      transparent: true,
      opacity: 0.14,
      roughness: 0.04,
      clearcoat: 1.0,
      depthWrite: false
    })
  );
  pinGlass.rotation.x = -Math.PI / 2;
  pinGlass.position.y = 0.122;

  pinTilt.add(pinBox, pinBoard, wallL, wallR, wallTop, wallBot, archWall, laneDivider, plunger, pinBall, pinGlass);
  pinGroup.add(pinTilt);
  pinGroup.position.set(-3.68, 0.72, 4.55);
  pinGroup.rotation.y = 1.15;
  parts.pinball = { plunger, ball: pinBall, slotBulbs };
  registerItem('pinball', pinGroup, new THREE.Vector3(0.68, 1.38, 0.35), new THREE.Vector3(0, 0.14, 0));

  // -------------------------------------------------------------------------
  // [13] BB Call 呼叫器（圓角煙燻果凍綠＋立體按鈕）
  // -------------------------------------------------------------------------
  const pagerGroup = new THREE.Group();
  const pagerBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.46, 0.145, 0.32, 0.045, 0.014),
    new THREE.MeshPhysicalMaterial({
      color: '#175242',
      roughness: 0.18,
      transmission: 0.28,
      clearcoat: 0.9
    })
  );
  pagerBody.position.y = 0.072;
  const pagerScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.16),
    new THREE.MeshBasicMaterial({ map: controllers.pager.texture })
  );
  pagerScreen.rotation.x = -Math.PI / 2;
  pagerScreen.position.set(0, 0.147, -0.025);
  const pagerBtns = [];
  [-0.08, 0.08].forEach((bx) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.022, 20), brassMat);
    btn.position.set(bx, 0.15, 0.1);
    pagerGroup.add(btn);
    pagerBtns.push({ mesh: btn, baseY: 0.15 });
  });
  pagerGroup.add(pagerBody, pagerScreen);
  pagerGroup.position.set(-3.55, 0.72, 2.15);
  pagerGroup.rotation.y = 1.1;
  parts.pager = { group: pagerGroup, baseX: -3.55, btns: pagerBtns };
  registerItem('pager', pagerGroup, new THREE.Vector3(0.85, 0.78, 0.55));

  // -------------------------------------------------------------------------
  // [14] Nokia 3310（束腰弧形機身＋銀色螢幕環＋立體圓角 12 鍵）
  // -------------------------------------------------------------------------
  const nokiaGroup = new THREE.Group();
  const nokiaBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.33, 0.115, 0.69, 0.075, 0.018),
    new THREE.MeshPhysicalMaterial({ color: '#243554', roughness: 0.32, clearcoat: 0.6 })
  );
  nokiaBody.position.y = 0.058;
  const nokiaFrame = new THREE.Mesh(
    createRoundedBoxGeometry(0.27, 0.016, 0.25, 0.035, 0.005),
    new THREE.MeshStandardMaterial({ color: '#cbd3dc', metalness: 0.65, roughness: 0.25 })
  );
  nokiaFrame.position.set(0, 0.116, -0.14);
  const nokiaScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.16),
    new THREE.MeshBasicMaterial({ map: controllers.nokia.texture })
  );
  nokiaScreen.rotation.x = -Math.PI / 2;
  nokiaScreen.position.set(0, 0.126, -0.14);

  const keyMat = new THREE.MeshPhysicalMaterial({ color: '#e4ecf4', roughness: 0.22, clearcoat: 0.8 });
  const nokiaKeys = [];
  // 數字鍵 2(上)/4(左)/6(右)/8(下) 獨立綁定貪食蛇實玩方向！
  const nokiaDirMap = { 1: 'nokia_up', 3: 'nokia_left', 5: 'nokia_right', 7: 'nokia_down' };
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const k = new THREE.Mesh(createRoundedBoxGeometry(0.056, 0.02, 0.036, 0.01, 0.004), keyMat);
      k.position.set(-0.076 + c * 0.076, 0.118, 0.055 + r * 0.062);
      if (nokiaDirMap[idx]) k.userData.subAction = nokiaDirMap[idx];
      nokiaGroup.add(k);
      nokiaKeys.push({ mesh: k, baseY: 0.118, pressTimer: 0 });
    }
  }
  nokiaGroup.add(nokiaBody, nokiaFrame, nokiaScreen);
  nokiaGroup.position.set(-3.55, 0.72, 2.88);
  nokiaGroup.rotation.y = 1.25;
  parts.nokia = { group: nokiaGroup, keys: nokiaKeys };
  registerItem('nokia', nokiaGroup, new THREE.Vector3(0.75, 0.82, 0.35));

  // -------------------------------------------------------------------------
  // [15] 9 年級經典：初代雙面玻璃＋不鏽鋼金屬中框觸控智慧手機 (Home 鍵！)
  // -------------------------------------------------------------------------
  const ipGroup = new THREE.Group();
  // 不鏽鋼拉絲中框
  const ipSteelBand = new THREE.Mesh(
    createRoundedBoxGeometry(0.37, 0.058, 0.72, 0.055, 0.008),
    new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.94, roughness: 0.18 })
  );
  ipSteelBand.position.y = 0.032;
  // 正面純黑高反光玻璃板
  const ipGlass = new THREE.Mesh(
    createRoundedBoxGeometry(0.35, 0.012, 0.7, 0.05, 0.004),
    new THREE.MeshPhysicalMaterial({ color: '#0a0b0e', roughness: 0.04, clearcoat: 1.0 })
  );
  ipGlass.position.y = 0.062;
  // 螢幕顯示區
  const ipScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.31, 0.47),
    new THREE.MeshBasicMaterial({ map: controllers.iphone4.texture })
  );
  ipScreen.rotation.x = -Math.PI / 2;
  ipScreen.position.set(0, 0.07, -0.01);
  // 經典微凹圓形 Home 鍵＋白色圓角小方塊標誌
  const homeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.032, 0.038, 28),
    new THREE.MeshStandardMaterial({ color: '#6b7280', metalness: 0.6, roughness: 0.3 })
  );
  homeRing.rotation.x = -Math.PI / 2;
  homeRing.position.set(0, 0.07, 0.285);
  const homeSq = new THREE.Mesh(
    new THREE.RingGeometry(0.011, 0.015, 4),
    new THREE.MeshBasicMaterial({ color: '#cbd5e1' })
  );
  homeSq.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
  homeSq.position.set(0, 0.071, 0.285);

  ipGroup.add(ipSteelBand, ipGlass, ipScreen, homeRing, homeSq);
  ipGroup.position.set(-3.55, 0.72, 3.65);
  ipGroup.rotation.y = 1.25;
  parts.iphone4 = { group: ipGroup };
  registerItem('iphone4', ipGroup, new THREE.Vector3(0.88, 0.78, 0.45));

  // -------------------------------------------------------------------------
  // [16] ★ 實物重鑄：SplineCurve 超平滑晶瑩通透玻璃彈珠汽水（清晰看見藍彈珠＋零穿模液體！）★
  // -------------------------------------------------------------------------
  const ramuneGroup = new THREE.Group();
  // 以平滑樣條曲線插值 44 個縱向點，徹底消除多邊形生硬折角！
  const ramuneCurve = new THREE.SplineCurve([
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.145, 0.005),
    new THREE.Vector2(0.16, 0.045),
    new THREE.Vector2(0.158, 0.36),
    new THREE.Vector2(0.142, 0.43),
    new THREE.Vector2(0.092, 0.515), // 圓潤經典葫蘆束腰！
    new THREE.Vector2(0.114, 0.605), // 圓滑上頸膨起
    new THREE.Vector2(0.098, 0.705),
    new THREE.Vector2(0.088, 0.72)
  ]);
  const smoothProfile = ramuneCurve.getPoints(44);
  const bottleGeo = new THREE.LatheGeometry(smoothProfile, 48);

  // 晶瑩剔透淡青玻璃材質（關閉 depthWrite 確保內部汽水、藍彈珠與氣泡 100% 透亮無遮擋！）
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#c9f3ff',
    roughness: 0.04,
    metalness: 0.04,
    transparent: true,
    opacity: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    depthWrite: false
  });
  const bottleMesh = new THREE.Mesh(bottleGeo, glassMat);
  bottleMesh.renderOrder = 4;

  // 厚實淡青玻璃瓶底（呈現真實玻璃折射厚底感）
  const glassThickBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.142, 0.036, 36),
    new THREE.MeshPhysicalMaterial({ color: '#9de5f5', transparent: true, opacity: 0.48, roughness: 0.08, clearcoat: 1.0 })
  );
  glassThickBase.position.y = 0.02;
  glassThickBase.renderOrder = 1;

  // 瓶內清涼蘇打汽水（嚴格收在玻璃內壁 r=0.138、高度止於 y=0.36，絕對不穿出束腰瓶壁！）
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.136, 0.138, 0.32, 36),
    new THREE.MeshPhysicalMaterial({
      color: '#a8ecff',
      transparent: true,
      opacity: 0.34,
      roughness: 0.06,
      depthWrite: false
    })
  );
  liquid.position.y = 0.205;
  liquid.renderOrder = 2;

  // 頂部清澈液面圓環高光
  const liquidSurface = new THREE.Mesh(
    new THREE.CircleGeometry(0.135, 36),
    new THREE.MeshPhysicalMaterial({ color: '#e6fbff', transparent: true, opacity: 0.48, roughness: 0.05 })
  );
  liquidSurface.rotation.x = -Math.PI / 2;
  liquidSurface.position.y = 0.366;
  liquidSurface.renderOrder = 2;

  // 經典亮藍塑膠開瓶壓蓋＋頂部微凸圓環
  const bottleCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.106, 0.11, 0.072, 36),
    new THREE.MeshPhysicalMaterial({ color: '#0088cc', roughness: 0.2, clearcoat: 0.85 })
  );
  bottleCap.position.y = 0.742;
  const capRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.012, 12, 32),
    new THREE.MeshPhysicalMaterial({ color: '#00a8e8', roughness: 0.2, clearcoat: 0.8 })
  );
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = 0.778;

  // 完整雙面「古早味 彈珠汽水」標籤（半徑 0.163 穩定略大於瓶身 0.158，零鋸齒零 Z-fighting！）
  const ramuneLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.163, 0.163, 0.21, 48, 1, true),
    new THREE.MeshStandardMaterial({ map: createRamuneLabelTexture(), roughness: 0.36 })
  );
  ramuneLabel.position.y = 0.205;
  ramuneLabel.rotation.y = 0.6; // 讓正面字樣精準面向特寫鏡頭！

  // ★ 瓶內晶瑩剔透、自帶微折射高光的經典水藍色玻璃彈珠！★
  const marble = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 28, 28),
    new THREE.MeshPhysicalMaterial({
      color: '#00b4ff',
      emissive: '#004d73',
      emissiveIntensity: 0.4,
      roughness: 0.04,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02
    })
  );
  marble.position.set(0, 0.67, 0);
  marble.renderOrder = 3;

  const bubbles = [];
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.013 + Math.random() * 0.008, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
    );
    b.position.set((Math.random() - 0.5) * 0.13, 0.12 + Math.random() * 0.35, (Math.random() - 0.5) * 0.13);
    b.renderOrder = 3;
    ramuneGroup.add(b);
    bubbles.push(b);
  }

  ramuneGroup.add(bottleMesh, glassThickBase, liquid, liquidSurface, bottleCap, capRing, ramuneLabel, marble);
  ramuneGroup.position.set(-5.0, 0.72, 3.45);
  parts.ramune = { marble, bubbles };
  registerItem('ramune', ramuneGroup, new THREE.Vector3(1.02, 0.62, 0.62), new THREE.Vector3(0, 0.38, 0));

  // -------------------------------------------------------------------------
  // [17] 機關多功能鉛筆盒（圓角硬殼＋4彩色按鈕＋含金屬刀片孔的彈出削鉛筆機！）
  // -------------------------------------------------------------------------
  const pbGroup = new THREE.Group();
  const pbBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.94, 0.145, 0.44, 0.045, 0.014),
    new THREE.MeshPhysicalMaterial({ color: '#1e78d4', roughness: 0.28, clearcoat: 0.7 })
  );
  pbBody.position.y = 0.072;
  const pbButtons = [];
  ['#ff5252', '#ffd740', '#69f0ae', '#e040fb'].forEach((c, i) => {
    const b = new THREE.Mesh(
      createRoundedBoxGeometry(0.09, 0.042, 0.048, 0.01, 0.004),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 })
    );
    b.position.set(-0.24 + i * 0.14, 0.1, 0.228);
    pbGroup.add(b);
    pbButtons.push({ mesh: b, baseZ: 0.228 });
  });

  // 彈出式隱藏削鉛筆機抽屜（含筆孔＋斜金屬刀片細節！）
  const pbDrawer = new THREE.Group();
  pbDrawer.position.set(-0.28, 0.065, 0.04);
  const drawerBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.24, 0.095, 0.3, 0.015, 0.005),
    new THREE.MeshStandardMaterial({ color: '#ffca28', roughness: 0.35 })
  );
  const sharpHole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16), new THREE.MeshBasicMaterial({ color: '#111' }));
  sharpHole.rotation.x = Math.PI / 2;
  sharpHole.position.set(0, 0, 0.15);
  const bladeSilver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, 0.04), new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.9, roughness: 0.2 }));
  bladeSilver.position.set(0, 0.048, 0.04);
  pbDrawer.add(drawerBody, sharpHole, bladeSilver);

  const pbPopLidPivot = new THREE.Group();
  pbPopLidPivot.position.set(0.26, 0.145, -0.18);
  const pbPopLid = new THREE.Mesh(
    createRoundedBoxGeometry(0.28, 0.028, 0.34, 0.02, 0.005),
    new THREE.MeshStandardMaterial({ color: '#e53935', roughness: 0.3 })
  );
  pbPopLid.position.set(0, 0.014, 0.17);
  pbPopLidPivot.add(pbPopLid);

  pbGroup.add(pbBody, pbDrawer, pbPopLidPivot);
  pbGroup.position.set(-3.52, 0.72, 5.62);
  pbGroup.rotation.y = 1.48;
  parts.pencilbox = { drawer: pbDrawer, popLid: pbPopLidPivot, buttons: pbButtons };
  registerItem('pencilbox', pbGroup, new THREE.Vector3(1.05, 0.85, 0.45));

  // -------------------------------------------------------------------------
  // [18] ★ 實體 3D 重鑄：柑仔店 12 格「點哪格破哪格」立體撕裂薄紙戳戳樂！★
  // 真正 12 個立體深洞＋每格 4 片帶不規則撕裂齒邊的彩色薄紙瓣（點哪格那格 4 片紙瓣真實向內折破！）
  // ＋洞內藏著立體懷舊小獎品！
  // -------------------------------------------------------------------------
  const chuoGroup = new THREE.Group();
  const chuoRedMat = new THREE.MeshStandardMaterial({ color: '#c62828', roughness: 0.56 });
  const chuoDarkInsideMat = new THREE.MeshStandardMaterial({ color: '#241010', roughness: 0.92 });

  // 實心下底板＋四面外盒壁（中空形成真實立體凹洞！）
  const chuoBottom = new THREE.Mesh(createRoundedBoxGeometry(1.18, 0.03, 0.92, 0.02, 0.005), chuoRedMat);
  chuoBottom.position.y = 0.015;
  const chuoCavityFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.72), chuoDarkInsideMat);
  chuoCavityFloor.rotation.x = -Math.PI / 2;
  chuoCavityFloor.position.set(0, 0.032, 0.045);

  const cWallBack = new THREE.Mesh(createRoundedBoxGeometry(1.18, 0.16, 0.14, 0.015, 0.004), chuoRedMat);
  cWallBack.position.set(0, 0.08, -0.39);
  const cWallFront = new THREE.Mesh(createRoundedBoxGeometry(1.18, 0.16, 0.06, 0.015, 0.004), chuoRedMat);
  cWallFront.position.set(0, 0.08, 0.43);
  const cWallL = new THREE.Mesh(createRoundedBoxGeometry(0.06, 0.16, 0.92, 0.015, 0.004), chuoRedMat);
  cWallL.position.set(-0.56, 0.08, 0);
  const cWallR = cWallL.clone();
  cWallR.position.x = 0.56;

  // 頂部橫幅招牌條（★ 古早味 柑仔店歡樂戳戳樂 ★）
  const chuoBannerCanvas = document.createElement('canvas');
  chuoBannerCanvas.width = 512;
  chuoBannerCanvas.height = 64;
  const bctx = chuoBannerCanvas.getContext('2d');
  bctx.fillStyle = '#c62828';
  bctx.fillRect(0, 0, 512, 64);
  bctx.fillStyle = '#ffd54f';
  bctx.font = '900 32px "Noto Sans TC", sans-serif';
  bctx.textAlign = 'center';
  bctx.fillText('★ 古早味 柑仔店歡樂戳戳樂 ★', 256, 44);
  const chuoBannerTex = new THREE.CanvasTexture(chuoBannerCanvas);
  chuoBannerTex.colorSpace = THREE.SRGBColorSpace;
  const chuoBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.12),
    new THREE.MeshStandardMaterial({ map: chuoBannerTex, roughness: 0.55 })
  );
  chuoBanner.rotation.x = -Math.PI / 2;
  chuoBanner.position.set(0, 0.163, -0.385);

  chuoGroup.add(chuoBottom, chuoCavityFloor, cWallBack, cWallFront, cWallL, cWallR, chuoBanner);

  // 內部 4×3 格子實體紙板隔間壁（讓每一格都是獨立真實凹洞！）
  const cellW = 0.23;
  const cellD = 0.21;
  const gapX = 0.032;
  const gapZ = 0.032;
  const startX = -((cellW * 4 + gapX * 3) / 2) + cellW / 2;
  const startZ = -0.205;

  // 橫縱隔板
  for (let c = 1; c < 4; c++) {
    const gx = startX + c * (cellW + gapX) - (cellW + gapX) / 2;
    const sep = new THREE.Mesh(new THREE.BoxGeometry(gapX, 0.145, 0.72), chuoRedMat);
    sep.position.set(gx, 0.09, 0.05);
    chuoGroup.add(sep);
  }
  for (let r = 1; r < 3; r++) {
    const gz = startZ + r * (cellD + gapZ) - (cellD + gapZ) / 2;
    const sep = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.145, gapZ), chuoRedMat);
    sep.position.set(0, 0.09, gz);
    chuoGroup.add(sep);
  }

  // 建立 12 個獨立可戳破格子：每格包含「完整未破彩色數字紙面」＋「戳破時往內下折的 4 片鋸齒撕裂紙瓣」＋「洞內實體獎品」！
  const chuoCells = [];
  const paperPalette = ['#ffeb3b', '#4fc3f7', '#ffab91', '#aed581'];
  const prizeColors = ['#ffd600', '#ff4081', '#00e5ff', '#76ff03', '#ff9100', '#e040fb'];

  for (let idx = 0; idx < 12; idx++) {
    const r = Math.floor(idx / 4);
    const c = idx % 4;
    const cx = startX + c * (cellW + gapX);
    const cz = startZ + r * (cellD + gapZ);
    const colHex = paperPalette[idx % paperPalette.length];

    // 未破前的完整薄紙格（印有大大的格號 1~12＋白框）
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 128;
    pCanvas.height = 128;
    const pctx = pCanvas.getContext('2d');
    pctx.fillStyle = colHex;
    pctx.fillRect(0, 0, 128, 128);
    pctx.strokeStyle = '#ffffff';
    pctx.lineWidth = 8;
    pctx.strokeRect(4, 4, 120, 120);
    pctx.fillStyle = '#b71c1c';
    pctx.font = '900 58px sans-serif';
    pctx.textAlign = 'center';
    pctx.textBaseline = 'middle';
    pctx.fillText(String(idx + 1), 64, 66);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;

    const intactMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(cellW + 0.006, cellD + 0.006),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.85, side: THREE.DoubleSide })
    );
    intactMesh.rotation.x = -Math.PI / 2;
    intactMesh.position.set(cx, 0.163, cz);
    intactMesh.userData.subAction = `chuo_${idx}`;

    // ★ 4 片帶不規則鋸齒撕裂邊的三角形薄紙瓣（戳破瞬間向洞內猛折 75°！）★
    const tornMat = new THREE.MeshStandardMaterial({
      color: colHex,
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const flapPivots = [];
    const hw = cellW / 2;
    const hd = cellD / 2;

    // 4 個方向（上 -Z、下 +Z、左 -X、右 +X）建立鋸齒撕裂紙片
    const dirs = [
      { px: cx, pz: cz - hd, rotY: 0, w: cellW, len: hd, axis: 'x', sign: 1 },
      { px: cx, pz: cz + hd, rotY: Math.PI, w: cellW, len: hd, axis: 'x', sign: -1 },
      { px: cx - hw, pz: cz, rotY: Math.PI / 2, w: cellD, len: hw, axis: 'x', sign: 1 },
      { px: cx + hw, pz: cz, rotY: -Math.PI / 2, w: cellD, len: hw, axis: 'x', sign: 1 }
    ];

    dirs.forEach((d, fi) => {
      const fPivot = new THREE.Group();
      fPivot.rotation.order = 'YXZ'; // 先繞 Y 對準四邊方向，再繞局部 X 將紙瓣壓進洞底！
      fPivot.position.set(d.px, 0.162, d.pz);
      fPivot.rotation.y = d.rotY;
      // 畫不規則撕裂鋸齒多邊形紙瓣（從邊緣朝洞中心延伸）
      const s = new THREE.Shape();
      const fw = d.w / 2;
      const fl = d.len * 0.94;
      s.moveTo(-fw, 0);
      s.lineTo(-fw * 0.65, -fl * 0.52);
      s.lineTo(-fw * 0.3, -fl * 0.76);
      s.lineTo((fi % 2 === 0 ? 0.015 : -0.015), -fl); // 撕裂尖角
      s.lineTo(fw * 0.35, -fl * 0.68);
      s.lineTo(fw * 0.72, -fl * 0.45);
      s.lineTo(fw, 0);
      s.closePath();

      const fGeo = new THREE.ShapeGeometry(s);
      fGeo.rotateX(-Math.PI / 2); // 讓 -Y 鋸齒尖角精確轉至 +Z 指向凹洞中央！
      const fMesh = new THREE.Mesh(fGeo, tornMat);
      fMesh.userData.subAction = `chuo_${idx}`;
      fPivot.add(fMesh);
      fPivot.visible = false; // 未戳破前隱藏，戳破瞬間顯現並急速往洞裡下折！
      chuoGroup.add(fPivot);
      // 繞局部 +X 正旋，將指向洞中心的 +Z 紙瓣真實往 -Y 洞底折破（手指往下戳破感！）
      flapPivots.push({ pivot: fPivot, targetFold: 1.12 + (fi % 2) * 0.16 });
    });

    // 洞內底部的實體小獎品模型（糖果／彈珠／玩具方塊，戳破時微微上彈亮眼！）
    const prizeGeo = idx % 3 === 0
      ? new THREE.OctahedronGeometry(0.045, 0)
      : idx % 3 === 1
        ? new THREE.SphereGeometry(0.042, 16, 16)
        : createRoundedBoxGeometry(0.08, 0.05, 0.06, 0.01, 0.004);
    const prizeMesh = new THREE.Mesh(
      prizeGeo,
      new THREE.MeshPhysicalMaterial({ color: prizeColors[idx % prizeColors.length], roughness: 0.25, clearcoat: 0.85 })
    );
    prizeMesh.position.set(cx, 0.068, cz);
    prizeMesh.userData.subAction = `chuo_${idx}`;

    chuoGroup.add(intactMesh, prizeMesh);
    chuoCells.push({
      idx,
      poked: false,
      intactMesh,
      flaps: flapPivots,
      prizeMesh,
      popTimer: 0
    });
  }

  chuoGroup.position.set(0.75, 0.48, 3.05);
  chuoGroup.rotation.y = 0.14;
  parts.chuo = { group: chuoGroup, cells: chuoCells };
  registerItem('chuo', chuoGroup, new THREE.Vector3(0, 1.12, 1.18));

  // =========================================================================
  // 展區 B：客廳電玩與 8、9 年級熱血茶几（y = 0.48m，共 8 件）
  // =========================================================================

  // -------------------------------------------------------------------------
  // [19] ★ 實物結構重鑄：紅白機 999合1 黃色卡帶（階梯握紋＋綠色PCB＋30條金手指接點！）★
  // -------------------------------------------------------------------------
  const famiGroup = new THREE.Group();
  const famiPivot = new THREE.Group();
  const famiYellowMat = new THREE.MeshStandardMaterial({
    color: '#f5c000',
    roughness: 0.36,
    bumpMap: grainBump,
    bumpScale: 0.0025
  });
  const famiBody = new THREE.Mesh(createRoundedBoxGeometry(0.7, 0.125, 0.49, 0.025, 0.01), famiYellowMat);
  famiBody.position.y = 0.062;
  // 頂部經典 3 條橫向止滑握紋
  for (let i = 0; i < 3; i++) {
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.01, 0.016), famiYellowMat);
    ridge.position.set(0, 0.128, -0.21 + i * 0.024);
    famiPivot.add(ridge);
  }
  const famiLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.33),
    new THREE.MeshStandardMaterial({ map: createFamicomLabelTexture(), roughness: 0.4 })
  );
  famiLabel.rotation.x = -Math.PI / 2;
  famiLabel.position.set(0, 0.128, 0.02);

  // ★ 底部真實凹槽＋綠色電路板 PCB＋18 條獨立金屬閃亮金手指接點！★
  const pcbBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.014, 0.07),
    new THREE.MeshStandardMaterial({ color: '#1b5e20', roughness: 0.45 })
  );
  pcbBoard.position.set(0, 0.045, 0.238);
  const pinMat = new THREE.MeshStandardMaterial({ color: '#ffd54f', metalness: 0.96, roughness: 0.14 });
  for (let i = 0; i < 18; i++) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.017, 0.055), pinMat);
    pin.position.set(-0.22 + i * 0.026, 0.045, 0.242);
    famiPivot.add(pin);
  }

  const blowPuffs = [];
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#d0f4ff', transparent: true, opacity: 0 })
    );
    puff.position.set(-0.21 + i * 0.07, 0.06, 0.32);
    famiPivot.add(puff);
    blowPuffs.push(puff);
  }

  famiPivot.add(famiBody, famiLabel, pcbBoard);
  famiGroup.add(famiPivot);
  famiGroup.position.set(0.68, 0.48, 1.82);
  famiGroup.rotation.y = 0.22;
  parts.famicom = { pivot: famiPivot, puffs: blowPuffs };
  registerItem('famicom', famiGroup, new THREE.Vector3(0, 0.85, 1.12));

  // -------------------------------------------------------------------------
  // [20] ★ 實物結構重鑄：元祖 Game Boy DMG-01（正宗右下角大圓弧斜切＋8顆可實玩實體按鍵！）★
  // -------------------------------------------------------------------------
  const gbGroup = new THREE.Group();
  // 注意：ExtrudeGeometry 經過 rotateX(-Math.PI/2) 後，2D 的 -Y 才是 3D 的 +Z（下方）！
  // 所以標誌性的「右下角大圓弧斜切」必須畫在 (+0.24, -0.39) 喇叭開孔那一角！
  const gbShape = new THREE.Shape();
  gbShape.moveTo(-0.24, -0.39);
  gbShape.lineTo(0.11, -0.39);
  gbShape.quadraticCurveTo(0.24, -0.39, 0.24, -0.26); // ★ 正宗右下角大圓弧斜切！★
  gbShape.lineTo(0.24, 0.39);
  gbShape.lineTo(-0.24, 0.39);
  gbShape.closePath();
  const gbGeo = new THREE.ExtrudeGeometry(gbShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3
  });
  gbGeo.rotateX(-Math.PI / 2);
  const gbBody = new THREE.Mesh(
    gbGeo,
    new THREE.MeshStandardMaterial({ color: '#d0ccc0', roughness: 0.42, bumpMap: grainBump, bumpScale: 0.0025 })
  );
  gbBody.position.y = 0.012;

  // 正宗深灰面板（含紅藍雙飾條與 DOT MATRIX WITH STEREO SOUND / BATTERY 字樣）
  const gbFaceCanvas = document.createElement('canvas');
  gbFaceCanvas.width = 512;
  gbFaceCanvas.height = 440;
  const gctx = gbFaceCanvas.getContext('2d');
  gctx.fillStyle = '#585c68';
  gctx.fillRect(0, 0, 512, 440);
  // 招牌紫紅＋藏青雙飾條
  gctx.fillStyle = '#7c2450'; gctx.fillRect(22, 22, 132, 6); gctx.fillRect(410, 22, 80, 6);
  gctx.fillStyle = '#242c6b'; gctx.fillRect(22, 33, 132, 6); gctx.fillRect(410, 33, 80, 6);
  gctx.fillStyle = '#d4d8e0';
  gctx.font = 'bold 14px sans-serif';
  gctx.textAlign = 'center';
  gctx.fillText('DOT MATRIX WITH STEREO SOUND', 282, 34);
  gctx.font = 'bold 13px sans-serif';
  gctx.fillText('BATTERY', 50, 254);
  const gbFaceTex = new THREE.CanvasTexture(gbFaceCanvas);
  gbFaceTex.colorSpace = THREE.SRGBColorSpace;

  const gbBezel = new THREE.Mesh(
    createRoundedBoxGeometry(0.41, 0.012, 0.355, 0.025, 0.004),
    new THREE.MeshStandardMaterial({ color: '#585c68', roughness: 0.36 })
  );
  gbBezel.position.set(0, 0.124, -0.17);
  // 獨立平面貼圖層顯示正宗「DOT MATRIX WITH STEREO SOUND」與紅藍雙飾條（避免 Extrude UV 拉伸）
  const gbFacePlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.335),
    new THREE.MeshBasicMaterial({ map: gbFaceTex })
  );
  gbFacePlate.rotation.x = -Math.PI / 2;
  gbFacePlate.position.set(0, 0.131, -0.17);

  // 機身下方正宗紫藍色 A / B / SELECT / START / NINTENDO GAME BOY 絲印貼層（精準避開按鈕正下方）
  const gbPrintCanvas = document.createElement('canvas');
  gbPrintCanvas.width = 512;
  gbPrintCanvas.height = 384;
  const gp = gbPrintCanvas.getContext('2d');
  gp.clearRect(0, 0, 512, 384);
  gp.fillStyle = '#24306e';
  gp.font = 'italic 900 22px sans-serif';
  gp.fillText('Nintendo  GAME BOY™', 30, 32);
  gp.font = '900 24px sans-serif';
  gp.fillText('B', 304, 248);
  gp.fillText('A', 404, 188);
  gp.font = 'bold 15px sans-serif';
  gp.save(); gp.translate(182, 358); gp.rotate(-0.42); gp.fillText('SELECT', 0, 0); gp.restore();
  gp.save(); gp.translate(278, 358); gp.rotate(-0.42); gp.fillText('START', 0, 0); gp.restore();
  const gbPrintTex = new THREE.CanvasTexture(gbPrintCanvas);
  gbPrintTex.colorSpace = THREE.SRGBColorSpace;
  const gbPrintPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.34),
    new THREE.MeshBasicMaterial({ map: gbPrintTex, transparent: true })
  );
  gbPrintPlate.rotation.x = -Math.PI / 2;
  gbPrintPlate.position.set(0, 0.126, 0.17);

  const gbBatteryLed = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 12), new THREE.MeshBasicMaterial({ color: '#ff1744' }));
  gbBatteryLed.position.set(-0.168, 0.133, -0.18);

  const gbLcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.285, 0.245),
    new THREE.MeshBasicMaterial({ map: controllers.gameboy.texture })
  );
  gbLcd.rotation.x = -Math.PI / 2;
  gbLcd.position.set(0.012, 0.133, -0.165);

  // ★ 8 顆全部獨立可點觸實玩的 3D 實體按鍵（十字上/下/左/右 + A 旋轉 + B 瞬降 + SELECT + START）★
  const gbButtons = {};
  const dpadMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.35 });
  const dpadCenter = new THREE.Mesh(createRoundedBoxGeometry(0.04, 0.022, 0.04, 0.005, 0.002), dpadMat);
  dpadCenter.position.set(-0.125, 0.129, 0.13);
  gbGroup.add(dpadCenter);

  const dpadArms = [
    { key: 'gb_up', w: 0.042, d: 0.048, x: -0.125, z: 0.088 },
    { key: 'gb_down', w: 0.042, d: 0.048, x: -0.125, z: 0.172 },
    { key: 'gb_left', w: 0.048, d: 0.042, x: -0.167, z: 0.13 },
    { key: 'gb_right', w: 0.048, d: 0.042, x: -0.083, z: 0.13 }
  ];
  dpadArms.forEach((a) => {
    const m = new THREE.Mesh(createRoundedBoxGeometry(a.w, 0.025, a.d, 0.006, 0.003), dpadMat);
    m.position.set(a.x, 0.131, a.z);
    m.userData.subAction = a.key;
    gbGroup.add(m);
    gbButtons[a.key] = { mesh: m, baseY: 0.131, pressTimer: 0 };
  });

  const abMat = new THREE.MeshPhysicalMaterial({ color: '#9c1b4c', roughness: 0.15, clearcoat: 0.9 });
  const btnA = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.026, 24), abMat);
  btnA.position.set(0.15, 0.132, 0.1);
  btnA.userData.subAction = 'gb_a';
  gbButtons.gb_a = { mesh: btnA, baseY: 0.132, pressTimer: 0 };

  const btnB = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.026, 24), abMat);
  btnB.position.set(0.065, 0.132, 0.155);
  btnB.userData.subAction = 'gb_b';
  gbButtons.gb_b = { mesh: btnB, baseY: 0.132, pressTimer: 0 };

  // 斜向橡膠鍵 SELECT / START（可點重開或暫停！）
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#787d88', roughness: 0.65 });
  const btnSelect = new THREE.Mesh(createRoundedBoxGeometry(0.062, 0.018, 0.022, 0.006, 0.003), rubberMat);
  btnSelect.position.set(-0.048, 0.128, 0.275);
  btnSelect.rotation.y = 0.45;
  btnSelect.userData.subAction = 'gb_select';
  gbButtons.gb_select = { mesh: btnSelect, baseY: 0.128, pressTimer: 0 };

  const btnStart = new THREE.Mesh(createRoundedBoxGeometry(0.062, 0.018, 0.022, 0.006, 0.003), rubberMat);
  btnStart.position.set(0.036, 0.128, 0.275);
  btnStart.rotation.y = 0.45;
  btnStart.userData.subAction = 'gb_start';
  gbButtons.gb_start = { mesh: btnStart, baseY: 0.128, pressTimer: 0 };

  // 右下角（緊鄰大圓弧斜切處）6 道真實喇叭開孔
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.006, 0.068), new THREE.MeshBasicMaterial({ color: '#2b2d32' }));
    sp.position.set(0.105 + i * 0.017, 0.125, 0.305);
    sp.rotation.y = 0.52;
    gbGroup.add(sp);
  }

  gbGroup.add(gbBody, gbBezel, gbFacePlate, gbPrintPlate, gbBatteryLed, gbLcd, btnA, btnB, btnSelect, btnStart);
  gbGroup.position.set(1.48, 0.48, 1.85);
  gbGroup.rotation.y = -0.14;
  parts.gameboy = { group: gbGroup, btnA, btnB, buttons: gbButtons };
  // 較正俯視的近距離特寫視角，方便直接點擊 3D 十字鍵／A／B 鍵真玩俄羅斯方塊！
  registerItem('gameboy', gbGroup, new THREE.Vector3(-0.08, 0.88, 0.46), new THREE.Vector3(0, 0.12, 0.02));

  // -------------------------------------------------------------------------
  // [21] 電子雞 Tamagotchi（光滑蛋形＋金屬珠鍊扣環＋3顆黃色圓鈕）
  // -------------------------------------------------------------------------
  const tamaGroup = new THREE.Group();
  const tamaShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: '#ff5e9c', roughness: 0.16, clearcoat: 1.0 })
  );
  tamaShell.scale.set(1.0, 0.4, 1.26);
  tamaShell.position.y = 0.08;
  const tamaBezel = new THREE.Mesh(
    createRoundedBoxGeometry(0.21, 0.015, 0.21, 0.02, 0.004),
    new THREE.MeshStandardMaterial({ color: '#fff176', roughness: 0.3 })
  );
  tamaBezel.position.set(0, 0.156, -0.02);
  const tamaScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.165, 0.165),
    new THREE.MeshBasicMaterial({ map: controllers.tamagotchi.texture })
  );
  tamaScreen.rotation.x = -Math.PI / 2;
  tamaScreen.position.set(0, 0.166, -0.02);

  // 頂部金屬鑰匙圈扣環
  const chainRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 10, 24), brassMat);
  chainRing.rotation.x = Math.PI / 2;
  chainRing.position.set(0, 0.085, -0.27);

  const tamaBtns = [];
  [-0.072, 0, 0.072].forEach((bx, idx) => {
    const tb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.021, 0.023, 0.025, 18),
      new THREE.MeshPhysicalMaterial({ color: '#ffeb3b', roughness: 0.25, clearcoat: 0.7 })
    );
    tb.position.set(bx, 0.155, 0.125 + (idx === 1 ? 0.022 : 0));
    tamaGroup.add(tb);
    tamaBtns.push({ mesh: tb, baseY: 0.155 });
  });

  tamaGroup.add(tamaShell, tamaBezel, tamaScreen, chainRing);
  tamaGroup.position.set(2.15, 0.48, 1.72);
  tamaGroup.rotation.y = 0.18;
  parts.tamagotchi = { group: tamaGroup, btns: tamaBtns };
  registerItem('tamagotchi', tamaGroup, new THREE.Vector3(0, 0.72, 0.78));

  // -------------------------------------------------------------------------
  // [22] 戰鬥陀螺 Beyblade（多層次金屬配重環＋四翼攻擊刃＋聖獸徽章）
  // -------------------------------------------------------------------------
  const beyGroup = new THREE.Group();
  const beySpinner = new THREE.Group();
  const beyTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: '#dce2e8', metalness: 0.9, roughness: 0.16 })
  );
  beyTip.rotation.x = Math.PI;
  beyTip.position.y = 0.06;
  const beyMetal = new THREE.Mesh(
    new THREE.TorusGeometry(0.205, 0.042, 16, 36),
    new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.95, roughness: 0.16 })
  );
  beyMetal.rotation.x = Math.PI / 2;
  beyMetal.position.y = 0.12;
  const beyCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.075, 24),
    new THREE.MeshPhysicalMaterial({ color: '#1565c0', roughness: 0.18, metalness: 0.35, clearcoat: 0.9 })
  );
  beyCore.position.y = 0.145;
  const wingMat = new THREE.MeshPhysicalMaterial({ color: '#00e5ff', roughness: 0.2, clearcoat: 0.85 });
  for (let i = 0; i < 4; i++) {
    const wing = new THREE.Mesh(createRoundedBoxGeometry(0.47, 0.032, 0.065, 0.012, 0.005), wingMat);
    wing.position.y = 0.155;
    wing.rotation.y = (i * Math.PI) / 4;
    beySpinner.add(wing);
  }
  const beyChip = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.018, 24), brassMat);
  beyChip.position.y = 0.186;

  beySpinner.add(beyTip, beyMetal, beyCore, beyChip);
  beyGroup.add(beySpinner);
  beyGroup.position.set(2.92, 0.48, 1.74);
  parts.beyblade = { spinner: beySpinner };
  registerItem('beyblade', beyGroup, new THREE.Vector3(0, 0.85, 1.02));

  // -------------------------------------------------------------------------
  // [23] 雷射閃卡對決牌組（帶透明卡套光澤邊框＋凌空 180° 翻轉！）
  // -------------------------------------------------------------------------
  const cardsGroup = new THREE.Group();
  const { frontTex, backTex } = createCardTextures();
  const deckStack = new THREE.Mesh(
    createRoundedBoxGeometry(0.38, 0.095, 0.53, 0.015, 0.004),
    new THREE.MeshStandardMaterial({ color: '#3a1f0f', roughness: 0.55 })
  );
  deckStack.position.set(-0.26, 0.048, 0);

  const flipCard = new THREE.Group();
  flipCard.position.set(0.22, 0.015, 0);
  const cardFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.55),
    new THREE.MeshPhysicalMaterial({ map: frontTex, metalness: 0.65, roughness: 0.14, iridescence: 0.9, clearcoat: 1.0 })
  );
  cardFront.rotation.x = -Math.PI / 2;
  cardFront.position.y = 0.004;
  const cardBack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.55),
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.42 })
  );
  cardBack.rotation.x = Math.PI / 2;
  cardBack.position.y = -0.004;
  flipCard.add(cardFront, cardBack);
  flipCard.rotation.z = Math.PI;

  cardsGroup.add(deckStack, flipCard);
  cardsGroup.position.set(3.92, 0.48, 1.85);
  cardsGroup.rotation.y = -0.25;
  parts.cards = { flipCard };
  registerItem('cards', cardsGroup, new THREE.Vector3(0, 0.88, 1.0));

  // -------------------------------------------------------------------------
  // [24] 9 年級經典：NDS Lite 珍珠白鋼琴烤漆雙螢幕折疊掌機（開闔上蓋＋抽出觸控筆！）
  // -------------------------------------------------------------------------
  const ndsGroup = new THREE.Group();
  const pearlWhiteMat = new THREE.MeshPhysicalMaterial({
    color: '#f5f6fa',
    roughness: 0.1,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });
  const { topTex, botTex } = controllers.nds;

  // 下半機身
  const ndsBottom = new THREE.Mesh(createRoundedBoxGeometry(0.86, 0.075, 0.48, 0.035, 0.012), pearlWhiteMat);
  ndsBottom.position.y = 0.038;
  const ndsBotScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.32),
    new THREE.MeshBasicMaterial({ map: botTex })
  );
  ndsBotScreen.rotation.x = -Math.PI / 2;
  ndsBotScreen.position.set(0, 0.078, 0.02);

  // 左十字鍵與右 A/B/X/Y 四鍵
  const ndsBtnMat = new THREE.MeshStandardMaterial({ color: '#e4e7ee', roughness: 0.3 });
  const nDpadH = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.032), ndsBtnMat);
  nDpadH.position.set(-0.32, 0.08, 0.02);
  const nDpadV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.11), ndsBtnMat);
  nDpadV.position.set(-0.32, 0.08, 0.02);
  [[0.32, -0.04], [0.32, 0.08], [0.26, 0.02], [0.38, 0.02]].forEach(([bx, bz]) => {
    const abxy = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 16), ndsBtnMat);
    abxy.position.set(bx, 0.08, bz);
    ndsGroup.add(abxy);
  });

  // 中央轉軸與可開闔 145° 上蓋螢幕
  const ndsHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 20), pearlWhiteMat);
  ndsHinge.rotation.z = Math.PI / 2;
  ndsHinge.position.set(0, 0.078, -0.22);

  const ndsLidPivot = new THREE.Group();
  ndsLidPivot.position.set(0, 0.082, -0.22);
  const ndsLid = new THREE.Mesh(createRoundedBoxGeometry(0.85, 0.055, 0.46, 0.032, 0.01), pearlWhiteMat);
  ndsLid.position.set(0, 0.03, 0.22);
  const ndsTopScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.32),
    new THREE.MeshBasicMaterial({ map: topTex })
  );
  ndsTopScreen.rotation.x = Math.PI / 2;
  ndsTopScreen.position.set(0, 0.001, 0.22);
  ndsLidPivot.add(ndsLid, ndsTopScreen);
  ndsLidPivot.rotation.x = -2.15; // 預設打開 125 度呈現雙螢幕！

  // 右側可抽出的白色觸控筆 Stylus
  const stylusPen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.008, 0.44, 14),
    pearlWhiteMat
  );
  stylusPen.rotation.x = Math.PI / 2;
  stylusPen.position.set(0.44, 0.04, 0.02);

  ndsGroup.add(ndsBottom, ndsBotScreen, nDpadH, nDpadV, ndsHinge, ndsLidPivot, stylusPen);
  ndsGroup.position.set(1.98, 0.48, 3.02);
  ndsGroup.rotation.y = -0.08;
  parts.ndsl = { lidPivot: ndsLidPivot, stylus: stylusPen };
  registerItem('ndsl', ndsGroup, new THREE.Vector3(0, 0.92, 1.15), new THREE.Vector3(0, 0.22, 0));

  // -------------------------------------------------------------------------
  // [25] 9 年級爆紅神器：三葉金屬培林指尖陀螺 Fidget Spinner！
  // -------------------------------------------------------------------------
  const spinGroup = new THREE.Group();
  const spinRotor = new THREE.Group();
  spinRotor.position.y = 0.045;
  const spinBodyMat = new THREE.MeshPhysicalMaterial({
    color: '#d91e41',
    roughness: 0.16,
    metalness: 0.35,
    clearcoat: 1.0
  });
  const bearingMetalMat = new THREE.MeshStandardMaterial({ map: brushedMetalTex, metalness: 0.96, roughness: 0.12 });

  // 中央本體與 3 片流線葉臂＋外圈 3 顆不鏽鋼配重軸承環
  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.042, 32), spinBodyMat);
  spinRotor.add(centerHub);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const arm = new THREE.Mesh(createRoundedBoxGeometry(0.095, 0.04, 0.16, 0.02, 0.008), spinBodyMat);
    arm.position.set(Math.sin(a) * 0.095, 0, Math.cos(a) * 0.095);
    arm.rotation.y = a;
    const lobeOuter = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.024, 16, 28), spinBodyMat);
    lobeOuter.rotation.x = Math.PI / 2;
    lobeOuter.position.set(Math.sin(a) * 0.175, 0, Math.cos(a) * 0.175);
    const steelRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 14, 28), bearingMetalMat);
    steelRing.rotation.x = Math.PI / 2;
    steelRing.position.set(Math.sin(a) * 0.175, 0, Math.cos(a) * 0.175);
    spinRotor.add(arm, lobeOuter, steelRing);
  }
  // 靜止不轉的中央金屬指帽
  const fingerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.065, 32), bearingMetalMat);
  fingerCap.position.y = 0.046;

  spinGroup.add(spinRotor, fingerCap);
  spinGroup.position.set(2.96, 0.48, 3.04);
  parts.spinner = { rotor: spinRotor };
  registerItem('spinner', spinGroup, new THREE.Vector3(0, 0.78, 0.86));

  // -------------------------------------------------------------------------
  // [26] 7、8、9 年級熱血傳奇：爆走兄弟迷你四驅車（流線車殼＋4輪海綿胎＋前後防撞導輪！）
  // -------------------------------------------------------------------------
  const carGroup = new THREE.Group();
  const carBody = new THREE.Group();

  // 底盤與前後防撞導輪支架
  const chassisMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.45 });
  const chassis = new THREE.Mesh(createRoundedBoxGeometry(0.42, 0.04, 0.84, 0.03, 0.006), chassisMat);
  chassis.position.y = 0.075;

  // 流線賽車外殼＋尾翼
  const cowlMat = new THREE.MeshPhysicalMaterial({
    map: createMini4wdTexture(),
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06
  });
  const cowlMain = new THREE.Mesh(createRoundedBoxGeometry(0.36, 0.13, 0.68, 0.08, 0.025), cowlMat);
  cowlMain.position.set(0, 0.14, 0.02);
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#0d47a1', roughness: 0.08, clearcoat: 1.0 })
  );
  cockpit.scale.set(0.95, 0.72, 1.55);
  cockpit.position.set(0, 0.19, 0.04);
  const spoiler = new THREE.Mesh(createRoundedBoxGeometry(0.42, 0.022, 0.12, 0.01, 0.004), new THREE.MeshPhysicalMaterial({ color: '#1565c0', roughness: 0.2, clearcoat: 0.9 }));
  spoiler.position.set(0, 0.26, 0.34);
  spoiler.rotation.x = 0.22;

  // 4 顆真實海綿橡膠輪胎＋螢光綠輪框（會高速狂轉！）
  const wheels = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#76ff03', roughness: 0.28, metalness: 0.2 });
  [[-0.24, -0.25], [0.24, -0.25], [-0.24, 0.25], [0.24, 0.25]].forEach(([wx, wz]) => {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, 0.095, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.075, 28), tireMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.078, 16), rimMat);
    rim.rotation.z = Math.PI / 2;
    // 輪輻十字讓旋轉超有速度感
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.09, 0.018), chassisMat);
    wPivot.add(tire, rim, spoke);
    carBody.add(wPivot);
    wheels.push(wPivot);
  });

  // 前後防撞桿與 4 顆圓形金屬導輪 (Rollers)
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.018, 0.06), chassisMat);
  frontBumper.position.set(0, 0.07, -0.44);
  const rearBumper = frontBumper.clone();
  rearBumper.position.z = 0.44;
  const rollerMat = new THREE.MeshStandardMaterial({ color: '#ffd600', metalness: 0.75, roughness: 0.2 });
  [[-0.27, -0.44], [0.27, -0.44], [-0.27, 0.44], [0.27, 0.44]].forEach(([rx, rz]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 20), rollerMat);
    r.position.set(rx, 0.085, rz);
    carBody.add(r);
  });

  carBody.add(chassis, cowlMain, cockpit, spoiler, frontBumper, rearBumper);
  carGroup.add(carBody);
  carGroup.position.set(3.98, 0.48, 3.04);
  carGroup.rotation.y = -0.42;
  parts.mini4wd = { body: carBody, wheels };
  registerItem('mini4wd', carGroup, new THREE.Vector3(-0.15, 0.85, 1.15), new THREE.Vector3(0, 0.14, 0));

  // =========================================================================
  // 4 年級傳家級 4 件超擬真 3D 藏品（大同電鍋、真空管收音機、大紅花熱水瓶、傳統木陀螺！）
  // =========================================================================

  // -------------------------------------------------------------------------
  // [27] ★ 4–9 年級臺灣之光：經典正紅色烤漆大同電鍋（不鏽鋼蓋跳動＋開關壓下ㄉㄚ跳起＋蒸氣！）★
  // -------------------------------------------------------------------------
  const rcGroup = new THREE.Group();
  const rcRedMat = new THREE.MeshPhysicalMaterial({
    color: '#c61a1a',
    roughness: 0.16,
    metalness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });
  const stainlessMat = new THREE.MeshStandardMaterial({
    map: brushedMetalTex,
    metalness: 0.94,
    roughness: 0.16
  });
  const darkBakeliteMat = new THREE.MeshPhysicalMaterial({ color: '#141518', roughness: 0.25, clearcoat: 0.8 });

  // 鍋身本體與底部三隻小腳墊
  const rcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.39, 0.44, 48), rcRedMat);
  rcBody.position.y = 0.25;
  const rcRim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.018, 14, 48), stainlessMat);
  rcRim.rotation.x = Math.PI / 2;
  rcRim.position.y = 0.47;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.05, 16), darkBakeliteMat);
    foot.position.set(Math.cos(a) * 0.28, 0.025, Math.sin(a) * 0.28);
    rcGroup.add(foot);
  }

  // 兩側經典黑色電木雙提耳
  [-0.44, 0.44].forEach((ex) => {
    const ear = new THREE.Mesh(createRoundedBoxGeometry(0.12, 0.055, 0.22, 0.025, 0.01), darkBakeliteMat);
    ear.position.set(ex, 0.36, 0);
    rcGroup.add(ear);
  });

  // 拋光不鏽鋼圓弧鍋蓋＋黑色圓頭頂鈕（由下往上排點確保法線朝外，呈現真實鏡面不鏽鋼反光！）
  const rcLidGroup = new THREE.Group();
  rcLidGroup.position.y = 0.475;
  const lidProfile = [
    new THREE.Vector2(0.428, 0.0),
    new THREE.Vector2(0.416, 0.028),
    new THREE.Vector2(0.325, 0.098),
    new THREE.Vector2(0.185, 0.136),
    new THREE.Vector2(0.0, 0.148)
  ];
  const rcLidMat = new THREE.MeshStandardMaterial({
    map: brushedMetalTex,
    color: '#e8eef5',
    metalness: 0.9,
    roughness: 0.16,
    side: THREE.DoubleSide
  });
  const rcLidMesh = new THREE.Mesh(new THREE.LatheGeometry(lidProfile, 48), rcLidMat);
  const rcKnobStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.05, 20), darkBakeliteMat);
  rcKnobStem.position.y = 0.165;
  const rcKnobTop = new THREE.Mesh(new THREE.SphereGeometry(0.052, 24, 16), darkBakeliteMat);
  rcKnobTop.scale.set(1, 0.65, 1);
  rcKnobTop.position.y = 0.2;
  rcLidGroup.add(rcLidMesh, rcKnobStem, rcKnobTop);

  // 正面經典金屬銘牌＋開關面板＋實體煮飯撥桿＋紅綠指示燈
  const rcBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.11),
    new THREE.MeshStandardMaterial({ map: createRiceCookerBadgeTexture(), metalness: 0.4, roughness: 0.3 })
  );
  rcBadge.position.set(0, 0.34, 0.408);

  const switchPlate = new THREE.Mesh(createRoundedBoxGeometry(0.16, 0.14, 0.04, 0.015, 0.005), stainlessMat);
  switchPlate.position.set(0, 0.17, 0.405);

  const rcLeverPivot = new THREE.Group();
  rcLeverPivot.position.set(0, 0.17, 0.425);
  const rcLever = new THREE.Mesh(createRoundedBoxGeometry(0.048, 0.032, 0.095, 0.01, 0.004), new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.25 }));
  rcLever.position.z = 0.035;
  rcLeverPivot.add(rcLever);
  rcLeverPivot.rotation.x = -0.35; // 預設跳起保溫狀態

  const rcCookLightMat = new THREE.MeshBasicMaterial({ color: '#451212' });
  const rcWarmLightMat = new THREE.MeshBasicMaterial({ color: '#ffab00' });
  const rcCookLight = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), rcCookLightMat);
  rcCookLight.position.set(-0.045, 0.215, 0.426);
  const rcWarmLight = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), rcWarmLightMat);
  rcWarmLight.position.set(0.045, 0.215, 0.426);

  // 產生羽化柔和白煙蒸氣貼圖（讓蒸氣像真實飄散霧氣，沒有硬邊球感！）
  const steamCanvas = document.createElement('canvas');
  steamCanvas.width = 128;
  steamCanvas.height = 128;
  const sctx = steamCanvas.getContext('2d');
  const sGrad = sctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
  sGrad.addColorStop(0.45, 'rgba(255,255,255,0.32)');
  sGrad.addColorStop(1, 'rgba(255,255,255,0)');
  sctx.fillStyle = sGrad;
  sctx.fillRect(0, 0, 128, 128);
  const steamTex = new THREE.CanvasTexture(steamCanvas);

  // 陣陣白色熱騰騰飯香蒸氣粒子 (羽化 Sprite)
  const rcSteams = [];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })
    );
    s.scale.set(0.24, 0.24, 1);
    s.position.set((Math.random() - 0.5) * 0.45, 0.54, (Math.random() - 0.5) * 0.45);
    rcGroup.add(s);
    rcSteams.push(s);
  }

  rcGroup.add(rcBody, rcRim, rcLidGroup, rcBadge, switchPlate, rcLeverPivot, rcCookLight, rcWarmLight);
  rcGroup.position.set(-4.95, 0.72, 5.45);
  rcGroup.rotation.y = 1.28;
  parts.ricecooker = {
    lid: rcLidGroup,
    leverPivot: rcLeverPivot,
    cookLightMat: rcCookLightMat,
    warmLightMat: rcWarmLightMat,
    steams: rcSteams
  };
  registerItem('ricecooker', rcGroup, new THREE.Vector3(1.25, 0.92, 0.65), new THREE.Vector3(0, 0.34, 0));

  // -------------------------------------------------------------------------
  // [28] 4、5 年級客廳驕傲：老式真空管胡桃木殼收音機（暖橘刻度盤＋滑動紅指針＋旋鈕！）
  // -------------------------------------------------------------------------
  const radioGroup = new THREE.Group();
  const walnutMat = new THREE.MeshPhysicalMaterial({
    color: '#522c16',
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.75
  });
  const radioCabinet = new THREE.Mesh(createRoundedBoxGeometry(1.18, 0.72, 0.52, 0.09, 0.025), walnutMat);
  radioCabinet.position.y = 0.36;

  // 左側布織菱格紋喇叭網
  const grill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.48),
    new THREE.MeshStandardMaterial({ map: createRadioGrillTexture(), roughness: 0.85 })
  );
  grill.position.set(-0.28, 0.38, 0.264);

  // 右上方背光暖橘 AM 頻率刻度玻璃盤
  const dialGlowMat = new THREE.MeshStandardMaterial({
    map: createTubeRadioDialTexture(),
    emissiveMap: createTubeRadioDialTexture(),
    emissive: new THREE.Color('#ff9d3b'),
    emissiveIntensity: 0.45,
    roughness: 0.1
  });
  const radioDial = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.18), dialGlowMat);
  radioDial.position.set(0.24, 0.48, 0.264);

  // 可左右平滑移動的紅色調頻指針
  const radioNeedle = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.17, 0.012),
    new THREE.MeshBasicMaterial({ color: '#ff1744' })
  );
  radioNeedle.position.set(0.16, 0.48, 0.27);

  // 兩顆立體黃銅旋鈕（音量＋調頻）
  const radioKnobL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.068, 0.065, 28), brassMat);
  radioKnobL.rotation.x = Math.PI / 2;
  radioKnobL.position.set(0.12, 0.22, 0.28);
  const radioKnobR = radioKnobL.clone();
  radioKnobR.position.x = 0.36;

  // 真空管橘紅暖光小點
  const tubeGlowLight = new THREE.PointLight('#ff6a00', 0, 2.2);
  tubeGlowLight.position.set(0.24, 0.48, 0.4);

  // 完整移至左側邊櫃內側 z = 1.25（距離書桌前緣 z = 0.40 超過 25cm，100% 絕不嵌入書桌！）
  radioGroup.add(radioCabinet, grill, radioDial, radioNeedle, radioKnobL, radioKnobR, tubeGlowLight);
  radioGroup.position.set(-5.05, 0.72, 1.28);
  radioGroup.rotation.y = 1.38;
  parts.tuberadio = { needle: radioNeedle, knobR: radioKnobR, dialMat: dialGlowMat, glowLight: tubeGlowLight };
  registerItem('tuberadio', radioGroup, new THREE.Vector3(1.45, 0.92, 0.65), new THREE.Vector3(0, 0.36, 0));

  // -------------------------------------------------------------------------
  // [29] ★ 實物重鑄：4、5、6 年級大紅花鐵殼熱水瓶（平滑圓弧鋁肩＋中空鷹嘴倒水口＋天然軟木塞！）★
  // -------------------------------------------------------------------------
  const thGroup = new THREE.Group();
  // 底部亮銀鋁製防撞底環
  const thBaseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.196, 0.04, 40), stainlessMat);
  thBaseRing.position.y = 0.02;

  const thBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.196, 0.64, 44),
    new THREE.MeshPhysicalMaterial({ map: createThermosFloralTexture(), roughness: 0.2, clearcoat: 0.88 })
  );
  thBody.position.y = 0.36;

  // 平滑圓潤弧形鋁製瓶肩（SplineCurve LatheGeometry，告別生硬尖銳圓錐！）
  const shoulderCurve = new THREE.SplineCurve([
    new THREE.Vector2(0.192, 0.68),
    new THREE.Vector2(0.186, 0.735),
    new THREE.Vector2(0.145, 0.795),
    new THREE.Vector2(0.102, 0.825),
    new THREE.Vector2(0.088, 0.835),
    new THREE.Vector2(0.082, 0.805)
  ]);
  const thShoulder = new THREE.Mesh(
    new THREE.LatheGeometry(shoulderCurve.getPoints(28), 44),
    new THREE.MeshStandardMaterial({ map: brushedMetalTex, color: '#e6ecf2', metalness: 0.9, roughness: 0.18, side: THREE.DoubleSide })
  );

  // 瓶口拋光捲邊金屬唇環
  const thMouthRim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.011, 14, 36), stainlessMat);
  thMouthRim.rotation.x = Math.PI / 2;
  thMouthRim.position.y = 0.832;

  // ★ 真實中空 U 型鷹嘴倒水口（貼合瓶口外緣往外延伸，絕非尖銳犀牛角圓錐！）★
  const spoutShape = new THREE.Shape();
  spoutShape.moveTo(-0.042, 0.018);
  spoutShape.quadraticCurveTo(-0.044, -0.028, 0, -0.032);
  spoutShape.quadraticCurveTo(0.044, -0.028, 0.042, 0.018);
  spoutShape.lineTo(0.032, 0.018);
  spoutShape.quadraticCurveTo(0.033, -0.018, 0, -0.021);
  spoutShape.quadraticCurveTo(-0.033, -0.018, -0.032, 0.018);
  spoutShape.closePath();

  const spoutGeo = new THREE.ExtrudeGeometry(spoutShape, {
    depth: 0.095,
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.002,
    bevelSegments: 2
  });
  // 將 U 形槽口朝 +X 方向優雅斜上伸出於瓶口側方
  spoutGeo.rotateY(Math.PI / 2);
  const thSpout = new THREE.Mesh(spoutGeo, stainlessMat);
  thSpout.position.set(0.068, 0.818, 0);
  thSpout.rotation.z = 0.28;

  // 黑色電木大弧度提把（上下加金屬固定座）
  const thHandle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 16, 32, Math.PI), darkBakeliteMat);
  thHandle.rotation.z = Math.PI / 2;
  thHandle.position.set(-0.185, 0.44, 0);
  [0.22, 0.66].forEach((hy) => {
    const mount = new THREE.Mesh(createRoundedBoxGeometry(0.05, 0.045, 0.055, 0.01, 0.004), stainlessMat);
    mount.position.set(-0.195, hy, 0);
    thGroup.add(mount);
  });

  // 頂部天然顆粒紋理軟木塞（帶微圓頂部，可拔起冒熱煙！）
  const corkProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.064, 0.0),
    new THREE.Vector2(0.076, 0.088),
    new THREE.Vector2(0.07, 0.102),
    new THREE.Vector2(0.0, 0.106)
  ];
  const thCork = new THREE.Mesh(
    new THREE.LatheGeometry(corkProfile, 32),
    new THREE.MeshStandardMaterial({
      map: createCorkTexture(),
      roughness: 0.92,
      bumpMap: grainBump,
      bumpScale: 0.01
    })
  );
  thCork.position.y = 0.79;

  const thSteams = [];
  for (let i = 0; i < 7; i++) {
    const st = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })
    );
    st.scale.set(0.18, 0.18, 1);
    st.position.set((Math.random() - 0.5) * 0.07, 0.86, (Math.random() - 0.5) * 0.07);
    thGroup.add(st);
    thSteams.push(st);
  }

  thGroup.add(thBaseRing, thBody, thShoulder, thMouthRim, thSpout, thHandle, thCork);
  thGroup.position.set(-4.98, 0.72, 4.25);
  thGroup.rotation.y = 1.15;
  parts.thermos = { cork: thCork, steams: thSteams };
  registerItem('thermos', thGroup, new THREE.Vector3(1.12, 0.95, 0.72), new THREE.Vector3(0, 0.48, 0));

  // -------------------------------------------------------------------------
  // [30] 4、5、6 年級廟埕熱血童玩：傳統實木釘心大陀螺（Lathe實木車身＋鐵釘心＋一圈麻繩！）
  // -------------------------------------------------------------------------
  const wtGroup = new THREE.Group();
  const wtSpinner = new THREE.Group();
  // 車床圓錐大陀螺輪廓
  const topProfile = [
    new THREE.Vector2(0.0, 0.06),
    new THREE.Vector2(0.06, 0.12),
    new THREE.Vector2(0.155, 0.25),
    new THREE.Vector2(0.175, 0.34),
    new THREE.Vector2(0.14, 0.41),
    new THREE.Vector2(0.04, 0.435),
    new THREE.Vector2(0.0, 0.44)
  ];
  const wtBody = new THREE.Mesh(
    new THREE.LatheGeometry(topProfile, 40),
    new THREE.MeshPhysicalMaterial({ map: createWoodTopTexture(), roughness: 0.3, clearcoat: 0.6 })
  );
  // 底部真正閃亮尖銳的金屬大鐵釘軸心！
  const wtNail = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.12, 16), stainlessMat);
  wtNail.rotation.x = Math.PI;
  wtNail.position.y = 0.06;
  wtSpinner.add(wtBody, wtNail);
  wtSpinner.rotation.z = 0.42; // 靜止時微斜靠在桌面

  // 旁邊盤繞著一圈古早麻繩
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#c4a478', roughness: 0.95 });
  const ropeCoil = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 10, 32), ropeMat);
  ropeCoil.rotation.x = Math.PI / 2;
  ropeCoil.position.set(0.28, 0.015, 0.12);

  wtGroup.add(wtSpinner, ropeCoil);
  wtGroup.position.set(2.85, 0.48, 2.38);
  parts.woodtop = { spinner: wtSpinner, rope: ropeCoil };
  registerItem('woodtop', wtGroup, new THREE.Vector3(-0.1, 0.85, 1.05), new THREE.Vector3(0, 0.22, 0));
}
