// ============================================================
// bottle.js — زجاجة العطر ثلاثية الأبعاد العائمة (v1 «لِحَاء»)
// بناء إجرائي كامل (بلا موديلات خارجية): زجاج transmission + سائل داخلي
// + ملصقات CanvasTexture. الحركة بنمط Vyra الموثّق: ScrollTrigger يقيس،
// ودالة نقية تحوّل التقدم إلى Pose، وتلطيف أسي لكل إطار يقود الوضع إليه.
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ---------- ملصقات مرسومة على قماش ---------- */
function makeLabelTexture({ title, sub, dark }) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 400;
  const g = c.getContext('2d');
  g.fillStyle = dark ? '#1c110a' : '#f8efe2';
  g.fillRect(0, 0, 512, 400);
  g.strokeStyle = dark ? '#c69a3f' : '#9e1b30';
  g.lineWidth = 6;
  g.strokeRect(18, 18, 476, 364);
  g.textAlign = 'center';
  g.fillStyle = dark ? '#e9d8b8' : '#4e2417';
  g.font = '600 44px Oswald, sans-serif';
  g.fillText('L I H A', 256, 104);
  g.font = dark ? 'italic 600 58px "Playfair Display", serif' : 'italic 600 58px "Playfair Display", serif';
  g.fillStyle = dark ? '#c69a3f' : '#9e1b30';
  g.fillText(title, 256, 216);
  g.font = '400 30px Oswald, sans-serif';
  g.fillStyle = dark ? '#b8a888' : '#6b5a4e';
  g.fillText(sub, 256, 282);
  g.font = '400 24px Oswald, sans-serif';
  g.fillText('PARFUMS — TAIF', 256, 336);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 126);
  grad.addColorStop(0, 'rgba(28,20,16,0.42)');
  grad.addColorStop(1, 'rgba(28,20,16,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- بناء الزجاجتين ---------- */
function buildAmberBottle(labelTex) {
  const group = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.06,
    transmission: 1, thickness: 0.35, ior: 1.5,
    attenuationColor: new THREE.Color(0xd98a2b), attenuationDistance: 0.55,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2,
  });
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.55, 0.6, 4, 0.1), glass);
  body.position.y = -0.1;
  const liquid = new THREE.Mesh(
    new RoundedBoxGeometry(1.0, 1.34, 0.47, 3, 0.08),
    new THREE.MeshPhysicalMaterial({ color: 0xc47a22, roughness: 0.18, clearcoat: 1 }),
  );
  liquid.position.y = -0.17;
  const gold = new THREE.MeshStandardMaterial({ color: 0xc69a3f, metalness: 1, roughness: 0.27 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.1, 32), gold);
  collar.position.y = 0.72;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.22, 32), gold);
  neck.position.y = 0.86;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32), gold);
  cap.scale.set(1, 0.84, 1);
  cap.position.y = 1.18;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.62),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.55 }),
  );
  label.position.set(0, -0.08, 0.325);
  group.add(body, liquid, collar, neck, cap, label);
  group.userData.height = 1.55;
  group.userData.liquidMat = liquid.material;
  group.userData.labelMat = label.material;
  return group;
}

function buildDarkJar(labelTex) {
  const group = new THREE.Group();
  const jarMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a1409, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.18,
  });
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.0, 0.72, 3, 0.08), jarMat);
  body.position.y = -0.25;
  const bronze = new THREE.MeshStandardMaterial({ color: 0x8a6a2f, metalness: 1, roughness: 0.35 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.2, 48), bronze);
  lid.position.y = 0.35;
  const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 48), bronze);
  lidTop.position.y = 0.47;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.58),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.5 }),
  );
  label.position.set(0, -0.28, 0.375);
  group.add(body, lid, lidTop, label);
  group.userData.height = 1.0;
  group.userData.labelMat = label.material;
  return group;
}

function buildSatellite(kind) {
  const group = new THREE.Group();
  if (kind === 'white') {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead9, roughness: 0.35, clearcoat: 0.6 });
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.85, 1.25, 0.5, 3, 0.09), mat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 24), mat);
    cap.position.y = 0.78;
    body.position.y = -0.1; cap.position.y = 0.68;
    group.add(body, cap);
  } else {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.08, transmission: 0.85, thickness: 0.3, ior: 1.5,
      attenuationColor: new THREE.Color(0x9a5a20), attenuationDistance: 0.4,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 1.5, 32), mat);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.4, 24),
      new THREE.MeshStandardMaterial({ color: 0x5a3a1a, metalness: 0.6, roughness: 0.4 }),
    );
    cap.position.y = 0.95;
    body.position.y = -0.15;
    group.add(body, cap);
  }
  return group;
}

/* ---------- الوضعيات (Poses) ---------- */
// x/y بكسر من نصف أبعاد الإطار المرئي عند العمق 0 (fx -1..1 من اليسار لليمين)
function makePoses(mobile) {
  const s = mobile ? 0.78 : 1;
  return [
    { a: 1, b: 0, fx: mobile ? 0 : -0.36, fy: 0.16, rotY: -0.3, rotZ: 0, scale: 1.08 * s, sat: 1 },
    { a: 0, b: 1, fx: mobile ? 0 : -0.42, fy: mobile ? -0.62 : 0.1, rotY: 0.55, rotZ: 0, scale: mobile ? 0.55 : 0.8, sat: 0 },
    { a: 0, b: 0, fx: 0, fy: 0, rotY: 0, rotZ: 0, scale: 0.001, sat: 0 },
    { a: 0, b: 1, fx: 0, fy: 0.02, rotY: 0.3, rotZ: 0, scale: 0.58 * s, sat: 0 },
    { a: 0, b: 1, fx: mobile ? 0 : -0.42, fy: 0.05, rotY: -0.2, rotZ: 0, scale: 0.47 * s, sat: 0 },
    { a: 0, b: 0, fx: 0, fy: 0, rotY: 0, rotZ: 0, scale: 0.001, sat: 0 },
    { a: 0, b: 1, fx: mobile ? 0 : -0.05, fy: -0.28, rotY: 0.15, rotZ: -0.55, scale: 0.68 * s, sat: 0 },
    { a: 0, b: 0, fx: 0, fy: 0, rotY: 0, rotZ: 0, scale: 0.001, sat: 0 },
  ];
}
const lerp = (a, b, t) => a + (b - a) * t;
function blendPoses(p, q, t) {
  return {
    a: lerp(p.a, q.a, t), b: lerp(p.b, q.b, t),
    fx: lerp(p.fx, q.fx, t), fy: lerp(p.fy, q.fy, t),
    rotY: lerp(p.rotY, q.rotY, t), rotZ: lerp(p.rotZ, q.rotZ, t),
    scale: lerp(p.scale, q.scale, t), sat: lerp(p.sat, q.sat, t),
  };
}

/* ---------- المشهد ---------- */
export function initBottleScene({ gsap, ScrollTrigger, reduced, onNotesProgress }) {
  const canvas = document.querySelector('#webglCanvas');
  const coarse = matchMedia('(pointer: coarse)').matches;
  let renderer;
  try {
    if (!window.WebGL2RenderingContext) throw new Error('no webgl2');
    renderer = new THREE.WebGLRenderer({
      canvas, antialias: !coarse, alpha: true, powerPreference: 'high-performance',
    });
  } catch {
    document.documentElement.classList.add('webgl-failed');
    const fb = document.querySelector('#bottleFallback');
    if (fb) fb.hidden = false;
    return null;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    document.documentElement.classList.add('webgl-failed');
    const fb = document.querySelector('#bottleFallback');
    if (fb) fb.hidden = false;
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0.2, 6.5);
  camera.lookAt(0, 0, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xfff1da, 2.2);
  key.position.set(3.5, 4.5, 4);
  const rim = new THREE.DirectionalLight(0xffd9a0, 1.1);
  rim.position.set(-4, 1.5, -2);
  scene.add(key, rim);

  const labelAmber = makeLabelTexture({ title: "Nuit d'Ambre", sub: 'AMBRE · BENZOIN', dark: false });
  const labelDark = makeLabelTexture({ title: 'Oud Fumé', sub: 'OUD · CUIR', dark: true });
  const bottleB = buildAmberBottle(labelAmber);
  const bottleA = buildDarkJar(labelDark);
  const satWhite = buildSatellite('white');
  const satTall = buildSatellite('tall');
  satWhite.position.set(-3.4, 1.15, -1.6);
  satWhite.scale.setScalar(0.55);
  satTall.position.set(3.5, -1.05, -1.8);
  satTall.scale.setScalar(0.5);
  satTall.rotation.z = 0.35;
  const satellites = new THREE.Group();
  satellites.add(satWhite, satTall);
  scene.add(bottleA, bottleB, satellites);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.5),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const mobile = () => matchMedia('(max-width: 1023px)').matches;
  let poses = makePoses(mobile());
  const target = { ...poses[0] };
  const current = { ...poses[0] };

  function resize() {
    const w = window.innerWidth; const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    renderer.setSize(w, h, false);
    renderer.transmissionResolutionScale = coarse ? 0.55 : 0.8;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    poses = makePoses(mobile());
  }
  resize();
  window.addEventListener('resize', resize);

  // هدف عام واحد من موضع السكرول (نمط Vyra): مراكز السيكشنات تُقاس،
  // ونقطة مرجعية (55% من ارتفاع الشاشة) تختار المقطع وتمزج الوضعيتين.
  // (النسخة الأولى بتريجر لكل سيكشن تصارعت: كل سيكشن كتب الهدف فوق السابق فظهرت الزجاجتان معًا.)
  const sections = [...document.querySelectorAll('[data-pose]')];
  let centers = [];
  function measureCenters() {
    centers = sections.map((s) => {
      const r = s.getBoundingClientRect();
      return r.top + window.scrollY + r.height / 2;
    });
  }
  measureCenters();
  ScrollTrigger.addEventListener('refresh', measureCenters);
  window.addEventListener('resize', measureCenters);

  function computeTarget() {
    if (centers.length < 2) return;
    const midY = window.scrollY + window.innerHeight * 0.55;
    let i = 0;
    while (i < centers.length - 2 && midY > centers[i + 1]) i++;
    const span = Math.max(1, centers[i + 1] - centers[i]);
    const t = Math.min(1, Math.max(0, (midY - centers[i]) / span));
    Object.assign(target, blendPoses(poses[i], poses[i + 1], t));
    // رفيق السكرول: من النوتات فصاعدًا الزجاجة هي آخر عطر وُقِف/ضُغط عليه في المنيو
    if (i >= 3 && companionVariant) {
      target.a = companionVariant === 'A' ? 1 : 0;
      target.b = companionVariant === 'A' ? 0 : 1;
    }
    if (i === 6) target.rotZ = lerp(-0.55, 0, t); // الأتيليه: ميلان يستقر عموديًا
    if (i === 3) onNotesProgress?.(t);
  }

  // رفيق السكرول: آخر عطر اختاره المستخدم في المنيو الدائري
  let companionVariant = null;
  window.addEventListener('liha:perfume-companion', (e) => {
    const f = e.detail;
    if (!f?.theme) return;
    companionVariant = f.theme.bottle;
    const c = new THREE.Color(f.theme.liquid);
    const lm = bottleB.userData.liquidMat;
    if (lm) gsap.to(lm.color, { r: c.r, g: c.g, b: c.b, duration: 0.8, ease: 'power2.out' });
    const isDark = f.theme.bottle === 'A';
    const tex = makeLabelTexture({
      title: f.nameLatin,
      sub: f.family,
      dark: isDark,
    });
    const mat = isDark ? bottleA.userData.labelMat : bottleB.userData.labelMat;
    if (mat) {
      const old = mat.map;
      mat.map = tex;
      mat.needsUpdate = true;
      old?.dispose?.();
    }
  });

  const clock = new THREE.Clock();
  let lastProgress = -1;
  gsap.ticker.add(() => {
    computeTarget();
    const dt = Math.min(clock.getDelta(), 0.05);
    const k = reduced ? 1 : 1 - Math.exp(-6 * dt);
    for (const keyName of ['a', 'b', 'fx', 'fy', 'rotY', 'rotZ', 'scale', 'sat']) {
      current[keyName] += (target[keyName] - current[keyName]) * k;
    }
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    const x = current.fx * halfW;
    const y = current.fy * halfH;
    const place = (obj, weight) => {
      const s = Math.max(current.scale * weight, 0.0001);
      obj.scale.setScalar(s);
      obj.position.set(x, y, 0);
      obj.rotation.set(0, current.rotY, current.rotZ);
      obj.visible = weight > 0.02;
    };
    place(bottleA, current.a);
    place(bottleB, current.b);
    satellites.scale.setScalar(Math.max(current.sat, 0.0001));
    satellites.visible = current.sat > 0.02;
    satWhite.rotation.y += dt * 0.25;
    satTall.rotation.y -= dt * 0.2;

    const active = current.a > 0.5 ? bottleA : bottleB;
    const activeH = (active.userData.height || 1.5) * active.scale.x;
    shadow.position.set(x, y - activeH / 2 - 0.14, -0.25);
    shadow.material.opacity = Math.max(current.a, current.b) * 0.9;
    shadow.visible = shadow.material.opacity > 0.03;

    const progress = Math.round(((current.a + current.b) > 0.03 ? 1 : 0));
    if (progress !== lastProgress || current.a + current.b > 0.03) {
      renderer.render(scene, camera);
      lastProgress = progress;
    }
  });

  return { scene, renderer };
}
