import * as THREE from 'three';

/**
 * 建立帶真實圓角與立體倒角 (Bevel) 的工業設計外殼幾何體
 * 徹底取代生硬直角 BoxGeometry，讓塑膠與金屬邊緣自然捕捉真實環境高光
 */
export function createRoundedBoxGeometry(width, height, depth, radius = 0.04, bevel = 0.012, curveSegments = 6) {
  const r = Math.min(radius, width * 0.45, depth * 0.45);
  const shape = new THREE.Shape();
  const hw = width / 2 - bevel;
  const hd = depth / 2 - bevel;

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const extrudeDepth = Math.max(0.004, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: bevel > 0,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments
  });

  // 讓幾何體平放於 XZ 平面並中心對齊原點
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * 建立帶真正鏤空凹槽視窗的外框（用於卡式錄音帶貼紙、透明窗外框、VHS 視窗框）
 */
export function createFrameWithHoleGeometry(outerW, outerD, holeW, holeD, thickness = 0.008, cornerR = 0.02, holeOffsetZ = 0) {
  const shape = new THREE.Shape();
  const hw = outerW / 2;
  const hd = outerD / 2;
  const r = Math.min(cornerR, hw * 0.4, hd * 0.4);

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const hole = new THREE.Path();
  const ihw = holeW / 2;
  const ihd = holeD / 2;
  const ir = Math.min(cornerR * 0.7, ihw * 0.4, ihd * 0.4);
  const oz = holeOffsetZ;

  hole.moveTo(-ihw + ir, -ihd + oz);
  hole.lineTo(ihw - ir, -ihd + oz);
  hole.quadraticCurveTo(ihw, -ihd + oz, ihw, -ihd + ir + oz);
  hole.lineTo(ihw, ihd - ir + oz);
  hole.quadraticCurveTo(ihw, ihd + oz, ihw - ir, ihd + oz);
  hole.lineTo(-ihw + ir, ihd + oz);
  hole.quadraticCurveTo(-ihw, ihd + oz, -ihw, ihd - ir + oz);
  hole.lineTo(-ihw, -ihd + ir + oz);
  hole.quadraticCurveTo(-ihw, -ihd + oz, -ihw + ir, -ihd + oz);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 8
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);
  return geo;
}

/**
 * 建立「真實空心 6 齒卡式錄音帶捲軸」
 * 中間是真正鏤空圓孔，內側伸出 6 顆白色齒牙，外圈帶白色凸緣環
 */
export function createCassetteSpool(outerRadius = 0.068, innerRadius = 0.042, height = 0.046) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: '#ece9e1',
    roughness: 0.34,
    metalness: 0.04
  });

  // 鏤空環形本體（帶真正中心洞）
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const holePath = new THREE.Path();
  holePath.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  ringShape.holes.push(holePath);

  const ringGeo = new THREE.ExtrudeGeometry(ringShape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 32
  });
  ringGeo.rotateX(-Math.PI / 2);
  ringGeo.translate(0, -height / 2, 0);
  group.add(new THREE.Mesh(ringGeo, mat));

  // 6 顆向內突出的精密齒輪牙（六角鉛筆插進去就是卡住這 6 顆齒牙！）
  const toothGeo = new THREE.BoxGeometry(0.011, height * 0.92, 0.017);
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6;
    const tooth = new THREE.Mesh(toothGeo, mat);
    const tr = innerRadius - 0.006;
    tooth.position.set(Math.sin(angle) * tr, 0, Math.cos(angle) * tr);
    tooth.rotation.y = angle;
    group.add(tooth);
  }

  // 外圍三道白色結構肋條小刻痕（增加旋轉動態真實感）
  const tickMat = new THREE.MeshStandardMaterial({ color: '#c4bfb3', roughness: 0.5 });
  const tickGeo = new THREE.BoxGeometry(0.006, 0.004, outerRadius - innerRadius - 0.004);
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6 + Math.PI / 6;
    const tick = new THREE.Mesh(tickGeo, tickMat);
    const mr = (outerRadius + innerRadius) / 2;
    tick.position.set(Math.sin(angle) * mr, height / 2 + 0.002, Math.cos(angle) * mr);
    tick.rotation.y = angle;
    group.add(tick);
  }

  return group;
}

/**
 * 建立「真實 VHS 錄影帶內部捲盤（星形白色輻條＋外圍氧化鐵暗棕磁帶捲）」
 */
export function createVhsReelAssembly(tapeRadius = 0.21, hubRadius = 0.095, height = 0.08) {
  const group = new THREE.Group();

  // 內部深褐黑色氧化鐵磁帶捲（圓環）
  const tapeMat = new THREE.MeshStandardMaterial({
    color: '#231915',
    roughness: 0.36,
    metalness: 0.18
  });
  const tapeShape = new THREE.Shape();
  tapeShape.absarc(0, 0, tapeRadius, 0, Math.PI * 2, false);
  const tapeHole = new THREE.Path();
  tapeHole.absarc(0, 0, hubRadius * 0.95, 0, Math.PI * 2, true);
  tapeShape.holes.push(tapeHole);

  const tapeGeo = new THREE.ExtrudeGeometry(tapeShape, {
    depth: height * 0.82,
    bevelEnabled: false,
    curveSegments: 40
  });
  tapeGeo.rotateX(-Math.PI / 2);
  tapeGeo.translate(0, -height * 0.41, 0);
  const tapeMesh = new THREE.Mesh(tapeGeo, tapeMat);
  group.add(tapeMesh);

  // 上方透明塑膠法蘭盤（真實 VHS 捲盤上下兩片透明固定盤）
  const flangeMat = new THREE.MeshPhysicalMaterial({
    color: '#e8edf2',
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.36
  });
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(tapeRadius + 0.012, tapeRadius + 0.012, 0.006, 40), flangeMat);
  flange.position.y = height * 0.44;
  group.add(flange);

  // 白色精密中央捲軸與 5 條放射狀結構肋條（真實 VHS 捲芯長相！）
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f0eee9', roughness: 0.35 });
  const hubRing = new THREE.Shape();
  hubRing.absarc(0, 0, hubRadius, 0, Math.PI * 2, false);
  const hubHole = new THREE.Path();
  hubHole.absarc(0, 0, hubRadius * 0.42, 0, Math.PI * 2, true);
  hubRing.holes.push(hubHole);

  const hubGeo = new THREE.ExtrudeGeometry(hubRing, {
    depth: height * 0.95,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    curveSegments: 32
  });
  hubGeo.rotateX(-Math.PI / 2);
  hubGeo.translate(0, -height * 0.475, 0);
  group.add(new THREE.Mesh(hubGeo, whiteMat));

  // 中央帶金屬反光鎖定帽與 5 根放射肋條
  const ribGeo = new THREE.BoxGeometry(0.014, 0.012, hubRadius * 0.6);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const rib = new THREE.Mesh(ribGeo, whiteMat);
    rib.position.set(Math.sin(a) * hubRadius * 0.65, height * 0.46, Math.cos(a) * hubRadius * 0.65);
    rib.rotation.y = a;
    group.add(rib);
  }

  // 中央深灰軸心凹點
  const centerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(hubRadius * 0.4, hubRadius * 0.4, height * 0.5, 24),
    new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.5 })
  );
  group.add(centerCore);

  return { group, tapeMesh };
}

/**
 * 建立真實銀色十字金屬螺絲釘（點綴卡帶、電器、遊戲機背面與外殼細節）
 */
export function createScrew(radius = 0.012) {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: '#b8c0c8', metalness: 0.9, roughness: 0.22 });
  const head = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.006, 16), metalMat);
  const slotMat = new THREE.MeshBasicMaterial({ color: '#2a2e33' });
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.4, 0.007, radius * 0.25), slotMat);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.25, 0.007, radius * 1.4), slotMat);
  group.add(head, s1, s2);
  return group;
}

/**
 * 生成細微塑膠磨砂凹凸法線貼圖（BumpMap），消除光滑假感
 */
export function createMicroGrainBumpMap(size = 256, intensity = 22) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * intensity;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * 生成金屬拉絲紋理（用於 3.5 磁片滑蓋、MP3、黑膠唱盤）
 */
export function createBrushedMetalMap(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c8d0d8';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const shade = 188 + Math.floor((Math.random() - 0.5) * 32);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
