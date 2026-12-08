import * as THREE from 'three';
import {
  createMapleLeafTexture,
  createPetalTexture,
  createGreenLeafTexture
} from './textures.js';

export const SEASON_PRESETS = {
  spring: {
    label: '春',
    dayDesc: '春日清晨 · 柔暖晨光与樱花微风',
    nightDesc: '春日清晨 · 柔暖晨光与樱花微风',
    day: {
      bg: '#e7e1d8',
      win: '#fff7ee',
      hemiSky: '#fffaf4',
      hemiGround: '#b8a696',
      hemiInt: 1.06,
      sunColor: '#ffefd9',
      sunInt: 2.2,
      sunPos: [-8.2, 7.8, 3.8],
      deskColor: '#ffd499',
      deskInt: 0.25,
      cornerColor: '#ffdfb0',
      cornerInt: 0.15,
      sunPatchColor: '#fff3e0',
      sunPatchOp: 0.34,
      beamOp: 0.09,
      envInt: 0.62,
      particleMode: 'petals'
    },
    night: {
      bg: '#1c1f21',
      win: '#2a3542',
      hemiSky: '#dce6f2',
      hemiGround: '#3d352e',
      hemiInt: 0.4,
      sunColor: '#d4e2f5',
      sunInt: 0.22,
      sunPos: [-7.5, 9.5, 4.5],
      deskColor: '#ffe7be',
      deskInt: 3.3,
      cornerColor: '#ffdfa8',
      cornerInt: 1.8,
      sunPatchColor: '#e4eefc',
      sunPatchOp: 0.0,
      beamOp: 0.0,
      envInt: 0.19,
      particleMode: 'night-fresh'
    }
  },
  summer: {
    label: '夏',
    dayDesc: '夏日正午 · 炽热骄阳与斑驳树影',
    nightDesc: '夏日正午 · 炽热骄阳与斑驳树影',
    day: {
      bg: '#dce2d8',
      win: '#fffef5',
      hemiSky: '#fffffa',
      hemiGround: '#9ea894',
      hemiInt: 1.2,
      sunColor: '#fff7db',
      sunInt: 2.95,
      sunPos: [-4.8, 13.5, 2.8],
      deskColor: '#ffd499',
      deskInt: 0.15,
      cornerColor: '#ffdfb0',
      cornerInt: 0.1,
      sunPatchColor: '#fff8d6',
      sunPatchOp: 0.48,
      beamOp: 0.12,
      envInt: 0.72,
      particleMode: 'leaves-green'
    },
    night: {
      bg: '#211c19',
      win: '#2f2d38',
      hemiSky: '#f0dfc8',
      hemiGround: '#4a3a2e',
      hemiInt: 0.44,
      sunColor: '#e8d4bc',
      sunInt: 0.18,
      sunPos: [-7.0, 9.0, 4.5],
      deskColor: '#ffc97a',
      deskInt: 4.3,
      cornerColor: '#ffbe6b',
      cornerInt: 2.5,
      sunPatchColor: '#ffdfa8',
      sunPatchOp: 0.0,
      beamOp: 0.0,
      envInt: 0.21,
      particleMode: 'night-warm'
    }
  },
  autumn: {
    label: '秋',
    dayDesc: '秋日半下午 · 四点暖金斜阳与枫叶',
    nightDesc: '秋日半下午 · 四点暖金斜阳与枫叶',
    day: {
      bg: '#d4c9bc',
      win: '#fce5c8',
      hemiSky: '#faefe0',
      hemiGround: '#917a65',
      hemiInt: 0.88,
      sunColor: '#ffd299',
      sunInt: 2.25,
      sunPos: [-10.4, 4.8, 5.8],
      deskColor: '#ffcf8a',
      deskInt: 0.45,
      cornerColor: '#ffd499',
      cornerInt: 0.22,
      sunPatchColor: '#ffe0b3',
      sunPatchOp: 0.36,
      beamOp: 0.095,
      envInt: 0.48,
      particleMode: 'leaves-autumn'
    },
    night: {
      bg: '#16181f',
      win: '#232c3d',
      hemiSky: '#c4d1e3',
      hemiGround: '#2d2b2b',
      hemiInt: 0.3,
      sunColor: '#cad8eb',
      sunInt: 0.25,
      sunPos: [-8.5, 8.2, 4.2],
      deskColor: '#ffdfa8',
      deskInt: 2.8,
      cornerColor: '#d9d0c1',
      cornerInt: 1.0,
      sunPatchColor: '#d8e4f5',
      sunPatchOp: 0.0,
      beamOp: 0.0,
      envInt: 0.14,
      particleMode: 'night-cool'
    }
  },
  winter: {
    label: '冬',
    dayDesc: '冬日雪夜 · 极光星空、圣诞树与暖灯',
    nightDesc: '冬日雪夜 · 极光星空、圣诞树与暖灯',
    day: {
      bg: '#d5dce3',
      win: '#f2f7ff',
      hemiSky: '#f0f5fc',
      hemiGround: '#9da6b0',
      hemiInt: 1.08,
      sunColor: '#e8f1fc',
      sunInt: 1.85,
      sunPos: [-8.0, 7.2, 4.8],
      deskColor: '#ffd08a',
      deskInt: 0.55,
      cornerColor: '#ffd89e',
      cornerInt: 0.25,
      sunPatchColor: '#edf4ff',
      sunPatchOp: 0.2,
      beamOp: 0.055,
      envInt: 0.56,
      particleMode: 'snow'
    },
    night: {
      bg: '#181a19',
      win: '#1e2836',
      hemiSky: '#ded9ce',
      hemiGround: '#45352b',
      hemiInt: 0.36,
      sunColor: '#cfdce8',
      sunInt: 0.16,
      sunPos: [-7.5, 9.5, 4.5],
      deskColor: '#ffc978',
      deskInt: 4.2,
      cornerColor: '#ffbd66',
      cornerInt: 2.3,
      sunPatchColor: '#ffe2b0',
      sunPatchOp: 0.0,
      beamOp: 0.0,
      envInt: 0.18,
      particleMode: 'snow-christmas'
    }
  }
};

export function createSeasonSystem(roomGroup) {
  // =========================================================
  // 1. SEASONAL 3D INDOOR DECOR PROPS (Transform the room itself!)
  // =========================================================

  // 1a. SPRING: Pink Cherry Blossom Garland + Mini Terracotta Window-Sill Pots (Photo 1!)
  const springDecor = new THREE.Group();
  const blossomCols = [0xffb7c5, 0xffd1dc, 0xf799b0, 0xfff0f3];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const ang = t * Math.PI;
    const z = -0.65 + Math.cos(ang) * 0.8;
    const y = 3.06 + Math.sin(ang) * 0.8;
    const x = -3.47;
    const blossom = new THREE.Mesh(
      new THREE.SphereGeometry(0.065 + (i % 3) * 0.015, 10, 8),
      new THREE.MeshStandardMaterial({
        color: blossomCols[i % blossomCols.length],
        roughness: 0.55
      })
    );
    blossom.position.set(x, y, z);
    springDecor.add(blossom);
  }
  // Mini terracotta pots lined on the sunlit window sill!
  const terraMat = new THREE.MeshStandardMaterial({ color: 0xc97b55, roughness: 0.78 });
  const sproutMat = new THREE.MeshStandardMaterial({ color: 0x6ba656, roughness: 0.6 });
  [-1.08, -0.78, -0.45, -0.18].forEach((pz, idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.12, 14), terraMat);
    pot.position.set(-3.52, 1.25, pz);
    pot.castShadow = true;
    springDecor.add(pot);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.095 + (idx % 2) * 0.02, 10, 10), sproutMat);
    bush.scale.set(1, 0.85, 1);
    bush.position.set(-3.52, 1.35, pz);
    springDecor.add(bush);
    if (idx % 2 === 0) {
      const tinyFlower = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xffb7c5 : 0xffe484, roughness: 0.5 })
      );
      tinyFlower.position.set(-3.47, 1.42, pz);
      springDecor.add(tinyFlower);
    }
  });
  roomGroup.add(springDecor);

  // 1b. SUMMER: Lush Green Ivy Vines + Handmade Woven Palm-Leaf Fan (蒲扇) + Straw Floor Cushion (Photo 2!)
  const summerDecor = new THREE.Group();
  summerDecor.visible = false;
  const ivyCols = [0x4c8a42, 0x67a854, 0x3b6e34, 0x82bf68];
  [-1.32, -1.16, -0.1, 0.08].forEach((vz, strandIdx) => {
    const len = 1.1 + (strandIdx % 2) * 0.65;
    for (let k = 0; k < 9; k++) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 10, 8),
        new THREE.MeshStandardMaterial({
          color: ivyCols[(k + strandIdx) % ivyCols.length],
          roughness: 0.5
        })
      );
      leaf.scale.set(0.45, 0.9, 1.15);
      leaf.position.set(-3.46, 3.72 - (k / 8) * len, vz + Math.sin(k * 0.9) * 0.06);
      summerDecor.add(leaf);
    }
  });
  // Round woven straw floor cushion (蒲团) placed cleanly on the open Summer moss rug, clear of the bed!
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xd9b87c, roughness: 0.9 });
  const strawCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.11, 28), strawMat);
  strawCushion.position.set(0.55, 0.06, 0.85);
  strawCushion.castShadow = true;
  strawCushion.receiveShadow = true;
  summerDecor.add(strawCushion);

  // Handmade bamboo/palm-leaf fan resting on the straw cushion!
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0.58, 0.13, 0.82);
  fanGroup.rotation.set(0.05, 0.6, 0.02);
  const fanBlade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.015, 22),
    new THREE.MeshStandardMaterial({ color: 0xe3c786, roughness: 0.85 })
  );
  fanBlade.scale.set(1.12, 1, 0.92);
  fanGroup.add(fanBlade);
  const fanHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0xa67c46, roughness: 0.7 })
  );
  fanHandle.rotation.x = Math.PI / 2;
  fanHandle.position.set(0, 0, 0.28);
  fanGroup.add(fanHandle);
  summerDecor.add(fanGroup);

  // Warm gentle golden string lights for Summer Night
  const summerNightLights = new THREE.Group();
  summerNightLights.visible = false;
  const summerBulbCols = [0xffdf9e, 0xffc878, 0xffe8b8, 0xffd180];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = -3.2 + t * 6.4;
    const y = 4.46 - Math.abs(Math.sin(t * Math.PI * 2.5)) * 0.16;
    const c = summerBulbCols[i % summerBulbCols.length];
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 10, 10),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2 })
    );
    b.position.set(x, y, -3.48);
    summerNightLights.add(b);
  }
  roomGroup.add(summerDecor);
  roomGroup.add(summerNightLights);

  // 1c. AUTUMN: True 5-Pointed Red/Gold Maple Leaves scattered across floor, rug edge, window sill & desk! (Photo 3!)
  const autumnDecor = new THREE.Group();
  autumnDecor.visible = false;
  const mapleTexRed = createMapleLeafTexture('#c93b1a', '#f08a24');
  const mapleTexGold = createMapleLeafTexture('#d9781e', '#f7c948');
  const mapleGeo = new THREE.PlaneGeometry(0.28, 0.28);
  const floorLeafSpots = [
    [-2.85, 0.025, -0.65],
    [-2.45, 0.025, 0.18],
    [-1.75, 0.025, -0.92],
    [-1.25, 0.025, 0.22],
    [-0.95, 0.042, 0.95],
    [-0.65, 0.042, 2.35],
    [0.05, 0.042, 1.85],
    [0.95, 0.042, 0.35],
    [1.65, 0.042, 0.85],
    [1.92, 0.025, 2.35],
    [1.25, 0.025, 3.15],
    [-0.25, 0.025, 3.25],
    [-1.45, 0.025, 3.1],
    [-3.48, 1.2, -1.05],
    [-3.48, 1.2, -0.68],
    [-3.48, 1.2, -0.22],
    [0.35, 1.39, -2.25],
    [1.45, 1.39, -2.18]
  ];
  floorLeafSpots.forEach(([lx, ly, lz], i) => {
    const leaf = new THREE.Mesh(
      mapleGeo,
      new THREE.MeshStandardMaterial({
        map: i % 2 === 0 ? mapleTexRed : mapleTexGold,
        transparent: true,
        alphaTest: 0.12,
        side: THREE.DoubleSide,
        roughness: 0.72
      })
    );
    leaf.rotation.x = -Math.PI / 2;
    leaf.rotation.z = i * 1.35;
    leaf.scale.setScalar(0.75 + (i % 4) * 0.16);
    leaf.position.set(lx, ly, lz);
    autumnDecor.add(leaf);
  });
  roomGroup.add(autumnDecor);

  // 1d. WINTER: Window-Sill Snow + Mini Frosted Trees & Tiny Glowing House + Christmas Wreath on Wall! (Photo 4!)
  const winterDecor = new THREE.Group();
  winterDecor.visible = false;
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 2) * 0.04, 12, 10), snowMat);
    puff.scale.set(0.9, 0.42, 1.2);
    puff.position.set(-3.55, 1.2, -1.25 + i * 0.24);
    winterDecor.add(puff);
  }
  // Mini Christmas trees & cozy glowing wooden cabin on window sill!
  const miniPineMat = new THREE.MeshStandardMaterial({ color: 0x2a5738, roughness: 0.75 });
  [-1.02, -0.78].forEach((tz, idx) => {
    const h = idx === 0 ? 0.3 : 0.24;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, h, 12), miniPineMat);
    cone.position.set(-3.5, 1.24 + h / 2, tz);
    winterDecor.add(cone);
  });
  const miniHouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.16, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xd9a875, emissive: 0xffb84d, emissiveIntensity: 0.35 })
  );
  miniHouse.position.set(-3.5, 1.3, -0.28);
  winterDecor.add(miniHouse);
  const miniRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.12, 4),
    new THREE.MeshStandardMaterial({ color: 0xa82e24, roughness: 0.7 })
  );
  miniRoof.rotation.y = Math.PI / 4;
  miniRoof.position.set(-3.5, 1.44, -0.28);
  winterDecor.add(miniRoof);

  // Evergreen Christmas Wreath with crimson berries & red bow mounted on the wall!
  const wreathGroup = new THREE.Group();
  wreathGroup.position.set(-1.18, 3.45, -3.47);
  const wreathRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.075, 12, 26),
    new THREE.MeshStandardMaterial({ color: 0x265436, roughness: 0.8 })
  );
  wreathRing.castShadow = true;
  wreathGroup.add(wreathRing);
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.35 });
  for (let b = 0; b < 10; b++) {
    const ang = (b / 10) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), berryMat);
    berry.position.set(Math.cos(ang) * 0.28, Math.sin(ang) * 0.28, 0.06);
    wreathGroup.add(berry);
  }
  const bow = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.1, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xb82424, roughness: 0.5 })
  );
  bow.position.set(0, -0.26, 0.07);
  wreathGroup.add(bow);
  winterDecor.add(wreathGroup);
  roomGroup.add(winterDecor);

  // Christmas Fairy Lights draped along back wall & arched window (Winter Night!)
  const christmasGroup = new THREE.Group();
  christmasGroup.visible = false;
  roomGroup.add(christmasGroup);

  const bulbColors = [0xffd166, 0xef476f, 0x06d6a0, 0xffb703, 0xfff1c1];
  const bulbs = [];

  const backPoints = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = -3.4 + t * 6.8;
    const sag = Math.sin(t * Math.PI * 3) * 0.16;
    const y = 4.44 - Math.abs(sag);
    const z = -3.48;
    backPoints.push(new THREE.Vector3(x, y, z));

    const col = bulbColors[i % bulbColors.length];
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 2.4,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), mat);
    bulb.position.set(x, y - 0.04, z);
    christmasGroup.add(bulb);
    bulbs.push({ mat, phase: i * 0.7 });
  }
  const wireBack = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backPoints), 40, 0.01, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x203324, roughness: 0.8 })
  );
  christmasGroup.add(wireBack);

  for (let i = 0; i <= 10; i++) {
    const ang = (i / 10) * Math.PI;
    const z = -0.65 + Math.cos(ang) * 0.78;
    const y = 3.06 + Math.sin(ang) * 0.78;
    const x = -3.48;
    const col = bulbColors[(i + 2) % bulbColors.length];
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 2.5,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mat);
    bulb.position.set(x, y, z);
    christmasGroup.add(bulb);
    bulbs.push({ mat, phase: i * 0.9 + 1.2 });
  }

  // Warm Christmas tree glow light (right where christmas-tree.glb stands!)
  const treeGlowLight = new THREE.PointLight(0xffb84d, 3.6, 8.5, 1.45);
  treeGlowLight.position.set(1.95, 1.75, 2.35);
  christmasGroup.add(treeGlowLight);

  // =========================================================
  // 2. SEASONAL 3D FLOATING PARTICLES (True Shaped Petals, Green Leaves, 5-Pointed Maple Leaves & Snow!)
  // =========================================================
  const COUNT = 76;
  const particleGroup = new THREE.Group();
  roomGroup.add(particleGroup);

  const petalTex = createPetalTexture('#ffb7c5', '#ffe8ee');
  const greenLeafTex = createGreenLeafTexture();

  const flatGeo = new THREE.PlaneGeometry(0.2, 0.2);
  const snowGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const items = [];

  for (let i = 0; i < COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: petalTex,
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.08,
      opacity: 0.92
    });
    const mesh = new THREE.Mesh(flatGeo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 7.8,
      0.5 + Math.random() * 4.6,
      (Math.random() - 0.5) * 7.8
    );
    particleGroup.add(mesh);
    items.push({
      mesh,
      speedY: 0.28 + Math.random() * 0.34,
      driftX: 0.18 + Math.random() * 0.26,
      phase: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.4
    });
  }

  let currentMode = null;

  function setParticleMode(mode) {
    if (mode === currentMode) return;
    currentMode = mode;

    const isRound = mode.startsWith('snow') || mode.startsWith('night-');

    items.forEach((it, idx) => {
      it.mesh.geometry = isRound ? snowGeo : flatGeo;
      if (mode === 'petals') {
        it.mesh.material.map = petalTex;
        it.mesh.material.color.setHex(0xffffff);
        it.mesh.material.opacity = 0.9;
        it.mesh.scale.setScalar(0.85 + (idx % 4) * 0.16);
      } else if (mode === 'leaves-green') {
        it.mesh.material.map = greenLeafTex;
        it.mesh.material.color.setHex(0xffffff);
        it.mesh.material.opacity = 0.92;
        it.mesh.scale.setScalar(0.95 + (idx % 4) * 0.18);
      } else if (mode === 'leaves-autumn') {
        it.mesh.material.map = idx % 2 === 0 ? mapleTexRed : mapleTexGold;
        it.mesh.material.color.setHex(0xffffff);
        it.mesh.material.opacity = 0.96;
        it.mesh.scale.setScalar(1.15 + (idx % 4) * 0.2);
      } else {
        it.mesh.material.map = null;
        const roundCols =
          mode === 'night-warm'
            ? [0xffe09e, 0xffc675]
            : mode === 'night-fresh'
              ? [0xdbf5eb, 0xfff5d9]
              : mode === 'night-cool'
                ? [0xd0e2ff, 0xf0f6ff]
                : [0xffffff, 0xeef5ff];
        it.mesh.material.color.setHex(roundCols[idx % roundCols.length]);
        it.mesh.material.opacity = mode.startsWith('night-') ? 0.52 : 0.9;
        it.mesh.scale.setScalar((mode.startsWith('night-') ? 0.72 : 1.0) * (0.75 + (idx % 4) * 0.16));
      }
      it.mesh.material.needsUpdate = true;
    });
  }

  function update(dt, elapsed, season, isNight) {
    const preset = SEASON_PRESETS[season][isNight ? 'night' : 'day'];
    setParticleMode(preset.particleMode);

    // Toggle seasonal indoor props!
    springDecor.visible = season === 'spring';
    summerDecor.visible = season === 'summer';
    summerNightLights.visible = season === 'summer' && isNight;
    autumnDecor.visible = season === 'autumn';
    winterDecor.visible = season === 'winter';

    const showXmas = season === 'winter' && isNight;
    christmasGroup.visible = showXmas;
    if (showXmas) {
      bulbs.forEach((b) => {
        b.mat.emissiveIntensity = 1.8 + Math.sin(elapsed * 3.6 + b.phase) * 1.1;
      });
      treeGlowLight.intensity = 3.2 + Math.sin(elapsed * 2.8) * 0.5;
    }

    const isNightFloat = preset.particleMode.startsWith('night-');
    items.forEach((it) => {
      if (isNightFloat) {
        it.mesh.position.y += Math.sin(elapsed * 0.9 + it.phase) * dt * 0.18;
        it.mesh.position.x += Math.cos(elapsed * 0.6 + it.phase) * dt * 0.1;
      } else {
        it.mesh.position.y -= it.speedY * dt;
        it.mesh.position.x += (it.driftX + Math.sin(elapsed * 1.5 + it.phase) * 0.24) * dt;
        it.mesh.position.z += Math.cos(elapsed * 1.1 + it.phase) * 0.14 * dt;
        it.mesh.rotation.x += it.rotSpeed * dt;
        it.mesh.rotation.y += it.rotSpeed * 0.85 * dt;
        if (it.mesh.position.y < 0.08 || it.mesh.position.x > 4.2) {
          it.mesh.position.set(
            -3.6 + Math.random() * 5.8,
            4.7 + Math.random() * 0.8,
            (Math.random() - 0.5) * 7.2
          );
        }
      }
    });
  }

  return { update };
}
