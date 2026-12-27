import * as THREE from 'three';

/**
 * 全館 9 塊 3D 電子螢幕「即時高仿真動態實播引擎」
 * 包含：
 * 1. CRT 映像管電視（老三臺 PM5544 圓形檢驗圖 / 紅白機實況捲軸 / 灌籃高手 VHS 投籃＋追蹤條紋 / 雪花 / 關機收縮亮點）
 * 2. Win98/XP 電腦螢幕（Win98 桌面檔案複製 / ★超仿真 MSN Messenger 7.5 來電震動與上線通知 / Yahoo即時通 / 無名小站 / BSOD）
 * 3. 口紅型 MP3 隨身聽（歌名跑馬燈＋10 軌即時跳動 EQ 頻譜＋秒數）
 * 4. Game Boy（四階豆綠網格＋多形狀俄羅斯方塊下落與下一方塊預覽）
 * 5. Nokia 3310（單色像素《貪食蛇 II》自動追蹤食物）
 * 6. NDS Lite 雙螢幕（寶可夢草地呼吸律動＋閃電特效對戰＋下屏觸控閃亮）
 * 7. 初代雙面玻璃觸控手機（滑動解鎖銀白流光 Shimmer / 擬物化 App 桌布 / 拋物線彈弓手遊）
 * 8. 電子雞（像素小雞踱步吃飯糰冒愛心）
 * 9. BB Call（收訊綠背光閃爍＋信封提示）
 */

/**
 * 1. CRT 映像管電視 5 頻道實境動態控制器（含關機縮白點動畫！）
 */
export function createCrtScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  let channel = 0; // 0: 老三臺 PM5544 圓形檢驗圖, 1: 紅白機實況, 2: VHS 灌籃高手, 3: 深夜雪花, 4: 關機縮點
  let tick = 0;
  let powerOffAnim = 0;

  function drawPm5544TestCard() {
    // 經典深灰方格網背景
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#d4d4d4';
    ctx.lineWidth = 1.5;
    for (let x = 16; x < 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 384); ctx.stroke();
    }
    for (let y = 16; y < 384; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    // 四邊黑白方塊定位邊框
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#eee' : '#111';
      ctx.fillRect(i * 32, 0, 32, 14);
      ctx.fillRect(i * 32, 370, 32, 14);
    }

    // 中央 Philips PM5544 經典大圓形（裁剪繪製內部彩色條、解析度條、灰階條）
    const cx = 256;
    const cy = 192;
    const R = 152;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    // 上段深灰＋白字臺標欄
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(cx - R, cy - R, R * 2, 72);
    ctx.fillStyle = '#f4f4f4';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('臺視・中視・華視', cx, cy - 102);

    // 經典彩色條（黃青綠紫紅藍）
    const bars = ['#e6e600', '#00e6e6', '#00e600', '#e600e6', '#e60000', '#0000e6'];
    const bw = (R * 2) / bars.length;
    bars.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(cx - R + i * bw, cy - 80, bw + 1, 66);
    });

    // 中央精細解析度直線條區＋十字準星
    ctx.fillStyle = '#141414';
    ctx.fillRect(cx - R, cy - 14, R * 2, 54);
    for (let x = cx - R; x < cx + R; x += 6) {
      ctx.fillStyle = (x % 12 === 0) ? '#e8e8e8' : '#1b1b1b';
      ctx.fillRect(x, cy - 12, 3, 50);
    }
    // 中央黑十字方塊
    ctx.fillStyle = '#111';
    ctx.fillRect(cx - 32, cy - 14, 64, 54);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - R, cy + 13); ctx.lineTo(cx + R, cy + 13);
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.stroke();

    // 下段 6 階灰階漸層條
    const grays = ['#101010', '#3a3a3a', '#686868', '#969696', '#c6c6c6', '#f2f2f2'];
    const gw = (R * 2) / grays.length;
    grays.forEach((g, i) => {
      ctx.fillStyle = g;
      ctx.fillRect(cx - R + i * gw, cy + 40, gw + 1, 44);
    });

    // 最底黃底紅方塊＋即時跳秒電子時鐘
    ctx.fillStyle = '#ffd500';
    ctx.fillRect(cx - R, cy + 84, R * 2, 74);
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(cx - 36, cy + 84, 72, 74);

    // 即時跳動時鐘黑框
    const sec = String(Math.floor(tick / 10) % 60).padStart(2, '0');
    ctx.fillStyle = '#111';
    ctx.fillRect(cx - 76, cy + 88, 152, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`23:59:${sec}`, cx, cy + 112);
    ctx.restore();

    // 圓外細白邊框
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawFamicomLive() {
    // 藍天捲動白雲
    ctx.fillStyle = '#5c94fc';
    ctx.fillRect(0, 0, 512, 384);
    const scroll = (tick * 4) % 512;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const cx = (i * 150 - scroll * 0.5 + 600) % 580 - 40;
      ctx.beginPath();
      ctx.arc(cx, 78 + (i % 2) * 26, 20, 0, Math.PI * 2);
      ctx.arc(cx + 20, 74 + (i % 2) * 26, 24, 0, Math.PI * 2);
      ctx.arc(cx + 42, 78 + (i % 2) * 26, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // 磚塊地板
    ctx.fillStyle = '#c84c0c';
    ctx.fillRect(0, 316, 512, 68);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    for (let x = -(scroll % 32); x < 512; x += 32) {
      ctx.strokeRect(x, 316, 32, 34);
      ctx.strokeRect(x + 16, 350, 32, 34);
    }

    // 綠色大水管
    const pipeX = (420 - scroll + 560) % 560 - 40;
    ctx.fillStyle = '#00a800';
    ctx.fillRect(pipeX, 244, 54, 72);
    ctx.fillRect(pipeX - 6, 232, 66, 20);
    ctx.fillStyle = '#80d010';
    ctx.fillRect(pipeX + 8, 244, 10, 72);
    ctx.strokeRect(pipeX, 244, 54, 72);
    ctx.strokeRect(pipeX - 6, 232, 66, 20);

    // 問號方塊＋彈出金幣
    const qx = 220;
    ctx.fillStyle = '#fca044';
    ctx.fillRect(qx, 174, 38, 38);
    ctx.strokeRect(qx, 174, 38, 38);
    ctx.fillStyle = '#fff';
    ctx.font = '900 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?', qx + 19, 202);
    if (tick % 36 < 14) {
      const coinY = 160 - (tick % 36) * 4;
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.ellipse(qx + 19, coinY, 8, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 紅帽奔跑跳躍小主角
    const jump = Math.abs(Math.sin(tick * 0.16)) * 68;
    const my = 270 - jump;
    ctx.fillStyle = '#e52521'; // 紅帽紅衣
    ctx.fillRect(142, my, 28, 12);
    ctx.fillStyle = '#ffcca0'; // 臉
    ctx.fillRect(146, my + 12, 22, 12);
    ctx.fillStyle = '#1b55d6'; // 吊帶褲
    ctx.fillRect(144, my + 24, 24, 18);
    ctx.fillStyle = '#6b3e14'; // 鞋子
    ctx.fillRect(142, my + 40, 12, 6);
    ctx.fillRect(158, my + 40, 12, 6);

    // 頂部 HUD
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    const score = String(19880 + tick * 10).padStart(6, '0');
    ctx.fillText(`MARIO  ${score}    WORLD 1-1    TIME ${399 - (Math.floor(tick / 12) % 99)}`, 20, 34);
  }

  function drawVhsSlamDunk() {
    // 1995 黃昏橘紅室內籃球場
    const bg = ctx.createLinearGradient(0, 0, 0, 260);
    bg.addColorStop(0, '#2a1228');
    bg.addColorStop(0.6, '#9c362e');
    bg.addColorStop(1, '#e87e3a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 260);
    // 木地板與三分線
    ctx.fillStyle = '#c88d4b';
    ctx.fillRect(0, 260, 512, 124);
    ctx.strokeStyle = '#fff5e0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(380, 340, 110, Math.PI, Math.PI * 2);
    ctx.stroke();

    // 右側籃板與紅框白網
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(390, 96, 86, 62);
    ctx.strokeStyle = '#d32f2f';
    ctx.lineWidth = 4;
    ctx.strokeRect(412, 122, 42, 28);
    ctx.fillStyle = '#e53935';
    ctx.fillRect(364, 152, 48, 7);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(368, 159); ctx.lineTo(376, 192);
    ctx.moveTo(388, 159); ctx.lineTo(388, 192);
    ctx.moveTo(408, 159); ctx.lineTo(400, 192);
    ctx.stroke();

    // 籃球真實拋物線空心入網動畫！
    const u = (tick % 60) / 60;
    const bx = 95 + u * 295;
    const by = 240 - Math.sin(u * Math.PI) * 168 + (u > 0.85 ? (u - 0.85) * 320 : 0);
    ctx.fillStyle = '#f26419';
    ctx.beginPath();
    ctx.arc(bx, by, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 經典 VHS 類比訊號橫向微抖雜訊追蹤條 (Tracking Bar)
    const trackY = (tick * 7) % 440 - 30;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(0, trackY, 512, 10);
    ctx.fillStyle = 'rgba(0, 255, 255, 0.14)';
    ctx.fillRect(0, trackY + 4, 512, 3);

    // 綠色 VHS OSD 字幕 (閃爍 PLAY 與時間碼)
    ctx.fillStyle = '#52ff7f';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'left';
    if (tick % 20 < 14) ctx.fillText('PLAY  >', 28, 46);
    const sec = String(Math.floor(tick / 8) % 60).padStart(2, '0');
    ctx.fillText(`SP  00:14:${sec}`, 28, 354);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
    ctx.fillText('1995/08/15 灌籃高手・全國大賽', 200, 354);
  }

  function draw() {
    tick++;
    if (channel === 4) {
      // ★ 真實 CRT 映像管關機「咻！」中央亮白點收縮動畫！★
      ctx.fillStyle = '#06080b';
      ctx.fillRect(0, 0, 512, 384);
      if (powerOffAnim > 0) {
        powerOffAnim--;
        const p = powerOffAnim / 18;
        ctx.fillStyle = `rgba(230, 248, 255, ${Math.min(1, p * 1.4)})`;
        if (p > 0.45) {
          const h = Math.max(4, (p - 0.45) * 260);
          ctx.fillRect(10, 192 - h / 2, 492, h);
        } else {
          const r = Math.max(3, p * 65);
          ctx.beginPath();
          ctx.arc(256, 192, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      tex.needsUpdate = true;
      return;
    }

    if (channel === 0) drawPm5544TestCard();
    else if (channel === 1) drawFamicomLive();
    else if (channel === 2) drawVhsSlamDunk();
    else if (channel === 3) {
      for (let y = 0; y < 384; y += 6) {
        for (let x = 0; x < 512; x += 12) {
          const v = Math.floor(Math.random() * 235);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 12, 6);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(76, 152, 360, 76);
      ctx.fillStyle = '#00ff66';
      ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('無訊號雪花・點擊拍打電視！', 256, 198);
    }

    // 細緻 CRT 映像管掃描線
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let y = 0; y < 384; y += 4) ctx.fillRect(0, y, 512, 1.5);
    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    nextChannel() {
      channel = (channel + 1) % 5;
      if (channel === 4) powerOffAnim = 18;
      draw();
      return channel;
    },
    update() {
      if (channel !== 4 || powerOffAnim > 0) draw();
    }
  };
}

/**
 * 2. ★ 超仿真 Win98/XP 電腦螢幕動態控制器（含超逼真 MSN Messenger 7.5 震動＋上線吐司！）★
 */
export function createPcScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  let mode = 1; // 0:Win98桌面, 1:MSN 7.5, 2:Yahoo即時通, 3:無名小站, 4:經典星空+線條螢幕保護程式, 5:BSOD藍屏
  let tick = 0;
  let nudgeShake = 0;
  let typedBuffer = '';
  // 經典 Windows 98 星空穿越 (Starfield) 星星粒子池＋彈跳視窗座標
  const stars = Array.from({ length: 65 }, () => ({
    x: (Math.random() - 0.5) * 480,
    y: (Math.random() - 0.5) * 340,
    z: Math.random() * 240 + 10
  }));
  let dvdX = 160;
  let dvdY = 120;
  let dvdVx = 4.2;
  let dvdVy = 3.1;
  let dvdColorIdx = 0;
  const sentMessages = [
    { sender: '小美', text: '在嗎？？安安！(眨眼)', isMe: false },
    { sender: 'SYS', text: '⚡ 小美 傳送了一個來電震動！', isSys: true },
    { sender: '★小宇★', text: '剛撥接上線！用 3D 鍵盤回妳', isMe: true }
  ];

  function drawMsnBuddyIcon(x, y, online = true) {
    ctx.fillStyle = online ? '#39b54a' : '#ef5350';
    ctx.beginPath();
    ctx.arc(x, y - 4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y + 6, 7, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  function drawMsnMessenger() {
    // 經典 Windows XP 藍天草原風格底色
    const bg = ctx.createLinearGradient(0, 0, 0, 352);
    bg.addColorStop(0, '#2a7ae2');
    bg.addColorStop(0.62, '#78b8f5');
    bg.addColorStop(0.65, '#4ba832');
    bg.addColorStop(1, '#2f7a1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 352);

    // 左側：MSN Messenger 7.5 主聯絡人視窗
    const wx = 12;
    const wy = 14;
    ctx.fillStyle = '#eef5fc';
    ctx.fillRect(wx, wy, 198, 320);
    ctx.strokeStyle = '#1c539e';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, 198, 320);

    // MSN 經典弧形漸層藍標題列
    const hdr = ctx.createLinearGradient(wx, wy, wx, wy + 58);
    hdr.addColorStop(0, '#2b6cc4');
    hdr.addColorStop(0.45, '#599be8');
    hdr.addColorStop(1, '#d8ebfa');
    ctx.fillStyle = hdr;
    ctx.fillRect(wx + 1, wy + 1, 196, 58);

    // 雙小人 MSN Logo
    drawMsnBuddyIcon(wx + 18, wy + 16, true);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MSN Messenger 7.5', wx + 32, wy + 19);

    // 個人大頭貼框與中二狀態暱稱
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(wx + 8, wy + 28, 34, 34);
    ctx.strokeStyle = '#39b54a';
    ctx.strokeRect(wx + 8, wy + 28, 34, 34);
    ctx.fillStyle = '#ff9800';
    ctx.beginPath(); ctx.arc(wx + 25, wy + 45, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#15345c';
    ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
    ctx.fillText('★小宇★ (線上)', wx + 48, wy + 43);
    ctx.fillStyle = '#4e6782';
    ctx.font = '11px "Noto Sans TC", sans-serif';
    ctx.fillText('♪ 聽周杰倫・勿密', wx + 48, wy + 60);

    // 線上聯絡人分組清單
    ctx.fillStyle = '#1b4f8c';
    ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
    ctx.fillText('▼ 線上好友 (4/18)', wx + 10, wy + 84);
    const friends = [
      ['小美 ♪ 想睡覺', true],
      ['阿明 (打CS找我)', true],
      ['班花-Candy★', true],
      ['老王 (離開)', false],
      ['大雄 (忙碌)', false]
    ];
    friends.forEach(([name, on], i) => {
      const fy = wy + 106 + i * 28;
      drawMsnBuddyIcon(wx + 20, fy - 4, on);
      ctx.fillStyle = on ? '#1b2b3d' : '#6c7a89';
      ctx.font = '12px "Noto Sans TC", sans-serif';
      ctx.fillText(name, wx + 34, fy);
    });

    // 右側：MSN 聊天視窗（會隨「來電震動」真實劇烈抖動！）
    const shakeX = nudgeShake > 0 ? Math.sin(tick * 2.4) * 7 : 0;
    const shakeY = nudgeShake > 0 ? Math.cos(tick * 2.8) * 5 : 0;
    if (nudgeShake > 0) nudgeShake--;

    const cx = 220 + shakeX;
    const cy = 22 + shakeY;
    ctx.fillStyle = '#f7fbff';
    ctx.fillRect(cx, cy, 278, 266);
    ctx.strokeStyle = '#1c539e';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, 278, 266);

    // 聊天視窗標題列
    ctx.fillStyle = '#2563b8';
    ctx.fillRect(cx + 1, cy + 1, 276, 26);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
    ctx.fillText('小美 - 交談中 (MSN)', cx + 10, cy + 18);

    // 對方大頭貼與聊天氣泡區
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + 8, cy + 34, 198, 152);
    ctx.strokeStyle = '#a4c2e0';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 8, cy + 34, 198, 152);

    // 右側對方 MSN 顯示圖片框
    ctx.fillStyle = '#ffd6e7';
    ctx.fillRect(cx + 214, cy + 36, 54, 54);
    ctx.strokeStyle = '#7ba6d6';
    ctx.strokeRect(cx + 214, cy + 36, 54, 54);
    ctx.fillStyle = '#e91e63';
    ctx.beginPath(); ctx.arc(cx + 241, cy + 63, 16, 0, Math.PI * 2); ctx.fill();

    // 動態對話紀錄（顯示真實打字送出的最新 4 則訊息！）
    const visibleMsgs = sentMessages.slice(-4);
    visibleMsgs.forEach((m, i) => {
      const my = cy + 50 + i * 33;
      if (m.isSys) {
        ctx.fillStyle = '#d32f2f';
        ctx.font = 'bold 11.5px "Noto Sans TC", sans-serif';
        ctx.fillText(m.text, cx + 14, my + 8);
      } else {
        ctx.fillStyle = m.isMe ? '#1e5aa8' : '#4b6584';
        ctx.font = '10.5px "Noto Sans TC", sans-serif';
        ctx.fillText(`${m.sender} 說：`, cx + 14, my);
        ctx.fillStyle = '#111';
        ctx.font = '12.5px "Noto Sans TC", sans-serif';
        ctx.fillText(m.text.slice(0, 18), cx + 18, my + 16);
      }
    });

    // 下方文字輸入框（即時顯示使用者敲 3D 鍵盤／實體鍵盤打出的字＋閃爍游標！）
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx + 8, cy + 196, 200, 58);
    ctx.strokeRect(cx + 8, cy + 196, 200, 58);
    ctx.fillStyle = '#111';
    ctx.font = 'bold 14px monospace, "Noto Sans TC"';
    const cursor = tick % 10 < 5 ? '|' : '';
    const displayInput = typedBuffer ? `${typedBuffer.slice(-16)}${cursor}` : `點3D鍵盤打字...${cursor}`;
    ctx.fillStyle = typedBuffer ? '#0d47a1' : '#8a99aa';
    ctx.fillText(displayInput, cx + 14, cy + 226);

    ctx.fillStyle = '#d6e6f7';
    ctx.fillRect(cx + 214, cy + 196, 54, 58);
    ctx.strokeRect(cx + 214, cy + 196, 54, 58);
    ctx.fillStyle = '#163b6b';
    ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
    ctx.fillText('傳送', cx + 227, cy + 230);

    // ★ 經典右下角滑出式「MSN 好友上線通知吐司」！★
    const toastSlide = Math.min(1, ((tick % 90) < 55 ? (tick % 90) / 10 : Math.max(0, (68 - (tick % 90)) / 12)));
    if (toastSlide > 0.05) {
      const ty = 352 - toastSlide * 58;
      ctx.fillStyle = 'rgba(225, 240, 255, 0.96)';
      ctx.fillRect(326, ty, 178, 54);
      ctx.strokeStyle = '#3c78c8';
      ctx.lineWidth = 2;
      ctx.strokeRect(326, ty, 178, 54);
      drawMsnBuddyIcon(344, ty + 27, true);
      ctx.fillStyle = '#143b6b';
      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      ctx.fillText('阿明 剛剛上線了！', 360, ty + 24);
      ctx.fillStyle = '#557294';
      ctx.font = '11px "Noto Sans TC", sans-serif';
      ctx.fillText('按這裡傳送即時訊息', 360, ty + 42);
    }

    // 經典 XP 藍綠工作列＋開始鍵＋即時時鐘
    ctx.fillStyle = '#245edb';
    ctx.fillRect(0, 352, 512, 32);
    ctx.fillStyle = '#3c9e36';
    ctx.fillRect(0, 352, 74, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
    ctx.fillText('開始', 20, 374);
    const sec = String(Math.floor(tick / 6) % 60).padStart(2, '0');
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`PM 08:25:${sec}`, 412, 373);
  }

  function draw() {
    tick++;
    if (mode === 0) {
      // Win98 經典藍綠桌面＋檔案複製動態進度條！
      ctx.fillStyle = '#008080';
      ctx.fillRect(0, 0, 512, 384);
      const icons = ['我的電腦', 'MSN 7.5', 'IE 瀏覽器', '仙劍存檔'];
      icons.forEach((lbl, i) => {
        ctx.fillStyle = '#f5e050';
        ctx.fillRect(22, 18 + i * 74, 34, 30);
        ctx.fillStyle = '#ffffff';
        ctx.font = '13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(lbl, 14, 66 + i * 74);
      });
      // 複製視窗
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(130, 74, 336, 196);
      ctx.fillStyle = '#000080';
      ctx.fillRect(134, 78, 328, 28);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px "Noto Sans TC", sans-serif';
      ctx.fillText('正在從 3.5 吋軟碟 (A:) 複製...', 144, 98);
      ctx.fillStyle = '#222';
      ctx.font = '15px "Noto Sans TC", sans-serif';
      ctx.fillText('期末報告_最終版_v3.doc', 152, 146);
      // 動態藍格子進度條
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(152, 174, 290, 26);
      ctx.strokeStyle = '#666';
      ctx.strokeRect(152, 174, 290, 26);
      const blocks = (Math.floor(tick / 4) % 18) + 1;
      ctx.fillStyle = '#000080';
      for (let b = 0; b < blocks; b++) ctx.fillRect(156 + b * 15.5, 178, 12, 18);
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(0, 352, 512, 32);
      ctx.fillStyle = '#dfdfdf';
      ctx.fillRect(4, 356, 76, 24);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 15px "Noto Sans TC", sans-serif';
      ctx.fillText('開始', 22, 373);
    } else if (mode === 1) {
      drawMsnMessenger();
    } else if (mode === 2) {
      // Yahoo 即時通 7.5（叮咚視窗微震！）
      const sx = nudgeShake > 0 ? Math.sin(tick * 2.2) * 6 : 0;
      if (nudgeShake > 0) nudgeShake--;
      ctx.fillStyle = '#1f5e9e';
      ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#f2eff7';
      ctx.fillRect(46 + sx, 30, 420, 314);
      ctx.fillStyle = '#6a1b9a';
      ctx.fillRect(46 + sx, 30, 420, 38);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Yahoo! 奇摩即時通 7.5', 62 + sx, 56);
      ctx.fillStyle = '#d32f2f';
      ctx.font = 'bold 21px "Noto Sans TC", sans-serif';
      ctx.fillText('【叮咚！】小美 震動了你的視窗！', 64 + sx, 114);
      ctx.fillStyle = '#222';
      ctx.font = '18px "Noto Sans TC", sans-serif';
      ctx.fillText('小美：安安幾歲住哪？快上 MSN！', 64 + sx, 162);
      ctx.fillText('我：剛 56K 撥接上線！家裡電話佔線中', 64 + sx, 204);
      ctx.fillStyle = '#0277bd';
      ctx.fillText(`56K 撥接連線中... 48.0 Kbps  ${'.'.repeat((tick % 4) + 1)}`, 64 + sx, 296);
    } else if (mode === 3) {
      // 無名小站（人氣即時跳升＋跑馬燈！）
      ctx.fillStyle = '#ffeef6';
      ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#ff6fa5';
      ctx.fillRect(0, 0, 512, 58);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 25px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('★ 無名小站・我的青春相簿 ★', 58, 38);
      const pop = 131499 + Math.floor(tick / 10);
      ctx.fillStyle = '#444';
      ctx.font = '20px "Noto Sans TC", sans-serif';
      ctx.fillText(`今日人氣：${520 + (Math.floor(tick / 10) % 99)}   累積人氣：${pop}`, 46, 112);
      ctx.fillText('誰來我家：阿明、小華、班花、Candy...', 46, 158);
      // 跑馬燈
      ctx.fillStyle = '#e91e63';
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      const mx = 520 - ((tick * 5) % 920);
      ctx.fillText('♪ 歡迎來到我的無名～灌水記得回踩喔！背景音樂：勇氣.mid ♪', mx, 224);
      ctx.fillStyle = '#333';
      ctx.font = '18px "Noto Sans TC", sans-serif';
      ctx.fillText('[ 留言板 ] 頭香！推一個！下次相簿密碼多少？', 46, 286);
    } else if (mode === 4) {
      // ★ 經典 Windows 98 星空穿越 (Starfield) ＋ Mystify 彩色霓虹多邊形 ＋ 彈跳經典標誌螢幕保護程式！★
      ctx.fillStyle = '#04050a';
      ctx.fillRect(0, 0, 512, 384);

      // 1. 高速星空穿越 Starfield
      stars.forEach((s) => {
        s.z -= 5.5;
        if (s.z <= 4) {
          s.x = (Math.random() - 0.5) * 480;
          s.y = (Math.random() - 0.5) * 340;
          s.z = 250;
        }
        const px = 256 + (s.x / s.z) * 140;
        const py = 192 + (s.y / s.z) * 140;
        const size = Math.max(1.5, (1 - s.z / 250) * 5.2);
        const lum = Math.min(255, Math.floor((1 - s.z / 250) * 255));
        ctx.fillStyle = `rgb(${lum},${lum},255)`;
        ctx.fillRect(px, py, size, size);
      });

      // 2. 經典 Mystify 彩色飛梭變形幾何線條（拖尾 4 層！）
      for (let layer = 0; layer < 4; layer++) {
        const t = (tick - layer * 2.5) * 0.045;
        ctx.strokeStyle = layer === 0 ? '#00f5d4' : `rgba(255, 78, 205, ${0.7 - layer * 0.18})`;
        ctx.lineWidth = layer === 0 ? 2.4 : 1.5;
        ctx.beginPath();
        for (let p = 0; p < 4; p++) {
          const x = 256 + Math.sin(t * (1.1 + p * 0.35) + p * 1.7) * 210;
          const y = 192 + Math.cos(t * (0.9 + p * 0.42) + p * 2.1) * 145;
          if (p === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // 3. 撞邊界自動換色的經典彈跳「Windows 98」螢保標誌！
      dvdX += dvdVx;
      dvdY += dvdVy;
      if (dvdX < 16 || dvdX > 364) { dvdVx = -dvdVx; dvdColorIdx++; }
      if (dvdY < 16 || dvdY > 316) { dvdVy = -dvdVy; dvdColorIdx++; }
      const pal = ['#00e5ff', '#ffca28', '#ff4081', '#69f0ae', '#b388ff'];
      const col = pal[dvdColorIdx % pal.length];
      ctx.fillStyle = 'rgba(10, 12, 24, 0.72)';
      ctx.fillRect(dvdX, dvdY, 132, 52);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(dvdX, dvdY, 132, 52);
      // 4 色經典小視窗方塊
      const sqs = ['#ff3b30', '#4cd964', '#007aff', '#ffcc00'];
      sqs.forEach((sc, i) => {
        ctx.fillStyle = sc;
        ctx.fillRect(dvdX + 12 + (i % 2) * 13, dvdY + 13 + Math.floor(i / 2) * 13, 10, 10);
      });
      ctx.fillStyle = col;
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Win 98', dvdX + 46, dvdY + 32);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#ddd';
      ctx.fillText('SCREENSAVER', dvdX + 46, dvdY + 45);
    } else {
      // 藍色當機畫面 BSOD ＋閃爍 DOS 游標
      ctx.fillStyle = '#0000aa';
      ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(190, 54, 132, 30);
      ctx.fillStyle = '#0000aa';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Windows', 214, 76);
      ctx.fillStyle = '#ffffff';
      ctx.font = '18px monospace';
      ctx.fillText('A fatal exception 0E has occurred', 44, 136);
      ctx.fillText('at 0028:C0011E36 in VXD VMM(01).', 44, 168);
      ctx.fillText('Press any key to continue' + (tick % 12 < 6 ? '_' : ' '), 44, 240);
      ctx.font = '20px "Noto Sans TC", sans-serif';
      ctx.fillText('（慘了，剛剛報告還沒按存檔！）', 44, 306);
    }
    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    nextMode() {
      mode = (mode + 1) % 6;
      if (mode === 1 || mode === 2) nudgeShake = 22;
      draw();
      return mode;
    },
    /** 從 3D 立體鍵盤或實體鍵盤真實打字進 MSN 視窗！ */
    typeKey(label) {
      mode = 1; // 打字時自動切換到超仿真 MSN Messenger 7.5！
      if (label === 'BKSP') {
        typedBuffer = typedBuffer.slice(0, -1);
      } else if (label === 'ENTER') {
        const msgText = typedBuffer.trim() || '安安！我在懷舊時光屋！';
        sentMessages.push({ sender: '★小宇★', text: msgText, isMe: true });
        typedBuffer = '';
        nudgeShake = 18;
        // 模擬小美自動秒回
        const replies = ['哈哈真的假的！快上無名看相簿！', 'XD 剛剛我還傳來電震動給你！', '放學去網咖打 CS 嗎？', '收到！晚點 BB Call 找你喔～'];
        const reply = replies[sentMessages.length % replies.length];
        sentMessages.push({ sender: '小美', text: reply, isMe: false });
      } else if (label === 'SPACE') {
        typedBuffer += ' ';
      } else if (label.length === 1) {
        if (typedBuffer.length < 24) typedBuffer += label;
      }
      draw();
      return { buffer: typedBuffer, sent: label === 'ENTER' };
    },
    update() {
      draw();
    }
  };
}

/**
 * 10. CD 隨身聽 Discman 機身弧形單色 LCD 小螢幕動態控制器
 */
export function createCdLcdController() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  let playing = false;
  let track = 1;
  let sec = 0;

  function draw() {
    ctx.fillStyle = '#9aa88a';
    ctx.fillRect(0, 0, 256, 80);
    ctx.strokeStyle = '#2d3625';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 250, 74);

    ctx.fillStyle = '#182114';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ESP 40s  BASS [MAX]', 12, 22);
    ctx.font = 'bold 34px monospace';
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    const sym = playing ? '>' : '||';
    ctx.fillText(`${sym} 0${track}  ${mm}:${ss}`, 12, 62);
    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    setState(isPlaying, trackDelta = 0) {
      playing = isPlaying;
      if (trackDelta !== 0) {
        track = ((track - 1 + trackDelta + 9) % 9) + 1;
        sec = 0;
      }
      draw();
      return { playing, track };
    },
    tick() {
      if (playing) {
        sec++;
        draw();
      }
    }
  };
}

/**
 * 3. 口紅型 MP3 藍色冷光螢幕（歌名跑馬燈＋10 軌動態跳動 EQ 頻譜柱！）
 */
export function createMp3ScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const tracks = ['01. 雙截棍.mp3', '02. 遇見.mp3', '03. 勇氣.mp3', '04. 溫柔.mp3', '05. 十年.mp3'];
  let idx = 0;
  let tick = 0;
  let isPlaying = true;

  function draw() {
    tick++;
    ctx.fillStyle = '#072a6b';
    ctx.fillRect(0, 0, 256, 96);

    ctx.fillStyle = '#70f8ff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    const sec = String(Math.floor(tick / 6) % 60).padStart(2, '0');
    ctx.fillText(`128Kbps  EQ:POP  01:${sec}`, 10, 20);

    // 歌名微跑馬燈
    ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
    const offset = isPlaying ? Math.sin(tick * 0.06) * 8 : 0;
    ctx.fillText(tracks[idx], 10 + offset, 50);

    // 10 條即時隨音樂跳動的 OLED 頻譜柱！
    for (let i = 0; i < 10; i++) {
      const h = isPlaying ? 8 + Math.abs(Math.sin(tick * 0.35 + i * 0.9)) * 26 : 4;
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(10 + i * 24, 90 - h, 17, h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(10 + i * 24, 86 - h, 17, 3);
    }

    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    nextTrack() {
      idx = (idx + 1) % tracks.length;
      isPlaying = true;
      draw();
      return { idx, title: tracks[idx] };
    },
    update() {
      draw();
    }
  };
}

/**
 * 4. ★ 真實可玩！Game Boy 四階豆綠液晶《俄羅斯方塊 TETRIS》完整實戰引擎 ★
 * 支援 10×16 棋盤、7種標準四格骨牌(I/O/T/S/Z/J/L)、牆踢旋轉、落點虛影、滿行消除閃爍、計分升級與 GAME OVER 重玩！
 */
export function createGameboyScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;

  const COLS = 10;
  const ROWS = 16;
  const CELL = 12;
  const BOARD_X = 18;
  const BOARD_Y = 16;

  // 7 種經典俄羅斯方塊標準旋轉表
  const TETROMINOES = [
    [[0, 1], [1, 1], [2, 1], [3, 1]], // I
    [[1, 0], [2, 0], [1, 1], [2, 1]], // O
    [[1, 0], [0, 1], [1, 1], [2, 1]], // T
    [[1, 0], [2, 0], [0, 1], [1, 1]], // S
    [[0, 0], [1, 0], [1, 1], [2, 1]], // Z
    [[0, 0], [0, 1], [1, 1], [2, 1]], // J
    [[2, 0], [0, 1], [1, 1], [2, 1]]  // L
  ];

  let board = [];
  let bag = [];
  let current = null;
  let nextType = 0;
  let score = 0;
  let lines = 0;
  let level = 1;
  let paused = false;
  let gameOver = false;
  let manualActive = false; // 待機自動演示 → 玩家一按即刻切入真玩模式！
  let clearFlashRows = [];
  let flashFrames = 0;
  let gravityCounter = 0;

  function refillBag() {
    bag = [0, 1, 2, 3, 4, 5, 6];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }

  function pullFromBag() {
    if (!bag.length) refillBag();
    return bag.pop();
  }

  function cloneCells(type) {
    return TETROMINOES[type].map(([x, y]) => [x, y]);
  }

  function collides(cells, ox, oy) {
    for (let i = 0; i < cells.length; i++) {
      const nx = ox + cells[i][0];
      const ny = oy + cells[i][1];
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
    return false;
  }

  function spawnPiece() {
    const type = nextType;
    nextType = pullFromBag();
    current = {
      type,
      cells: cloneCells(type),
      x: 3,
      y: 0
    };
    if (collides(current.cells, current.x, current.y)) {
      gameOver = true;
      return false;
    }
    return true;
  }

  function initBoard(withStarterStack = false) {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    if (withStarterStack) {
      // 開場保留 2 列懷舊殘局（各留 1 洞方便體驗一落就消行的爽感！）
      for (let x = 0; x < COLS; x++) {
        if (x !== 4 && x !== 5) board[ROWS - 1][x] = 1;
        if (x !== 4 && x !== 5 && x !== 8) board[ROWS - 2][x] = 1;
      }
    }
    bag = [];
    nextType = pullFromBag();
    score = 0;
    lines = 0;
    level = 1;
    paused = false;
    gameOver = false;
    clearFlashRows = [];
    flashFrames = 0;
    gravityCounter = 0;
    spawnPiece();
  }

  function getGhostY() {
    if (!current) return 0;
    let gy = current.y;
    while (!collides(current.cells, current.x, gy + 1)) gy++;
    return gy;
  }

  function lockPiece() {
    if (!current) return { cleared: 0, gameOver };
    current.cells.forEach(([cx, cy]) => {
      const bx = current.x + cx;
      const by = current.y + cy;
      if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) {
        board[by][bx] = current.type + 1;
      }
    });

    // 偵測滿行消除
    const fullRows = [];
    for (let r = 0; r < ROWS; r++) {
      if (board[r].every((v) => v > 0)) fullRows.push(r);
    }

    let cleared = fullRows.length;
    if (cleared > 0) {
      clearFlashRows = fullRows.slice();
      flashFrames = 6;
      const remaining = board.filter((_, r) => !fullRows.includes(r));
      while (remaining.length < ROWS) remaining.unshift(Array(COLS).fill(0));
      board = remaining;

      const pts = [0, 100, 300, 500, 800][cleared] || cleared * 200;
      score += pts * level;
      lines += cleared;
      level = 1 + Math.floor(lines / 8);
    }

    const ok = spawnPiece();
    return { cleared, gameOver: !ok, score, lines, level };
  }

  function drawBlock(px, py, size, style = 'dark') {
    if (style === 'ghost') {
      ctx.strokeStyle = '#306230';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 1.5, py + 1.5, size - 3, size - 3);
      return;
    }
    ctx.fillStyle = style === 'dark' ? '#0f380f' : '#306230';
    ctx.fillRect(px + 0.5, py + 0.5, size - 1, size - 1);
    ctx.fillStyle = style === 'dark' ? '#8bac0f' : '#9bbc0f';
    ctx.fillRect(px + 2.5, py + 2.5, size - 5, size - 5);
    ctx.fillStyle = style === 'dark' ? '#0f380f' : '#306230';
    ctx.fillRect(px + 4, py + 4, size - 8, size - 8);
  }

  function draw() {
    // 經典 DMG-01 四階豆綠螢幕底色
    ctx.fillStyle = '#9bbc0f';
    ctx.fillRect(0, 0, 256, 224);

    // 棋盤厚外框
    ctx.fillStyle = '#0f380f';
    ctx.fillRect(BOARD_X - 4, BOARD_Y - 4, COLS * CELL + 8, ROWS * CELL + 8);
    ctx.fillStyle = '#8bac0f';
    ctx.fillRect(BOARD_X, BOARD_Y, COLS * CELL, ROWS * CELL);

    // 極淡像素網格線
    ctx.strokeStyle = 'rgba(15, 56, 15, 0.14)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(BOARD_X + c * CELL, BOARD_Y);
      ctx.lineTo(BOARD_X + c * CELL, BOARD_Y + ROWS * CELL);
      ctx.stroke();
    }
    for (let r = 1; r < ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(BOARD_X, BOARD_Y + r * CELL);
      ctx.lineTo(BOARD_X + COLS * CELL, BOARD_Y + r * CELL);
      ctx.stroke();
    }

    // 已鎖定方塊
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c]) {
          drawBlock(BOARD_X + c * CELL, BOARD_Y + r * CELL, CELL, 'settled');
        }
      }
    }

    // 消行白綠閃爍光帶
    if (flashFrames > 0) {
      if (flashFrames % 2 === 0) {
        ctx.fillStyle = '#d4f046';
        clearFlashRows.forEach((r) => {
          ctx.fillRect(BOARD_X, BOARD_Y + r * CELL, COLS * CELL, CELL);
        });
      }
      flashFrames--;
    }

    // 落點虛影＋目前操控中的方塊
    if (current && !gameOver) {
      const gy = getGhostY();
      current.cells.forEach(([cx, cy]) => {
        if (gy + cy >= 0) drawBlock(BOARD_X + (current.x + cx) * CELL, BOARD_Y + (gy + cy) * CELL, CELL, 'ghost');
      });
      current.cells.forEach(([cx, cy]) => {
        if (current.y + cy >= 0) drawBlock(BOARD_X + (current.x + cx) * CELL, BOARD_Y + (current.y + cy) * CELL, CELL, 'dark');
      });
    }

    // 右側正宗 Game Boy HUD 計分欄
    const rx = 148;
    ctx.fillStyle = '#0f380f';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TETRIS', rx, 28);

    ctx.fillRect(rx, 33, 98, 2);

    ctx.font = 'bold 13px monospace';
    ctx.fillText('SCORE', rx, 52);
    ctx.font = 'bold 16px monospace';
    ctx.fillText(String(score).padStart(6, '0'), rx, 70);

    ctx.font = 'bold 13px monospace';
    ctx.fillText(`LV ${String(level).padStart(2, '0')}  LN ${String(lines).padStart(3, '0')}`, rx, 94);

    // NEXT 預覽小框
    ctx.strokeStyle = '#0f380f';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, 106, 94, 62);
    ctx.font = 'bold 12px monospace';
    ctx.fillText('NEXT', rx + 6, 120);
    const nCells = TETROMINOES[nextType];
    nCells.forEach(([bx, by]) => {
      drawBlock(rx + 18 + bx * 13, 128 + by * 13, 13, 'dark');
    });

    // 底部即時操作狀態提示
    ctx.fillStyle = '#0f380f';
    ctx.font = 'bold 11px "Noto Sans TC", monospace';
    if (gameOver) {
      ctx.fillStyle = '#0f380f';
      ctx.fillRect(BOARD_X + 6, BOARD_Y + 62, COLS * CELL - 12, 54);
      ctx.fillStyle = '#9bbc0f';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', BOARD_X + (COLS * CELL) / 2, BOARD_Y + 86);
      ctx.font = 'bold 11px monospace';
      ctx.fillText('PRESS START', BOARD_X + (COLS * CELL) / 2, BOARD_Y + 105);
      ctx.textAlign = 'left';
    } else if (paused) {
      ctx.fillStyle = '#0f380f';
      ctx.fillRect(BOARD_X + 12, BOARD_Y + 72, COLS * CELL - 24, 36);
      ctx.fillStyle = '#9bbc0f';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', BOARD_X + (COLS * CELL) / 2, BOARD_Y + 95);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#0f380f';
    ctx.font = 'bold 10.5px "Noto Sans TC", monospace';
    ctx.fillText(manualActive ? 'PLAYING!' : '按鍵開始玩', rx, 186);
    ctx.fillText('A旋轉 B瞬降', rx, 202);
    ctx.fillText('←→移 ↓落', rx, 216);

    tex.needsUpdate = true;
  }

  initBoard(true);
  draw();

  return {
    texture: tex,
    startManual() {
      manualActive = true;
      if (gameOver) initBoard(false);
      paused = false;
      draw();
      return { score, lines, level };
    },
    move(dx) {
      manualActive = true;
      if (gameOver) { initBoard(false); draw(); return { restarted: true }; }
      if (paused) return { paused: true };
      if (!collides(current.cells, current.x + dx, current.y)) {
        current.x += dx;
        draw();
        return { moved: true };
      }
      return { moved: false };
    },
    rotate() {
      manualActive = true;
      if (gameOver) { initBoard(false); draw(); return { restarted: true }; }
      if (paused) return { paused: true };
      if (current.type === 1) return { rotated: false }; // O 方塊不旋轉
      // 依 3x3 或 4x4 中心順時針旋轉 90°
      const dim = current.type === 0 ? 3 : 2;
      const rotated = current.cells.map(([cx, cy]) => [dim - cy, cx]);
      // 牆踢偏移表（貼左右牆時自動退 1~2 格！）
      const kicks = [0, -1, 1, -2, 2];
      for (const kx of kicks) {
        if (!collides(rotated, current.x + kx, current.y)) {
          current.cells = rotated;
          current.x += kx;
          draw();
          return { rotated: true };
        }
      }
      return { rotated: false };
    },
    softDrop() {
      manualActive = true;
      if (gameOver) { initBoard(false); draw(); return { restarted: true }; }
      if (paused) return { paused: true };
      if (!collides(current.cells, current.x, current.y + 1)) {
        current.y++;
        score += 1;
        draw();
        return { moved: true, locked: false, cleared: 0, score, lines };
      }
      const res = lockPiece();
      draw();
      return { moved: false, locked: true, ...res };
    },
    hardDrop() {
      manualActive = true;
      if (gameOver) { initBoard(false); draw(); return { restarted: true }; }
      if (paused) return { paused: true };
      const gy = getGhostY();
      const dist = gy - current.y;
      current.y = gy;
      score += dist * 2;
      const res = lockPiece();
      draw();
      return { dropped: dist, locked: true, ...res };
    },
    toggleStart() {
      manualActive = true;
      if (gameOver) {
        initBoard(false);
        draw();
        return { restarted: true, paused: false };
      }
      paused = !paused;
      draw();
      return { restarted: false, paused };
    },
    resetGame() {
      manualActive = true;
      initBoard(false);
      draw();
      return { restarted: true };
    },
    /** 主動畫迴圈定時重力下落（待機時也會輕鬆示範，一按鍵即全手動實戰！） */
    tick() {
      if (paused) return { cleared: 0, gameOver: false };
      if (gameOver) {
        if (!manualActive) {
          initBoard(true);
          draw();
        }
        return { cleared: 0, gameOver: true };
      }
      gravityCounter++;
      const interval = Math.max(2, 6 - Math.min(4, level - 1));
      if (gravityCounter < interval) {
        if (flashFrames > 0) draw();
        return { cleared: 0, gameOver: false };
      }
      gravityCounter = 0;

      if (!collides(current.cells, current.x, current.y + 1)) {
        current.y++;
        draw();
        return { cleared: 0, gameOver: false };
      }
      const res = lockPiece();
      draw();
      return res;
    }
  };
}

/**
 * 5. ★ 真實可玩！Nokia 3310 單色像素《貪食蛇 II》實戰引擎 ★
 * 支援 3D 按鍵 (2上/4左/6右/8下) 與鍵盤方向鍵控制方向吃蘋果，身體越吃越長！
 */
export function createNokiaScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;

  const COLS = 18;
  const ROWS = 10;
  const CELL = 12;
  const OX = 20;
  const OY = 46;

  let snake = [{ x: 8, y: 5 }, { x: 7, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 5 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 13, y: 5 };
  let score = 0;
  let manual = false;
  let tickCount = 0;

  function placeFood() {
    for (let tries = 0; tries < 40; tries++) {
      const fx = Math.floor(Math.random() * COLS);
      const fy = Math.floor(Math.random() * ROWS);
      if (!snake.some((s) => s.x === fx && s.y === fy)) {
        food = { x: fx, y: fy };
        return;
      }
    }
  }

  function resetSnake() {
    snake = [{ x: 8, y: 5 }, { x: 7, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 5 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    placeFood();
  }

  function draw() {
    ctx.fillStyle = '#89a865';
    ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = '#1e2e14';
    ctx.lineWidth = 4;
    ctx.strokeRect(OX - 6, OY - 6, COLS * CELL + 12, ROWS * CELL + 12);

    ctx.fillStyle = '#1a2910';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SNAKE II  ${String(score).padStart(4, '0')}`, 16, 26);

    // 蘋果食物（Nokia 經典十字菱形）
    const fx = OX + food.x * CELL;
    const fy = OY + food.y * CELL;
    ctx.fillRect(fx + 4, fy + 1, 4, 10);
    ctx.fillRect(fx + 1, fy + 4, 10, 4);

    // 蛇身與蛇頭
    snake.forEach((seg, idx) => {
      const sx = OX + seg.x * CELL;
      const sy = OY + seg.y * CELL;
      ctx.fillStyle = '#1a2910';
      ctx.fillRect(sx + 1, sy + 1, CELL - 2, CELL - 2);
      if (idx === 0) {
        ctx.fillStyle = '#89a865';
        ctx.fillRect(sx + 3, sy + 3, 2, 2);
      }
    });

    ctx.fillStyle = '#1a2910';
    ctx.font = 'bold 11px "Noto Sans TC", monospace';
    ctx.fillText(manual ? '實戰中：2/4/6/8或方向鍵' : '點鍵盤2/4/6/8真玩貪食蛇', 16, 184);

    tex.needsUpdate = true;
  }

  function stepOnce() {
    tickCount++;
    // 待機自動巡航走向食物，一旦玩家操作立即交給玩家！
    if (!manual) {
      const head = snake[0];
      if (head.x !== food.x) nextDir = { x: head.x < food.x ? 1 : -1, y: 0 };
      else if (head.y !== food.y) nextDir = { x: 0, y: head.y < food.y ? 1 : -1 };
      if (nextDir.x === -dir.x && nextDir.y === -dir.y) nextDir = dir;
    }

    dir = { ...nextDir };
    const nh = {
      x: (snake[0].x + dir.x + COLS) % COLS,
      y: (snake[0].y + dir.y + ROWS) % ROWS
    };

    // 撞到自己身體重新開局
    if (manual && snake.some((s) => s.x === nh.x && s.y === nh.y)) {
      const finalScore = score;
      resetSnake();
      draw();
      return { ate: false, crashed: true, score: finalScore };
    }

    snake.unshift(nh);
    let ate = false;
    if (nh.x === food.x && nh.y === food.y) {
      score += 10;
      ate = true;
      if (snake.length > 48) snake.pop();
      placeFood();
    } else {
      snake.pop();
    }
    draw();
    return { ate, crashed: false, score };
  }

  draw();
  return {
    texture: tex,
    setDir(dx, dy) {
      manual = true;
      if (dx === -dir.x && dy === -dir.y) return { score, turned: false };
      nextDir = { x: dx, y: dy };
      const res = stepOnce();
      return { ...res, turned: true };
    },
    advance() {
      manual = true;
      // 往順時針轉彎一次方便單鍵連點也很好玩
      nextDir = { x: -dir.y, y: dir.x };
      const res = stepOnce();
      return res.score;
    },
    tick() {
      return stepOnce();
    }
  };
}

/**
 * 6. NDS Lite 雙螢幕動態對戰控制器（閃電特效＋血條律動！）
 */
export function createNdsScreensController() {
  const cTop = document.createElement('canvas');
  cTop.width = 320;
  cTop.height = 240;
  const t = cTop.getContext('2d');
  const topTex = new THREE.CanvasTexture(cTop);
  topTex.colorSpace = THREE.SRGBColorSpace;

  const cBot = document.createElement('canvas');
  cBot.width = 320;
  cBot.height = 240;
  const b = cBot.getContext('2d');
  const botTex = new THREE.CanvasTexture(cBot);
  botTex.colorSpace = THREE.SRGBColorSpace;

  let tick = 0;
  let hp = 118;

  function draw() {
    tick++;
    const sky = t.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, '#58aef5');
    sky.addColorStop(1, '#e1f5fe');
    t.fillStyle = sky;
    t.fillRect(0, 0, 320, 240);
    t.fillStyle = '#66bb6a';
    t.fillRect(0, 150, 320, 90);

    // 敵我對戰圓臺與呼吸律動
    const bob = Math.sin(tick * 0.25) * 4;
    t.fillStyle = '#a5d6a7';
    t.beginPath(); t.ellipse(230, 130, 62, 22, 0, 0, Math.PI * 2); t.fill();
    t.fillStyle = '#ffca28';
    t.beginPath(); t.arc(230, 96 + bob, 24, 0, Math.PI * 2); t.fill();
    // 閃電特效
    if (tick % 30 < 8) {
      t.strokeStyle = '#ffeb3b';
      t.lineWidth = 5;
      t.beginPath();
      t.moveTo(212, 30); t.lineTo(242, 72); t.lineTo(218, 80); t.lineTo(246, 122);
      t.stroke();
      hp = Math.max(24, hp - 2);
      if (hp <= 24) hp = 118;
    }

    // 血條框
    t.fillStyle = '#fff';
    t.fillRect(18, 20, 144, 46);
    t.strokeStyle = '#333';
    t.lineWidth = 3;
    t.strokeRect(18, 20, 144, 46);
    t.fillStyle = '#111';
    t.font = 'bold 16px monospace';
    t.textAlign = 'left';
    t.fillText('PIKA  Lv.50', 26, 40);
    t.fillStyle = hp > 55 ? '#4caf50' : '#ff9800';
    t.fillRect(26, 48, hp, 9);
    topTex.needsUpdate = true;

    // 下螢幕觸控四色大按鈕（輪流高亮）
    b.fillStyle = '#263238';
    b.fillRect(0, 0, 320, 240);
    const activeBtn = Math.floor(tick / 16) % 4;
    const btns = [
      { x: 18, y: 20, w: 136, h: 92, c: '#ef5350', txt: '戰鬥 FIGHT' },
      { x: 166, y: 20, w: 136, h: 92, c: '#ffa726', txt: '背包 BAG' },
      { x: 18, y: 128, w: 136, h: 92, c: '#66bb6a', txt: '夥伴 TEAM' },
      { x: 166, y: 128, w: 136, h: 92, c: '#42a5f5', txt: '逃跑 RUN' }
    ];
    btns.forEach((btn, i) => {
      b.fillStyle = btn.c;
      b.fillRect(btn.x, btn.y, btn.w, btn.h);
      b.strokeStyle = i === activeBtn ? '#ffeb3b' : '#ffffff';
      b.lineWidth = i === activeBtn ? 5 : 2;
      b.strokeRect(btn.x + 2, btn.y + 2, btn.w - 4, btn.h - 4);
      b.fillStyle = '#fff';
      b.font = 'bold 18px "Noto Sans TC", sans-serif';
      b.textAlign = 'center';
      b.fillText(btn.txt, btn.x + btn.w / 2, btn.y + 54);
    });
    botTex.needsUpdate = true;
  }

  draw();
  return { topTex, botTex, update: draw };
}

/**
 * 7. 初代雙面玻璃觸控手機動態螢幕（滑動解鎖銀白流光 Shimmer / 擬物化 App / 拋物線彈弓怒鳥！）
 */
export function createSmartphoneScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  let mode = 0; // 0: 鎖定畫面, 1: 擬物化主畫面, 2: 拋物線彈弓手遊
  let tick = 0;

  function draw() {
    tick++;
    if (mode === 0) {
      const grad = ctx.createLinearGradient(0, 0, 0, 384);
      grad.addColorStop(0, '#1e3c5c');
      grad.addColorStop(1, '#4c7ca3');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 384);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, 24, 256, 86);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 50px sans-serif';
      ctx.fillText('09:41', 128, 76);
      ctx.font = '15px "Noto Sans TC", sans-serif';
      ctx.fillText('2011年 6月24日 星期五', 128, 100);
      // 底部滑動解鎖條＋真實銀白流光掃過 (Shimmer)
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(0, 316, 256, 68);
      ctx.fillStyle = '#1b1b1e';
      ctx.fillRect(22, 330, 212, 40);
      ctx.fillStyle = '#dfe4ea';
      ctx.fillRect(26, 334, 48, 32);
      ctx.fillStyle = '#555';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('>', 50, 358);

      const shimmerX = 80 + ((tick * 6) % 160);
      const textGrad = ctx.createLinearGradient(shimmerX - 30, 0, shimmerX + 30, 0);
      textGrad.addColorStop(0, '#78909c');
      textGrad.addColorStop(0.5, '#ffffff');
      textGrad.addColorStop(1, '#78909c');
      ctx.fillStyle = textGrad;
      ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
      ctx.fillText('滑動來解鎖', 148, 357);
    } else if (mode === 1) {
      ctx.fillStyle = '#182433';
      ctx.fillRect(0, 0, 256, 384);
      const apps = [
        ['#4caf50', '訊息'], ['#ffb300', '照片'], ['#e53935', '憤怒鳥'], ['#8e24aa', '音樂'],
        ['#29b6f6', '天氣'], ['#fb8c00', '水果忍'], ['#00acc1', '神魔'], ['#546e7a', '設定']
      ];
      apps.forEach(([color, name], i) => {
        const c = i % 4;
        const r = Math.floor(i / 4);
        const x = 18 + c * 58;
        const y = 44 + r * 78;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 46, 46);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(x, y, 46, 21);
        if (i === 0) {
          // 紅色未讀角標
          ctx.fillStyle = '#ff1744';
          ctx.beginPath(); ctx.arc(x + 44, y + 2, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('3', x + 44, y + 6);
        }
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = '13px "Noto Sans TC", sans-serif';
        ctx.fillText(name, x + 23, y + 62);
      });
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, 320, 256, 64);
    } else {
      // 拋物線飛行的彈弓紅鳥打綠豬！
      ctx.fillStyle = '#81d4fa';
      ctx.fillRect(0, 0, 256, 384);
      ctx.fillStyle = '#558b2f';
      ctx.fillRect(0, 300, 256, 84);
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(46, 252, 10, 50);

      const u = (tick % 40) / 40;
      const bx = 52 + u * 155;
      const by = 248 - Math.sin(u * Math.PI) * 140;
      ctx.fillStyle = '#e53935';
      ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();

      // 右側木頭堡壘與綠豬（撞擊時晃動！）
      const hit = u > 0.85 ? 8 : 0;
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(168 + hit, 220, 12, 80);
      ctx.fillRect(220 + hit, 220, 12, 80);
      ctx.fillRect(162, 212 + hit, 76, 12);
      ctx.fillStyle = '#7cb342';
      ctx.beginPath(); ctx.arc(200 + hit, 282, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`SCORE: ${48200 + Math.floor(tick / 40) * 5000}`, 128, 42);
    }
    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    next() {
      mode = (mode + 1) % 3;
      draw();
      return mode;
    },
    update() {
      draw();
    }
  };
}

/**
 * 8. 電子雞像素動態控制器
 */
export function createTamagotchiScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  let frame = 0;
  let hunger = 4;

  function draw() {
    ctx.fillStyle = '#a3b88c';
    ctx.fillRect(0, 0, 192, 192);
    ctx.fillStyle = '#1b2615';
    const bounce = frame % 2 === 0 ? 0 : -10;
    const walkX = Math.round(Math.sin(frame * 0.5) * 20);
    const cx = 72 + walkX;
    const cy = 86 + bounce;
    ctx.fillRect(cx + 8, cy, 32, 8);
    ctx.fillRect(cx, cy + 8, 48, 32);
    ctx.fillRect(cx + 8, cy + 40, 32, 8);
    ctx.fillStyle = '#a3b88c';
    ctx.fillRect(cx + 12, cy + 16, 6, 6);
    ctx.fillRect(cx + 30, cy + 16, 6, 6);
    ctx.fillStyle = '#1b2615';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HAPPY:MAX', 16, 26);
    ctx.fillText(`FOOD :${'*'.repeat(hunger)}`, 16, 176);
    if (frame % 2 === 1) {
      ctx.fillRect(cx + 52, cy - 12, 8, 8);
      ctx.fillRect(cx + 64, cy - 12, 8, 8);
      ctx.fillRect(cx + 56, cy - 4, 12, 8);
    }
    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    feed() {
      hunger = Math.min(5, hunger + 1);
      frame++;
      draw();
      return hunger;
    },
    tick() {
      frame++;
      draw();
    }
  };
}

/**
 * 9. BB Call LCD 螢幕控制器（收訊背光閃爍！）
 */
export function createPagerScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const codes = [
    { num: '5201314', meaning: '我愛你一生一世' },
    { num: '045692', meaning: '你是我的最愛' },
    { num: '530', meaning: '我想你' },
    { num: '7758258', meaning: '親親我吧愛我吧' },
    { num: '095', meaning: '你找我' },
    { num: '881', meaning: '掰掰伊' }
  ];
  let idx = 0;
  let flash = 0;

  function draw() {
    ctx.fillStyle = flash % 2 === 1 ? '#a4dc70' : '#7ea858';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#314721';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 120);
    ctx.fillStyle = '#17260d';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`MSG 0${idx + 1}   19:45  [NEW]`, 16, 30);
    ctx.font = 'bold 42px monospace';
    ctx.fillText(codes[idx].num, 18, 84);
    ctx.font = '14px "Noto Sans TC", sans-serif';
    ctx.fillText(codes[idx].meaning, 18, 112);
    tex.needsUpdate = true;
  }

  draw();
  return {
    texture: tex,
    nextMessage() {
      idx = (idx + 1) % codes.length;
      flash = 10;
      draw();
      return codes[idx];
    },
    update() {
      if (flash > 0) {
        flash--;
        draw();
      }
    }
  };
}
