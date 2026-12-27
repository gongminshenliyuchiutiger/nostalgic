/**
 * 左下角吉祥物模組 (image/LiyuChillGuy.svg)
 * - 支援滑鼠與觸控自由拖曳到視窗任何位置
 * - 點擊（無位移）時跳出 5、6、7、8、9 年級生跨世代超有感懷舊金句
 */
export function initMascotWidget() {
  const widget = document.getElementById('mascot-widget');
  const bubble = document.getElementById('mascot-bubble');
  if (!widget || !bubble) return;

  const quotes = [
    '「大同電鍋ㄉㄚ一聲跳起來，就是阿嬤家最香的開飯暗號！」',
    '「轉開木殼真空管收音機，沙沙聲後傳出望春風最懷念！」',
    '「大紅牡丹花熱水瓶拔開軟木塞啵一聲，泡杯熱茶剛剛好～」',
    '「4、5 年級廟埕打實木釘心大陀螺，甩麻繩超帥氣！」',
    '「現在直接點擊 3D 物件本體就能馬上玩，快點純淨沉浸模式試試！」',
    '「撥盤黑電話轉到 0 的時候，喀啦啦啦要等好久才回彈！」',
    '「夏天把臉湊近鐵殼老電扇前面大喊啊———變機器人！」',
    '「去夜市打彈珠臺，最期待鋼珠滾進 x5 頭獎換香腸！」',
    '「卡帶絞帶免緊張，六角黃鉛筆插進 6 齒圓孔轉就對了！」',
    '「紅白機畫面花掉？拔出來對著 18 條金手指呼兩口氣！」',
    '「NDS 掀開上蓋抽出觸控筆，下課連線抓寶可夢啦！」',
    '「30 件跨越 4、5、6、7、8、9 年級的擬真藏品，直接點就能玩！」'
  ];

  let isDragging = false;
  let hasMoved = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;
  let bubbleTimer = null;

  function showBubble(customText = null) {
    const text = customText || quotes[Math.floor(Math.random() * quotes.length)];
    bubble.textContent = text;
    bubble.classList.remove('hidden');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 3800);
  }

  function onPointerDown(e) {
    isDragging = true;
    hasMoved = false;
    widget.classList.add('is-neon');

    const rect = widget.getBoundingClientRect();
    widget.style.left = `${rect.left}px`;
    widget.style.top = `${rect.top}px`;
    widget.style.bottom = 'auto';
    widget.style.right = 'auto';

    origLeft = rect.left;
    origTop = rect.top;
    startX = e.clientX;
    startY = e.clientY;

    widget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (Math.hypot(dx, dy) > 4) {
      hasMoved = true;
    }

    const maxLeft = window.innerWidth - widget.offsetWidth;
    const maxTop = window.innerHeight - widget.offsetHeight;

    const nextLeft = Math.max(0, Math.min(maxLeft, origLeft + dx));
    const nextTop = Math.max(0, Math.min(maxTop, origTop + dy));

    widget.style.left = `${nextLeft}px`;
    widget.style.top = `${nextTop}px`;
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    widget.classList.remove('is-neon');
    if (widget.hasPointerCapture(e.pointerId)) {
      widget.releasePointerCapture(e.pointerId);
    }

    if (!hasMoved) {
      showBubble();
    }
  }

  widget.addEventListener('pointerdown', onPointerDown);
  widget.addEventListener('pointermove', onPointerMove);
  widget.addEventListener('pointerup', onPointerUp);
  widget.addEventListener('pointercancel', onPointerUp);

  window.addEventListener('resize', () => {
    if (widget.style.top && widget.style.top !== 'auto') {
      const rect = widget.getBoundingClientRect();
      const maxLeft = window.innerWidth - widget.offsetWidth;
      const maxTop = window.innerHeight - widget.offsetHeight;
      widget.style.left = `${Math.max(0, Math.min(maxLeft, rect.left))}px`;
      widget.style.top = `${Math.max(0, Math.min(maxTop, rect.top))}px`;
    }
  });

  return { showBubble };
}
