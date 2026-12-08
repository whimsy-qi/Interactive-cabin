import './styles/main.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ROOM_DATA } from './data/roomData.js';
import { buildRoomAndLighting } from './scene/roomBuilder.js';
import { buildPersonalItems } from './scene/personalItems.js';
import { SEASON_PRESETS, createSeasonSystem } from './scene/seasons.js';
import { createOverlayController } from './ui/overlay.js';

const container = document.getElementById('canvas-container');
const tooltip = document.getElementById('hover-tooltip');
const tooltipText = document.getElementById('tooltip-text');

// --- Scene & Renderer ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(SEASON_PRESETS.spring.day.bg);

const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(...ROOM_DATA.cameraTargets.default.pos);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
container.appendChild(renderer.domElement);

// Studio global illumination environment for soft realistic reflections
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.58;

// --- Orbit Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.target.set(...ROOM_DATA.cameraTargets.default.target);
controls.minDistance = 4.2;
controls.maxDistance = 32;
controls.maxPolarAngle = Math.PI / 2 - 0.06;
controls.minPolarAngle = 0.35;
controls.enablePan = false;

// --- Build Room, Personal Items & 4-Season Atmosphere System ---
const { roomGroup, backWallArtGroup, materials, lights, setRugSeason, updateWindowAndCurtains } =
  buildRoomAndLighting(scene);
const { interactables, animated, spawnPuppyHearts, spawnMagicSparks } = buildPersonalItems(
  roomGroup,
  materials
);
if (backWallArtGroup) interactables.push(backWallArtGroup);
const seasonSystem = createSeasonSystem(roomGroup);

// --- Camera Tweening ---
let camAnim = null;
function flyTo(key) {
  const preset = ROOM_DATA.cameraTargets[key] || ROOM_DATA.cameraTargets.default;
  camAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...preset.pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...preset.target),
    progress: 0
  };
}

// Cancel tween if user starts dragging manually
controls.addEventListener('start', () => {
  camAnim = null;
});

// --- 4 Seasons (Each season has its signature time of day: Spring Morning, Summer Noon, Autumn Afternoon, Winter Night!) ---
let currentSeason = 'spring';
let isNight = false;

const seasonButtons = Array.from(document.querySelectorAll('.season-btn'));

function updateAtmosphereToast() {
  const s = SEASON_PRESETS[currentSeason];
  const desc = isNight ? s.nightDesc : s.dayDesc;
  overlay.showToast(`${isNight ? '❄' : '☀'} ${desc}`);
}

seasonButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentSeason = btn.dataset.season;
    isNight = currentSeason === 'winter';
    document.body.classList.toggle('night-mode', isNight);
    seasonButtons.forEach((b) => b.classList.toggle('active', b === btn));
    overlay.setSeason(currentSeason);
    overlay.setTheme(isNight);
    setRugSeason(currentSeason);
    if (animated.setSeasonVisuals) animated.setSeasonVisuals(currentSeason, isNight);
    updateAtmosphereToast();
  });
});

// --- Live 3D Room Polaroid Postcard Capture! ---
function captureRoomPolaroid(season) {
  renderer.render(scene, camera);
  const srcCanvas = renderer.domElement;
  const pw = 960;
  const ph = 1140;
  const out = document.createElement('canvas');
  out.width = pw;
  out.height = ph;
  const ctx = out.getContext('2d');

  // Warm museum Polaroid paper
  ctx.fillStyle = '#fdfaf4';
  ctx.fillRect(0, 0, pw, ph);
  ctx.strokeStyle = 'rgba(120, 98, 76, 0.18)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, pw - 6, ph - 6);

  // Center-crop live 3D room render into the 864x864 Polaroid window
  const pad = 48;
  const boxW = pw - pad * 2;
  const boxH = 864;
  const srcAspect = srcCanvas.width / Math.max(1, srcCanvas.height);
  const dstAspect = boxW / boxH;
  let sx = 0;
  let sy = 0;
  let sw = srcCanvas.width;
  let sh = srcCanvas.height;
  if (srcAspect > dstAspect) {
    sw = srcCanvas.height * dstAspect;
    sx = (srcCanvas.width - sw) / 2;
  } else {
    sh = srcCanvas.width / dstAspect;
    sy = (srcCanvas.height - sh) / 2;
  }
  ctx.drawImage(srcCanvas, sx, sy, sw, sh, pad, pad, boxW, boxH);

  // Subtle photo inner frame
  ctx.strokeStyle = 'rgba(40, 28, 18, 0.12)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, boxW, boxH);

  // Handwritten seasonal Polaroid caption & date
  const labels = {
    spring: '🌸 春日清晨 · SPRING MORNING',
    summer: '☀ 夏日正午 · SUMMER NOON',
    autumn: '🍁 秋日暖阳 · AUTUMN AFTERNOON',
    winter: '❄ 冬日圣诞夜 · WINTER NIGHT'
  };
  const now = new Date();
  const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

  ctx.fillStyle = '#3d3026';
  ctx.font = '600 34px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("QIU SHAOYAO's ROOM", pw / 2, 992);

  ctx.fillStyle = '#7a6554';
  ctx.font = '500 24px "Noto Sans SC", sans-serif';
  ctx.fillText(labels[season] || labels.spring, pw / 2, 1044);

  ctx.fillStyle = '#a38f7e';
  ctx.font = '500 20px Georgia, serif';
  ctx.fillText(`${dateStr}  ·  github.com/whimsy-qi`, pw / 2, 1092);

  return out.toDataURL('image/png');
}

// --- Overlay UI Controller ---
let isMusicPlaying = false;
const overlay = createOverlayController({
  onFocusTarget: (id) => flyTo(id.startsWith('book:') ? 'bookshelf' : id),
  onResetCamera: () => {
    animated.activeBookIdx = -1;
    flyTo('default');
  },
  onCapturePhoto: () => captureRoomPolaroid(currentSeason),
  onSpecialAction: (action, payload) => {
    const now = performance.now() * 0.001;
    if (action === 'caishen') {
      animated.caishenPulseUntil = now + 1.1;
    } else if (action === 'blindbox') {
      animated.blindboxShakeUntil = now + 0.9;
    } else if (action === 'puppy') {
      animated.puppyExcitedUntil = now + 2.4;
      spawnPuppyHearts();
    } else if (action === 'music') {
      isMusicPlaying = Boolean(payload);
    } else if (action === 'latte') {
      animated.steamBoostUntil = now + 2.2;
    } else if (action === 'camera') {
      animated.cameraFlashUntil = now + 0.45;
    } else if (action === 'wardrobe') {
      animated.clothesSwayUntil = now + 1.8;
    } else if (action === 'tablet') {
      animated.tabletBounceUntil = now + 0.8;
    } else if (action === 'guitar') {
      animated.guitarStrumUntil = now + 1.2;
    } else if (action === 'mirror') {
      animated.mirrorShimmerUntil = now + 1.1;
    } else if (action === 'spell') {
      spawnMagicSparks();
    } else if (action === 'fan') {
      animated.fanHighSpeed = !animated.fanHighSpeed;
    } else if (action === 'windchime') {
      animated.windChimeSwayUntil = now + 2.2;
    } else if (action === 'fishtank') {
      spawnMagicSparks();
    }
  }
});

// --- Raycasting for Hover & Click ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hoveredId = null;
let pointerDownPos = { x: 0, y: 0 };

function updatePointer(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function isObjectVisibleInScene(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

function getVisibleHit(hits) {
  for (let i = 0; i < hits.length; i++) {
    const obj = hits[i].object;
    if (obj.userData && obj.userData.interactiveId && isObjectVisibleInScene(obj)) {
      return obj;
    }
  }
  return null;
}

container.addEventListener('pointermove', (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hitObj = getVisibleHit(raycaster.intersectObjects(interactables, true));

  if (hitObj) {
    const { interactiveId, label } = hitObj.userData;
    hoveredId = interactiveId;
    container.classList.add('pointer');
    tooltipText.textContent = label;
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY}px`;
    tooltip.classList.remove('hidden');
  } else {
    hoveredId = null;
    container.classList.remove('pointer');
    tooltip.classList.add('hidden');
  }
});

container.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

container.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  if (Math.hypot(dx, dy) > 6) return; // Was dragging, not clicking

  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hitObj = getVisibleHit(raycaster.intersectObjects(interactables, true));

  if (hitObj) {
    const id = hitObj.userData.interactiveId;
    if (id.startsWith('book:')) {
      animated.activeBookIdx = Number(id.split(':')[1]);
      flyTo('bookshelf');
    } else if (id === 'camera') {
      // Keep the user's current camera angle so the Polaroid captures the full room cleanly!
      animated.activeBookIdx = -1;
    } else {
      animated.activeBookIdx = -1;
      flyTo(id);
    }
    overlay.openPanel(id);
    const now = performance.now() * 0.001;
    if (id === 'puppy') {
      animated.puppyExcitedUntil = now + 2.4;
      spawnPuppyHearts();
    } else if (id === 'caishen') {
      animated.caishenPulseUntil = now + 1.1;
    } else if (id === 'blindbox') {
      animated.blindboxShakeUntil = now + 0.9;
    } else if (id === 'latte') {
      animated.steamBoostUntil = now + 2.2;
    } else if (id === 'camera') {
      animated.cameraFlashUntil = now + 0.45;
    } else if (id === 'wardrobe') {
      animated.clothesSwayUntil = now + 1.8;
    } else if (id === 'tablet') {
      animated.tabletBounceUntil = now + 0.8;
    } else if (id === 'guitar') {
      animated.guitarStrumUntil = now + 1.2;
    } else if (id === 'mirror') {
      animated.mirrorShimmerUntil = now + 1.1;
    }
  }
});

// --- Resize Handling ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animation Loop ---
const clock = new THREE.Clock();
const tmpBg = new THREE.Color();
const tmpWin = new THREE.Color();
const tmpHemiSky = new THREE.Color();
const tmpHemiGround = new THREE.Color();
const tmpSun = new THREE.Color();
const tmpDesk = new THREE.Color();
const tmpCorner = new THREE.Color();
const tmpSunPatch = new THREE.Color();
const tmpSunPos = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  const nowSec = performance.now() * 0.001;

  // Smooth 4-Season x Day/Night lighting interpolation
  const p = SEASON_PRESETS[currentSeason][isNight ? 'night' : 'day'];
  const k = Math.min(1, dt * 3.8);

  tmpBg.set(p.bg);
  tmpWin.set(p.win);
  tmpHemiSky.set(p.hemiSky);
  tmpHemiGround.set(p.hemiGround);
  tmpSun.set(p.sunColor);
  tmpDesk.set(p.deskColor);
  tmpCorner.set(p.cornerColor);
  tmpSunPos.set(...p.sunPos);

  scene.background.lerp(tmpBg, k);
  scene.environmentIntensity = THREE.MathUtils.lerp(scene.environmentIntensity, p.envInt, k);
  lights.hemiLight.color.lerp(tmpHemiSky, k);
  lights.hemiLight.groundColor.lerp(tmpHemiGround, k);
  lights.hemiLight.intensity = THREE.MathUtils.lerp(lights.hemiLight.intensity, p.hemiInt, k);
  lights.sunLight.color.lerp(tmpSun, k);
  lights.sunLight.intensity = THREE.MathUtils.lerp(lights.sunLight.intensity, p.sunInt, k);
  lights.sunLight.position.lerp(tmpSunPos, k);
  lights.fillLight.intensity = THREE.MathUtils.lerp(lights.fillLight.intensity, isNight ? 0.14 : 0.4, k);
  lights.deskLampLight.color.lerp(tmpDesk, k);
  lights.deskLampLight.intensity = THREE.MathUtils.lerp(lights.deskLampLight.intensity, p.deskInt, k);
  lights.cornerWarmLight.color.lerp(tmpCorner, k);
  lights.cornerWarmLight.intensity = THREE.MathUtils.lerp(lights.cornerWarmLight.intensity, p.cornerInt, k);
  tmpSunPatch.set(p.sunPatchColor || '#fff2cc');
  lights.sunPatchMat.color.lerp(tmpSunPatch, k);
  lights.sunPatchMat.opacity = THREE.MathUtils.lerp(lights.sunPatchMat.opacity, p.sunPatchOp, k);
  lights.beamMat.opacity = THREE.MathUtils.lerp(lights.beamMat.opacity, p.beamOp, k);

  // Update seasonal window scenery, billowing curtains & dappled summer sunlight!
  updateWindowAndCurtains(dt, elapsed, currentSeason, isNight);

  if (animated.lampBulbMat) {
    animated.lampBulbMat.emissiveIntensity = THREE.MathUtils.lerp(
      animated.lampBulbMat.emissiveIntensity,
      isNight ? 2.4 : 0.55,
      k
    );
  }

  // Update seasonal 3D particles & Winter Night Christmas lights
  seasonSystem.update(dt, elapsed, currentSeason, isNight);

  // Subtle room floating breathing feel? Keep grounded & architectural like reference!
  // Gentle Peony sway
  if (animated.peonyGroup) {
    animated.peonyGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.025;
  }

  // Vinyl disc spin when music plays
  if (animated.vinylDisc && isMusicPlaying) {
    animated.vinylDisc.rotation.y += dt * 1.8;
  }

  // Puppy happy hop when petted
  if (animated.puppyGroup) {
    const excited = nowSec < animated.puppyExcitedUntil;
    animated.puppyGroup.position.y = excited
      ? 0.04 + Math.abs(Math.sin(elapsed * 10)) * 0.12
      : 0.04;
    if (animated.puppyTail) {
      const wagSpeed = excited ? 18 : 5;
      const wagAmp = excited ? 0.55 : 0.22;
      animated.puppyTail.rotation.y = Math.sin(elapsed * wagSpeed) * wagAmp;
    }
  }

  // Caishen golden bounce pulse
  if (animated.caishenGroup) {
    if (nowSec < animated.caishenPulseUntil) {
      const s = 1 + Math.sin(elapsed * 22) * 0.05;
      animated.caishenGroup.scale.setScalar(s);
    } else {
      animated.caishenGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.15);
    }
  }

  // Blindbox playful shake
  if (animated.blindboxGroup) {
    if (nowSec < animated.blindboxShakeUntil) {
      animated.blindboxGroup.rotation.y = Math.sin(elapsed * 32) * 0.06;
    } else {
      animated.blindboxGroup.rotation.y *= 0.85;
    }
  }

  // Hot latte rising steam puffs
  if (animated.steamPuffs.length > 0) {
    const boosted = nowSec < animated.steamBoostUntil;
    const speed = boosted ? 1.5 : 0.72;
    animated.steamPuffs.forEach((p, idx) => {
      const cycle = (elapsed * speed + p.phase) % 1;
      p.mesh.position.y = 0.25 + cycle * (boosted ? 0.42 : 0.28);
      p.mesh.position.x = Math.sin(elapsed * 2.2 + idx) * 0.025;
      p.mesh.scale.setScalar(0.75 + cycle * (boosted ? 1.2 : 0.7));
      p.mesh.material.opacity = Math.sin(cycle * Math.PI) * (boosted ? 0.55 : 0.28);
    });
  }

  // Camera shutter flash pulse
  if (animated.cameraFlashMat) {
    const flashing = nowSec < animated.cameraFlashUntil;
    animated.cameraFlashMat.opacity = flashing ? 0.85 : 0.0;
  }

  // Wardrobe gentle highlight wobble when picking OOTD
  if (animated.clothesPivot) {
    if (nowSec < animated.clothesSwayUntil) {
      animated.clothesPivot.rotation.z = Math.sin(elapsed * 14) * 0.025;
    } else {
      animated.clothesPivot.rotation.z *= 0.85;
    }
  }

  // Guitar gentle vibration when strummed
  if (animated.guitarGroup) {
    if (nowSec < animated.guitarStrumUntil) {
      animated.guitarGroup.rotation.z = Math.sin(elapsed * 26) * 0.022;
    } else {
      animated.guitarGroup.rotation.z *= 0.85;
    }
  }

  // Mirror magic warm shimmer wave
  if (animated.mirrorShimmerMat) {
    if (nowSec < animated.mirrorShimmerUntil) {
      const rem = animated.mirrorShimmerUntil - nowSec;
      animated.mirrorShimmerMat.opacity = Math.sin(rem * Math.PI) * 0.42;
    } else {
      animated.mirrorShimmerMat.opacity = 0;
    }
  }

  // Smooth pull-out animation for the clicked book on the bookshelf!
  if (animated.shelfBookMeshes.length > 0) {
    animated.shelfBookMeshes.forEach((bk, idx) => {
      const isSelected = idx === animated.activeBookIdx;
      const targetZ = isSelected ? bk.userData.baseZ + 0.24 : bk.userData.baseZ;
      const targetRotX = isSelected ? 0.18 : 0.0;
      bk.position.z = THREE.MathUtils.lerp(bk.position.z, targetZ, Math.min(1, dt * 8));
      bk.rotation.x = THREE.MathUtils.lerp(bk.rotation.x, targetRotX, Math.min(1, dt * 8));
    });
  }

  // Summer spinning fan blades
  if (animated.fanBlades && currentSeason === 'summer') {
    animated.fanBlades.rotation.z -= dt * (animated.fanHighSpeed ? 14 : 6.5);
  }

  // Summer swimming goldfish & rising air-stone bubbles inside ADA aquascape tank!
  if (animated.goldfish.length > 0 && currentSeason === 'summer') {
    animated.goldfish.forEach((f) => {
      const ang = elapsed * (f.speed || 0.9) + f.phase;
      const rx = f.rx || 0.28;
      const rz = f.rz || 0.12;
      f.group.position.set(
        Math.cos(ang) * rx,
        f.yBase + Math.sin(elapsed * 2.2 + f.phase) * 0.032,
        Math.sin(ang) * rz
      );
      f.group.rotation.y = -ang + Math.PI / 2;
    });
  }
  if (animated.fishBubbles && animated.fishBubbles.length > 0 && currentSeason === 'summer') {
    animated.fishBubbles.forEach((b, idx) => {
      const cyc = (elapsed * 0.55 + b.phase) % 1;
      b.mesh.position.set(
        b.xBase + Math.sin(elapsed * 3.2 + idx) * 0.015,
        0.16 + cyc * 0.41,
        b.zBase
      );
      b.mesh.scale.setScalar(0.75 + cyc * 0.45);
    });
  }

  // Summer glass wind chime gentle breeze sway
  if (animated.windChimeGroup && currentSeason === 'summer') {
    const excited = nowSec < animated.windChimeSwayUntil;
    animated.windChimeGroup.rotation.z =
      Math.sin(elapsed * (excited ? 9 : 2.6)) * (excited ? 0.26 : 0.07);
  }

  // Autumn bookshelf candle & window-sill oil lantern subtle warm flicker
  if (animated.autumnCandleLight && currentSeason === 'autumn') {
    animated.autumnCandleLight.intensity =
      (isNight ? 2.2 : 0.6) + Math.sin(elapsed * 7.5) * 0.25;
  }
  if (animated.autumnLanternLight && currentSeason === 'autumn') {
    animated.autumnLanternLight.intensity = 0.85 + Math.sin(elapsed * 6.8 + 1.2) * 0.18;
  }

  // Spring window-sill butterfly gentle wing flutter & soft figure-8 hover!
  if (animated.butterflyGroup && currentSeason === 'spring') {
    const flap = Math.sin(elapsed * 14) * 0.72;
    animated.butterflyLeftWing.rotation.z = flap;
    animated.butterflyRightWing.rotation.z = -flap;
    animated.butterflyGroup.position.set(
      -3.34 + Math.sin(elapsed * 0.9) * 0.12,
      1.56 + Math.sin(elapsed * 2.2) * 0.08,
      -0.62 + Math.cos(elapsed * 1.1) * 0.22
    );
    animated.butterflyGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.5;
  }

  // Summer hanging Teru Teru Bozu gentle breeze sway & piggy mosquito-coil smoke wisps!
  if (animated.teruBozu && animated.teruBozu.length > 0 && currentSeason === 'summer') {
    animated.teruBozu.forEach((t) => {
      t.group.rotation.z = Math.sin(elapsed * 2.1 + t.phase) * 0.12;
      t.group.rotation.x = Math.cos(elapsed * 1.7 + t.phase) * 0.06;
    });
  }
  if (animated.incensePuffs && animated.incensePuffs.length > 0 && currentSeason === 'summer') {
    animated.incensePuffs.forEach((p, idx) => {
      const cyc = (elapsed * 0.42 + p.phase) % 1;
      p.mesh.position.set(
        0.12 + Math.sin(elapsed * 1.8 + idx) * 0.025,
        0.12 + cyc * 0.42,
        Math.cos(elapsed * 1.5 + idx) * 0.02
      );
      p.mesh.scale.setScalar(0.65 + cyc * 1.15);
      p.mesh.material.opacity = Math.sin(cyc * Math.PI) * 0.34;
    });
  }

  // Tablet gentle bounce when switching video
  if (animated.tabletGroup) {
    if (nowSec < animated.tabletBounceUntil) {
      animated.tabletGroup.position.y = 1.38 + Math.abs(Math.sin(elapsed * 16)) * 0.035;
    } else {
      animated.tabletGroup.position.y = 1.38;
    }
  }

  // Floating puppy hearts
  for (let i = animated.hearts.length - 1; i >= 0; i--) {
    const h = animated.hearts[i];
    h.mesh.position.y += h.vy * dt;
    h.mesh.rotation.y += dt * 2.5;
    h.life -= dt * 0.75;
    h.mesh.material.opacity = Math.max(0, h.life);
    if (h.life <= 0) {
      roomGroup.remove(h.mesh);
      h.mesh.material.dispose();
      animated.hearts.splice(i, 1);
    }
  }

  // Smooth Camera Tween
  if (camAnim) {
    camAnim.progress = Math.min(1, camAnim.progress + dt * 1.9);
    const t = 1 - Math.pow(1 - camAnim.progress, 3); // easeOutCubic
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
    if (camAnim.progress >= 1) camAnim = null;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();
