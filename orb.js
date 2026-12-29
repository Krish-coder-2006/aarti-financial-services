// Hero 3D: a golden "compounding spiral" of light with a glowing core (the aarti flame)
// and a crescent ring echoing the logo. Classic script (not a module) so it also runs when index.html is opened by double-click.
// Falls back to the CSS glow if WebGL or the CDN is unavailable.
(() => {
const start = () => {
if (!window.THREE) return; // CDN blocked or offline: CSS glow stays

const canvas = document.getElementById('orb');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) {
  renderer = null;
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 2.4, 7.5);
  camera.lookAt(0, 0, 0);

  // Soft round sprite for particles and glow
  function glowTexture(inner, outer) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, inner);
    grd.addColorStop(0.35, outer);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  const group = new THREE.Group();
  scene.add(group);

  // Logarithmic spiral = compounding: each turn grows by a constant ratio
  const N = innerWidth < 700 ? 4500 : 9000;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const gold = new THREE.Color('#E3C565'), teal = new THREE.Color('#3FB4B0'), white = new THREE.Color('#FFF6D6');
  for (let i = 0; i < N; i++) {
    const arm = i % 3;
    const t = Math.pow(Math.random(), 0.75) * Math.PI * 5.2;
    const r = 0.12 * Math.exp(0.21 * t);
    const spread = 0.06 + r * 0.09;
    const a = t + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.35;
    pos[i * 3] = Math.cos(a) * r + (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 1.4 + r * 0.05;
    pos[i * 3 + 2] = Math.sin(a) * r + (Math.random() - 0.5) * spread;
    const k = Math.min(1, r / 3.2);
    const c = gold.clone().lerp(teal, k).lerp(white, Math.random() < 0.06 ? 0.8 : 0);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.05, map: glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,.5)'), vertexColors: true,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  group.add(points);

  // Glowing core: the flame
  const core = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('rgba(255,246,214,1)', 'rgba(227,197,101,.55)'), blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  core.scale.set(2.2, 2.2, 1);
  group.add(core);

  // Crescent ring from the logo
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.012, 8, 220, Math.PI * 1.45),
    new THREE.MeshBasicMaterial({ color: '#E3C565', transparent: true, opacity: 0.55 })
  );
  ring.rotation.set(Math.PI / 2.2, 0, -Math.PI * 0.95);
  group.add(ring);

  // Dust
  const D = 600, dpos = new Float32Array(D * 3);
  for (let i = 0; i < D * 3; i++) dpos[i] = (Math.random() - 0.5) * 18;
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  scene.add(new THREE.Points(dgeo, new THREE.PointsMaterial({
    size: 0.03, color: '#A9B6C8', transparent: true, opacity: 0.5, depthWrite: false,
  })));

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const wide = w > 980;
    group.position.set(wide ? 2.6 : 0, wide ? 0 : -2.4, 0);
    group.scale.setScalar(wide ? 1 : 0.75);
  }
  addEventListener('resize', resize);
  resize();

  let mx = 0, my = 0, visible = true;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    const s = Math.min(1, scrollY / innerHeight);
    group.rotation.y = t * 0.08 + s * 1.2;
    group.rotation.x = 0.35 + my * 0.25 + s * 0.3;
    group.rotation.z = mx * 0.2;
    core.scale.setScalar(2.1 + Math.sin(t * 2.3) * 0.12 + Math.sin(t * 5.1) * 0.05);
    ring.rotation.z = -Math.PI * 0.95 + t * 0.05;
    renderer.render(scene, camera);
  }
  if (reduced) frame();
  else renderer.setAnimationLoop(() => { if (visible) frame(); });
  canvas.classList.add('ready');
}
};
// Load Three.js (~600 KB) only on pages with the hero canvas, without blocking first paint.
if (!document.getElementById('orb')) return;
const lib = document.createElement('script');
lib.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
lib.async = true;
lib.onload = start;
document.head.appendChild(lib);
})();
