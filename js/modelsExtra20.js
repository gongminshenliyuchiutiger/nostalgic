import * as THREE from 'three';
import { createRoundedBoxGeometry } from './geometryUtils.js';
import { createWoodTexture } from './textures.js';

/**
 * 簡易高對比實物標籤貼圖產生器（統一採用 sRGB 與高解析度）
 */
function makeMiniTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/**
 * 動態 Canvas 面板產生器
 */
function makeDynamicCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { canvas: c, ctx, tex };
}

/**
 * 透明壓克力斜立展示架（精緻斜撐與前檔板，確保藏品穩坐層板零穿板）
 */
function createAcrylicStand(w = 0.36, h = 0.14, d = 0.18) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#e6f3ff',
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    clearcoat: 1.0,
    reflectivity: 0.9
  });
  const g = new THREE.Group();
  const base = new THREE.Mesh(createRoundedBoxGeometry(w, 0.014, d, 0.008, 0.003), mat);
  base.position.y = 0.007;
  const lip = new THREE.Mesh(createRoundedBoxGeometry(w, 0.028, 0.014, 0.004, 0.002), mat);
  lip.position.set(0, 0.02, d / 2 - 0.01);
  const backProp = new THREE.Mesh(createRoundedBoxGeometry(w * 0.68, h, 0.012, 0.004, 0.002), mat);
  backProp.position.set(0, h / 2 + 0.008, -d * 0.24);
  backProp.rotation.x = 0.36;
  g.add(base, lip, backProp);
  return g;
}

/**
 * 建立真正「中間微鼓、上下壓扁封口、側邊收束」的 3D 鋁箔枕頭袋幾何體（供綠色乖乖使用）
 */
function createPillowBagGeometry(w = 0.36, h = 0.44, d = 0.14, segX = 24, segY = 24) {
  const geo = new THREE.BoxGeometry(w, h, d, segX, segY, 6);
  const pos = geo.attributes.position;
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / hw; // -1..1
    const ny = y / hh; // -1..1
    // 枕頭隆起曲線：上下封口處壓平為 0.08，左右兩側平滑收窄，正中央最飽滿鼓起
    const py = Math.cos(Math.min(Math.abs(ny), 1) * Math.PI * 0.5);
    const px = Math.cos(Math.min(Math.abs(nx), 1) * Math.PI * 0.46);
    const bulge = 0.08 + 0.92 * Math.pow(py, 0.65) * Math.pow(px, 0.55);
    // 袋身腰部微微內收、上下封口處略寬更有真實零食包裝感
    const waist = 1.0 - 0.05 * Math.sin(py * Math.PI);
    // 上下封口鋸齒波紋
    const isEnd = Math.abs(ny) > 0.92;
    const crimpRipple = isEnd ? Math.sin(nx * Math.PI * 16) * 0.004 : 0;
    pos.setX(i, x * waist);
    pos.setY(i, y + (isEnd ? Math.sign(ny) * Math.sin(nx * Math.PI * 14) * 0.0025 : 0));
    pos.setZ(i, Math.sign(z) * (Math.abs(z) / hd) * hd * bulge + crimpRipple);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 產生魔術方塊「黑底圓角＋內縮高光色塊貼紙」貼圖
 */
function makeRubikFaceTex(hexColor) {
  return makeMiniTex(128, 128, (ctx) => {
    ctx.fillStyle = '#121215';
    ctx.fillRect(0, 0, 128, 128);
    // 內縮圓角亮面貼紙
    const pad = 12;
    const r = 14;
    const w = 128 - pad * 2;
    ctx.fillStyle = hexColor;
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(pad + w - r, pad);
    ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
    ctx.lineTo(pad + w, pad + w - r);
    ctx.quadraticCurveTo(pad + w, pad + w, pad + w - r, pad + w);
    ctx.lineTo(pad + r, pad + w);
    ctx.quadraticCurveTo(pad, pad + w, pad, pad + w - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();
    ctx.fill();
    // 微弱貼紙亮面左上斜角高光
    const g = ctx.createLinearGradient(pad, pad, pad + w, pad + w);
    g.addColorStop(0, 'rgba(255,255,255,0.28)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    g.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = g;
    ctx.fill();
  });
}

/**
 * 建構「展區 D：右後方四層實木懷舊時光展示櫃」以及 20 件深度考究・精品工藝級 3D 藏品！
 */
export function buildExtra20ShowcaseZone(scene, registerItem, parts, shared) {
  const { brushedMetalTex, brassMat, grainBump } = shared;
  const shelfWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture('#5a361d'),
    roughness: 0.42,
    metalness: 0.06
  });
  const deepWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture('#3b2010'),
    roughness: 0.4,
    metalness: 0.05
  });
  const silverMat = new THREE.MeshStandardMaterial({
    map: brushedMetalTex, color: '#e6edf4', metalness: 0.92, roughness: 0.16
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#f2f5f8', metalness: 0.98, roughness: 0.08
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#181a1f', roughness: 0.36
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: '#1d1f24', roughness: 0.85, bumpMap: grainBump, bumpScale: 0.008
  });

  // =========================================================================
  // 四層實木精品展示櫃（加上內緣暖黃 LED 層板燈條，提升每一件藏品的材質與立體層次！）
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(5.65, 0, 1.35);
  shelfGroup.rotation.y = -Math.PI / 2;

  const shelfLevels = [0.32, 0.98, 1.64, 2.30];
  const ledStripMat = new THREE.MeshBasicMaterial({ color: '#ffefc8' });

  shelfLevels.forEach((sy, idx) => {
    const plank = new THREE.Mesh(createRoundedBoxGeometry(5.36, 0.07, 0.92, 0.02, 0.008), shelfWoodMat);
    plank.position.y = sy;
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfGroup.add(plank);

    // 每層前上緣鑲嵌黃銅飾條
    const trim = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.012, 0.012), brassMat);
    trim.position.set(0, sy + 0.01, 0.462);
    shelfGroup.add(trim);

    // 為下方三層加裝嵌入式博物館暖光燈條
    if (idx > 0) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(4.96, 0.008, 0.022), ledStripMat);
      strip.position.set(0, sy - 0.036, 0.34);
      shelfGroup.add(strip);
    }
  });
  // 頂層頂板內側燈條
  const topStrip = new THREE.Mesh(new THREE.BoxGeometry(4.96, 0.008, 0.022), ledStripMat);
  topStrip.position.set(0, 2.988, 0.34);
  shelfGroup.add(topStrip);

  [-2.64, 2.64].forEach((sx) => {
    const side = new THREE.Mesh(createRoundedBoxGeometry(0.08, 3.04, 0.94, 0.02, 0.008), shelfWoodMat);
    side.position.set(sx, 1.52, 0);
    side.castShadow = true;
    shelfGroup.add(side);
  });
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(5.34, 3.02, 0.04),
    new THREE.MeshStandardMaterial({ color: '#2f1a0e', roughness: 0.78 })
  );
  backPanel.position.set(0, 1.51, -0.45);
  shelfGroup.add(backPanel);
  const topCornice = new THREE.Mesh(createRoundedBoxGeometry(5.52, 0.1, 1.0, 0.02, 0.01), shelfWoodMat);
  topCornice.position.y = 3.04;
  shelfGroup.add(topCornice);
  scene.add(shelfGroup);

  function placeOnShelf(key, obj, lx, levelIdx, camDist = 1.02, lookY = 0.2) {
    const worldX = 5.65 - 0.04;
    const worldY = shelfLevels[levelIdx] + 0.036;
    const worldZ = 1.35 + lx;
    obj.position.set(worldX, worldY, worldZ);
    obj.rotation.y = -Math.PI / 2;
    registerItem(key, obj, new THREE.Vector3(-camDist, 0.3, 0.06), new THREE.Vector3(0, lookY, 0));
  }

  // =========================================================================
  // 第 4 層（頂層 y=2.336，淨空 0.65m）：4、5 年級古早珍品
  // =========================================================================

  // [31] 百年經典明星花露水（扁橢圓翡翠綠玻璃瓶＋束頸玻璃環＋壓紋銀蓋＋精緻紅金芭蕾舞女孩酒標！）
  const fwGroup = new THREE.Group();
  const fwShape = new THREE.Shape();
  fwShape.moveTo(-0.088, 0);
  fwShape.lineTo(0.088, 0);
  fwShape.quadraticCurveTo(0.118, 0.01, 0.118, 0.04);
  fwShape.lineTo(0.114, 0.28);
  fwShape.quadraticCurveTo(0.11, 0.34, 0.038, 0.375);
  fwShape.lineTo(-0.038, 0.375);
  fwShape.quadraticCurveTo(-0.11, 0.34, -0.114, 0.28);
  fwShape.lineTo(-0.118, 0.04);
  fwShape.quadraticCurveTo(-0.118, 0.01, -0.088, 0);
  const fwGeo = new THREE.ExtrudeGeometry(fwShape, {
    depth: 0.082, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 4
  });
  fwGeo.translate(0, 0.014, -0.041);
  const fwGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#136b38', roughness: 0.05, metalness: 0.05,
    transparent: true, opacity: 0.82, clearcoat: 1.0, clearcoatRoughness: 0.03
  });
  const fwGlass = new THREE.Mesh(fwGeo, fwGlassMat);
  // 內部琥珀淡綠花露水液體
  const fwLiquid = new THREE.Mesh(
    createRoundedBoxGeometry(0.185, 0.26, 0.068, 0.02, 0.008),
    new THREE.MeshPhysicalMaterial({ color: '#78d66b', transparent: true, opacity: 0.38, roughness: 0.06 })
  );
  fwLiquid.position.y = 0.16;
  // 玻璃頸環＋細螺紋瓶口＋立體壓紋銀蓋
  const fwCollar = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.007, 12, 24), fwGlassMat);
  fwCollar.rotation.x = Math.PI / 2;
  fwCollar.position.y = 0.398;
  const fwNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 0.055, 24), fwGlassMat);
  fwNeck.position.y = 0.415;
  const fwCap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.037, 0.052, 28), chromeMat);
  fwCap.position.y = 0.46;
  const fwCapRidge = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.003, 8, 28), silverMat);
  fwCapRidge.rotation.x = Math.PI / 2;
  fwCapRidge.position.y = 0.44;
  // 精緻復古紅金明星花露水正面酒標
  const fwLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.185, 0.255),
    new THREE.MeshStandardMaterial({
      map: makeMiniTex(320, 440, (ctx) => {
        ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, 320, 440);
        ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, 300, 420);
        ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 3; ctx.strokeRect(22, 22, 276, 396);
        ctx.fillStyle = '#ffd54f'; ctx.font = '900 46px "Noto Sans TC", serif'; ctx.textAlign = 'center';
        ctx.fillText('明星花露水', 160, 76);
        ctx.fillStyle = '#ffe082'; ctx.font = 'bold 18px serif';
        ctx.fillText('★ 越陳越香・經典原味 ★', 160, 108);
        // 芭蕾舞小女孩經典粉白圓章
        ctx.fillStyle = '#fff5f8'; ctx.beginPath(); ctx.arc(160, 232, 74, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 5; ctx.stroke();
        // 粉紅澎澎舞裙女孩
        ctx.fillStyle = '#d81b60';
        ctx.beginPath(); ctx.arc(160, 188, 16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(160, 206); ctx.lineTo(116, 266); ctx.lineTo(204, 266); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f8bbd0'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(128, 210); ctx.lineTo(192, 200); ctx.stroke();
        ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 19px sans-serif'; ctx.fillText('FLORIDA WATER', 160, 356);
        ctx.fillStyle = '#fff8e1'; ctx.font = '15px "Noto Sans TC", sans-serif'; ctx.fillText('創始 1907 ・ 臺灣 1951', 160, 388);
      }),
      roughness: 0.32
    })
  );
  fwLabel.position.set(0, 0.175, 0.0565);

  const fwMists = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.016 + (i % 3) * 0.005, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#d4fff0', transparent: true, opacity: 0 })
    );
    m.position.set((i - 3.5) * 0.02, 0.46, 0.03);
    fwGroup.add(m);
    fwMists.push(m);
  }
  fwGroup.add(fwGlass, fwLiquid, fwCollar, fwNeck, fwCap, fwCapRidge, fwLabel);
  parts.floridawater = { cap: fwCap, mists: fwMists };
  placeOnShelf('floridawater', fwGroup, -2.05, 3, 0.96, 0.24);

  // [32] 復古上鍊雙鈴金屬大鬧鐘（雙銅珠腳＋黃銅厚框＋微凸玻璃鏡罩＋弧形提環＋立體指針＋夜光刻度點！）
  const acGroup = new THREE.Group();
  const acPivot = new THREE.Group();
  [-0.125, 0.125].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.072, 16), brassMat);
    foot.position.set(fx, 0.034, 0);
    foot.rotation.z = fx < 0 ? 0.34 : -0.34;
    const tipBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 14), brassMat);
    tipBall.position.set(fx * 1.12, 0.018, 0);
    acPivot.add(foot, tipBall);
  });
  const acBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.195, 0.135, 42),
    new THREE.MeshPhysicalMaterial({ color: '#a81919', metalness: 0.55, roughness: 0.18, clearcoat: 1.0 })
  );
  acBody.rotation.x = Math.PI / 2;
  acBody.position.y = 0.238;
  const acRim = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.016, 16, 42), brassMat);
  acRim.position.set(0, 0.238, 0.068);
  const acBackRim = new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.012, 14, 42), brassMat);
  acBackRim.position.set(0, 0.238, -0.066);
  const acFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.182, 42),
    new THREE.MeshStandardMaterial({
      map: makeMiniTex(320, 320, (ctx) => {
        const g = ctx.createRadialGradient(160, 160, 20, 160, 160, 158);
        g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#ede1c5');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(160, 160, 156, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#332418'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(160, 160, 142, 0, Math.PI * 2); ctx.stroke();
        // 60 分鐘細刻度＋12 顆夜光圓點＋羅馬/阿拉伯數字
        for (let m = 0; m < 60; m++) {
          const a = (m * Math.PI) / 30;
          ctx.strokeStyle = m % 5 === 0 ? '#111' : '#666';
          ctx.lineWidth = m % 5 === 0 ? 4 : 1.8;
          ctx.beginPath();
          ctx.moveTo(160 + Math.cos(a) * 130, 160 + Math.sin(a) * 130);
          ctx.lineTo(160 + Math.cos(a) * (m % 5 === 0 ? 118 : 124), 160 + Math.sin(a) * (m % 5 === 0 ? 118 : 124));
          ctx.stroke();
          if (m % 5 === 0) {
            ctx.fillStyle = '#c8e6c9';
            ctx.beginPath(); ctx.arc(160 + Math.cos(a) * 108, 160 + Math.sin(a) * 108, 5, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.fillStyle = '#141414'; ctx.font = 'bold 28px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let h = 1; h <= 12; h++) {
          const a = (h * Math.PI) / 6 - Math.PI / 2;
          ctx.fillText(String(h), 160 + Math.cos(a) * 86, 160 + Math.sin(a) * 86);
        }
        ctx.fillStyle = '#8b1a1a'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('SEIKO 1968', 160, 108);
        ctx.fillStyle = '#555'; ctx.font = '12px sans-serif'; ctx.fillText('QUARTZ · JAPAN', 160, 214);
      })
    })
  );
  acFace.position.set(0, 0.238, 0.07);
  // 立體微凸玻璃鏡面罩
  const acGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.184, 32, 16, 0, Math.PI * 2, 0, 0.45),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, roughness: 0.03, clearcoat: 1.0 })
  );
  acGlass.rotation.x = Math.PI / 2;
  acGlass.position.set(0, 0.238, -0.09);
  // 立體時分秒針＋黃銅中軸圓帽
  const acHour = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.088, 0.006), darkMat);
  acHour.position.set(0, 0.272, 0.076);
  const acMin = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.125, 0.006), darkMat);
  acMin.position.set(0.044, 0.238, 0.078);
  acMin.rotation.z = -Math.PI / 2;
  const acSecPivot = new THREE.Group();
  acSecPivot.position.set(0, 0.238, 0.081);
  const acSec = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.145, 0.004), new THREE.MeshBasicMaterial({ color: '#d32f2f' }));
  acSec.position.y = 0.048;
  acSecPivot.add(acSec);
  const acCenterPin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 16), brassMat);
  acCenterPin.rotation.x = Math.PI / 2;
  acCenterPin.position.set(0, 0.238, 0.082);
  // 頂部雙金屬大銅鈴＋支架＋彎弧金屬提把
  [-0.132, 0.132].forEach((bx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 10), brassMat);
    post.position.set(bx * 0.72, 0.405, 0);
    post.rotation.z = bx < 0 ? 0.52 : -0.52;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.078, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), brassMat);
    bell.position.set(bx, 0.415, 0);
    bell.rotation.z = bx < 0 ? 0.52 : -0.52;
    acPivot.add(post, bell);
  });
  const handleArch = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.009, 10, 28, Math.PI), chromeMat);
  handleArch.position.set(0, 0.44, 0);
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, 0.41, 0);
  const hammerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.1, 10), chromeMat);
  hammerRod.position.y = 0.05;
  const hammerBall = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 14), brassMat);
  hammerBall.position.y = 0.1;
  hammerPivot.add(hammerRod, hammerBall);
  acPivot.add(acBody, acRim, acBackRim, acFace, acGlass, acHour, acMin, acSecPivot, acCenterPin, handleArch, hammerPivot);
  acGroup.add(acPivot);
  parts.alarmclock = { pivot: acPivot, hammer: hammerPivot, secPivot: acSecPivot };
  placeOnShelf('alarmclock', acGroup, -1.05, 3, 0.96, 0.24);

  // [33] 傳統實木二五珠大算盤（紅木框＋4 枚黃銅包角＋白色計位圓點＋正宗雙錐菱形木珠！）
  const abGroup = new THREE.Group();
  const abBaseStand = new THREE.Mesh(createRoundedBoxGeometry(0.86, 0.032, 0.22, 0.01, 0.004), deepWoodMat);
  abBaseStand.position.set(0, 0.016, 0.02);
  abGroup.add(abBaseStand);

  const abBoard = new THREE.Group();
  abBoard.position.set(0, 0.22, 0.0);
  abBoard.rotation.x = -0.3;

  const abW = 0.82;
  const abH = 0.36;
  const barTop = new THREE.Mesh(createRoundedBoxGeometry(abW, 0.036, 0.056, 0.006, 0.003), deepWoodMat);
  barTop.position.y = abH / 2;
  const barBot = barTop.clone();
  barBot.position.y = -abH / 2;
  const barL = new THREE.Mesh(createRoundedBoxGeometry(0.036, abH + 0.03, 0.056, 0.006, 0.003), deepWoodMat);
  barL.position.x = -abW / 2;
  const barR = barL.clone();
  barR.position.x = abW / 2;
  // 四個角落黃銅包角加固片
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.062), brassMat);
    corner.position.set(sx * (abW / 2 - 0.01), sy * (abH / 2 - 0.01), 0);
    abBoard.add(corner);
  });
  const barBeam = new THREE.Mesh(new THREE.BoxGeometry(abW - 0.04, 0.028, 0.05), deepWoodMat);
  barBeam.position.y = 0.045;
  abBoard.add(barTop, barBot, barL, barR, barBeam);

  // 經典「雙錐形算珠」Lathe 幾何（銳利菱形腰稜比橢球真實十倍！）
  const beadProfile = [
    new THREE.Vector2(0.007, -0.017),
    new THREE.Vector2(0.026, -0.012),
    new THREE.Vector2(0.034, 0.0),
    new THREE.Vector2(0.026, 0.012),
    new THREE.Vector2(0.007, 0.017)
  ];
  const beadGeo = new THREE.LatheGeometry(beadProfile, 24);
  const beadMat = new THREE.MeshPhysicalMaterial({ color: '#9c4b18', roughness: 0.2, clearcoat: 0.88 });
  const dotMat = new THREE.MeshBasicMaterial({ color: '#fff8e1' });

  const abColumns = [];
  for (let col = 0; col < 7; col++) {
    const cx = -0.3 + col * 0.1;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, abH - 0.02, 10), brassMat);
    rod.position.set(cx, 0, 0);
    abBoard.add(rod);

    // 經典白色計位點（第 2、5 欄）
    if (col === 1 || col === 4) {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0075, 12), dotMat);
      dot.position.set(cx, 0.045, 0.026);
      abBoard.add(dot);
    }

    const colHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, abH - 0.04, 0.06),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    colHit.position.set(cx, 0, 0.01);
    colHit.userData.subAction = `abacus_${col}`;
    abBoard.add(colHit);

    const upperBead = new THREE.Mesh(beadGeo, beadMat);
    upperBead.position.set(cx, 0.13, 0);
    upperBead.userData.subAction = `abacus_${col}`;
    abBoard.add(upperBead);

    const lowerBeads = [];
    for (let b = 0; b < 4; b++) {
      const lb = new THREE.Mesh(beadGeo, beadMat);
      lb.position.set(cx, -0.145 + b * 0.036, 0);
      lb.userData.subAction = `abacus_${col}`;
      abBoard.add(lb);
      lowerBeads.push(lb);
    }
    abColumns.push({ col, value: 0, upperBead, lowerBeads });
  }
  abGroup.add(abBoard);
  parts.abacus = { columns: abColumns };
  placeOnShelf('abacus', abGroup, 0.04, 3, 1.0, 0.22);

  // [34] 柑仔店紅蓋玻璃足球巧克力罐（透明厚底玻璃罐＋束口螺紋＋止滑條紋紅蓋＋逼真五邊形足球！）
  const cjGroup = new THREE.Group();
  const cjProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.172, 0.025),
    new THREE.Vector2(0.172, 0.3),
    new THREE.Vector2(0.145, 0.345),
    new THREE.Vector2(0.145, 0.365)
  ];
  const cjGlass = new THREE.Mesh(
    new THREE.LatheGeometry(cjProfile, 40),
    new THREE.MeshPhysicalMaterial({
      color: '#ecfbff', transparent: true, opacity: 0.28, roughness: 0.04, clearcoat: 1.0, depthWrite: false
    })
  );
  cjGlass.renderOrder = 3;
  const cjBaseThick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.162, 0.162, 0.024, 36),
    new THREE.MeshPhysicalMaterial({ color: '#c8f0fa', transparent: true, opacity: 0.42, roughness: 0.06 })
  );
  cjBaseThick.position.y = 0.012;
  const cjLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.175, 0.092, 40, 1, true),
    new THREE.MeshStandardMaterial({
      map: makeMiniTex(512, 128, (ctx) => {
        ctx.fillStyle = '#b71c1c'; ctx.fillRect(0, 0, 512, 128);
        ctx.fillStyle = '#fff59d'; ctx.fillRect(0, 10, 512, 108);
        ctx.strokeStyle = '#d32f2f'; ctx.lineWidth = 4; ctx.strokeRect(4, 14, 504, 100);
        ctx.fillStyle = '#b71c1c'; ctx.font = '900 44px "Noto Sans TC", serif'; ctx.textAlign = 'center';
        ctx.fillText('古早味 足球巧克力', 256, 72);
        ctx.fillStyle = '#4e342e'; ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
        ctx.fillText('柑仔店嚴選・1 顆 1 元', 256, 104);
      }),
      roughness: 0.36
    })
  );
  cjLabel.position.y = 0.115;
  cjLabel.rotation.y = Math.PI;
  // 經典紅蓋（加一圈立體直紋防滑側緣）
  const cjCap = new THREE.Group();
  cjCap.position.y = 0.372;
  const cjCapBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.154, 0.158, 0.064, 36),
    new THREE.MeshPhysicalMaterial({ color: '#d32f2f', roughness: 0.2, clearcoat: 0.9 })
  );
  cjCap.add(cjCapBody);
  for (let g = 0; g < 18; g++) {
    const a = (g * Math.PI * 2) / 18;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.056, 0.01), new THREE.MeshStandardMaterial({ color: '#b71c1c' }));
    rib.position.set(Math.cos(a) * 0.155, 0, Math.sin(a) * 0.155);
    rib.rotation.y = -a;
    cjCap.add(rib);
  }

  // 更逼真的黑白六角/五角足球巧克力鋁箔貼圖
  const soccerTex = makeMiniTex(256, 128, (ctx) => {
    ctx.fillStyle = '#f5f5f5'; ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#9e9e9e'; ctx.lineWidth = 2;
    ctx.fillStyle = '#141414';
    const centers = [[24, 24], [88, 24], [152, 24], [216, 24], [56, 68], [120, 68], [184, 68], [248, 68], [24, 108], [88, 108], [152, 108], [216, 108]];
    centers.forEach(([cx, cy]) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * 14;
        const py = cy + Math.sin(a) * 14;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    });
  });
  const soccerMat = new THREE.MeshPhysicalMaterial({ map: soccerTex, roughness: 0.2, metalness: 0.18, clearcoat: 0.85 });
  const candies = [];
  for (let i = 0; i < 16; i++) {
    const cd = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), soccerMat);
    const ang = i * 1.45;
    const rad = i < 4 ? 0.038 : 0.095;
    cd.position.set(Math.cos(ang) * rad, 0.048 + Math.floor(i / 5) * 0.068, Math.sin(ang) * rad);
    cd.rotation.set(i * 0.7, i * 1.1, 0);
    cjGroup.add(cd);
    candies.push(cd);
  }
  cjGroup.add(cjBaseThick, cjGlass, cjLabel, cjCap);
  parts.candyjar = { cap: cjCap, heroCandy: candies[candies.length - 1] };
  placeOnShelf('candyjar', cjGroup, 1.12, 3, 0.96, 0.22);

  // [35] 經典鐵殼手搖削鉛筆機（圓拱金屬頂殼＋雙翼銀色彈簧拉夾＋木頭削尖六角黃鉛筆＋煙燻集屑盒圓拉把！）
  const hsGroup = new THREE.Group();
  const hsRedMat = new THREE.MeshPhysicalMaterial({ color: '#b71c1c', metalness: 0.45, roughness: 0.22, clearcoat: 0.9 });
  const hsBase = new THREE.Mesh(createRoundedBoxGeometry(0.28, 0.24, 0.28, 0.03, 0.01), hsRedMat);
  hsBase.position.y = 0.12;
  const hsTopArch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 28, 1, false, 0, Math.PI), hsRedMat);
  hsTopArch.rotation.z = Math.PI / 2;
  hsTopArch.rotation.y = Math.PI / 2;
  hsTopArch.position.y = 0.24;
  // 煙燻透明塑膠集屑盒＋銀色拉鈕
  const hsDrawer = new THREE.Mesh(
    createRoundedBoxGeometry(0.24, 0.115, 0.24, 0.016, 0.005),
    new THREE.MeshPhysicalMaterial({ color: '#cfdbe6', transparent: true, opacity: 0.7, roughness: 0.18 })
  );
  hsDrawer.position.set(0, 0.068, 0.035);
  const hsKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 16), chromeMat);
  hsKnob.rotation.x = Math.PI / 2;
  hsKnob.position.set(0, 0, 0.125);
  hsDrawer.add(hsKnob);
  // 前置銀色雙翼彈簧夾頭座
  const hsFacePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.04, 24), chromeMat);
  hsFacePlate.rotation.x = Math.PI / 2;
  hsFacePlate.position.set(0, 0.24, 0.155);
  [-0.055, 0.055].forEach((ex) => {
    const ear = new THREE.Mesh(createRoundedBoxGeometry(0.026, 0.075, 0.055, 0.006, 0.003), silverMat);
    ear.position.set(ex, 0.24, 0.165);
    hsGroup.add(ear);
  });
  // 插在裡頭、帶削尖木頭圓錐＋石墨筆芯與綠色小橡皮擦的黃色六角鉛筆！
  const hsPencilGroup = new THREE.Group();
  hsPencilGroup.position.set(0, 0.24, 0.26);
  const pShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6),
    new THREE.MeshStandardMaterial({ color: '#f5b800', roughness: 0.36, flatShading: true })
  );
  pShaft.rotation.x = Math.PI / 2;
  const pFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.024, 16), brassMat);
  pFerrule.rotation.x = Math.PI / 2;
  pFerrule.position.z = 0.118;
  const pEraser = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.024, 16), new THREE.MeshStandardMaterial({ color: '#f48fb1', roughness: 0.7 }));
  pEraser.rotation.x = Math.PI / 2;
  pEraser.position.z = 0.138;
  hsPencilGroup.add(pShaft, pFerrule, pEraser);
  // 側面彎曲金屬搖柄＋紅黑圓鼓握頭
  const hsCrank = new THREE.Group();
  hsCrank.position.set(0.148, 0.22, -0.02);
  const crankArm = new THREE.Mesh(createRoundedBoxGeometry(0.018, 0.16, 0.026, 0.005, 0.002), chromeMat);
  crankArm.position.y = 0.072;
  const crankKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.068, 18), darkMat);
  crankKnob.rotation.z = Math.PI / 2;
  crankKnob.position.set(0.042, 0.14, 0);
  hsCrank.add(crankArm, crankKnob);
  hsGroup.add(hsBase, hsTopArch, hsDrawer, hsFacePlate, hsPencilGroup, hsCrank);
  parts.handsharpener = { crank: hsCrank, drawer: hsDrawer, pencil: hsPencilGroup };
  placeOnShelf('handsharpener', hsGroup, 2.05, 3, 0.96, 0.2);

  // =========================================================================
  // 第 3 層（y=1.676）：5、6、7 年級童玩與攝影
  // =========================================================================

  // [36] 彩繪鐵皮發條跳跳青蛙（蝴蝶結發條＋折疊金屬後腿＋立體張嘴紅舌＋彩繪馬口鐵斑紋！）
  const frogGroup = new THREE.Group();
  const frogBody = new THREE.Group();
  const fShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 26, 18),
    new THREE.MeshPhysicalMaterial({
      map: makeMiniTex(256, 256, (ctx) => {
        ctx.fillStyle = '#258e3c'; ctx.fillRect(0, 0, 256, 256);
        // 腹部米黃底＋經典紅黃彩印鐵皮圓點
        ctx.fillStyle = '#fff59d';
        ctx.beginPath(); ctx.ellipse(128, 195, 95, 45, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffca28';
        [[60, 80], [128, 60], [196, 80], [82, 128], [174, 128]].forEach(([x, y]) => {
          ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#d32f2f'; ctx.lineWidth = 3; ctx.stroke();
        });
      }),
      metalness: 0.45, roughness: 0.2, clearcoat: 0.95
    })
  );
  fShell.scale.set(1.08, 0.62, 1.3);
  fShell.position.y = 0.1;
  // 微笑紅嘴唇線
  const fMouth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.014, 0.03), new THREE.MeshStandardMaterial({ color: '#c62828' }));
  fMouth.position.set(0, 0.085, 0.16);
  // 鼓鼓大眼睛
  [-0.06, 0.06].forEach((ex) => {
    const eyeBase = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshStandardMaterial({ color: '#258e3c', metalness: 0.35 }));
    eyeBase.position.set(ex, 0.168, 0.095);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 14), new THREE.MeshBasicMaterial({ color: '#fff' }));
    eye.position.set(ex, 0.17, 0.114);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 12), darkMat);
    pupil.position.set(ex, 0.174, 0.14);
    frogBody.add(eyeBase, eye, pupil);
  });
  // 左右兩支 Z 字金屬跳躍後腿與鴨蹼腳掌！
  [-1, 1].forEach((side) => {
    const thigh = new THREE.Mesh(createRoundedBoxGeometry(0.035, 0.09, 0.065, 0.01, 0.004), new THREE.MeshStandardMaterial({ color: '#1b7a32', metalness: 0.45 }));
    thigh.position.set(side * 0.145, 0.068, -0.04);
    thigh.rotation.x = 0.4;
    const foot = new THREE.Mesh(createRoundedBoxGeometry(0.065, 0.014, 0.11, 0.006, 0.003), new THREE.MeshStandardMaterial({ color: '#258e3c', metalness: 0.4 }));
    foot.position.set(side * 0.155, 0.014, 0.02);
    const frontLeg = new THREE.Mesh(createRoundedBoxGeometry(0.028, 0.075, 0.032, 0.006, 0.002), chromeMat);
    frontLeg.position.set(side * 0.1, 0.045, 0.1);
    frogBody.add(thigh, foot, frontLeg);
  });
  // 經典「蝴蝶結形狀」金屬發條鑰匙
  const frogKey = new THREE.Group();
  frogKey.position.set(0.165, 0.11, -0.02);
  const kShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.055, 10), chromeMat);
  kShaft.rotation.z = Math.PI / 2;
  const kLoopL = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 18), chromeMat);
  kLoopL.position.set(0.032, 0.02, 0);
  const kLoopR = kLoopL.clone();
  kLoopR.position.set(0.032, -0.02, 0);
  frogKey.add(kShaft, kLoopL, kLoopR);
  frogBody.add(fShell, fMouth, frogKey);
  frogGroup.add(frogBody);
  parts.windupfrog = { body: frogBody, key: frogKey };
  placeOnShelf('windupfrog', frogGroup, -2.05, 2, 0.9, 0.12);

  // [37] 復古銀黑底片單眼相機 (SLR)（荔枝紋黑蒙皮＋拉絲銀上下蓋＋熱靴＋雙轉盤＋多層鍍膜鏡頭＋底片尾舌！）
  const fcGroup = new THREE.Group();
  const camBody = new THREE.Mesh(createRoundedBoxGeometry(0.46, 0.22, 0.175, 0.022, 0.006), leatherMat);
  camBody.position.y = 0.12;
  const camBotPlate = new THREE.Mesh(createRoundedBoxGeometry(0.464, 0.024, 0.18, 0.015, 0.005), silverMat);
  camBotPlate.position.y = 0.014;
  const camTop = new THREE.Mesh(createRoundedBoxGeometry(0.464, 0.068, 0.18, 0.018, 0.006), silverMat);
  camTop.position.y = 0.26;
  // 階梯五稜鏡軍艦部＋金屬熱靴插座
  const camPrism = new THREE.Mesh(createRoundedBoxGeometry(0.16, 0.088, 0.145, 0.015, 0.005), silverMat);
  camPrism.position.set(0, 0.33, 0);
  const hotShoe = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.014, 0.075), chromeMat);
  hotShoe.position.set(0, 0.38, 0);
  // 頂部過片桿＋快門轉盤＋回片搖桿
  const camDialR = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.028, 22), darkMat);
  camDialR.position.set(-0.155, 0.305, 0.01);
  const camShutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.028, 16), chromeMat);
  camShutterBtn.position.set(-0.155, 0.325, 0.01);
  const camRewind = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.034, 22), chromeMat);
  camRewind.position.set(0.155, 0.305, 0.01);
  // 三層階梯金屬對焦鏡頭＋藍紫鍍膜鏡片＋小紅點
  const camMount = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.122, 0.04, 36), chromeMat);
  camMount.rotation.x = Math.PI / 2;
  camMount.position.set(0, 0.145, 0.105);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.112, 0.145, 36), darkMat);
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0, 0.145, 0.165);
  const camRing = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.008, 12, 36), chromeMat);
  camRing.position.set(0, 0.145, 0.22);
  const camGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.088, 32),
    new THREE.MeshPhysicalMaterial({ color: '#102854', roughness: 0.02, metalness: 0.35, iridescence: 0.9, clearcoat: 1.0 })
  );
  camGlass.position.set(0, 0.145, 0.24);
  const camFlash = new THREE.Mesh(new THREE.PlaneGeometry(0.095, 0.05), new THREE.MeshBasicMaterial({ color: '#d8e2ec' }));
  camFlash.position.set(0.155, 0.26, 0.092);
  const camFlashLight = new THREE.PointLight('#ffffff', 0, 5);
  camFlashLight.position.set(0.155, 0.28, 0.25);
  // 黃色 135 底片捲（加頂部金屬轉軸＋伸出的棕紅帶齒孔底片尾巴！）
  const filmRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.135, 24),
    new THREE.MeshStandardMaterial({
      map: makeMiniTex(256, 128, (ctx) => {
        ctx.fillStyle = '#ffc107'; ctx.fillRect(0, 0, 256, 128);
        ctx.fillStyle = '#111'; ctx.fillRect(0, 0, 256, 20); ctx.fillRect(0, 108, 256, 20);
        ctx.fillStyle = '#c62828'; ctx.font = '900 32px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('COLOR 400 · 36', 128, 76);
      })
    })
  );
  filmRoll.position.set(0.35, 0.068, 0.04);
  const filmSpool = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.165, 16), darkMat);
  filmSpool.position.set(0.35, 0.082, 0.04);
  const filmTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.005), new THREE.MeshStandardMaterial({ color: '#4a2c16', roughness: 0.35, side: THREE.DoubleSide }));
  filmTail.position.set(0.41, 0.06, 0.06);
  filmTail.rotation.y = 0.28;
  fcGroup.add(camBody, camBotPlate, camTop, camPrism, hotShoe, camDialR, camShutterBtn, camRewind, camMount, camLens, camRing, camGlass, camFlash, camFlashLight, filmRoll, filmSpool, filmTail);
  parts.filmcamera = { flashMat: camFlash.material, flashLight: camFlashLight, shutterBtn: camShutterBtn };
  placeOnShelf('filmcamera', fcGroup, -1.05, 2, 0.96, 0.2);

  // [38] 復古彩虹條拍立得相機 Polaroid OneStep（階梯出片槽＋遮光簾＋取景框＋測光電眼＋5 色亮面彩虹！）
  const polGroup = new THREE.Group();
  const polWhiteMat = new THREE.MeshPhysicalMaterial({ color: '#f3efe5', roughness: 0.24, clearcoat: 0.8 });
  const polBase = new THREE.Mesh(createRoundedBoxGeometry(0.42, 0.145, 0.42, 0.028, 0.01), darkMat);
  polBase.position.y = 0.072;
  const polTop = new THREE.Mesh(createRoundedBoxGeometry(0.4, 0.21, 0.33, 0.03, 0.01), polWhiteMat);
  polTop.position.set(0, 0.235, -0.025);
  // 前斜吐片黑色防塵遮光槽
  const polSlot = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.024, 0.04), new THREE.MeshBasicMaterial({ color: '#050507' }));
  polSlot.position.set(0, 0.062, 0.205);
  // 經典 5 色立體直彩虹條紋（貫穿正面到槽口！）
  ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5'].forEach((c, i) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.2, 0.01), new THREE.MeshPhysicalMaterial({ color: c, clearcoat: 0.9 }));
    st.position.set(-0.034 + i * 0.017, 0.17, 0.145);
    polGroup.add(st);
  });
  // 大圓環鏡頭＋右上取景窗＋右下測光電眼＋醒目紅色大快門
  const pLensBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.075, 32), darkMat);
  pLensBezel.rotation.x = Math.PI / 2;
  pLensBezel.position.set(0, 0.245, 0.168);
  const pLensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.058, 28), new THREE.MeshPhysicalMaterial({ color: '#0e1d36', roughness: 0.04, clearcoat: 1.0 }));
  pLensGlass.position.set(0, 0.245, 0.207);
  const pViewfinder = new THREE.Mesh(createRoundedBoxGeometry(0.075, 0.065, 0.03, 0.008, 0.003), darkMat);
  pViewfinder.position.set(-0.128, 0.285, 0.145);
  const pRedBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.032, 22), new THREE.MeshPhysicalMaterial({ color: '#e53935', clearcoat: 0.9 }));
  pRedBtn.rotation.x = Math.PI / 2;
  pRedBtn.position.set(0.145, 0.195, 0.155);

  const polDyn = makeDynamicCanvas(256, 300);
  const polPhotoScenes = [
    { title: '1994 畢業旅行紀念', sky: '#ff8a65', sea: '#3949ab', sun: '#fff59d' },
    { title: '1996 淡水暮色夕陽', sky: '#e65100', sea: '#283593', sun: '#ffd54f' },
    { title: '1992 國小校慶大隊接力', sky: '#4fc3f7', sea: '#66bb6a', sun: '#ffffff' },
    { title: '1998 巷口柑仔店合照', sky: '#ab47bc', sea: '#ff7043', sun: '#ffe082' }
  ];
  function drawPolaroidPhoto(sceneIdx, developAlpha) {
    const ctx = polDyn.ctx;
    const sc = polPhotoScenes[sceneIdx % polPhotoScenes.length];
    ctx.fillStyle = '#faf8f2'; ctx.fillRect(0, 0, 256, 300);
    const g = ctx.createLinearGradient(0, 20, 0, 224);
    g.addColorStop(0, sc.sky); g.addColorStop(1, sc.sea);
    ctx.fillStyle = g; ctx.fillRect(20, 20, 216, 204);
    ctx.fillStyle = sc.sun; ctx.beginPath(); ctx.arc(128, 114, 38, 0, Math.PI * 2); ctx.fill();
    if (developAlpha < 1) {
      ctx.fillStyle = `rgba(18, 22, 28, ${Math.max(0, 1 - developAlpha)})`;
      ctx.fillRect(20, 20, 216, 204);
    }
    ctx.fillStyle = '#2b2b2b'; ctx.font = 'bold 19px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(sc.title, 128, 268);
    polDyn.tex.needsUpdate = true;
  }
  drawPolaroidPhoto(0, 1);

  const polPhoto = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.008, 0.32),
    new THREE.MeshStandardMaterial({ map: polDyn.tex, roughness: 0.22 })
  );
  polPhoto.position.set(0, 0.056, 0.05);
  polGroup.add(polBase, polTop, polSlot, pLensBezel, pLensGlass, pViewfinder, pRedBtn, polPhoto);
  parts.polaroid = { photo: polPhoto, btn: pRedBtn, drawPhoto: drawPolaroidPhoto };
  placeOnShelf('polaroid', polGroup, 0.02, 2, 1.02, 0.18);

  // [39] 租書店塑膠書套漫畫單行本（精緻紙頁邊線＋書脊＋紅章＋網點漫畫內頁！）
  const cbGroup = new THREE.Group();
  const cbDyn = makeDynamicCanvas(256, 360);
  const cbSpreadData = [
    ['龜派氣功！！', '戰鬥力超過一萬！', '下回待續...'],
    ['教練，我想打球！', '現在放棄的話', '比賽就結束了！'],
    ['真相只有一個！', '兇手就在我們之中', '租書店內閱5元']
  ];
  function drawComicPage(pageIdx) {
    const ctx = cbDyn.ctx;
    const p = cbSpreadData[pageIdx % cbSpreadData.length];
    ctx.fillStyle = '#f6f0de'; ctx.fillRect(0, 0, 256, 360);
    // 放射狀熱血速度線
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI * 2) / 18;
      ctx.beginPath(); ctx.moveTo(128, 88); ctx.lineTo(128 + Math.cos(a) * 140, 88 + Math.sin(a) * 90); ctx.stroke();
    }
    ctx.strokeStyle = '#111'; ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, 228, 150); ctx.strokeRect(14, 178, 108, 168); ctx.strokeRect(134, 178, 108, 168);
    ctx.fillStyle = '#111'; ctx.font = '900 30px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(p[0], 128, 98);
    ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
    ctx.fillText(p[1], 68, 265); ctx.fillText(p[2], 188, 265);
    cbDyn.tex.needsUpdate = true;
  }
  drawComicPage(0);

  const pageEdgeTex = makeMiniTex(64, 64, (ctx) => {
    ctx.fillStyle = '#efe6cf'; ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#d8ccb0';
    for (let y = 0; y < 64; y += 4) ctx.fillRect(0, y, 64, 1.5);
  });
  const cbPages = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.068, 0.46),
    [
      new THREE.MeshStandardMaterial({ map: pageEdgeTex, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: '#c62828', roughness: 0.45 }), // 書背紅底
      new THREE.MeshStandardMaterial({ map: cbDyn.tex, roughness: 0.72 }),
      new THREE.MeshStandardMaterial({ color: '#ff6f00', roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ map: pageEdgeTex, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ map: pageEdgeTex, roughness: 0.85 })
    ]
  );
  cbPages.position.y = 0.036;
  const cbCoverPivot = new THREE.Group();
  cbCoverPivot.position.set(-0.17, 0.072, 0);
  const cbCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.352, 0.012, 0.472),
    new THREE.MeshPhysicalMaterial({
      map: makeMiniTex(320, 440, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 320, 440);
        g.addColorStop(0, '#ff8f00'); g.addColorStop(1, '#e65100');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 440);
        ctx.fillStyle = '#fff59d'; ctx.fillRect(16, 20, 288, 92);
        ctx.strokeStyle = '#c62828'; ctx.lineWidth = 6; ctx.strokeRect(16, 20, 288, 92);
        ctx.fillStyle = '#c62828'; ctx.font = '900 44px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('七龍珠 VOL.18', 160, 82);
        // 租書店紅色圓章
        ctx.strokeStyle = 'rgba(200,20,20,0.88)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(236, 224, 52, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(200,20,20,0.88)'; ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
        ctx.fillText('巷口租書', 236, 218); ctx.fillText('內閱 5 元', 236, 246);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
        ctx.fillText('塑膠書套・限借 3 日', 160, 398);
      }),
      clearcoat: 1.0, roughness: 0.12
    })
  );
  cbCover.position.x = 0.176;
  cbCoverPivot.add(cbCover);
  cbGroup.add(cbPages, cbCoverPivot);
  parts.comicbook = { coverPivot: cbCoverPivot, drawPage: drawComicPage };
  placeOnShelf('comicbook', cbGroup, 1.08, 2, 0.98, 0.14);

  // [40] 紅白機酒紅經典 1P 手把（精印拉絲金邊面板＋NINTENDO/SELECT/START/A/B＋頂部訊號線！）
  const padGroup = new THREE.Group();
  padGroup.add(createAcrylicStand(0.42, 0.14, 0.18));
  const padHolder = new THREE.Group();
  padHolder.position.set(0, 0.12, 0.01);
  padHolder.rotation.x = 0.92;
  const padBody = new THREE.Mesh(createRoundedBoxGeometry(0.56, 0.072, 0.24, 0.02, 0.008), new THREE.MeshStandardMaterial({ color: '#ece6d6', roughness: 0.36 }));
  const padFaceTex = makeMiniTex(512, 200, (ctx) => {
    ctx.fillStyle = '#7a1622'; ctx.fillRect(0, 0, 512, 200);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 496, 184);
    ctx.fillStyle = '#d4af37'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Nintendo', 256, 48);
    ctx.fillStyle = '#111'; ctx.fillRect(190, 108, 132, 54);
    ctx.fillStyle = '#d4af37'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('SELECT   START', 256, 98);
    ctx.fillStyle = '#ece6d6'; ctx.font = '900 20px sans-serif';
    ctx.fillText('B', 368, 174); ctx.fillText('A', 440, 174);
  });
  const padTop = new THREE.Mesh(createRoundedBoxGeometry(0.51, 0.01, 0.195, 0.015, 0.004), new THREE.MeshStandardMaterial({ map: padFaceTex, roughness: 0.28, metalness: 0.42 }));
  padTop.position.y = 0.04;
  const pCrossH = new THREE.Mesh(createRoundedBoxGeometry(0.115, 0.024, 0.036, 0.004, 0.002), darkMat);
  pCrossH.position.set(-0.16, 0.052, 0.008);
  const pCrossV = new THREE.Mesh(createRoundedBoxGeometry(0.036, 0.024, 0.115, 0.004, 0.002), darkMat);
  pCrossV.position.set(-0.16, 0.052, 0.008);
  // SELECT / START 橡膠斜邊長鍵
  [-0.034, 0.034].forEach((sx) => {
    const sb = new THREE.Mesh(createRoundedBoxGeometry(0.048, 0.016, 0.022, 0.008, 0.003), new THREE.MeshStandardMaterial({ color: '#2b2d32', roughness: 0.7 }));
    sb.position.set(sx, 0.05, 0.03);
    padHolder.add(sb);
  });
  const padA = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 22), darkMat);
  padA.position.set(0.18, 0.052, 0.022);
  const padB = padA.clone();
  padB.position.set(0.1, 0.052, 0.022);
  // 頂端引出一小段黑色手把訊號線
  const padCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 10), darkMat);
  padCord.rotation.x = Math.PI / 2;
  padCord.position.set(0, 0.01, -0.155);
  padHolder.add(padBody, padTop, pCrossH, pCrossV, padA, padB, padCord);
  padGroup.add(padHolder);
  parts.fcgamepad = { btnA: padA, btnB: padB };
  placeOnShelf('fcgamepad', padGroup, 2.05, 2, 0.94, 0.15);

  // =========================================================================
  // 第 2 層（y=1.016）：7、8 年級文具與經典桌遊電玩
  // =========================================================================

  // [41] 6 色自動彈跳多色原子筆（雙耳透明展示座＋6 根清晰彩色內芯管＋鍍鉻筆夾與按壓環！）
  const penGroup = new THREE.Group();
  // 兩個小透明臥式卡座，穩託原子筆不滾動
  [-0.14, 0.14].forEach((rx) => {
    const rest = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.05, 0.09), new THREE.MeshPhysicalMaterial({ color: '#e6f3ff', transparent: true, opacity: 0.45 }));
    rest.position.set(rx, 0.025, 0);
    penGroup.add(rest);
  });
  const penBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.52, 24),
    new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.34, roughness: 0.05, clearcoat: 1.0, depthWrite: false })
  );
  penBarrel.rotation.z = Math.PI / 2;
  penBarrel.position.y = 0.072;
  penBarrel.renderOrder = 2;
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 22), chromeMat);
  penTip.rotation.z = Math.PI / 2;
  penTip.position.set(-0.305, 0.072, 0);
  const penNib = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.005, 0.045, 10), new THREE.MeshBasicMaterial({ color: '#e53935' }));
  penNib.rotation.z = Math.PI / 2;
  penNib.position.set(-0.365, 0.072, 0);
  const penClip = new THREE.Mesh(createRoundedBoxGeometry(0.18, 0.014, 0.022, 0.004, 0.002), chromeMat);
  penClip.position.set(0.15, 0.12, 0);
  const penSliders = [];
  ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#212121'].forEach((c, i) => {
    const a = (i * Math.PI * 2) / 6;
    // 管內看得見的彩色墨水管
    const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), new THREE.MeshStandardMaterial({ color: c }));
    ink.rotation.z = Math.PI / 2;
    ink.position.set(-0.04, 0.072 + Math.sin(a) * 0.02, Math.cos(a) * 0.02);
    penGroup.add(ink);
    const sl = new THREE.Mesh(createRoundedBoxGeometry(0.088, 0.022, 0.022, 0.005, 0.003), new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 }));
    sl.position.set(0.19, 0.072 + Math.sin(a) * 0.048, Math.cos(a) * 0.048);
    penGroup.add(sl);
    penSliders.push({ mesh: sl, baseX: 0.19, color: c });
  });
  penGroup.add(penBarrel, penTip, penNib, penClip);
  parts.multicolorpen = { sliders: penSliders, nibMat: penNib.material };
  placeOnShelf('multicolorpen', penGroup, -2.05, 1, 0.88, 0.08);

  // [42] 經典搖搖藍白立可白（流線扁瓶肩部收束＋防漏筆夾白蓋＋金屬針嘴！）
  const corGroup = new THREE.Group();
  const corPivot = new THREE.Group();
  const corBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.155, 0.28, 0.08, 0.036, 0.014),
    new THREE.MeshPhysicalMaterial({
      map: makeMiniTex(256, 384, (ctx) => {
        ctx.fillStyle = '#0d47a1'; ctx.fillRect(0, 0, 256, 384);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(16, 36, 224, 86);
        ctx.fillStyle = '#c62828'; ctx.font = '900 42px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('立可白', 128, 94);
        ctx.fillStyle = '#90caf9'; ctx.fillRect(16, 150, 224, 6);
        ctx.fillStyle = '#e3f2fd'; ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
        ctx.fillText('細針頭・超快乾', 128, 222); ctx.fillText('使用前請上下猛搖', 128, 260);
      }),
      roughness: 0.25, clearcoat: 0.65
    })
  );
  corBody.position.y = 0.14;
  const corShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.045, 24), new THREE.MeshStandardMaterial({ color: '#0d47a1', roughness: 0.3 }));
  corShoulder.position.y = 0.3;
  const corNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 0.075, 14), chromeMat);
  corNeedle.position.y = 0.345;
  const corCap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.11, 24), new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.2, clearcoat: 0.85 }));
  corCap.position.y = 0.36;
  const corClip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.078, 0.02), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }));
  corClip.position.set(0.046, 0.005, 0);
  corCap.add(corClip);
  corPivot.add(corBody, corShoulder, corNeedle, corCap);
  corGroup.add(corPivot);
  parts.correction = { pivot: corPivot, cap: corCap };
  placeOnShelf('correction', corGroup, -1.15, 1, 0.92, 0.2);

  // [43] Sony PlayStation (PS1) 灰白主機（完整雙記憶卡槽＋雙手把插孔＋兩側散熱柵＋四色 PlayStation 蓋印！）
  const psGroup = new THREE.Group();
  const psGray = new THREE.MeshStandardMaterial({ color: '#c4c7cc', roughness: 0.4, bumpMap: grainBump, bumpScale: 0.002 });
  const psBody = new THREE.Mesh(createRoundedBoxGeometry(0.76, 0.128, 0.55, 0.032, 0.01), psGray);
  psBody.position.y = 0.064;
  // 正面兩個記憶卡插槽＋兩個 9 孔手把插孔
  [-0.19, 0.19].forEach((px) => {
    const memSlot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.02), darkMat);
    memSlot.position.set(px, 0.095, 0.275);
    const padSlot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.038, 0.022), darkMat);
    padSlot.position.set(px, 0.052, 0.275);
    psGroup.add(memSlot, padSlot);
  });
  // 兩側斜向散熱柵紋
  for (let i = 0; i < 6; i++) {
    [-0.378, 0.378].forEach((sx) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.06, 0.016), new THREE.MeshBasicMaterial({ color: '#5b5f66' }));
      vent.position.set(sx, 0.072, -0.14 + i * 0.048);
      psGroup.add(vent);
    });
  }
  const psWell = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.01, 36), darkMat);
  psWell.position.set(0, 0.132, 0);
  const psDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, 0.008, 36),
    new THREE.MeshPhysicalMaterial({ color: '#141222', metalness: 0.82, roughness: 0.08, iridescence: 0.9, clearcoat: 1.0 })
  );
  psDisc.position.set(0, 0.138, 0);
  // 圓蓋印上經典 PlayStation 標誌與刻痕
  const psLidTex = makeMiniTex(256, 256, (ctx) => {
    ctx.fillStyle = '#c4c7cc'; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d32f2f'; ctx.font = '900 72px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('P', 106, 146);
    ctx.fillStyle = '#1565c0'; ctx.font = 'italic 900 48px sans-serif'; ctx.fillText('S', 148, 154);
    ctx.fillStyle = '#222'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('PlayStation', 128, 198);
  });
  const psLidPivot = new THREE.Group();
  psLidPivot.position.set(0, 0.142, -0.21);
  const psLid = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.018, 36), [psGray, new THREE.MeshStandardMaterial({ map: psLidTex, roughness: 0.36 }), psGray]);
  psLid.position.set(0, 0.008, 0.21);
  psLidPivot.add(psLid);
  const psPower = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.024, 22), new THREE.MeshStandardMaterial({ color: '#9aa0a8' }));
  psPower.position.set(-0.26, 0.14, 0.15);
  psPower.userData.subAction = 'ps1_power';
  const psOpen = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.024, 22), new THREE.MeshStandardMaterial({ color: '#9aa0a8' }));
  psOpen.position.set(0.26, 0.14, 0.15);
  psOpen.userData.subAction = 'ps1_open';
  const psLedMat = new THREE.MeshBasicMaterial({ color: '#1a3822' });
  const psLed = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), psLedMat);
  psLed.position.set(-0.26, 0.142, 0.06);
  psGroup.add(psBody, psWell, psDisc, psLidPivot, psPower, psOpen, psLed);
  parts.ps1 = { lidPivot: psLidPivot, ledMat: psLedMat, disc: psDisc, btnPower: psPower, btnOpen: psOpen };
  placeOnShelf('ps1', psGroup, -0.05, 1, 1.1, 0.16);

  // [44] 臺灣經典大富翁（精緻環臺彩格棋盤＋迷你紅綠房屋旅館＋機會命運牌疊＋凹點雙骰＋紅棋子！）
  const monoGroup = new THREE.Group();
  const monoBox = new THREE.Mesh(
    createRoundedBoxGeometry(0.74, 0.075, 0.54, 0.02, 0.006),
    new THREE.MeshStandardMaterial({
      map: makeMiniTex(512, 384, (ctx) => {
        ctx.fillStyle = '#c62828'; ctx.fillRect(0, 0, 512, 384);
        ctx.fillStyle = '#fff9d6'; ctx.fillRect(14, 14, 484, 356);
        const cols = ['#ef5350', '#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da'];
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = cols[i]; ctx.fillRect(18 + i * 79, 18, 76, 46); ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.strokeRect(18 + i * 79, 18, 76, 46);
          ctx.fillStyle = cols[(i + 3) % 6]; ctx.fillRect(18 + i * 79, 320, 76, 46); ctx.strokeRect(18 + i * 79, 320, 76, 46);
        }
        ctx.fillStyle = '#b71c1c'; ctx.font = '900 58px "Noto Sans TC", serif'; ctx.textAlign = 'center';
        ctx.fillText('臺灣大富翁', 256, 178);
        ctx.fillStyle = '#1565c0'; ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
        ctx.fillText('起點 ・ 忠孝東路 ・ 機會 ・ 命運', 256, 232);
      })
    })
  );
  monoBox.position.y = 0.038;
  // 兩疊迷你「機會 / 命運」卡片與幾棟紅綠小房屋！
  const cardChance = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.072), new THREE.MeshStandardMaterial({ color: '#ff9800' }));
  cardChance.position.set(-0.19, 0.086, -0.05);
  cardChance.rotation.y = 0.25;
  const cardFate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.072), new THREE.MeshStandardMaterial({ color: '#f06292' }));
  cardFate.position.set(0.19, 0.086, 0.05);
  cardFate.rotation.y = -0.22;
  [-0.22, -0.11, 0.14].forEach((hx, i) => {
    const house = new THREE.Mesh(createRoundedBoxGeometry(0.044, 0.038, 0.036, 0.005, 0.002), new THREE.MeshStandardMaterial({ color: i === 2 ? '#e53935' : '#43a047' }));
    house.position.set(hx, 0.095, -0.21);
    monoGroup.add(house);
  });
  const diceTex = makeMiniTex(128, 128, (ctx) => {
    ctx.fillStyle = '#fafafa'; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#d4d4d4'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = '#d32f2f';
    [[36, 36], [92, 36], [64, 64], [36, 92], [92, 92]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    });
  });
  const diceMat = new THREE.MeshPhysicalMaterial({ map: diceTex, roughness: 0.15, clearcoat: 0.95 });
  const die1 = new THREE.Mesh(createRoundedBoxGeometry(0.082, 0.082, 0.082, 0.014, 0.005), diceMat);
  die1.position.set(-0.075, 0.118, 0.04);
  const die2 = die1.clone();
  die2.position.set(0.075, 0.118, -0.04);
  const pawn = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.095, 18), new THREE.MeshPhysicalMaterial({ color: '#e53935', roughness: 0.18, clearcoat: 0.95 }));
  pawn.position.set(-0.26, 0.125, 0.18);
  monoGroup.add(monoBox, cardChance, cardFate, die1, die2, pawn);
  parts.monopoly = { die1, die2, pawn };
  placeOnShelf('monopoly', monoGroup, 1.05, 1, 1.08, 0.15);

  // [45] 無敵／快譯通翻蓋電子辭典（拉絲銀貝殼＋圓柱轉軸＋立體感鍵盤＋高對比液晶邊框！）
  const edGroup = new THREE.Group();
  const edBase = new THREE.Mesh(createRoundedBoxGeometry(0.56, 0.046, 0.36, 0.022, 0.006), silverMat);
  edBase.position.y = 0.023;
  const edHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 18), darkMat);
  edHinge.rotation.z = Math.PI / 2;
  edHinge.position.set(0, 0.048, -0.17);
  const edKeysPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.49, 0.27),
    new THREE.MeshStandardMaterial({
      map: makeMiniTex(420, 220, (ctx) => {
        ctx.fillStyle = '#262b33'; ctx.fillRect(0, 0, 420, 220);
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 10; c++) {
            ctx.fillStyle = r === 0 ? '#1565c0' : (r === 4 ? '#cfd8dc' : '#f1f5f9');
            ctx.fillRect(10 + c * 40, 12 + r * 40, 32, 30);
            ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 1.5; ctx.strokeRect(10 + c * 40, 12 + r * 40, 32, 30);
          }
        }
      })
    })
  );
  edKeysPlate.rotation.x = -Math.PI / 2;
  edKeysPlate.position.set(0, 0.048, 0.01);

  const edDyn = makeDynamicCanvas(320, 180);
  const edWords = [
    { w: 'Nostalgic [adj.]', tr: '懷舊的；令人思鄉的', note: 'F1:真人發音  F2:例句' },
    { w: 'Taiwan [n.]', tr: '臺灣；美麗寶島福爾摩沙', note: 'F1:真人發音  F2:片語' },
    { w: 'Memory [n.]', tr: '記憶；永恆的青春回憶', note: 'F1:真人發音  F2:測驗' },
    { w: '★ 內建小遊戲 ★', tr: '【黑白棋對戰中！】', note: '老師來了快蓋上！(Esc)' }
  ];
  function drawEdict(idx) {
    const ctx = edDyn.ctx;
    const d = edWords[idx % edWords.length];
    ctx.fillStyle = '#a8ba98'; ctx.fillRect(0, 0, 320, 180);
    ctx.strokeStyle = '#182414'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, 308, 168);
    ctx.fillStyle = '#182414'; ctx.font = 'bold 24px monospace'; ctx.fillText(d.w, 16, 48);
    ctx.font = 'bold 21px "Noto Sans TC", sans-serif'; ctx.fillText(d.tr, 16, 98);
    ctx.font = '15px "Noto Sans TC", monospace'; ctx.fillText(d.note, 16, 152);
    edDyn.tex.needsUpdate = true;
  }
  drawEdict(0);

  const edLidPivot = new THREE.Group();
  edLidPivot.position.set(0, 0.05, -0.17);
  const edLid = new THREE.Mesh(createRoundedBoxGeometry(0.56, 0.032, 0.35, 0.022, 0.005), silverMat);
  edLid.position.set(0, 0.016, 0.17);
  const edBezel = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), darkMat);
  edBezel.rotation.x = Math.PI / 2;
  edBezel.position.set(0, -0.001, 0.17);
  const edScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.24), new THREE.MeshBasicMaterial({ map: edDyn.tex }));
  edScreen.rotation.x = Math.PI / 2;
  edScreen.position.set(0, -0.0025, 0.17);
  edLidPivot.add(edLid, edBezel, edScreen);
  edLidPivot.rotation.x = -1.95;
  edGroup.add(edBase, edHinge, edKeysPlate, edLidPivot);
  parts.edictionary = { lidPivot: edLidPivot, drawWord: drawEdict };
  placeOnShelf('edictionary', edGroup, 2.05, 1, 1.0, 0.18);

  // =========================================================================
  // 第 1 層（底層 y=0.356）：8、9 年級潮機與臺灣護身符
  // =========================================================================

  // [46] 粉紅貝殼摺疊機＋短天線＋雙轉軸鉸鏈＋導航環銀鍵＋細繩串珠吊飾！
  const fpGroup = new THREE.Group();
  const pinkPearlMat = new THREE.MeshPhysicalMaterial({ color: '#f48fb1', roughness: 0.12, metalness: 0.22, clearcoat: 1.0 });
  const fpBase = new THREE.Mesh(createRoundedBoxGeometry(0.24, 0.044, 0.36, 0.04, 0.008), pinkPearlMat);
  fpBase.position.y = 0.022;
  const fpHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 18), chromeMat);
  fpHinge.rotation.z = Math.PI / 2;
  fpHinge.position.set(0, 0.046, -0.17);
  const fpAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.11, 12), chromeMat);
  fpAntenna.position.set(0.09, 0.046, -0.21);
  fpAntenna.rotation.x = Math.PI / 2;
  const fpKeypad = new THREE.Mesh(
    new THREE.PlaneGeometry(0.19, 0.25),
    new THREE.MeshBasicMaterial({
      map: makeMiniTex(200, 260, (ctx) => {
        ctx.fillStyle = '#fce4ec'; ctx.fillRect(0, 0, 200, 260);
        // 銀色中央導航圓環
        ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(100, 44, 24, 0, Math.PI * 2); ctx.stroke();
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 3; c++) {
            ctx.fillStyle = '#ffffff'; ctx.fillRect(16 + c * 58, 92 + r * 40, 46, 28);
            ctx.fillStyle = '#ad1457'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(String((r * 3 + c + 1) % 10), 39 + c * 58, 112 + r * 40);
          }
        }
      })
    })
  );
  fpKeypad.rotation.x = -Math.PI / 2;
  fpKeypad.position.set(0, 0.046, 0.02);

  const fpLidPivot = new THREE.Group();
  fpLidPivot.position.set(0, 0.048, -0.17);
  const fpLid = new THREE.Mesh(createRoundedBoxGeometry(0.23, 0.028, 0.35, 0.04, 0.006), pinkPearlMat);
  fpLid.position.set(0, 0.014, 0.17);
  const fpScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.175, 0.22),
    new THREE.MeshBasicMaterial({
      map: makeMiniTex(180, 220, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 220);
        g.addColorStop(0, '#ff80ab'); g.addColorStop(1, '#4fc3f7');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 180, 220);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('中華電信 3G', 90, 32);
        ctx.font = 'bold 30px monospace'; ctx.fillText('21:30', 90, 102);
        ctx.fillStyle = '#fff59d'; ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
        ctx.fillText('♪ 小美來電中 ♪', 90, 166);
      })
    })
  );
  fpScreen.rotation.x = Math.PI / 2;
  fpScreen.position.set(0, -0.002, 0.17);
  fpLidPivot.add(fpLid, fpScreen);
  fpLidPivot.rotation.x = -2.1;
  // 細白繩串連的 3 顆彩色手機串珠吊飾（不再浮空斷裂！）
  const charmCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), new THREE.MeshBasicMaterial({ color: '#fce4ec' }));
  charmCord.rotation.z = Math.PI / 2;
  charmCord.position.set(0.175, 0.022, 0.06);
  fpGroup.add(charmCord);
  ['#ffeb3b', '#4fc3f7', '#ff4081'].forEach((bc, i) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 14), new THREE.MeshPhysicalMaterial({ color: bc, clearcoat: 1.0 }));
    bead.position.set(0.145 + i * 0.036, 0.022, 0.06 + i * 0.012);
    fpGroup.add(bead);
  });
  fpGroup.add(fpBase, fpHinge, fpAntenna, fpKeypad, fpLidPivot);
  parts.flipphone = { lidPivot: fpLidPivot };
  placeOnShelf('flipphone', fpGroup, -2.05, 0, 0.92, 0.16);

  // [47] 經典純白轉盤 iPod Classic（鍍鉻背殼側邊＋Click Wheel 完整符號印刷＋立體中央圓鈕！）
  const ipodGroup = new THREE.Group();
  ipodGroup.add(createAcrylicStand(0.26, 0.2, 0.18));
  const ipodHolder = new THREE.Group();
  ipodHolder.position.set(0, 0.23, 0.01);
  ipodHolder.rotation.x = 1.15;
  const ipodBackChrome = new THREE.Mesh(createRoundedBoxGeometry(0.282, 0.032, 0.442, 0.032, 0.008), chromeMat);
  ipodBackChrome.position.y = -0.008;
  const ipodBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.28, 0.026, 0.44, 0.032, 0.008),
    new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.08, clearcoat: 1.0 })
  );
  ipodBody.position.y = 0.012;
  const ipodDyn = makeDynamicCanvas(256, 180);
  const ipodSongs = ['01. 七里香.mp3', '02. 倔強.mp3', '03. 江南.mp3', '04. 晴天.mp3'];
  function drawIpodScreen(selIdx) {
    const ctx = ipodDyn.ctx;
    ctx.fillStyle = '#eef5fc'; ctx.fillRect(0, 0, 256, 180);
    ctx.fillStyle = '#1976d2'; ctx.fillRect(0, 0, 256, 34);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.fillText('iPod   Now Playing', 12, 24);
    ipodSongs.forEach((s, i) => {
      const y = 44 + i * 33;
      if (i === selIdx % ipodSongs.length) {
        ctx.fillStyle = '#1565c0'; ctx.fillRect(8, y, 240, 28);
        ctx.fillStyle = '#ffffff';
      } else { ctx.fillStyle = '#222222'; }
      ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
      ctx.fillText(`${i === selIdx % ipodSongs.length ? '▶ ' : '  '}${s}`, 14, y + 20);
    });
    ipodDyn.tex.needsUpdate = true;
  }
  drawIpodScreen(0);
  const ipodScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.155), new THREE.MeshBasicMaterial({ map: ipodDyn.tex }));
  ipodScreen.rotation.x = -Math.PI / 2;
  ipodScreen.position.set(0, 0.027, -0.1);
  // 經典印字 Click Wheel 白色觸控滾輪
  const wheelTex = makeMiniTex(256, 256, (ctx) => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = '#dde3ea';
    ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(128, 128, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MENU', 128, 36);
    ctx.fillText('▶||', 128, 222);
    ctx.fillText('|◄◄', 38, 128);
    ctx.fillText('►►|', 218, 128);
  });
  const wheelRing = new THREE.Mesh(
    new THREE.CircleGeometry(0.095, 36),
    new THREE.MeshStandardMaterial({ map: wheelTex, transparent: true, roughness: 0.28 })
  );
  wheelRing.rotation.x = -Math.PI / 2;
  wheelRing.position.set(0, 0.027, 0.105);
  ipodHolder.add(ipodBackChrome, ipodBody, ipodScreen, wheelRing);
  ipodGroup.add(ipodHolder);
  parts.ipod = { wheel: wheelRing, drawScreen: drawIpodScreen };
  placeOnShelf('ipod', ipodGroup, -1.1, 0, 0.92, 0.22);

  // [48] Sony PSP 鋼琴黑寬螢幕掌機（銀邊飾框＋左蘑菇頭類比搖桿＋右水晶 △○×□ 鍵＋底部功能長條鍵！）
  const pspGroup = new THREE.Group();
  pspGroup.add(createAcrylicStand(0.46, 0.16, 0.18));
  const pspHolder = new THREE.Group();
  pspHolder.position.set(0, 0.175, 0.01);
  pspHolder.rotation.x = 1.1;
  const pspBody = new THREE.Mesh(
    createRoundedBoxGeometry(0.74, 0.07, 0.32, 0.13, 0.014),
    new THREE.MeshPhysicalMaterial({ color: '#101116', roughness: 0.05, clearcoat: 1.0 })
  );
  // 經典銀色下巴長條飾框與 LOGO
  const pspSilverTrim = new THREE.Mesh(createRoundedBoxGeometry(0.44, 0.012, 0.032, 0.01, 0.004), chromeMat);
  pspSilverTrim.position.set(0, 0.036, 0.138);
  const pspDyn = makeDynamicCanvas(320, 180);
  const pspGames = [
    { name: '魔物獵人 2nd G', sub: 'C字手準備！連線屠龍！', c1: '#0d47a1', c2: '#26c6da' },
    { name: '真・三國無雙', sub: '一騎當千・虎牢關出擊！', c1: '#880e4f', c2: '#ff7043' },
    { name: '太鼓之達人 DX', sub: '咚咚咔！全連段達成！', c1: '#e65100', c2: '#ffd54f' }
  ];
  function drawPspScreen(idx) {
    const ctx = pspDyn.ctx;
    const gInfo = pspGames[idx % pspGames.length];
    const g = ctx.createLinearGradient(0, 0, 320, 180);
    g.addColorStop(0, gInfo.c1); g.addColorStop(1, gInfo.c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 180);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 115); ctx.bezierCurveTo(100, 75, 220, 155, 320, 105); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 26px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`PSP · ${gInfo.name}`, 160, 76);
    ctx.font = 'bold 18px "Noto Sans TC", sans-serif'; ctx.fillText(gInfo.sub, 160, 128);
    pspDyn.tex.needsUpdate = true;
  }
  drawPspScreen(0);
  const pspScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.41, 0.23), new THREE.MeshBasicMaterial({ map: pspDyn.tex }));
  pspScreen.rotation.x = -Math.PI / 2;
  pspScreen.position.set(0, 0.037, -0.008);
  // 左側十字鍵＋經典下方小圓類比蘑菇頭
  const pspDpadH = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.016, 0.026), new THREE.MeshPhysicalMaterial({ color: '#cfd8dc', clearcoat: 1.0 }));
  pspDpadH.position.set(-0.275, 0.038, -0.026);
  const pspDpadV = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.088), new THREE.MeshPhysicalMaterial({ color: '#cfd8dc', clearcoat: 1.0 }));
  pspDpadV.position.set(-0.275, 0.038, -0.026);
  const pspAnalog = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.016, 18), new THREE.MeshStandardMaterial({ color: '#37474f', roughness: 0.7 }));
  pspAnalog.position.set(-0.272, 0.038, 0.068);
  // 右側透明水晶 △○×□ 鍵
  const crystalMat = new THREE.MeshPhysicalMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.85, roughness: 0.08, clearcoat: 1.0 });
  [[0, -0.04], [0, 0.04], [-0.04, 0], [0.04, 0]].forEach(([dx, dz]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 16), crystalMat);
    b.position.set(0.275 + dx, 0.038, dz - 0.016);
    pspHolder.add(b);
  });
  pspHolder.add(pspBody, pspSilverTrim, pspScreen, pspDpadH, pspDpadV, pspAnalog);
  pspGroup.add(pspHolder);
  parts.psp = { group: pspGroup, holder: pspHolder, drawScreen: drawPspScreen };
  placeOnShelf('psp', pspGroup, -0.02, 0, 1.0, 0.18);

  // [49] 經典 3×3 六色魔術方塊（BoxGeometry 才能精準對應 6 個獨立材質面，搭配黑底圓角內縮 PVC 貼紙！）
  const rubGroup = new THREE.Group();
  const rubTopLayer = new THREE.Group();
  const blackCoreMat = new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.28 });
  const rStickerMats = ['#ffffff', '#ffeb3b', '#e53935', '#ff9800', '#1e88e5', '#43a047'].map(
    (c) => new THREE.MeshPhysicalMaterial({ map: makeRubikFaceTex(c), roughness: 0.14, clearcoat: 0.95 })
  );
  const cubieGeo = new THREE.BoxGeometry(0.088, 0.088, 0.088);
  for (let x = -1; x <= 1; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = -1; z <= 1; z++) {
        const cubie = new THREE.Mesh(cubieGeo, [
          x === 1 ? rStickerMats[2] : blackCoreMat,
          x === -1 ? rStickerMats[3] : blackCoreMat,
          y === 2 ? rStickerMats[0] : blackCoreMat,
          y === 0 ? rStickerMats[1] : blackCoreMat,
          z === 1 ? rStickerMats[4] : blackCoreMat,
          z === -1 ? rStickerMats[5] : blackCoreMat
        ]);
        cubie.position.set(x * 0.092, 0.048 + y * 0.092, z * 0.092);
        if (y === 2) rubTopLayer.add(cubie);
        else rubGroup.add(cubie);
      }
    }
  }
  rubGroup.add(rubTopLayer);
  parts.rubik = { topLayer: rubTopLayer, targetRotY: 0 };
  placeOnShelf('rubik', rubGroup, 1.05, 0, 0.92, 0.15);

  // [50] 綠色奶油椰子乖乖（真正 3D 鼓脹變形枕頭鋁箔袋＋高解析無縫曲面包裝貼圖＋鋸齒封口！）
  const kkGroup = new THREE.Group();
  const kkPivot = new THREE.Group();
  const kkDyn = makeDynamicCanvas(320, 420);
  const kkBlessings = ['機臺乖乖・絕不當機！', '系統穩定・無 Bug！', '網路順暢・永不斷線！', '期中期末・全部歐趴！'];
  function drawKuaikuai(idx) {
    const ctx = kkDyn.ctx;
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, 320, 420);
    // 經典黃綠條紋亮面鋁箔底色
    ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 40, 320, 340);
    ctx.fillStyle = '#ffeb3b'; ctx.fillRect(18, 34, 284, 86);
    ctx.strokeStyle = '#0a4a1c'; ctx.lineWidth = 6; ctx.strokeRect(18, 34, 284, 86);
    ctx.fillStyle = '#0d5c24'; ctx.font = '900 62px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('乖乖', 160, 98);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
    ctx.fillText('奶油椰子・綠色保平安', 160, 158);
    // 紅帽微笑乖乖小公仔＋椰子圖徽
    ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.arc(160, 224, 48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c62828'; ctx.fillRect(114, 174, 92, 18);
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(140, 218, 5, 0, Math.PI * 2); ctx.arc(180, 218, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(160, 232, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // 工程師手寫祈福貼紙白框
    ctx.fillStyle = '#ffffff'; ctx.fillRect(22, 296, 276, 68);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 5; ctx.strokeRect(22, 296, 276, 68);
    ctx.fillStyle = '#c62828'; ctx.font = 'bold 23px "Noto Sans TC", sans-serif';
    ctx.fillText(kkBlessings[idx % kkBlessings.length], 160, 340);
    ctx.fillStyle = '#dcfce7'; ctx.font = '14px sans-serif';
    ctx.fillText('NET WT. 52g · 嚴禁過期', 160, 396);
    kkDyn.tex.needsUpdate = true;
  }
  drawKuaikuai(0);

  const kkSideMat = new THREE.MeshPhysicalMaterial({ color: '#15803d', roughness: 0.22, metalness: 0.24, clearcoat: 0.85 });
  const kkFrontMat = new THREE.MeshPhysicalMaterial({ map: kkDyn.tex, roughness: 0.2, metalness: 0.18, clearcoat: 0.9 });
  const kkBagGeo = createPillowBagGeometry(0.36, 0.45, 0.15);
  const kkBagMesh = new THREE.Mesh(kkBagGeo, [
    kkSideMat, kkSideMat, kkSideMat, kkSideMat, kkFrontMat, kkSideMat
  ]);
  kkBagMesh.position.y = 0.225;
  kkPivot.add(kkBagMesh);
  kkGroup.add(kkPivot);
  parts.kuaikuai = { pivot: kkPivot, drawBlessing: drawKuaikuai };
  placeOnShelf('kuaikuai', kkGroup, 2.02, 0, 0.96, 0.23);
}
