import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createWoodTexture,
  createRugTexture,
  createPlasterTexture,
  createContactShadowTexture,
  createWindowSceneTexture,
  createCurtainTexture,
  createWinterVelvetCurtainTexture,
  createDappledSunlightTexture
} from './textures.js';

export function buildRoomAndLighting(scene) {
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const texLoader = new THREE.TextureLoader();

  const floorWoodTex = createWoodTexture('#c9a277', '#9c7349', 10);
  floorWoodTex.repeat.set(2.4, 2.4);

  const oakTex = createWoodTexture('#d3ae84', '#ab8357', 4);
  const walnutTex = createWoodTexture('#885d3c', '#5d3b22', 3);
  const rugTex = createRugTexture();
  const plasterTex = createPlasterTexture();
  const contactShadowTex = createContactShadowTexture();

  function addContactShadow(x, z, sx, sz, opacity = 0.48) {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sz),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity,
        depthWrite: false
      })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, 0.008, z);
    roomGroup.add(plane);
  }

  // --- Refined PBR Materials ---
  const wallMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    color: 0xf4eee2,
    roughness: 0.92,
    metalness: 0.0
  });
  const wallOuterMat = new THREE.MeshStandardMaterial({
    color: 0xd0c7b8,
    roughness: 0.94
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorWoodTex,
    roughness: 0.54,
    metalness: 0.04
  });
  const oakMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.48,
    metalness: 0.04
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.44,
    metalness: 0.05
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdcb46c,
    roughness: 0.28,
    metalness: 0.78
  });

  // --- Expanded 7.6 x 7.6 Floor Slab (spacious bedroom + study layout!) ---
  const dioramaShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(11.4, 11.4),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    })
  );
  dioramaShadow.rotation.x = -Math.PI / 2;
  dioramaShadow.position.set(0.35, -0.45, 0.35);
  roomGroup.add(dioramaShadow);

  const floor = new THREE.Mesh(new RoundedBoxGeometry(7.6, 0.34, 7.6, 4, 0.04), floorMat);
  floor.position.set(0, -0.17, 0);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(7.74, 0.16, 7.74, 3, 0.03), wallOuterMat);
  plinth.position.set(0, -0.36, 0);
  plinth.receiveShadow = true;
  roomGroup.add(plinth);

  // --- Back Wall (Z = -3.66) ---
  const backWall = new THREE.Mesh(new RoundedBoxGeometry(7.62, 4.86, 0.3, 3, 0.03), wallMat);
  backWall.position.set(0, 2.41, -3.66);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  roomGroup.add(backWall);

  const baseboardBack = new THREE.Mesh(new RoundedBoxGeometry(7.36, 0.17, 0.07, 2, 0.015), oakMat);
  baseboardBack.position.set(0.06, 0.085, -3.5);
  roomGroup.add(baseboardBack);

  const baseboardLeft = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.17, 7.36, 2, 0.015), oakMat);
  baseboardLeft.position.set(-3.5, 0.085, 0.06);
  roomGroup.add(baseboardLeft);

  // --- Left Wall (X = -3.66) with Tall Arched Window ---
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-3.8, 0);
  wallShape.lineTo(3.8, 0);
  wallShape.lineTo(3.8, 4.84);
  wallShape.lineTo(-3.8, 4.84);
  wallShape.closePath();

  const winHole = new THREE.Path();
  const wx = 0.65; // maps to Z = -0.65
  const wHalf = 0.72;
  const wBottom = 1.15;
  const wArchY = 3.05;
  winHole.moveTo(wx - wHalf, wBottom);
  winHole.lineTo(wx + wHalf, wBottom);
  winHole.lineTo(wx + wHalf, wArchY);
  winHole.absarc(wx, wArchY, wHalf, 0, Math.PI, false);
  winHole.lineTo(wx - wHalf, wBottom);
  wallShape.holes.push(winHole);

  const leftWallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 32
  });
  const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.8, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  roomGroup.add(leftWall);

  // Wooden window sill & mullions
  const sill = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.1, 1.64, 3, 0.025), oakMat);
  sill.position.set(-3.56, 1.14, -0.65);
  sill.castShadow = true;
  sill.receiveShadow = true;
  roomGroup.add(sill);

  const vBar = new THREE.Mesh(new RoundedBoxGeometry(0.05, 2.55, 0.045, 2, 0.01), oakMat);
  vBar.position.set(-3.66, 2.44, -0.65);
  roomGroup.add(vBar);

  [1.82, 2.52].forEach((hy) => {
    const hBar = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.045, 1.44, 2, 0.01), oakMat);
    hBar.position.set(-3.66, hy, -0.65);
    roomGroup.add(hBar);
  });

  // --- Seasonal Animated Bilateral Curtains (Spring cream voile / Summer billowing gauze / Autumn maple orange / Winter lace + red bow!) ---
  const curtainTextures = {
    spring: createCurtainTexture('spring'),
    summer: createCurtainTexture('summer'),
    autumn: createCurtainTexture('autumn'),
    winter: createCurtainTexture('winter')
  };
  const curtainMat = new THREE.MeshStandardMaterial({
    map: curtainTextures.spring,
    roughness: 0.88,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide
  });

  const leftCurtainGeo = new THREE.PlaneGeometry(0.68, 2.86, 10, 18);
  const rightCurtainGeo = new THREE.PlaneGeometry(0.68, 2.86, 10, 18);
  const leftCurtainBase = leftCurtainGeo.attributes.position.array.slice();
  const rightCurtainBase = rightCurtainGeo.attributes.position.array.slice();

  const leftCurtain = new THREE.Mesh(leftCurtainGeo, curtainMat);
  leftCurtain.rotation.y = Math.PI / 2;
  leftCurtain.position.set(-3.44, 2.44, -1.36);
  roomGroup.add(leftCurtain);

  const rightCurtain = new THREE.Mesh(rightCurtainGeo, curtainMat);
  rightCurtain.rotation.y = Math.PI / 2;
  rightCurtain.position.set(-3.44, 2.44, 0.08);
  roomGroup.add(rightCurtain);

  // Seasonal Curtain Tie-Back Ribbons (Amber in Autumn, Festive Crimson Red Bows in Winter!)
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xb82b2b, roughness: 0.55 });
  const curtainTies = new THREE.Group();
  curtainTies.visible = false;
  [-1.36, 0.08].forEach((tz) => {
    const band = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.06, 0.36, 2, 0.015), tieMat);
    band.position.set(-3.42, 1.92, tz);
    curtainTies.add(band);
  });
  roomGroup.add(curtainTies);

  // Heavy plush outer wool/velvet winter drapes (only shown in Winter for thick cozy volume!)
  const winterVelvetMat = new THREE.MeshStandardMaterial({
    map: createWinterVelvetCurtainTexture(),
    roughness: 0.94,
    metalness: 0.02
  });
  const winterHeavyDrapes = new THREE.Group();
  winterHeavyDrapes.visible = false;
  [-1.56, 0.28].forEach((wz, sideIdx) => {
    for (let fold = 0; fold < 4; fold++) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.125, 2.94, 14),
        winterVelvetMat
      );
      col.scale.set(0.65, 1, 1);
      col.position.set(-3.36, 2.42, wz + (sideIdx === 0 ? fold * 0.1 : -fold * 0.1));
      col.castShadow = true;
      winterHeavyDrapes.add(col);
    }
    // Thick golden tassel tie-back around the heavy winter drape
    const goldTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.028, 10, 20),
      brassMat
    );
    goldTie.rotation.x = Math.PI / 2;
    goldTie.position.set(-3.36, 1.9, wz + (sideIdx === 0 ? 0.14 : -0.14));
    winterHeavyDrapes.add(goldTie);
  });
  // Thick top pelmet valance bar across curtain rod in Winter
  const valance = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.22, 2.38, 3, 0.04), winterVelvetMat);
  valance.position.set(-3.38, 3.86, -0.65);
  valance.castShadow = true;
  winterHeavyDrapes.add(valance);
  roomGroup.add(winterHeavyDrapes);

  const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.25, 10), brassMat);
  curtainRod.rotation.x = Math.PI / 2;
  curtainRod.position.set(-3.44, 3.9, -0.65);
  roomGroup.add(curtainRod);

  // --- Seasonal Real Window Scenery Backdrop (Garden / Summer Canopy / Autumn Forest / Winter Snow & Night Aurora!) ---
  const windowScenes = {
    'spring-day': createWindowSceneTexture('spring', false),
    'spring-night': createWindowSceneTexture('spring', true),
    'summer-day': createWindowSceneTexture('summer', false),
    'summer-night': createWindowSceneTexture('summer', true),
    'autumn-day': createWindowSceneTexture('autumn', false),
    'autumn-night': createWindowSceneTexture('autumn', true),
    'winter-day': createWindowSceneTexture('winter', false),
    'winter-night': createWindowSceneTexture('winter', true)
  };
  const windowGlowMat = new THREE.MeshBasicMaterial({
    map: windowScenes['spring-day'],
    color: 0xffffff,
    side: THREE.DoubleSide
  });
  const windowBack = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 2.86), windowGlowMat);
  windowBack.rotation.y = Math.PI / 2;
  windowBack.position.set(-3.83, 2.45, -0.65);
  roomGroup.add(windowBack);

  // Warm sunlight patch on floor (switches to Dappled Leaf Shadows in Summer!)
  const dappledSunTex = createDappledSunlightTexture();
  const sunPatchMat = new THREE.MeshBasicMaterial({
    color: 0xfff2cc,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  });
  const sunPatch = new THREE.Mesh(new THREE.CircleGeometry(1.75, 40), sunPatchMat);
  sunPatch.rotation.x = -Math.PI / 2;
  sunPatch.scale.set(1.38, 0.78, 1);
  sunPatch.position.set(-0.55, 0.032, 0.48);
  roomGroup.add(sunPatch);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff0c8,
    transparent: true,
    opacity: 0.085,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const sunBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.28, 4.7, 28, 1, true), beamMat);
  sunBeam.position.set(-2.0, 1.75, -0.14);
  sunBeam.rotation.z = -0.82;
  sunBeam.rotation.x = 0.25;
  roomGroup.add(sunBeam);

  let lastWinKey = 'spring-day';
  let lastCurtainSeason = 'spring';

  function updateWindowAndCurtains(dt, elapsed, season, isNight) {
    // 1. Update window outside scenery texture + Winter Aurora gentle breathing shimmer!
    const key = `${season}-${isNight ? 'night' : 'day'}`;
    if (key !== lastWinKey) {
      lastWinKey = key;
      windowGlowMat.map = windowScenes[key] || windowScenes['spring-day'];
      windowGlowMat.needsUpdate = true;
    }
    if (season === 'winter') {
      const shimmer = 0.92 + Math.sin(elapsed * 1.1) * 0.12;
      windowGlowMat.color.setRGB(shimmer * 0.96, shimmer * 1.04, shimmer * 1.02);
    } else {
      windowGlowMat.color.setRGB(1, 1, 1);
    }

    // 2. Update curtain fabric, opacity, ties & dappled summer light
    if (season !== lastCurtainSeason) {
      lastCurtainSeason = season;
      curtainMat.map = curtainTextures[season] || curtainTextures.spring;
      curtainMat.opacity =
        season === 'autumn' || season === 'winter' ? 0.96 : season === 'summer' ? 0.62 : 0.84;
      curtainMat.needsUpdate = true;

      curtainTies.visible = season === 'autumn' || season === 'winter';
      tieMat.color.setHex(season === 'winter' ? 0xb82626 : 0xb3551e);
      winterHeavyDrapes.visible = season === 'winter';

      // Summer dappled leaf sunlight on floor!
      sunPatchMat.map = season === 'summer' ? dappledSunTex : null;
      sunPatchMat.needsUpdate = true;
    }

    // 3. Animate billowing summer breeze on curtains + gentle sway on dappled floor shadows!
    const breezeAmp = season === 'summer' ? 0.34 : season === 'spring' ? 0.08 : 0.025;
    const breezeSpeed = season === 'summer' ? 2.1 : 1.2;
    [
      [leftCurtainGeo, leftCurtainBase, 0],
      [rightCurtainGeo, rightCurtainBase, 1.1]
    ].forEach(([geo, base, ph]) => {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        // Top of curtain stays pinned to rod (y = +1.43); bottom billows inward (+Z in local plane = +X into room!)
        const downRatio = Math.max(0, (1.43 - by) / 2.86);
        const foldWave = Math.sin(bx * 18) * 0.04;
        const windBillow =
          Math.pow(downRatio, 1.45) *
          (breezeAmp + Math.sin(elapsed * breezeSpeed + by * 1.4 + ph) * (breezeAmp * 0.45));
        pos.setZ(i, foldWave + windBillow);
      }
      pos.needsUpdate = true;
    });

    if (season === 'summer' && !isNight) {
      sunPatch.position.x = -0.55 + Math.sin(elapsed * 1.1) * 0.06;
      sunPatch.position.z = 0.48 + Math.cos(elapsed * 0.9) * 0.05;
    }
  }

  // Smart edge-only flood-fill cutout: removes outer white/light-gray photo margins
  // while keeping white details INSIDE the rug (like Hedwig's feathers on the Hogwarts rug!) 100% intact!
  function createEdgeCutoutRugTexture(url, tolerance = 28) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, 512, 512);
      ctx.drawImage(img, 0, 0, 512, 512);
      const imgData = ctx.getImageData(0, 0, 512, 512);
      const d = imgData.data;
      const w = 512;
      const h = 512;

      // Sample top-left corner as reference background color
      const bgR = d[0];
      const bgG = d[1];
      const bgB = d[2];

      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const isBg = (idx) => {
        const p = idx * 4;
        const dr = Math.abs(d[p] - bgR);
        const dg = Math.abs(d[p + 1] - bgG);
        const db = Math.abs(d[p + 2] - bgB);
        return dr <= tolerance && dg <= tolerance && db <= tolerance;
      };

      const push = (x, y) => {
        const idx = y * w + x;
        if (!visited[idx] && isBg(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      // Seed BFS along all 4 outer edges
      for (let x = 0; x < w; x++) {
        push(x, 0);
        push(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        push(0, y);
        push(w - 1, y);
      }

      while (head < tail) {
        const idx = queue[head++];
        d[idx * 4 + 3] = 0;
        const x = idx % w;
        const y = (idx - x) / w;
        if (x > 0) push(x - 1, y);
        if (x < w - 1) push(x + 1, y);
        if (y > 0) push(x, y - 1);
        if (y < h - 1) push(x, y + 1);
      }

      ctx.putImageData(imgData, 0, 0);
      tex.needsUpdate = true;
    };
    img.src = url;
    return tex;
  }

  function loadRugTex(url) {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  // --- Four Seasonal Real Photo Rugs (with clean edge cutout for Summer, Autumn & Winter!) ---
  const rugTextures = {
    spring: loadRugTex('./rug-spring.jpg'),
    summer: createEdgeCutoutRugTexture('./rug-summer.jpg', 26),
    autumn: createEdgeCutoutRugTexture('./rug-autumn.jpg', 24),
    winter: createEdgeCutoutRugTexture('./rug-winter.jpg', 32)
  };

  // Rectangular woven rug mesh (Spring full-bleed)
  const rectRugMat = new THREE.MeshStandardMaterial({
    map: rugTextures.spring,
    roughness: 0.94,
    metalness: 0.0
  });
  const rectRug = new THREE.Mesh(new RoundedBoxGeometry(3.35, 0.038, 3.85, 3, 0.015), rectRugMat);
  rectRug.position.set(0.55, 0.02, 1.35);
  rectRug.receiveShadow = true;
  roomGroup.add(rectRug);

  // Transparent edge-cutout rug plane (Summer moss cloud / Autumn fringed kilim / Winter Hogwarts crochet!)
  const cutoutRugMat = new THREE.MeshStandardMaterial({
    map: rugTextures.summer,
    transparent: true,
    alphaTest: 0.15,
    roughness: 0.96,
    metalness: 0.0
  });
  const cutoutRug = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 3.85), cutoutRugMat);
  cutoutRug.rotation.x = -Math.PI / 2;
  cutoutRug.position.set(0.55, 0.026, 1.35);
  cutoutRug.receiveShadow = true;
  cutoutRug.visible = false;
  roomGroup.add(cutoutRug);

  function setRugSeason(season) {
    if (season === 'spring') {
      rectRug.visible = true;
      cutoutRug.visible = false;
    } else {
      rectRug.visible = false;
      cutoutRug.visible = true;
      cutoutRugMat.map = rugTextures[season] || rugTextures.winter;
      cutoutRugMat.needsUpdate = true;
      if (season === 'summer') {
        // Orient the long oval moss-cloud rug cleanly front-to-back in the open aisle, clear of the bed!
        cutoutRug.rotation.z = Math.PI / 2;
        cutoutRug.position.set(0.68, 0.026, 1.32);
        cutoutRug.scale.set(0.92, 0.92, 1);
      } else {
        cutoutRug.rotation.z = 0;
        cutoutRug.position.set(0.55, 0.026, 1.35);
        cutoutRug.scale.set(1, 1, 1);
      }
    }
    posterArtMat.map = wallArtTextures[season] || wallArtTextures.winter;
    posterArtMat.needsUpdate = true;
    const wallArtLabels = {
      spring: '🖼️ 春日大理插画 · 点击查看风景故事',
      summer: '🖼️ 夏日海边插画 · 点击查看风景故事',
      autumn: '🖼️ 秋季大兴安岭 · 点击查看风景故事',
      winter: '🖼️ 冬日冰岛红顶教堂 · 点击查看风景故事'
    };
    const nextLbl = wallArtLabels[season] || wallArtLabels.spring;
    posterFrame.userData.label = nextLbl;
    posterArt.userData.label = nextLbl;
  }

  // --- Main Beveled Oak Wooden Desk (back-right) ---
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(new RoundedBoxGeometry(3.62, 0.12, 1.34, 4, 0.032), oakMat);
  deskTop.position.set(1.25, 1.32, -2.76);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  [-0.2, 2.7].forEach((xPos) => {
    addContactShadow(xPos, -2.76, 0.95, 1.4, 0.42);
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.58, 1.24, 1.14, 3, 0.028), walnutMat);
    cab.position.set(xPos, 0.62, -2.76);
    cab.castShadow = true;
    cab.receiveShadow = true;
    deskGroup.add(cab);

    for (let d = 0; d < 3; d++) {
      const front = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.32, 0.045, 2, 0.012), oakMat);
      front.position.set(xPos, 0.28 + d * 0.36, -2.18);
      deskGroup.add(front);

      const handle = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.028, 0.036, 2, 0.01), brassMat);
      handle.position.set(xPos, 0.28 + d * 0.36, -2.15);
      deskGroup.add(handle);
    }
  });
  roomGroup.add(deskGroup);

  // Contact shadows for Meshy flagship models + bed
  addContactShadow(0.95, -1.34, 1.15, 1.15, 0.42); // Chair
  addContactShadow(-2.95, -1.72, 0.9, 0.9, 0.38); // Guitar
  addContactShadow(0.45, 2.48, 1.45, 1.45, 0.4); // Beanbag
  addContactShadow(2.75, 0.55, 1.35, 1.6, 0.4); // Wardrobe
  addContactShadow(-2.05, 1.75, 2.65, 2.15, 0.42); // Bed

  // --- Tall Beveled Wooden Bookshelf (back-left corner) ---
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-2.35, 0, -2.95);
  addContactShadow(-2.35, -2.95, 1.9, 1.0, 0.46);

  [-0.78, 0.78].forEach((sx) => {
    const side = new THREE.Mesh(new RoundedBoxGeometry(0.085, 3.26, 0.66, 3, 0.018), walnutMat);
    side.position.set(sx, 1.63, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    shelfGroup.add(side);
  });

  const backPanel = new THREE.Mesh(new RoundedBoxGeometry(1.56, 3.24, 0.05, 2, 0.01), oakMat);
  backPanel.position.set(0, 1.63, -0.31);
  shelfGroup.add(backPanel);

  for (let level = 0; level < 5; level++) {
    const plank = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.075, 0.68, 3, 0.018), oakMat);
    plank.position.set(0, 0.12 + level * 0.76, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfGroup.add(plank);
  }
  roomGroup.add(shelfGroup);

  // --- Round Oak Nightstand / Side Table (beside bed under window) ---
  const sideTable = new THREE.Group();
  sideTable.position.set(-2.72, 0, -0.25);
  addContactShadow(-2.72, -0.25, 1.25, 1.25, 0.38);

  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.07, 36), oakMat);
  tableTop.position.y = 0.86;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  sideTable.add(tableTop);

  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.545, 0.016, 10, 40), oakMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.y = 0.892;
  sideTable.add(tableRim);

  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.88, 12), walnutMat);
    leg.position.set(Math.cos(ang) * 0.3, 0.42, Math.sin(ang) * 0.3);
    leg.rotation.z = -Math.cos(ang) * 0.13;
    leg.rotation.x = Math.sin(ang) * 0.13;
    leg.castShadow = true;
    sideTable.add(leg);
  }
  roomGroup.add(sideTable);

  // --- Back Wall Main Painting: 4-Season Landscapes (Spring Dali / Summer Sea / Autumn Daxing'anling / Winter Iceland!) ---
  const backWallArtGroup = new THREE.Group();
  const posterFrame = new THREE.Mesh(new RoundedBoxGeometry(1.06, 1.42, 0.055, 3, 0.012), walnutMat);
  posterFrame.position.set(-0.35, 3.45, -3.48);
  posterFrame.castShadow = true;
  posterFrame.userData.interactiveId = 'wallart';
  posterFrame.userData.label = '🖼️ 春日大理插画 · 点击查看风景故事';
  backWallArtGroup.add(posterFrame);

  const wallArtTextures = {
    spring: loadRugTex('./art-spring-dali.jpg'),
    summer: loadRugTex('./art-summer-sea.jpg'),
    autumn: loadRugTex('./art-autumn-daxinganling.jpg'),
    winter: loadRugTex('./iceland.jpg')
  };
  const posterArtMat = new THREE.MeshStandardMaterial({
    map: wallArtTextures.spring,
    roughness: 0.48
  });
  const posterArt = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.28), posterArtMat);
  posterArt.position.set(-0.35, 3.45, -3.45);
  posterArt.userData.interactiveId = 'wallart';
  posterArt.userData.label = '🖼️ 春日大理插画 · 点击查看风景故事';
  backWallArtGroup.add(posterArt);
  roomGroup.add(backWallArtGroup);

  // --- Studio Lighting Rig (dynamically driven by 4 Seasons x Day/Night!) ---
  const hemiLight = new THREE.HemisphereLight(0xfff7e8, 0xa8927c, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d4, 2.25);
  sunLight.position.set(-7.5, 9.8, 4.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  const d = 7.6;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.radius = 4;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xffe8cb, 0.38);
  fillLight.position.set(6, 5, 6);
  scene.add(fillLight);

  const deskLampLight = new THREE.PointLight(0xffb85c, 0.35, 10.0, 1.45);
  deskLampLight.position.set(0.05, 2.32, -2.46);
  deskLampLight.castShadow = true;
  deskLampLight.shadow.bias = -0.001;
  scene.add(deskLampLight);

  const cornerWarmLight = new THREE.PointLight(0xffae4d, 0.15, 10.5, 1.5);
  cornerWarmLight.position.set(-1.6, 2.45, 1.35);
  scene.add(cornerWarmLight);

  return {
    roomGroup,
    backWallArtGroup,
    materials: { oakMat, walnutMat, brassMat },
    setRugSeason,
    updateWindowAndCurtains,
    lights: {
      hemiLight,
      sunLight,
      fillLight,
      deskLampLight,
      cornerWarmLight,
      windowGlowMat,
      sunPatchMat,
      beamMat
    }
  };
}
