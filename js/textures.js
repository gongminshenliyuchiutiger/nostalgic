import * as THREE from 'three';

/**
 * 靜態實物高精細 Canvas 紋理生成器（全館 50 件藏品共用，潔淨零重複）
 */
export function createWoodTexture(baseColor = '#5a3820') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 460; i++) {
    const y = Math.random() * 1024;
    const h = 1 + Math.random() * 4.5;
    const alpha = 0.04 + Math.random() * 0.13;
    ctx.fillStyle = Math.random() > 0.48 ? `rgba(24, 11, 4, ${alpha})` : `rgba(154, 104, 62, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + (Math.random() - 0.5) * 20, 700, y + (Math.random() - 0.5) * 20, 1024, y);
    ctx.lineTo(1024, y + h);
    ctx.lineTo(0, y + h);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2c2624';
  ctx.fillRect(0, 0, 512, 512);
  const colors = ['#4e4641', '#6f645b', '#1e1a18', '#988875', '#584e46'];
  for (let i = 0; i < 1500; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 0.8 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(210, 195, 165, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

export function createRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#5e2329';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = '#254a4d';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, 416, 416);
  ctx.fillStyle = 'rgba(212, 163, 89, 0.24)';
  for (let x = 96; x < 440; x += 64) {
    for (let y = 96; y < 440; y += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 18); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 18, y);
      ctx.closePath(); ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVhsCenterLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f3ebd8';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#c62828';
  ctx.fillRect(0, 0, 512, 82);
  ctx.fillStyle = '#1b1b1e';
  ctx.fillRect(0, 82, 512, 24);
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(0, 106, 512, 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px sans-serif';
  ctx.fillText('VHS  E-180', 26, 56);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('SUPER HIGH GRADE  SP / EP', 26, 101);
  ctx.strokeStyle = '#9aa8b8';
  ctx.lineWidth = 2.5;
  for (let y = 185; y <= 540; y += 64) {
    ctx.beginPath(); ctx.moveTo(26, y); ctx.lineTo(486, y); ctx.stroke();
  }
  ctx.fillStyle = '#162f6b';
  ctx.font = 'bold 38px "Noto Sans TC", sans-serif';
  ctx.fillText('1995 臺視週六首播', 32, 174);
  ctx.fillText('灌籃高手・全國大賽', 32, 238);
  ctx.fillText('賭神２（未剪接版）', 32, 302);
  ctx.fillStyle = '#8e2424';
  ctx.font = 'bold 32px "Noto Sans TC", sans-serif';
  ctx.fillText('※ 亞藝出租・看完倒帶', 32, 430);
  ctx.fillStyle = '#333';
  ctx.font = '24px monospace';
  ctx.fillText('NO. 0428   [X] SP  [ ] LP', 32, 588);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCassetteLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#efe7d5';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = '#a3b1bf';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(150, 96); ctx.lineTo(960, 96); ctx.moveTo(150, 148); ctx.lineTo(960, 148); ctx.stroke();
  ctx.fillStyle = '#1d1d20';
  ctx.fillRect(42, 36, 86, 86);
  ctx.fillStyle = '#f8f5ec';
  ctx.font = '900 62px sans-serif';
  ctx.fillText('A', 63, 100);
  ctx.fillStyle = '#18346e';
  ctx.font = 'bold 42px "Noto Sans TC", sans-serif';
  ctx.fillText('90s 青春隨身聽・手錄最愛精選輯', 164, 84);
  ctx.fillStyle = '#3b4a59';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('C-60  TYPE I  NORMAL POSITION  120μs EQ', 164, 138);
  const bands = ['#d93829', '#f28c28', '#f4c430', '#4f9d69', '#2b6cb0'];
  bands.forEach((c, idx) => { ctx.fillStyle = c; ctx.fillRect(0, 382 + idx * 18, 1024, 18); });
  ctx.fillStyle = '#222';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('NR [ ] IN', 34, 240);
  ctx.fillText('   [X] OUT', 34, 274);
  ctx.fillText('INDEX', 895, 240);
  ctx.fillText('60 MIN', 888, 274);
  ctx.fillStyle = '#1b1b1e';
  ctx.fillRect(0, 472, 1024, 40);
  ctx.fillStyle = '#f3ebd8';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('HIGH OUTPUT LOW NOISE CASSETTE    MADE IN JAPAN', 175, 500);
  ctx.clearRect(190, 168, 644, 190);
  ctx.strokeStyle = '#222226';
  ctx.lineWidth = 6;
  ctx.strokeRect(190, 168, 644, 190);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCassetteGlassScaleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 160);
  ctx.fillStyle = 'rgba(210, 225, 240, 0.08)';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = 'rgba(245, 245, 245, 0.78)';
  ctx.fillStyle = 'rgba(245, 245, 245, 0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = 148 + i * 21.6;
    const h = i % 5 === 0 ? 22 : 12;
    ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x, 66 + h); ctx.stroke();
  }
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('100', 148, 56);
  ctx.fillText('50', 256, 56);
  ctx.fillText('0', 364, 56);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVinylTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const cx = 512;
  const cy = 512;
  ctx.fillStyle = '#0e0e11';
  ctx.beginPath(); ctx.arc(cx, cy, 508, 0, Math.PI * 2); ctx.fill();
  for (let r = 188; r < 498; r += 3) {
    const isGap = r === 266 || r === 350 || r === 430;
    ctx.strokeStyle = isGap ? 'rgba(255,255,255,0.12)' : `rgba(255,255,255,${0.02 + (r % 9) * 0.008})`;
    ctx.lineWidth = isGap ? 2.5 : 1.1;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#8b1e24';
  ctx.beginPath(); ctx.arc(cx, cy, 178, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e5c16c';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 162, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f8e9c4';
  ctx.font = 'bold 30px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('懷舊民歌金曲精選', cx, 435);
  ctx.font = 'bold 24px monospace';
  ctx.fillText('SIDE A  ・  33⅓ RPM', cx, 608);
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRotaryDialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;
  ctx.fillStyle = '#efe6d2';
  ctx.beginPath(); ctx.arc(cx, cy, 250, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 244, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fbf7ec';
  ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9c7c48';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CHUNGHWA', cx, 232);
  ctx.fillStyle = '#b71c1c';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('2311-5200', cx, 272);
  ctx.fillStyle = '#555';
  ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
  ctx.fillText('臺灣電話局', cx, 302);
  const nums = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  nums.forEach((n, idx) => {
    const angle = -0.55 - idx * 0.45;
    const x = cx + Math.cos(angle) * 178;
    const y = cy + Math.sin(angle) * 178;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n, x, y + 2);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPinballBoardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  // 復古原木檜木紋底板
  ctx.fillStyle = '#cf9e5e';
  ctx.fillRect(0, 0, 512, 768);
  for (let y = 0; y < 768; y += 3) {
    ctx.fillStyle = `rgba(92, 48, 14, ${0.04 + Math.random() * 0.08})`;
    ctx.fillRect(0, y, 512, 1.8);
  }

  // 復古臺灣夜市放射狀金紅旭日彩繪背景
  const cx = 225;
  const cy = 345;
  for (let i = 0; i < 16; i++) {
    const a1 = (i * Math.PI) / 8;
    const a2 = a1 + Math.PI / 16;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(198, 40, 40, 0.14)' : 'rgba(255, 213, 79, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 340, a1, a2);
    ctx.closePath();
    ctx.fill();
  }

  // 右側發射軌道深木色底線
  ctx.fillStyle = 'rgba(72, 38, 12, 0.28)';
  ctx.fillRect(432, 110, 62, 630);
  ctx.strokeStyle = '#ffeb3b';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath(); ctx.moveTo(463, 660); ctx.lineTo(463, 180); ctx.stroke();
  ctx.setLineDash([]);

  // 頂部經典復古彎弧紅金招牌
  ctx.fillStyle = '#b71c1c';
  ctx.fillRect(42, 34, 370, 74);
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 40, 358, 62);
  ctx.fillStyle = '#fff59d';
  ctx.font = '900 34px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('臺灣夜市・古早打彈珠', 227, 83);

  // 中央復古同心靶心裝飾
  ctx.strokeStyle = 'rgba(183, 28, 28, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(21, 101, 192, 0.45)';
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();

  // 底部 5 個實體隔板之間的復古獎倍槽（避開右側發射道 x: 24 ~ 424）
  const labels = ['x1', 'x2', 'x5 頭獎', 'x2', 'x1'];
  const colors = ['#1565c0', '#2e7d32', '#c62828', '#2e7d32', '#1565c0'];
  labels.forEach((lbl, i) => {
    const sx = 24 + i * 80;
    ctx.fillStyle = colors[i];
    ctx.fillRect(sx + 4, 606, 72, 108);
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 7, 609, 66, 102);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px "Noto Sans TC", sans-serif';
    ctx.fillText(lbl, sx + 40, 668);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloppyLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#1b4f9c';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('3.5"  2HD  1.44 MB  IBM FORMATTED', 20, 43);
  ctx.strokeStyle = '#c5ccd6';
  ctx.lineWidth = 2;
  for (let y = 130; y <= 330; y += 50) {
    ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(488, y); ctx.stroke();
  }
  ctx.fillStyle = '#102a6b';
  ctx.font = 'bold 30px "Noto Sans TC", sans-serif';
  ctx.fillText('期末報告_最終版_v3.doc', 28, 122);
  ctx.fillText('仙劍奇俠傳 存檔備份 (1/3)', 28, 172);
  ctx.fillStyle = '#b32828';
  ctx.font = '26px "Noto Sans TC", sans-serif';
  ctx.fillText('勿格化！防寫保護已鎖定', 28, 222);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCdDiscTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 250);
  grad.addColorStop(0, '#eef4fa');
  grad.addColorStop(0.25, '#86e3ff');
  grad.addColorStop(0.48, '#f2a2ff');
  grad.addColorStop(0.72, '#a8ffcf');
  grad.addColorStop(1, '#c8d6e5');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141418';
  ctx.beginPath(); ctx.arc(256, 256, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#13245c';
  ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('2003 畢業精選輯 CD-R', 256, 130);
  ctx.font = '22px "Noto Sans TC", sans-serif';
  ctx.fillText('700MB / 80min  Nero 燒錄', 256, 395);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFamicomLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 384);
  grad.addColorStop(0, '#d91e18');
  grad.addColorStop(1, '#ff9f1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#fff59d';
  ctx.fillRect(24, 24, 464, 92);
  ctx.fillStyle = '#b71c1c';
  ctx.font = '900 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUPER 999 IN 1', 256, 90);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Noto Sans TC", sans-serif';
  ctx.fillText('超級瑪利・魂斗羅・坦克大戰', 256, 190);
  ctx.fillText('冒險島・馬戲團・雪人兄弟', 256, 242);
  ctx.fillStyle = '#111';
  ctx.fillRect(80, 290, 352, 54);
  ctx.fillStyle = '#00e676';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('BLOW GOLD PINS TO FIX!', 256, 326);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCardTextures() {
  const cFront = document.createElement('canvas');
  cFront.width = 256;
  cFront.height = 360;
  const f = cFront.getContext('2d');
  const grad = f.createLinearGradient(0, 0, 256, 360);
  grad.addColorStop(0, '#ffd700'); grad.addColorStop(0.5, '#ff8c00'); grad.addColorStop(1, '#c58b17');
  f.fillStyle = grad; f.fillRect(0, 0, 256, 360);
  f.fillStyle = '#161b33'; f.fillRect(16, 16, 224, 328);
  f.fillStyle = '#f8e6a0'; f.fillRect(24, 24, 208, 34);
  f.fillStyle = '#1d1d1d'; f.font = 'bold 18px "Noto Sans TC", sans-serif';
  f.fillText('青眼蒼龍・閃亮金鑽', 32, 47);
  const artGrad = f.createRadialGradient(128, 150, 12, 128, 150, 95);
  artGrad.addColorStop(0, '#ffffff'); artGrad.addColorStop(0.4, '#38f2ff'); artGrad.addColorStop(1, '#3b1578');
  f.fillStyle = artGrad; f.fillRect(28, 70, 200, 160);
  f.fillStyle = '#ffdf3b';
  for (let i = 0; i < 8; i++) { f.beginPath(); f.arc(38 + i * 25, 248, 7, 0, Math.PI * 2); f.fill(); }
  f.fillStyle = '#f5eedc'; f.fillRect(24, 266, 208, 66);
  f.fillStyle = '#1a1a1a'; f.font = 'bold 16px monospace';
  f.fillText('ATK / 3000  DEF / 2500', 32, 294);
  f.font = '14px "Noto Sans TC", sans-serif';
  f.fillText('傳說級珍藏・絕版一刷', 32, 320);

  const cBack = document.createElement('canvas');
  cBack.width = 256;
  cBack.height = 360;
  const b = cBack.getContext('2d');
  b.fillStyle = '#3a1f0f'; b.fillRect(0, 0, 256, 360);
  b.strokeStyle = '#9c6632'; b.lineWidth = 10; b.strokeRect(12, 12, 232, 336);
  const swirl = b.createRadialGradient(128, 180, 10, 128, 180, 96);
  swirl.addColorStop(0, '#090910'); swirl.addColorStop(0.6, '#5c3114'); swirl.addColorStop(1, '#261309');
  b.fillStyle = swirl; b.beginPath(); b.ellipse(128, 180, 72, 115, 0, 0, Math.PI * 2); b.fill();

  const frontTex = new THREE.CanvasTexture(cFront);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  const backTex = new THREE.CanvasTexture(cBack);
  backTex.colorSpace = THREE.SRGBColorSpace;
  return { frontTex, backTex };
}

export function createRamuneLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#edf9ff'; ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#0077b6'; ctx.fillRect(0, 0, 1024, 42); ctx.fillRect(0, 214, 1024, 42);
  ctx.fillStyle = '#00b4d8'; ctx.fillRect(0, 42, 1024, 10); ctx.fillRect(0, 204, 1024, 10);
  [256, 768].forEach((cx) => {
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('COOL RAMUNE  ・  SINCE 1975', cx, 29);
    ctx.fillText('冰涼暢快・柑仔店首選', cx, 243);
    ctx.fillStyle = '#023e8a'; ctx.font = '900 50px "Noto Sans TC", sans-serif';
    ctx.fillText('古早味 彈珠汽水', cx, 145);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMini4wdTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5f7fa'; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#1565c0'; ctx.fillRect(0, 0, 512, 130);
  ctx.fillStyle = '#e53935';
  ctx.beginPath(); ctx.moveTo(0, 130); ctx.lineTo(512, 220); ctx.lineTo(512, 290); ctx.lineTo(0, 200); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffeb3b'; ctx.font = '900 72px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MAGNUM 01', 256, 390);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTubeRadioDialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 160);
  grad.addColorStop(0, '#3a220c'); grad.addColorStop(0.5, '#6e3f14'); grad.addColorStop(1, '#2b1706');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#ffcf70'; ctx.fillStyle = '#ffe5a3'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(28, 86); ctx.lineTo(484, 86); ctx.stroke();
  const freqs = ['530', '650', '800', '1000', '1200', '1400', '1600'];
  ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
  freqs.forEach((f, i) => {
    const x = 44 + i * 70;
    ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x, 102); ctx.stroke();
    ctx.fillText(f, x, 54);
  });
  ctx.fillStyle = '#ffb74d'; ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
  ctx.fillText('AM  中廣   臺廣   警廣   懷舊廣播電臺  KHz', 256, 138);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRadioGrillTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c8aa78'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#6e4e26'; ctx.lineWidth = 3;
  for (let i = -256; i < 512; i += 14) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.moveTo(i + 256, 0); ctx.lineTo(i, 256); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createThermosFloralTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b71c1c'; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(0, 28, 512, 14); ctx.fillRect(0, 470, 512, 14);
  ctx.fillRect(0, 50, 512, 4); ctx.fillRect(0, 458, 512, 4);
  function drawPeony(cx, cy, r) {
    ctx.fillStyle = '#2e7d32';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.3;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1, r * 0.45, r * 0.22, a, 0, Math.PI * 2); ctx.fill();
    }
    ['#ff80ab', '#ff4081', '#fce4ec'].forEach((col, layer) => {
      ctx.fillStyle = col;
      const pr = r * (1 - layer * 0.24);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + layer * 0.35;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * pr * 0.45, cy + Math.sin(a) * pr * 0.45, pr * 0.48, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.fillStyle = '#ffd600'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2); ctx.fill();
  }
  drawPeony(256, 230, 74); drawPeony(118, 330, 46); drawPeony(394, 320, 46);
  ctx.fillStyle = '#ffe082'; ctx.font = 'bold 28px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('百年好合・懷舊保溫瓶', 256, 434);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTopTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d4a36a'; ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = `rgba(92, 54, 18, ${0.06 + Math.random() * 0.08})`;
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.fillStyle = '#d32f2f'; ctx.fillRect(0, 95, 512, 52);
  ctx.fillStyle = '#fbc02d'; ctx.fillRect(0, 147, 512, 22);
  ctx.fillStyle = '#1976d2'; ctx.fillRect(0, 215, 512, 42);
  ctx.fillStyle = '#388e3c'; ctx.fillRect(0, 288, 512, 28);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRiceCookerBadgeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d4af37'; ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#a81414'; ctx.fillRect(10, 10, 236, 108);
  ctx.fillStyle = '#ffe599'; ctx.font = '900 36px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('懷舊大同', 128, 66);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('SINCE 1960  TAC-10', 128, 102);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCorkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c5925e'; ctx.fillRect(0, 0, 256, 256);
  const tones = ['#a4713e', '#825429', '#d8a977', '#6c421d', '#dfb78a'];
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 7, 1.5 + Math.random() * 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const keycapCache = new Map();
export function createKeycapTexture(label, bg = '#ebe5d4') {
  const key = `${label}_${bg}`;
  if (keycapCache.has(key)) return keycapCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, 108, 108);
  ctx.fillStyle = '#1b1d22'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = label.length > 2 ? '900 32px sans-serif' : '900 58px sans-serif';
  ctx.fillText(label, 64, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  keycapCache.set(key, tex);
  return tex;
}

export function createFanKeyTexture(label, subLabel, bgHex, textHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 128, 192);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(8, 8, 112, 54);
  ctx.fillStyle = textHex; ctx.textAlign = 'center';
  ctx.font = '900 72px sans-serif'; ctx.fillText(label, 64, 102);
  ctx.font = 'bold 34px "Noto Sans TC", sans-serif'; ctx.fillText(subLabel, 64, 158);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMouseBottomLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d5ceb9'; ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#6b6557'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, 244, 116);
  ctx.fillStyle = '#24221d'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
  ctx.fillText('PS/2 BALL MOUSE', 128, 42);
  ctx.font = '16px monospace';
  ctx.fillText('S/N: TW-1996-0824', 128, 74);
  ctx.fillText('MADE IN TAIWAN  CE', 128, 104);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createChuoBoardController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const prizes = [
    '頭獎：橡皮筋木頭手槍！', '抽中：古早味跳跳糖一包', '抽中：彩色吹泡泡太空氣球',
    '抽中：塑膠小綠兵 3 隻', '抽中：無敵陀螺貼紙一張', '抽中：超酸秀逗糖 2 顆',
    '抽中：迷你萬花筒一個', '抽中：可樂橡皮糖一盒', '抽中：閃亮夜光彈珠 2 顆',
    '抽中：口哨糖一包', '抽中：懷舊紙娃娃組', '特獎：神秘大獎（老闆再送一戳）！'
  ];
  const poked = new Array(12).fill(false);
  function draw() {
    ctx.fillStyle = '#b71c1c'; ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 30px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('★ 古早味 柑仔店歡樂戳戳樂 ★', 256, 42);
    const cellColors = ['#ffeb3b', '#4fc3f7', '#ff8a65', '#aed581'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const idx = r * 4 + c;
        const x = 34 + c * 114;
        const y = 66 + r * 98;
        if (poked[idx]) {
          ctx.fillStyle = '#1b0d0d'; ctx.fillRect(x, y, 104, 88);
          ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x + 12, y + 10); ctx.lineTo(x + 48, y + 36); ctx.lineTo(x + 92, y + 18); ctx.stroke();
          ctx.fillStyle = '#ffab91'; ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
          ctx.fillText('已開獎', x + 52, y + 50);
        } else {
          ctx.fillStyle = cellColors[idx % 4]; ctx.fillRect(x, y, 104, 88);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, 98, 82);
          ctx.fillStyle = '#b71c1c'; ctx.font = '900 32px sans-serif';
          ctx.fillText(String(idx + 1), x + 52, y + 55);
        }
      }
    }
    tex.needsUpdate = true;
  }
  draw();
  return {
    texture: tex,
    pokeNext() {
      const rem = poked.map((v, i) => (!v ? i : -1)).filter((i) => i >= 0);
      if (!rem.length) { poked.fill(false); draw(); return '全部 12 格已戳完！換上全新一盒戳戳樂！'; }
      const pick = rem[Math.floor(Math.random() * rem.length)];
      poked[pick] = true; draw();
      return `第 ${pick + 1} 格「噗滋！」— ${prizes[pick]}`;
    }
  };
}

export function createPosterTexture(variant = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (variant === 0) {
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#1e1035'); grad.addColorStop(0.55, '#6d1d5d'); grad.addColorStop(1, '#ff7b3a');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 720);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(256, 280, 140, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4c184c';
    for (let y = 260; y < 430; y += 26) ctx.fillRect(100, y, 312, 10);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('1950s - 1990s', 256, 106);
    ctx.font = 'bold 34px "Noto Sans TC", sans-serif'; ctx.fillText('四五六年級・黃金歲月', 256, 560);
  } else if (variant === 1) {
    ctx.fillStyle = '#fff8e7'; ctx.fillRect(0, 0, 512, 720);
    ctx.fillStyle = '#2e7d32'; ctx.fillRect(0, 0, 512, 92);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 40px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('國民小學五年三班・功課表', 256, 62);
    ctx.strokeStyle = '#4caf50'; ctx.lineWidth = 3;
    const subjects = ['國語', '數學', '自然', '電腦', '體育', '音樂', '美勞'];
    for (let r = 0; r < 7; r++) {
      const y = 120 + r * 78;
      ctx.strokeRect(24, y, 464, 72);
      ctx.fillStyle = '#263238'; ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
      ctx.fillText(`第 ${r + 1} 節   ${subjects[r]}   ${subjects[(r + 2) % 7]}`, 256, y + 48);
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#0a192f'); grad.addColorStop(0.5, '#0077b6'); grad.addColorStop(1, '#00f5d4');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 720);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(256, 320, 40 + i * 24, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = '900 56px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Y2K - 2010s', 256, 150);
    ctx.font = 'bold 34px "Noto Sans TC", sans-serif'; ctx.fillText('七八九年級・青春紀事', 256, 560);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
