// A studio-lit alloy wheel and tyre, built entirely in code.
// Rim barrel + extruded, dished spokes + hub, lug nuts and centre cap; tyre with tread and sidewall
// lettering; drilled brake disc and a red caliper behind the spokes.
//   mode 'story'  — scroll progress drives camera, spin, explode, size and finish
//   mode 'config' — buttons set finish / spoke style / size, drag to orbit
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const RED = new THREE.Color('#e0262f');
const TYRE_R = 1.46;

export const FINISHES = [
  { key: 'diamond', name: 'Diamond cut', face: '#e9ecef', faceRough: 0.16, side: '#0b0b0c', sideRough: 0.22 },
  { key: 'black', name: 'Gloss black', face: '#121214', faceRough: 0.18, side: '#0b0b0c', sideRough: 0.2 },
  { key: 'silver', name: 'Hyper silver', face: '#b9bec5', faceRough: 0.14, side: '#9ea4ab', sideRough: 0.18 },
  { key: 'gunmetal', name: 'Gunmetal', face: '#555a61', faceRough: 0.28, side: '#3c4046', sideRough: 0.3 },
  { key: 'copper', name: 'Copper', face: '#b8794a', faceRough: 0.3, side: '#8e5a33', sideRough: 0.32 },
];

export const STYLES = [
  { name: 'Split 5', count: 5, twin: true, spread: 11, w0: 0.06, w1: 0.075, twist: 0 },
  { name: '10 spoke', count: 10, twin: false, spread: 0, w0: 0.055, w1: 0.08, twist: 0 },
  { name: 'Twisted 5', count: 5, twin: false, spread: 0, w0: 0.1, w1: 0.17, twist: 16 },
  { name: 'Mesh 7', count: 7, twin: true, spread: 12, w0: 0.045, w1: 0.05, twist: 9 },
];

/* ---------------------------------------------------------------- textures */
function canvasTex(w, h, draw, srgb = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// u = around the tyre, v = across the profile (0 front bead → 1 back bead)
function tyreTexture() {
  return canvasTex(2048, 512, (g, w, h) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h);
    const tread0 = h * 0.33, tread1 = h * 0.67;
    // tread blocks
    g.fillStyle = '#8c8c8c'; g.fillRect(0, tread0, w, tread1 - tread0);
    g.fillStyle = '#2a2a2a';
    for (const v of [0.41, 0.5, 0.59]) g.fillRect(0, h * v - 7, w, 14); // circumferential grooves
    const n = 96;
    for (let i = 0; i < n; i++) {
      const x = (i / n) * w;
      g.save(); g.translate(x, h * 0.5);
      g.beginPath(); // directional chevrons
      g.moveTo(-6, -(h * 0.17)); g.lineTo(10, -h * 0.02); g.lineTo(-6, h * 0.17);
      g.lineWidth = 7; g.strokeStyle = '#2a2a2a'; g.stroke();
      g.restore();
    }
    // sidewall lettering (raised)
    g.fillStyle = '#9a9a9a';
    g.font = 'italic 900 58px Arial, sans-serif';
    g.textBaseline = 'middle';
    for (const v of [0.13, 0.87]) {
      for (let k = 0; k < 3; k++) {
        g.save();
        g.translate((k / 3) * w + 40, h * v);
        if (v > 0.5) g.scale(1, -1);
        g.fillText('BOMBAY TYRES', 0, 0);
        g.font = '700 30px Arial, sans-serif';
        g.fillText('  RADIAL · TUBELESS', 520, 2);
        g.font = 'italic 900 58px Arial, sans-serif';
        g.restore();
      }
    }
  });
}

function capTexture() {
  return canvasTex(512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#0c0c0d'; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e0262f'; g.lineWidth = 26; g.beginPath(); g.arc(c, c, c - 36, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#f2f2f2';
    g.font = 'italic 900 170px Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('BT', c - 4, c + 8);
  }, true);
}

function discTexture() {
  return canvasTex(1024, 1024, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#9b9b9b'; g.fillRect(0, 0, w, w);
    // machined rings
    for (let r = 120; r < c; r += 3) {
      g.strokeStyle = `rgba(${90 + Math.random() * 80 | 0},${90 + Math.random() * 80 | 0},${95 + Math.random() * 80 | 0},0.5)`;
      g.lineWidth = 1.2; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke();
    }
    // drilled holes
    g.fillStyle = '#111';
    for (let ring = 0; ring < 3; ring++) {
      const rr = c * (0.62 + ring * 0.1);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + ring * 0.13;
        g.beginPath(); g.arc(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 9, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = '#333'; g.beginPath(); g.arc(c, c, c * 0.42, 0, Math.PI * 2); g.fill();
  }, true);
}

function shadowTexture() {
  return canvasTex(256, 256, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(0,0,0,0.85)'); r.addColorStop(0.45, 'rgba(0,0,0,0.45)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}

/* --------------------------------------------------------------- geometry */
function tyreGeometry() {
  const pts = [
    [1.1, 0.4], [1.22, 0.44], [1.34, 0.445], [1.42, 0.4], [1.455, 0.32], [1.465, 0.16], [1.465, 0],
    [1.465, -0.16], [1.455, -0.32], [1.42, -0.4], [1.34, -0.445], [1.22, -0.44], [1.1, -0.4],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const spline = new THREE.SplineCurve(pts).getSpacedPoints(64);
  const g = new THREE.LatheGeometry(spline, 200);
  g.rotateX(Math.PI / 2); // axis → z
  return g;
}

function barrelGeometry() {
  const pts = [
    [0.86, 0.33], [0.99, 0.34], [1.03, 0.36], [1.03, 0.31], [0.95, 0.27], [0.9, 0.2],
    [0.9, -0.3], [0.96, -0.34], [1.02, -0.36], [1.02, -0.4], [0.88, -0.38],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 160);
  g.rotateX(Math.PI / 2);
  return g;
}

function spokeGeometry(style) {
  const r0 = 0.24, r1 = 0.9, steps = 24;
  const shapes = [];
  const deg = Math.PI / 180;
  const R = (t) => THREE.MathUtils.lerp(r0, r1, t);
  // half width along the spoke; flares where it meets the rim
  const HW = (t) => THREE.MathUtils.lerp(style.w0, style.w1, t) + Math.pow(Math.max(0, t - 0.82) / 0.18, 2) * 0.045;
  const pt = (t, a, off) => {
    const r = R(t);
    return new THREE.Vector2(Math.cos(a) * r - Math.sin(a) * off, Math.sin(a) * r + Math.cos(a) * off);
  };
  for (let i = 0; i < style.count; i++) {
    const base = (i / style.count) * Math.PI * 2 + Math.PI / 2;
    const tw = (t) => style.twist * deg * Math.pow(t, 1.3);
    if (!style.twin) {
      const L = [], Rr = [];
      for (let k = 0; k <= steps; k++) {
        const t = k / steps, a = base + tw(t), h = HW(t);
        L.push(pt(t, a, h)); Rr.push(pt(t, a, -h));
      }
      shapes.push(new THREE.Shape([...L, ...Rr.reverse()]));
      continue;
    }
    // twin: one outline whose two arms share a root and split towards the rim
    const sp = style.spread * deg;
    const arm = (side, t) => base + side * sp * THREE.MathUtils.smoothstep(t, 0, 0.75) + tw(t);
    let tJoin = 1;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const gap = (arm(1, t) - arm(-1, t)) * R(t);
      if (gap > HW(t) * 2 + 0.008) { tJoin = t; break; }
    }
    const out = [];
    for (let k = 0; k <= steps; k++) { const t = k / steps; out.push(pt(t, arm(-1, t), -HW(t))); }        // outer edge, arm A
    for (let k = steps; k >= 0; k--) { const t = k / steps; if (t < tJoin) break; out.push(pt(t, arm(-1, t), HW(t))); } // inner edge A
    for (let k = 0; k <= steps; k++) { const t = k / steps; if (t < tJoin) continue; out.push(pt(t, arm(1, t), -HW(t))); } // inner edge B
    for (let k = steps; k >= 0; k--) { const t = k / steps; out.push(pt(t, arm(1, t), HW(t))); }         // outer edge B
    shapes.push(new THREE.Shape(out));
  }
  const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 2, curveSegments: 4 });
  // dish: hub sits deeper than the rim
  // Normals are set from the dish's slope, so faces stay smooth instead of faceted.
  g.computeVertexNormals();
  const p = g.attributes.position, nrm = g.attributes.normal;
  const span = r1 - r0, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const r = Math.max(Math.hypot(x, y), 1e-4);
    const t = THREE.MathUtils.clamp((r - r0) / span, 0, 1);
    p.setZ(i, p.getZ(i) + 0.17 - 0.2 * Math.pow(1 - t, 1.6));
    const slope = 0.2 * 1.6 * Math.pow(1 - t, 0.6) / span;
    const nz = nrm.getZ(i);
    if (Math.abs(nz) > 0.5) {
      const sgn = Math.sign(nz);
      v.set(-slope * x / r * sgn, -slope * y / r * sgn, sgn).normalize();
      nrm.setXYZ(i, v.x, v.y, v.z);
    } else {
      // side walls tilt with the dish too
      v.set(nrm.getX(i), nrm.getY(i), nz - slope * (nrm.getX(i) * x + nrm.getY(i) * y) / r).normalize();
      nrm.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return g;
}

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

/* ----------------------------------------------------------------- scene */
export function createScene(canvas, { mode = 'story' } = {}) {
  const mobile = matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: mode === 'config', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  if (mode !== 'config') { scene.background = new THREE.Color('#09090a'); scene.fog = new THREE.Fog('#09090a', 9, 26); }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  /* lights */
  const key = new THREE.SpotLight('#ffffff', 120, 30, 0.42, 0.7, 1.5);
  key.position.set(-3.5, 6.5, 5); key.target.position.set(0, 1.4, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005;
  const rim = new THREE.SpotLight(RED, 260, 25, 0.55, 0.5, 1.4);
  rim.position.set(4.5, 3.5, -4); rim.target.position.set(0, 1.4, 0);
  const fill = new THREE.DirectionalLight('#9fb4ff', 0.6); fill.position.set(4, 2, 6);
  const under = new THREE.PointLight(RED, 3, 5, 2); under.position.set(0, 0.25, 1.9);
  scene.add(key, key.target, rim, rim.target, fill, under);

  /* floor */
  if (mode !== 'config') {
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: '#070708', roughness: 0.5, metalness: 0.3 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    // painted kerb lines receding into the dark
    const lines = new THREE.Group();
    for (let i = -6; i <= 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 40), new THREE.MeshBasicMaterial({ color: i === 0 ? '#e0262f' : '#17171a', transparent: true, opacity: i === 0 ? 0.45 : 0.5 }));
      m.rotation.x = -Math.PI / 2; m.position.set(i * 1.6, 0.003, -10); lines.add(m);
    }
    scene.add(lines);
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.006; scene.add(shadow);

  /* materials */
  const faceMat = new THREE.MeshPhysicalMaterial({ color: '#e9ecef', metalness: 1, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.12 });
  const sideMat = new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', metalness: 0.6, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const tyreTex = tyreTexture();
  const tyreMat = new THREE.MeshStandardMaterial({ color: '#161617', roughness: 0.82, metalness: 0, bumpMap: tyreTex, bumpScale: 2.2, roughnessMap: tyreTex, side: THREE.DoubleSide });
  const nutMat = new THREE.MeshStandardMaterial({ color: '#d8dbe0', metalness: 1, roughness: 0.18 });
  const discMat = new THREE.MeshStandardMaterial({ map: discTexture(), metalness: 0.9, roughness: 0.38 });
  const caliperMat = new THREE.MeshPhysicalMaterial({ color: '#d11a22', metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });

  /* assembly */
  const assembly = new THREE.Group(); // positioned on the floor, scaled for size
  scene.add(assembly);
  const spin = new THREE.Group(); // everything that rotates
  assembly.add(spin);

  const tyre = new THREE.Mesh(tyreGeometry(), tyreMat); tyre.castShadow = true;
  const rimG = new THREE.Group();
  const barrel = new THREE.Mesh(barrelGeometry(), sideMat); barrel.castShadow = true;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.03, 12, 160), faceMat); lip.position.z = 0.35;
  let spokes = new THREE.Mesh(spokeGeometry(STYLES[0]), [faceMat, sideMat]); spokes.castShadow = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.16, 48), [sideMat, faceMat, sideMat]);
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.04;
  const cap = new THREE.Mesh(new THREE.CircleGeometry(0.11, 48), new THREE.MeshStandardMaterial({ map: capTexture(), metalness: 0.6, roughness: 0.3 }));
  cap.position.z = 0.135;
  const nuts = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 6), nutMat);
    n.rotation.x = Math.PI / 2; n.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.145);
    n.userData.base = n.position.clone(); n.userData.i = i;
    nuts.add(n);
  }
  rimG.add(barrel, lip, spokes, hub, cap, nuts);
  rimG.scale.setScalar(1.1);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.05, 96), [discMat.clone(), discMat, discMat]);
  disc.rotation.x = Math.PI / 2; disc.position.z = -0.12; disc.scale.setScalar(1.08);
  spin.add(tyre, rimG, disc);

  // caliper stays still while the wheel turns
  const caliperShape = new THREE.Shape();
  caliperShape.absarc(0, 0, 0.83, THREE.MathUtils.degToRad(20), THREE.MathUtils.degToRad(72), false);
  caliperShape.absarc(0, 0, 0.6, THREE.MathUtils.degToRad(72), THREE.MathUtils.degToRad(20), true);
  const caliper = new THREE.Mesh(new THREE.ExtrudeGeometry(caliperShape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }), caliperMat);
  caliper.position.z = -0.17; caliper.scale.set(1.08, 1.08, 1); caliper.castShadow = true;
  assembly.add(caliper);

  /* finish + style */
  const cFace = new THREE.Color(), cSide = new THREE.Color();
  function applyFinish(f) {
    const i = Math.floor(THREE.MathUtils.clamp(f, 0, FINISHES.length - 1));
    const j = Math.min(i + 1, FINISHES.length - 1);
    const t = ease(f - i);
    const A = FINISHES[i], B = FINISHES[j];
    faceMat.color.copy(cFace.set(A.face)).lerp(new THREE.Color(B.face), t);
    sideMat.color.copy(cSide.set(A.side)).lerp(new THREE.Color(B.side), t);
    faceMat.roughness = lerp(A.faceRough, B.faceRough, t);
    sideMat.roughness = lerp(A.sideRough, B.sideRough, t);
    sideMat.metalness = lerp(A.key === 'black' || A.key === 'diamond' ? 0.6 : 1, B.key === 'black' || B.key === 'diamond' ? 0.6 : 1, t);
  }
  function setStyle(i) {
    const g = spokeGeometry(STYLES[i]);
    spokes.geometry.dispose();
    spokes.geometry = g;
  }
  applyFinish(0);

  /* camera rig */
  const target = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  // story keys: orbit angle (deg, 0 = front), elevation, distance, frame offset, spin speed,
  // explode 0..1, size in inches, finish index, roll (x position of the wheel)
  const KEYS = [
    { p: 0.0,  az: 28,  el: 8,  d: 8.2, off: 1.75, spin: 0.35, ex: 0, size: 17, fin: 0, x: 0 },
    { p: 0.08, az: 34,  el: 10, d: 7.4, off: 1.5, spin: 0.6, ex: 0, size: 17, fin: 0, x: 0 },
    { p: 0.18, az: 6,   el: 3,  d: 4.6, off: 0.9, spin: 7, ex: 0, size: 17, fin: 0, x: 0 },          // spin
    { p: 0.3,  az: 58,  el: 14, d: 7.2, off: 1.0, spin: 0.25, ex: 1, size: 17, fin: 0, x: 0 },       // explode
    { p: 0.4,  az: 62,  el: 12, d: 7.6, off: 1.0, spin: 0.25, ex: 1, size: 17, fin: 0, x: 0 },
    { p: 0.48, az: 20,  el: 6,  d: 8.6, off: 1.2, spin: 0.5, ex: 0, size: 12, fin: 0, x: 0 },        // size
    { p: 0.6,  az: 20,  el: 6,  d: 8.6, off: 1.2, spin: 0.5, ex: 0, size: 20, fin: 0, x: 0 },
    { p: 0.68, az: -10, el: 4,  d: 6.2, off: 1.0, spin: 0.4, ex: 0, size: 17, fin: 0, x: 0 },        // finish
    { p: 0.84, az: -26, el: 7,  d: 6.2, off: 1.0, spin: 0.4, ex: 0, size: 17, fin: 4, x: 0 },
    { p: 0.92, az: 40,  el: 10, d: 7.6, off: 1.25, spin: 0.8, ex: 0, size: 17, fin: 0, x: 0 },
    { p: 1.0,  az: 90,  el: 6,  d: 8.4, off: 1.4, spin: 3.2, ex: 0, size: 17, fin: 0, x: -4 },       // rolls away
  ];
  function sample(p) {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = ease(THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1));
    const o = {};
    for (const k of ['az', 'el', 'd', 'off', 'spin', 'ex', 'size', 'fin', 'x']) o[k] = lerp(a[k], b[k], t);
    return o;
  }

  /* state */
  let progress = 0, sp = 0, active = true, visible = true;
  const cfg = { fin: 0, finT: 0, size: 17, sizeT: 17, az: 24, azT: 24, el: 8, elT: 8, ex: 0, exT: 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  // drag to orbit (config)
  if (mode === 'config') {
    let drag = null;
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, az: cfg.azT, el: cfg.elT }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      cfg.azT = drag.az - (e.clientX - drag.x) * 0.35;
      cfg.elT = THREE.MathUtils.clamp(drag.el + (e.clientY - drag.y) * 0.2, -2, 40);
    });
    const end = () => { drag = null; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 46 : 32;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);

  const out = { state: null };
  let angle = 0, last = performance.now(), raf;
  const t0 = last;
  function frame() {
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (!visible || !active) return;
    const t = (now - t0) / 1000;
    const k = (r) => 1 - Math.exp(-dt * r);
    pointer.sx += (pointer.x - pointer.sx) * k(2.5);
    pointer.sy += (pointer.y - pointer.sy) * k(2.5);

    let st;
    if (mode === 'story') {
      sp += (progress - sp) * k(5);
      st = sample(sp);
    } else {
      cfg.fin += (cfg.finT - cfg.fin) * k(4);
      cfg.size += (cfg.sizeT - cfg.size) * k(5);
      cfg.az += (cfg.azT - cfg.az) * k(6);
      cfg.el += (cfg.elT - cfg.el) * k(6);
      cfg.ex += (cfg.exT - cfg.ex) * k(4);
      st = { az: cfg.az, el: cfg.el, d: 6.6, off: 0, spin: 0.3, ex: cfg.ex, size: cfg.size, fin: cfg.fin, x: 0 };
    }

    // size → scale; the wheel always sits on the floor
    const s = 0.62 + (st.size - 12) * 0.06;
    assembly.scale.setScalar(s);
    assembly.position.set(st.x, TYRE_R * s, 0);
    shadow.position.x = st.x; shadow.scale.set(s, s, 1);
    angle -= st.spin * dt;
    spin.rotation.z = angle;

    // explode
    const ex = ease(THREE.MathUtils.clamp(st.ex, 0, 1));
    tyre.position.z = -1.25 * ex;
    rimG.position.z = 0.55 * ex;
    disc.position.z = -0.12 - 0.35 * ex;
    caliper.position.z = -0.17 - 0.35 * ex;
    cap.position.z = 0.135 + 1.1 * ex;
    nuts.children.forEach((n) => {
      const d = ex * (0.55 + n.userData.i * 0.09);
      n.position.set(n.userData.base.x * (1 + ex * 1.4), n.userData.base.y * (1 + ex * 1.4), n.userData.base.z + d);
    });

    applyFinish(st.fin);
    out.state = st;

    // camera orbit around the wheel centre; 'off' shifts the frame so the wheel sits right of the copy
    const portrait = camera.aspect < 0.8;
    const az = THREE.MathUtils.degToRad(st.az + pointer.sx * 4);
    const el = THREE.MathUtils.degToRad(st.el - pointer.sy * 2);
    const cy = TYRE_R * s;
    target.set(st.x, cy, 0);
    const dist = st.d * (portrait ? (mode === 'story' ? 1.6 : 1.05) : 1);
    camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    // shift look target sideways (screen-left) so the wheel appears on the right
    tmp.set(Math.cos(az), 0, -Math.sin(az)).multiplyScalar(-(portrait ? 0 : st.off));
    const look = target.clone().add(tmp);
    if (portrait && mode === 'story') look.y -= 1.55 * s;
    camera.lookAt(look);

    renderer.render(scene, camera);
  }
  frame();

  return Object.assign(out, {
    setProgress(p) { progress = p; },
    setActive(v) { active = v; },
    setFinish(i) { cfg.finT = i; },
    setStyle,
    setSize(n) { cfg.sizeT = n; },
    setExplode(v) { cfg.exT = v; },
    destroy() { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); renderer.dispose(); },
  });
}
