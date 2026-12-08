import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { loadNormalizedGLB } from './modelLoader.js';
import { ROOM_DATA } from '../data/roomData.js';
import {
  createAlbumTexture,
  createCorkboardTexture,
  createTabletScreenTexture,
  createLatteArtTexture,
  createSakuraLatteTexture,
  createBookSpineTexture,
  createSeasonalDesktopTexture,
  createSeasonalBlanketTexture,
  createHogwartsPosterTexture,
  createMaraudersMapPosterTexture,
  createGoldenSnitchPosterTexture,
  createSeasonArtPosterTexture,
  createPhotoWallDerivativeTextures
} from './textures.js';

function tagInteractive(group, id, label) {
  group.userData.interactiveId = id;
  group.userData.label = label;
  group.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactiveId = id;
      child.userData.label = label;
    }
  });
}

// Helper to create a plump 3D sculpted heart geometry
function createHeartGeometry() {
  const x = 0;
  const y = 0;
  const shape = new THREE.Shape();
  shape.moveTo(x, y + 0.03);
  shape.bezierCurveTo(x, y + 0.03, x - 0.015, y + 0.065, x - 0.048, y + 0.065);
  shape.bezierCurveTo(x - 0.09, y + 0.065, x - 0.09, y + 0.015, x - 0.09, y + 0.015);
  shape.bezierCurveTo(x - 0.09, y - 0.02, x - 0.055, y - 0.052, x, y - 0.085);
  shape.bezierCurveTo(x + 0.055, y - 0.052, x + 0.09, y - 0.02, x + 0.09, y + 0.015);
  shape.bezierCurveTo(x + 0.09, y + 0.015, x + 0.09, y + 0.065, x + 0.048, y + 0.065);
  shape.bezierCurveTo(x + 0.015, y + 0.065, x, y + 0.03, x, y + 0.03);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3
  });
  geo.center();
  return geo;
}

// Helper to create an arched wooden full-length mirror with REAL live reflection + magic shimmer
function createArchedMirror(oakMat) {
  const group = new THREE.Group();
  const makeArchShape = (w, h) => {
    const hw = w / 2;
    const rectH = h - hw;
    const sh = new THREE.Shape();
    sh.moveTo(-hw, 0);
    sh.lineTo(hw, 0);
    sh.lineTo(hw, rectH);
    sh.absarc(0, rectH, hw, 0, Math.PI, false);
    sh.lineTo(-hw, 0);
    return sh;
  };

  const frameGeo = new THREE.ExtrudeGeometry(makeArchShape(0.78, 2.0), {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 32
  });
  const frame = new THREE.Mesh(frameGeo, oakMat);
  frame.castShadow = true;
  group.add(frame);

  // Real live reflection glass placed cleanly in front of frame front face (0.055 + 0.014 = 0.069)
  const glassGeo = new THREE.ShapeGeometry(makeArchShape(0.65, 1.87), 32);
  const mirrorReflector = new Reflector(glassGeo, {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 1024,
    color: 0xd8d5ce
  });
  mirrorReflector.position.set(0, 0.06, 0.074);
  group.add(mirrorReflector);

  // Magic warm shimmer overlay triggered on click
  const shimmerMat = new THREE.MeshBasicMaterial({
    color: 0xffe8b5,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });
  const shimmerMesh = new THREE.Mesh(glassGeo, shimmerMat);
  shimmerMesh.position.set(0, 0.06, 0.077);
  group.add(shimmerMesh);

  return { group, shimmerMat };
}

export function buildPersonalItems(roomGroup, { oakMat, walnutMat, brassMat }) {
  const interactables = [];
  const animated = {
    vinylDisc: null,
    puppyGroup: null,
    puppyTail: null,
    puppyExcitedUntil: 0,
    peonyGroup: null,
    caishenGroup: null,
    caishenPulseUntil: 0,
    blindboxGroup: null,
    blindboxShakeUntil: 0,
    lampBulbMat: null,
    hearts: [],
    steamPuffs: [],
    steamBoostUntil: 0,
    cameraFlashMat: null,
    cameraFlashUntil: 0,
    clothesPivot: null,
    clothesSwayUntil: 0,
    tabletGroup: null,
    tabletBounceUntil: 0,
    guitarGroup: null,
    guitarStrumUntil: 0,
    mirrorShimmerMat: null,
    mirrorShimmerUntil: 0,
    setSeasonVisuals: null,
    shelfBookMeshes: [],
    activeBookIdx: -1,
    fanBlades: null,
    fanHighSpeed: false,
    goldfish: [],
    fishBubbles: [],
    windChimeGroup: null,
    windChimeSwayUntil: 0,
    autumnCandleLight: null,
    butterflyGroup: null,
    butterflyLeftWing: null,
    butterflyRightWing: null,
    teruBozu: [],
    incensePuffs: [],
    autumnLanternLight: null
  };

  const heartGeo = createHeartGeometry();
  const texLoader = new THREE.TextureLoader();

  // =========================================================
  // 1. MAC WORKSTATION: Silver MacBook Pro + Studio Display Monitor + Lamp
  // =========================================================
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0.95, 1.38, -2.6);

  const macSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe3e5e8,
    roughness: 0.22,
    metalness: 0.84
  });
  const macBezelMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.28,
    metalness: 0.2
  });
  const screenTextures = {
    spring: createSeasonalDesktopTexture('spring'),
    summer: createSeasonalDesktopTexture('summer'),
    autumn: createSeasonalDesktopTexture('autumn'),
    winter: createSeasonalDesktopTexture('winter')
  };
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTextures.spring,
    emissive: 0xffffff,
    emissiveMap: screenTextures.spring,
    emissiveIntensity: 0.45,
    roughness: 0.14
  });

  // Warm oak monitor desk shelf (sized cleanly under Studio Display, clear of MacBook)
  const deskShelf = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.045, 0.36, 3, 0.012), oakMat);
  deskShelf.position.set(0.3, 0.13, -0.37);
  deskShelf.castShadow = true;
  deskShelf.receiveShadow = true;
  laptopGroup.add(deskShelf);

  [-0.18, 0.78].forEach((sx) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.13, 0.3, 2, 0.01), walnutMat);
    leg.position.set(sx, 0.065, -0.37);
    leg.castShadow = true;
    laptopGroup.add(leg);
  });

  // Apple Studio Display External Monitor (center-right on oak shelf)
  const monStandFoot = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.014, 0.2, 2, 0.005), macSilverMat);
  monStandFoot.position.set(0.3, 0.16, -0.37);
  laptopGroup.add(monStandFoot);

  const monStandNeck = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.32, 0.022, 2, 0.006), macSilverMat);
  monStandNeck.position.set(0.3, 0.31, -0.41);
  monStandNeck.rotation.x = 0.08;
  laptopGroup.add(monStandNeck);

  const monBody = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.62, 0.032, 3, 0.012), macSilverMat);
  monBody.position.set(0.3, 0.56, -0.37);
  monBody.castShadow = true;
  laptopGroup.add(monBody);

  const monBezel = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.58, 0.01, 2, 0.006), macBezelMat);
  monBezel.position.set(0.3, 0.56, -0.352);
  laptopGroup.add(monBezel);

  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.52), screenMat);
  monScreen.position.set(0.3, 0.56, -0.346);
  laptopGroup.add(monScreen);

  // Silver MacBook Pro (cleanly placed on left-front of desk, zero clipping with shelf!)
  const macGroup = new THREE.Group();
  macGroup.position.set(-0.56, 0.01, 0.16);
  macGroup.rotation.y = 0.24;

  const macBase = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.024, 0.46, 3, 0.009), macSilverMat);
  macBase.position.set(0, 0.015, 0.04);
  macBase.castShadow = true;
  macGroup.add(macBase);

  const macKb = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.008, 0.22, 2, 0.003),
    new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.65 })
  );
  macKb.position.set(0, 0.029, -0.02);
  macGroup.add(macKb);

  const macLid = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.43, 0.016, 3, 0.007), macSilverMat);
  macLid.position.set(0, 0.225, -0.2);
  macLid.rotation.x = -0.2;
  macLid.castShadow = true;
  macGroup.add(macLid);

  const macScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), screenMat);
  macScreen.position.set(0, 0.225, -0.19);
  macScreen.rotation.x = -0.2;
  macGroup.add(macScreen);
  laptopGroup.add(macGroup);

  // White Magic Keyboard + Mouse in front of Studio Display
  const magicKb = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.016, 0.18, 2, 0.005),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.4 })
  );
  magicKb.position.set(0.26, 0.01, 0.12);
  magicKb.castShadow = true;
  laptopGroup.add(magicKb);

  const mouse = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.25, metalness: 0.1 })
  );
  mouse.scale.set(0.8, 0.42, 1.35);
  mouse.position.set(0.68, 0.02, 0.12);
  mouse.castShadow = true;
  laptopGroup.add(mouse);

  // Kraft paper notebook
  const notebook = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.036, 0.38, 3, 0.01),
    new THREE.MeshStandardMaterial({ color: 0xb68148, roughness: 0.82 })
  );
  notebook.position.set(0.26, 0.018, 0.38);
  notebook.rotation.y = -0.12;
  notebook.castShadow = true;
  laptopGroup.add(notebook);

  // Minimalist Warm Desk Lamp (curved dome shade)
  const lampBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.22, 0.032, 0.28, 3, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x2c2f36, roughness: 0.4 })
  );
  lampBase.position.set(-0.98, 0.016, 0.12);
  lampBase.castShadow = true;
  laptopGroup.add(lampBase);

  const lampCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.98, 0.03, 0.12),
    new THREE.Vector3(-1.04, 0.68, 0.08),
    new THREE.Vector3(-0.76, 0.8, 0.04)
  );
  const lampNeck = new THREE.Mesh(new THREE.TubeGeometry(lampCurve, 18, 0.018, 10, false), brassMat);
  lampNeck.castShadow = true;
  laptopGroup.add(lampNeck);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.16, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xe9dec9, roughness: 0.45, side: THREE.DoubleSide })
  );
  lampShade.position.set(-0.72, 0.74, 0.04);
  lampShade.rotation.z = 0.25;
  lampShade.castShadow = true;
  laptopGroup.add(lampShade);

  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffc66e,
    emissiveIntensity: 0.65
  });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), lampBulbMat);
  lampBulb.position.set(-0.71, 0.7, 0.04);
  laptopGroup.add(lampBulb);
  animated.lampBulbMat = lampBulbMat;

  tagInteractive(laptopGroup, 'laptop', 'Mac 工作台 · MacBook + Studio Display');
  roomGroup.add(laptopGroup);
  interactables.push(laptopGroup);

  // =========================================================
  // 2. 财神木刻版画 (User's Real Woodblock Print Photo!)
  // =========================================================
  const caishenGroup = new THREE.Group();
  caishenGroup.position.set(0.02, 1.38, -3.14);
  caishenGroup.rotation.y = 0.14;
  caishenGroup.rotation.x = -0.12;

  const csFrame = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.82, 0.046, 3, 0.012), oakMat);
  csFrame.position.y = 0.41;
  csFrame.castShadow = true;
  caishenGroup.add(csFrame);

  const caishenTex = texLoader.load('./caishen.jpg');
  caishenTex.colorSpace = THREE.SRGBColorSpace;
  const csArt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.74),
    new THREE.MeshStandardMaterial({ map: caishenTex, roughness: 0.52 })
  );
  csArt.position.set(0, 0.41, 0.025);
  caishenGroup.add(csArt);

  tagInteractive(caishenGroup, 'caishen', '财神木刻版画 · 点击抽今日财运签');
  roomGroup.add(caishenGroup);
  interactables.push(caishenGroup);
  animated.caishenGroup = caishenGroup;

  // =========================================================
  // 3. 亚克力盲盒展示柜 (Meshy Flagship Image-to-3D from User's Real Photo!)
  // =========================================================
  const blindboxGroup = loadNormalizedGLB({
    url: './models/blindboxes.glb',
    targetSize: 1.28,
    position: [2.36, 1.38, -2.84],
    rotationY: -0.06,
    interactiveId: 'blindbox',
    label: '小野 & 星星人盲盒柜 · 点击抽盲盒',
    parent: roomGroup,
    interactables
  });
  animated.blindboxGroup = blindboxGroup;

  // =========================================================
  // 4. BOOKSHELF: Books + Real BAEKHYUN Album Cover + Spinning Vinyl Player
  // =========================================================
  const shelfInteractGroup = new THREE.Group();
  shelfInteractGroup.position.set(-2.35, 0, -2.95);

  const baekhyunTex = texLoader.load('./baekhyun.jpg');
  baekhyunTex.colorSpace = THREE.SRGBColorSpace;

  const albums = [
    { title: 'Bambi', sub: '2021', c1: '#53353e', c2: '#a66559', x: -0.44, real: false },
    { title: 'BAEKHYUN', sub: 'Featured', c1: '#e0895c', c2: '#f2c879', x: 0.0, real: true },
    { title: 'City Lights', sub: '2019', c1: '#31445c', c2: '#6e8ea8', x: 0.44, real: false }
  ];
  albums.forEach((al) => {
    const cover = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.4, 0.036, 2, 0.008),
      new THREE.MeshStandardMaterial({
        map: al.real ? baekhyunTex : createAlbumTexture(al.title, al.sub, al.c1, al.c2),
        roughness: 0.35
      })
    );
    cover.position.set(al.x, 2.61, 0.06);
    cover.rotation.x = -0.14;
    cover.castShadow = true;
    shelfInteractGroup.add(cover);
  });

  // Individual clickable literary books with readable vertical Chinese spine titles!
  let bx = -0.66;
  ROOM_DATA.shelfBooks.forEach((bk, i) => {
    const bw = 0.135;
    const bh = 0.48 + (i % 3) * 0.04;
    const spineTex = createBookSpineTexture(bk.title, bk.author, bk.color);
    const coverMat = new THREE.MeshStandardMaterial({ color: bk.color, roughness: 0.65 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.9 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.55 });
    // Box faces: +x, -x, +y, -y, +z (spine facing forward!), -z
    const mats = [coverMat, coverMat, pageMat, pageMat, spineMat, pageMat];
    const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.36), mats);
    const baseZ = 0.06;
    book.position.set(bx + bw / 2, 1.66 + bh / 2, baseZ);
    book.castShadow = true;
    book.userData.interactiveId = `book:${i}`;
    book.userData.label = `📖 《${bk.title}》· ${bk.author}（点击翻阅名句）`;
    book.userData.baseZ = baseZ;
    shelfInteractGroup.add(book);
    interactables.push(book);
    animated.shelfBookMeshes.push(book);
    bx += bw + 0.028;
  });

  const playerBase = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.1, 0.44, 3, 0.018), walnutMat);
  playerBase.position.set(-0.32, 0.94, 0.05);
  playerBase.castShadow = true;
  shelfInteractGroup.add(playerBase);

  const vinylDisc = new THREE.Group();
  vinylDisc.position.set(-0.36, 1.0, 0.05);
  const discMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.014, 32),
    new THREE.MeshStandardMaterial({ color: 0x1d1d21, roughness: 0.22, metalness: 0.55 })
  );
  vinylDisc.add(discMesh);
  const discLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 0.017, 20),
    new THREE.MeshStandardMaterial({ color: 0xd98664, roughness: 0.45 })
  );
  vinylDisc.add(discLabel);
  shelfInteractGroup.add(vinylDisc);
  animated.vinylDisc = vinylDisc;

  [0xd9c2a3, 0x859c80, 0xb86f52].forEach((col, i) => {
    const b = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.075, 0.32, 2, 0.012),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
    );
    b.position.set(0.32, 0.93 + i * 0.078, 0.05);
    b.rotation.y = (i - 1) * 0.08;
    b.castShadow = true;
    shelfInteractGroup.add(b);
  });

  // Tag shelf albums & vinyl player as 'bookshelf' without overwriting individual book IDs!
  shelfInteractGroup.children.forEach((child) => {
    if (!child.userData.interactiveId) {
      tagInteractive(child, 'bookshelf', '书架 · 边伯贤专辑 & 唱片机');
      interactables.push(child);
    }
  });
  roomGroup.add(shelfInteractGroup);

  // =========================================================
  // 5. GUESTBOOK CORKBOARD (Back wall above desk)
  // =========================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(1.45, 3.32, -3.48);

  const boardFrame = new THREE.Mesh(new RoundedBoxGeometry(1.76, 1.16, 0.065, 3, 0.015), oakMat);
  boardFrame.castShadow = true;
  boardGroup.add(boardFrame);

  const corkPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 1.02),
    new THREE.MeshStandardMaterial({ map: createCorkboardTexture(), roughness: 0.85 })
  );
  corkPlane.position.z = 0.035;
  boardGroup.add(corkPlane);

  tagInteractive(boardGroup, 'guestbook', '访客留言角 · 贴一张便签给秋芍药');
  roomGroup.add(boardGroup);
  interactables.push(boardGroup);

  // =========================================================
  // 6. TABLET ON DESK (Bilibili Links Video)
  // =========================================================
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(-0.18, 1.38, -2.3);
  tabletGroup.rotation.y = 0.42;

  const tabletMetal = new THREE.MeshStandardMaterial({
    color: 0xe0d9cf,
    roughness: 0.24,
    metalness: 0.72
  });
  const tStand = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.02, 0.18, 3, 0.008), tabletMetal);
  tStand.position.y = 0.01;
  tStand.castShadow = true;
  tabletGroup.add(tStand);

  const tBody = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.35, 0.02, 3, 0.009), tabletMetal);
  tBody.position.set(0, 0.2, -0.02);
  tBody.rotation.x = -0.26;
  tBody.castShadow = true;
  tabletGroup.add(tBody);

  const tabletTex = createTabletScreenTexture();
  const tScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.3),
    new THREE.MeshStandardMaterial({
      map: tabletTex,
      emissive: 0xffffff,
      emissiveMap: tabletTex,
      emissiveIntensity: 0.42,
      roughness: 0.16
    })
  );
  tScreen.position.set(0, 0.2, -0.006);
  tScreen.rotation.x = -0.26;
  tabletGroup.add(tScreen);

  tagInteractive(tabletGroup, 'tablet', '平板 · 看 B 站 Links 的风景视频');
  roomGroup.add(tabletGroup);
  interactables.push(tabletGroup);
  animated.tabletGroup = tabletGroup;

  // =========================================================
  // 7. FOUR SEASONAL DESK DRINKS (Spring Sakura Latte / Summer Iced Latte / Autumn Caramel Latte / Winter Hot Cocoa!)
  // =========================================================
  const latteGroup = new THREE.Group();
  latteGroup.position.set(1.96, 1.38, -2.3);

  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.02, 24), walnutMat);
  coaster.position.y = 0.01;
  coaster.receiveShadow = true;
  latteGroup.add(coaster);

  // --- Hot Ceramic Mug (used in Spring Sakura, Autumn Caramel, Winter Cocoa) ---
  const hotMugGroup = new THREE.Group();
  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf0f2,
    roughness: 0.22,
    clearcoat: 0.75
  });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.09, 0.21, 28), mugMat);
  mugBody.position.y = 0.125;
  mugBody.castShadow = true;
  hotMugGroup.add(mugBody);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.016, 12, 22, Math.PI), mugMat);
  mugHandle.position.set(0.1, 0.125, 0);
  mugHandle.rotation.z = -Math.PI / 2;
  hotMugGroup.add(mugHandle);

  const sakuraTex = createSakuraLatteTexture();
  const caramelTex = createLatteArtTexture();
  const hotTopMat = new THREE.MeshStandardMaterial({ map: sakuraTex, roughness: 0.5 });
  const latteTop = new THREE.Mesh(new THREE.CircleGeometry(0.095, 26), hotTopMat);
  latteTop.rotation.x = -Math.PI / 2;
  latteTop.position.y = 0.232;
  hotMugGroup.add(latteTop);

  // Winter marshmallows + cinnamon stick topper (visible only in Winter!)
  const cocoaToppings = new THREE.Group();
  cocoaToppings.visible = false;
  const marshMat = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.85 });
  [
    [-0.03, 0.02],
    [0.032, -0.015],
    [-0.005, -0.04],
    [0.022, 0.038]
  ].forEach(([mx, mz]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.026, 12), marshMat);
    m.position.set(mx, 0.244, mz);
    cocoaToppings.add(m);
  });
  const cinnamon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8),
    new THREE.MeshStandardMaterial({ color: 0x6e3b1f, roughness: 0.8 })
  );
  cinnamon.position.set(0.04, 0.26, -0.02);
  cinnamon.rotation.z = -0.55;
  cocoaToppings.add(cinnamon);
  hotMugGroup.add(cocoaToppings);
  latteGroup.add(hotMugGroup);

  // --- Summer Tall Iced Latte Glass (with layered milk/espresso, ice cubes & straw!) ---
  const icedGlassGroup = new THREE.Group();
  icedGlassGroup.visible = false;
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.32,
    roughness: 0.06,
    clearcoat: 1.0
  });
  const glassCup = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.072, 0.3, 26), glassMat);
  glassCup.position.y = 0.17;
  icedGlassGroup.add(glassCup);

  const milkLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.076, 0.064, 0.13, 22),
    new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.4 })
  );
  milkLayer.position.y = 0.095;
  icedGlassGroup.add(milkLayer);

  const espressoLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.076, 0.11, 22),
    new THREE.MeshStandardMaterial({ color: 0x8f5932, roughness: 0.35 })
  );
  espressoLayer.position.y = 0.21;
  icedGlassGroup.add(espressoLayer);

  // Translucent ice cubes
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf6ff,
    transparent: true,
    opacity: 0.72,
    roughness: 0.1
  });
  [
    [-0.025, 0.275, 0.015],
    [0.028, 0.278, -0.015],
    [0.0, 0.285, 0.03]
  ].forEach(([ix, iy, iz], idx) => {
    const cube = new THREE.Mesh(new RoundedBoxGeometry(0.038, 0.038, 0.038, 2, 0.008), iceMat);
    cube.position.set(ix, iy, iz);
    cube.rotation.set(idx * 0.4, idx * 0.6, 0.2);
    icedGlassGroup.add(cube);
  });

  // Curved glass straw
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.4, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6f2f5, roughness: 0.2, transparent: true, opacity: 0.85 })
  );
  straw.position.set(0.03, 0.22, 0);
  straw.rotation.z = -0.18;
  icedGlassGroup.add(straw);
  latteGroup.add(icedGlassGroup);

  // Rising steam group (hidden in Summer iced drink!)
  const steamGroup = new THREE.Group();
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.026 + s * 0.005, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff8ee, transparent: true, opacity: 0.26 })
    );
    puff.position.set((s - 1) * 0.025, 0.28 + s * 0.09, 0);
    steamGroup.add(puff);
    animated.steamPuffs.push({ mesh: puff, phase: s * 2.1 });
  }
  latteGroup.add(steamGroup);

  tagInteractive(latteGroup, 'latte', '四季饮品 · 春日樱花拿铁');
  roomGroup.add(latteGroup);
  interactables.push(latteGroup);

  // =========================================================
  // 8. ARCHED WOODEN MIRROR (Real Live Reflection + Interactive Magic Mirror!)
  // =========================================================
  const { group: mirror, shimmerMat } = createArchedMirror(oakMat);
  mirror.position.set(2.96, 0.04, 2.25);
  mirror.rotation.y = -Math.PI / 2 - 0.34;
  mirror.rotation.x = -0.09;
  tagInteractive(mirror, 'mirror', '拱形全身镜 · 照一照今日夸夸镜');
  roomGroup.add(mirror);
  interactables.push(mirror);
  animated.mirrorShimmerMat = shimmerMat;

  // =========================================================
  // 8b. FLAGSHIP PHOTOREALISTIC OAK BED (Meshy 7.1 + 7 GLB + Seasonal Bedding Accent!)
  // =========================================================
  const bedRoot = loadNormalizedGLB({
    url: './models/bed.glb',
    targetSize: 2.75,
    position: [-2.05, 0.0, 1.85],
    rotationY: Math.PI / 2,
    interactiveId: 'bed',
    label: '原木大床 · 四季好梦角落',
    parent: roomGroup,
    interactables
  });

  // Soft thin curved throw blanket gently draped across the foot of bed.glb (zero rigid slab!)
  const blanketTextures = {
    spring: createSeasonalBlanketTexture('spring'),
    summer: createSeasonalBlanketTexture('summer'),
    autumn: createSeasonalBlanketTexture('autumn'),
    winter: createSeasonalBlanketTexture('winter')
  };
  const seasonalBlanketMat = new THREE.MeshStandardMaterial({
    map: blanketTextures.spring,
    roughness: 0.92,
    side: THREE.DoubleSide
  });

  const drapeGeo = new THREE.PlaneGeometry(1.12, 2.18, 12, 24);
  const posAttr = drapeGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const x = posAttr.getX(i);
    let zDrop = 0.03 * Math.cos((x / 0.56) * (Math.PI / 2));
    if (Math.abs(y) > 0.88) {
      const over = Math.abs(y) - 0.88;
      zDrop -= over * 1.1;
    }
    posAttr.setZ(i, zDrop);
  }
  drapeGeo.computeVertexNormals();
  const bedQuiltRunner = new THREE.Mesh(drapeGeo, seasonalBlanketMat);
  bedQuiltRunner.rotation.x = -Math.PI / 2;
  bedQuiltRunner.position.set(-1.32, 0.85, 1.85);
  bedQuiltRunner.castShadow = true;
  bedQuiltRunner.receiveShadow = true;
  tagInteractive(bedQuiltRunner, 'bed', '原木大床 · 四季搭毯与冬日哈利波特毛毯');
  roomGroup.add(bedQuiltRunner);
  interactables.push(bedQuiltRunner);

  // =========================================================
  // 8c. WINTER CHRISTMAS TREE (Visible in BOTH Winter Day & Night!) + HP Winter Poster & Gifts!
  // =========================================================
  const xmasTreeGroup = loadNormalizedGLB({
    url: './models/christmas-tree.glb',
    targetSize: 2.38,
    position: [1.85, 0.0, 2.45],
    rotationY: -0.6,
    interactiveId: 'christmas',
    label: '冬日圣诞树 · Merry Christmas ✨',
    parent: roomGroup,
    interactables
  });
  xmasTreeGroup.visible = false;

  // Winter-exclusive Harry Potter Poster on Back Wall right side above desk (left wall is now the 4-season Couple Photo Wall!)
  const hpPosterGroup = new THREE.Group();

  // Golden Snitch Quidditch on Back Wall right side above desk
  const p3 = new THREE.Group();
  p3.position.set(2.88, 3.35, -3.48);
  p3.add(new THREE.Mesh(new RoundedBoxGeometry(0.78, 1.04, 0.048, 3, 0.012), walnutMat));
  const p3Art = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.92),
    new THREE.MeshStandardMaterial({ map: createGoldenSnitchPosterTexture(), roughness: 0.45 })
  );
  p3Art.position.z = 0.027;
  p3.add(p3Art);
  hpPosterGroup.add(p3);

  tagInteractive(hpPosterGroup, 'hogwarts', '⚡ 哈利波特冬日海报墙');
  hpPosterGroup.visible = false;
  roomGroup.add(hpPosterGroup);
  interactables.push(hpPosterGroup);

  // Flagship 3D Harry Potter Props (only appear in Winter to make Winter cozy & full!)
  const winterHpProps = new THREE.Group();
  winterHpProps.visible = false;
  roomGroup.add(winterHpProps);

  // HP 1: Hedwig Snowy Owl + Wax-Sealed Hogwarts Letter on top of bookshelf!
  loadNormalizedGLB({
    url: './models/hp-hedwig.glb',
    targetSize: 0.88,
    position: [-2.35, 3.28, -2.92],
    rotationY: 0.42,
    interactiveId: 'hedwig',
    label: '🦉 海德薇与霍格沃茨录取通知书',
    parent: winterHpProps,
    interactables
  });

  // HP 2: Sorting Hat + Carved Elder Magic Wand placed cleanly beside the round oak side table!
  const sortingHatGLB = loadNormalizedGLB({
    url: './models/hp-hat-wand.glb',
    targetSize: 0.88,
    position: [-1.96, 0.0, -0.35],
    rotationY: 0.95,
    interactiveId: 'sortinghat',
    label: '🎩 分院帽 & 🪄 魔杖 · 点击施法分院',
    parent: winterHpProps,
    interactables
  });

  // HP 3: Vintage Hogwarts Leather Trunk + Nimbus 2000 Broomstick near bed foot!
  loadNormalizedGLB({
    url: './models/hp-broom-trunk.glb',
    targetSize: 1.48,
    position: [-2.68, 0.0, 3.12],
    rotationY: 0.72,
    interactiveId: 'broom',
    label: '🧹 光轮 2000 扫帚 & 霍格沃茨皮箱',
    parent: winterHpProps,
    interactables
  });

  // =========================================================
  // 8d. SPRING / SUMMER / AUTUMN FULL ROOM PROPS & ART GALLERIES (Matching Winter's Richness!)
  // =========================================================

  // Unified 4-Season Curated Couple Photo Wall on Left Wall above the bed!
  const coupleTextures = {};
  Object.entries({
    spring: './couple-spring.png',
    summer: './couple-summer.png',
    autumn: './couple-autumn.png',
    winter: './couple-winter.png'
  }).forEach(([key, path]) => {
    const tex = texLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    coupleTextures[key] = tex;
  });

  const photoWallDerivs = {
    spring: createPhotoWallDerivativeTextures('spring'),
    summer: createPhotoWallDerivativeTextures('summer'),
    autumn: createPhotoWallDerivativeTextures('autumn'),
    winter: createPhotoWallDerivativeTextures('winter')
  };

  const coupleWallGroup = new THREE.Group();
  roomGroup.add(coupleWallGroup);

  // Center Hero Frame (4:3 Anime Couple Portrait)
  const coupleFrameGroup = new THREE.Group();
  coupleFrameGroup.position.set(-3.48, 2.74, 1.88);
  coupleFrameGroup.rotation.y = Math.PI / 2;
  coupleFrameGroup.add(new THREE.Mesh(new RoundedBoxGeometry(1.34, 1.04, 0.052, 3, 0.014), oakMat));
  const coupleMatBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 0.93),
    new THREE.MeshStandardMaterial({ color: 0xfbf7f1, roughness: 0.7 })
  );
  coupleMatBg.position.z = 0.027;
  coupleFrameGroup.add(coupleMatBg);

  const coupleArtMat = new THREE.MeshStandardMaterial({
    map: coupleTextures.spring,
    roughness: 0.42
  });
  const coupleArt = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.84), coupleArtMat);
  coupleArt.position.z = 0.029;
  coupleFrameGroup.add(coupleArt);
  coupleWallGroup.add(coupleFrameGroup);

  // 4 Surrounding Curated Polaroid / Postcard Derivative Frames!
  const pwTopLeftMat = new THREE.MeshStandardMaterial({ map: photoWallDerivs.spring.topLeft.texture, roughness: 0.55 });
  const pwBottomLeftMat = new THREE.MeshStandardMaterial({ map: photoWallDerivs.spring.bottomLeft.texture, roughness: 0.55 });
  const pwTopRightMat = new THREE.MeshStandardMaterial({ map: photoWallDerivs.spring.topRight.texture, roughness: 0.55 });
  const pwBottomRightMat = new THREE.MeshStandardMaterial({ map: photoWallDerivs.spring.bottomRight.texture, roughness: 0.55 });

  const makeMiniCard = (mat, w, h, pos, tiltZ) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.y = Math.PI / 2;
    g.rotation.z = tiltZ;
    const cardBack = new THREE.Mesh(
      new RoundedBoxGeometry(w + 0.03, h + 0.03, 0.018, 2, 0.005),
      new THREE.MeshStandardMaterial({ color: 0xfbf8f2, roughness: 0.75 })
    );
    cardBack.castShadow = true;
    g.add(cardBack);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    face.position.z = 0.011;
    g.add(face);
    coupleWallGroup.add(g);
    return g;
  };

  makeMiniCard(pwTopLeftMat, 0.44, 0.52, [-3.48, 3.06, 0.88], 0.06);
  makeMiniCard(pwBottomLeftMat, 0.44, 0.52, [-3.48, 2.38, 0.92], -0.05);
  makeMiniCard(pwTopRightMat, 0.5, 0.39, [-3.48, 3.06, 2.88], -0.04);
  makeMiniCard(pwBottomRightMat, 0.44, 0.52, [-3.48, 2.38, 2.86], 0.05);

  // Helper to build a graceful catenary wire/vine along the top of the photo wall
  const makeWallGarlandCurve = (yHigh, ySag) => {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const z = 0.58 + t * 2.6;
      const sag = Math.sin(t * Math.PI) * ySag;
      pts.push(new THREE.Vector3(-3.45, yHigh - sag, z));
    }
    return new THREE.CatmullRomCurve3(pts);
  };

  // --- 4 SEASONAL 3D PHOTO WALL DECOR KITS ---
  const photoWallDecor = {
    spring: new THREE.Group(),
    summer: new THREE.Group(),
    autumn: new THREE.Group(),
    winter: new THREE.Group()
  };
  Object.values(photoWallDecor).forEach((d) => coupleWallGroup.add(d));

  // 🌸 SPRING DECOR: Botanical Vine Garland + Pink Cherry Blossoms & Daisies + Pastel Pink Washi Tape!
  {
    const curve = makeWallGarlandCurve(3.48, 0.16);
    const vine = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.012, 6, false),
      new THREE.MeshStandardMaterial({ color: 0x6b9c5c, roughness: 0.7 })
    );
    photoWallDecor.spring.add(vine);
    const spPetalMats = [
      new THREE.MeshStandardMaterial({ color: 0xffb7c5, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0xfff5f7, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0xffe494, roughness: 0.5 })
    ];
    for (let i = 0; i < 11; i++) {
      const p = curve.getPoint((i + 0.5) / 11);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), spPetalMats[i % 3]);
      fl.scale.set(0.55, 1, 1);
      fl.position.set(p.x + 0.015, p.y + (i % 2 === 0 ? 0.025 : -0.025), p.z);
      photoWallDecor.spring.add(fl);
    }
    // Pink washi tape strips on the 4 mini Polaroids
    const pinkTapeMat = new THREE.MeshStandardMaterial({ color: 0xf7b2c4, roughness: 0.65, transparent: true, opacity: 0.88 });
    [
      [-3.465, 3.31, 0.88, 0.14],
      [-3.465, 2.63, 0.92, -0.1],
      [-3.465, 3.25, 2.88, -0.12],
      [-3.465, 2.63, 2.86, 0.12]
    ].forEach(([tx, ty, tz, rz]) => {
      const tape = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.042, 0.14), pinkTapeMat);
      tape.position.set(tx, ty, tz);
      tape.rotation.x = rz;
      photoWallDecor.spring.add(tape);
    });
  }

  // ☀ SUMMER DECOR: Natural Jute Photo String + Wooden Clothespins + Coastal Seashells & Starfish!
  {
    const curve = makeWallGarlandCurve(3.46, 0.14);
    const twineMat = new THREE.MeshStandardMaterial({ color: 0xc9a97c, roughness: 0.9 });
    photoWallDecor.summer.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.008, 6, false), twineMat));
    // Wooden clothespins clipping top of each Polaroid
    [
      [-3.46, 3.32, 0.88],
      [-3.46, 2.64, 0.92],
      [-3.46, 3.26, 2.88],
      [-3.46, 2.64, 2.86]
    ].forEach(([px, py, pz]) => {
      const peg = new THREE.Mesh(new RoundedBoxGeometry(0.024, 0.075, 0.026, 2, 0.004), oakMat);
      peg.position.set(px, py, pz);
      photoWallDecor.summer.add(peg);
    });
    // Hanging coastal pastel shells & starfish ornaments along the top twine
    const shellMats = [
      new THREE.MeshStandardMaterial({ color: 0x89d0e0, roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ color: 0xf7e3c6, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0xf2a490, roughness: 0.5 })
    ];
    for (let i = 0; i < 7; i++) {
      const p = curve.getPoint((i + 0.5) / 7);
      const shell = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), shellMats[i % 3]);
      shell.scale.set(0.45, 1.0, 1.0);
      shell.position.set(p.x + 0.015, p.y - 0.045, p.z);
      photoWallDecor.summer.add(shell);
    }
    photoWallDecor.summer.visible = false;
  }

  // 🍁 AUTUMN DECOR: Warm Twine + 3D Crimson & Golden Maple Leaf Specimens + Vintage Kraft Tape!
  {
    const curve = makeWallGarlandCurve(3.46, 0.15);
    photoWallDecor.autumn.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.009, 6, false),
        new THREE.MeshStandardMaterial({ color: 0x8a5e3c, roughness: 0.85 })
      )
    );
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: 0xc94228, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xe89b32, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.65 })
    ];
    for (let i = 0; i < 10; i++) {
      const p = curve.getPoint((i + 0.5) / 10);
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), leafMats[i % 3]);
      lf.scale.set(0.32, 1.1, 0.95);
      lf.position.set(p.x + 0.015, p.y - 0.03, p.z);
      lf.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.35;
      photoWallDecor.autumn.add(lf);
    }
    // Kraft paper vintage tape strips
    const kraftTapeMat = new THREE.MeshStandardMaterial({ color: 0xc99c68, roughness: 0.78 });
    [
      [-3.465, 3.31, 0.88, -0.14],
      [-3.465, 2.63, 0.92, 0.12],
      [-3.465, 3.25, 2.88, 0.12],
      [-3.465, 2.63, 2.86, -0.14]
    ].forEach(([tx, ty, tz, rz]) => {
      const tape = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.042, 0.14), kraftTapeMat);
      tape.position.set(tx, ty, tz);
      tape.rotation.x = rz;
      photoWallDecor.autumn.add(tape);
    });
    photoWallDecor.autumn.visible = false;
  }

  // ❄ WINTER DECOR: Glowing Copper-Wire Fairy Star Light String + Pine & Red Holly Berries!
  {
    const curve = makeWallGarlandCurve(3.48, 0.18);
    photoWallDecor.winter.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.007, 6, false),
        new THREE.MeshStandardMaterial({ color: 0xc4954a, metalness: 0.7, roughness: 0.3 })
      )
    );
    const starBulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: 0xffc857,
      emissiveIntensity: 2.2,
      roughness: 0.2
    });
    for (let i = 0; i < 13; i++) {
      const p = curve.getPoint((i + 0.5) / 13);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), starBulbMat);
      bulb.position.set(p.x + 0.02, p.y - 0.025, p.z);
      photoWallDecor.winter.add(bulb);
    }
    // Cozy warm night glow illuminating the winter couple photo wall
    const wallFairyLight = new THREE.PointLight(0xffcf7a, 0.75, 3.6, 1.8);
    wallFairyLight.position.set(-3.1, 3.25, 1.88);
    photoWallDecor.winter.add(wallFairyLight);

    // Pine & crimson holly berry corner accents
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x265436, roughness: 0.75 });
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xc42828, roughness: 0.35 });
    [0.62, 3.14].forEach((cz) => {
      const pine = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), pineMat);
      pine.scale.set(0.4, 0.8, 1.2);
      pine.position.set(-3.45, 3.46, cz);
      photoWallDecor.winter.add(pine);
      [-0.03, 0.03].forEach((bz) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), berryMat);
        b.position.set(-3.42, 3.45, cz + bz);
        photoWallDecor.winter.add(b);
      });
    });
    photoWallDecor.winter.visible = false;
  }

  tagInteractive(coupleWallGroup, 'couple', '💕 春日花海情侣照片墙 · 点击翻看相册');
  interactables.push(coupleWallGroup);

  // --- SPRING RICH PROPS ---
  const springPropsGroup = new THREE.Group();
  roomGroup.add(springPropsGroup);

  // Spring Right-Front Hero Corner: Meshy Flagship Blooming Hydrangea Tree & French Picnic Basket!
  loadNormalizedGLB({
    url: './models/spring-tree-basket.glb',
    targetSize: 2.25,
    position: [1.88, 0.0, 2.48],
    rotationY: -0.55,
    interactiveId: 'springcorner',
    label: '🌸 春日绣球花树与法式野餐篮',
    parent: springPropsGroup,
    interactables
  });

  // Spring Bookshelf Top: Trailing Ivy & Daisy Basket (fills Hedwig's spot!)
  const springShelfBasket = new THREE.Group();
  springShelfBasket.position.set(-2.35, 3.28, -2.92);
  const basketMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.22, 16),
    new THREE.MeshStandardMaterial({ color: 0xc9a36f, roughness: 0.85 })
  );
  basketMesh.position.y = 0.11;
  springShelfBasket.add(basketMesh);
  const spLeafMat = new THREE.MeshStandardMaterial({ color: 0x6ba656, roughness: 0.65 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), spLeafMat);
    lf.position.set(Math.cos(a) * 0.18, 0.24 + (i % 2) * 0.06, Math.sin(a) * 0.18);
    springShelfBasket.add(lf);
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xffc4d4 : 0xfff3b0, roughness: 0.5 })
    );
    fl.position.set(Math.cos(a) * 0.22, 0.31, Math.sin(a) * 0.22);
    springShelfBasket.add(fl);
  }
  springPropsGroup.add(springShelfBasket);

  // 🌸 Spring Window Sill Mini-Garden (Terracotta Hyacinth & Succulent + Sage Watering Can + Animated Butterfly!)
  const springSill = new THREE.Group();
  const terraMat = new THREE.MeshStandardMaterial({ color: 0xc97b5d, roughness: 0.85 });
  // Pot 1: Pink Hyacinth
  const pot1 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.12, 14), terraMat);
  pot1.position.set(-3.52, 1.25, -0.96);
  springSill.add(pot1);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xffb7c5 : 0xe8c4f0, roughness: 0.5 })
    );
    bl.position.set(-3.52 + Math.cos(i * 1.1) * 0.025, 1.35 + i * 0.022, -0.96 + Math.sin(i * 1.1) * 0.025);
    springSill.add(bl);
  }
  // Pot 2: Green Succulent Rosette
  const pot2 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.1, 14), terraMat);
  pot2.position.set(-3.52, 1.24, -0.74);
  springSill.add(pot2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const lf = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x7cb372, roughness: 0.6 })
    );
    lf.scale.set(1.2, 0.5, 0.9);
    lf.position.set(-3.52 + Math.cos(a) * 0.035, 1.31, -0.74 + Math.sin(a) * 0.035);
    springSill.add(lf);
  }
  // Cute Pastel Sage Watering Can
  const canMat = new THREE.MeshStandardMaterial({ color: 0x9ec4b0, roughness: 0.42, metalness: 0.25 });
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.14, 14), canMat);
  canBody.position.set(-3.52, 1.26, -0.34);
  springSill.add(canBody);
  const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.14, 8), canMat);
  canSpout.position.set(-3.52, 1.3, -0.45);
  canSpout.rotation.x = -0.75;
  springSill.add(canSpout);

  // Animated Fluttering Spring Butterfly near the sunlit window!
  const butterflyGroup = new THREE.Group();
  butterflyGroup.position.set(-3.34, 1.56, -0.62);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xffd1dc,
    emissive: 0xff9eb5,
    emissiveIntensity: 0.2,
    roughness: 0.4,
    side: THREE.DoubleSide
  });
  const bBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.006, 0.055, 6),
    new THREE.MeshStandardMaterial({ color: 0x4a3b32 })
  );
  bBody.rotation.x = Math.PI / 2;
  butterflyGroup.add(bBody);
  const bLeftWing = new THREE.Mesh(new THREE.CircleGeometry(0.048, 12), wingMat);
  bLeftWing.position.set(-0.035, 0.008, 0);
  bLeftWing.rotation.x = -Math.PI / 2;
  butterflyGroup.add(bLeftWing);
  const bRightWing = new THREE.Mesh(new THREE.CircleGeometry(0.048, 12), wingMat);
  bRightWing.position.set(0.035, 0.008, 0);
  bRightWing.rotation.x = -Math.PI / 2;
  butterflyGroup.add(bRightWing);
  springSill.add(butterflyGroup);
  animated.butterflyGroup = butterflyGroup;
  animated.butterflyLeftWing = bLeftWing;
  animated.butterflyRightWing = bRightWing;

  // Open Spring Sakura Journal + Washi Tape Roll on Desk!
  const spJournal = new THREE.Group();
  spJournal.position.set(1.98, 1.39, -2.84);
  spJournal.rotation.y = -0.22;
  spJournal.add(
    new THREE.Mesh(
      new RoundedBoxGeometry(0.34, 0.018, 0.24, 2, 0.004),
      new THREE.MeshStandardMaterial({ color: 0xf7c6d2, roughness: 0.7 })
    )
  );
  const spPages = new THREE.Mesh(
    new RoundedBoxGeometry(0.31, 0.012, 0.21, 2, 0.003),
    new THREE.MeshStandardMaterial({ color: 0xfffaf4, roughness: 0.85 })
  );
  spPages.position.y = 0.012;
  spJournal.add(spPages);
  const washiRoll = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.012, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xffb7c5, roughness: 0.55 })
  );
  washiRoll.rotation.x = Math.PI / 2;
  washiRoll.position.set(0.24, 0.014, 0.05);
  spJournal.add(washiRoll);
  springSill.add(spJournal);
  springPropsGroup.add(springSill);

  // --- SUMMER RICH PROPS ---
  const summerPropsGroup = new THREE.Group();
  summerPropsGroup.visible = false;
  roomGroup.add(summerPropsGroup);

  // Summer Bookshelf Top: Exquisite Japanese ADA Nature Aquascape Eco-Tank with LED Bar, Driftwood, Rocks, Bubbles & 3 Goldfish!
  const fishTankGroup = new THREE.Group();
  fishTankGroup.position.set(-2.35, 3.28, -2.92);

  // Warm walnut plinth base + brushed brass trim
  const tankBase = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.075, 0.54, 3, 0.014), walnutMat);
  tankBase.position.y = 0.038;
  tankBase.castShadow = true;
  fishTankGroup.add(tankBase);

  const tankBrassTrim = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.016, 0.51, 2, 0.004), brassMat);
  tankBrassTrim.position.y = 0.08;
  fishTankGroup.add(tankBrassTrim);

  // Layered river sand & gravel substrate bed
  const gravelBed = new THREE.Mesh(
    new RoundedBoxGeometry(0.98, 0.065, 0.43, 2, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xd9c7a7, roughness: 0.94 })
  );
  gravelBed.position.y = 0.115;
  fishTankGroup.add(gravelBed);

  // Natural Seiryu river rocks + miniature stone bridge arch
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x676f75, roughness: 0.88 });
  [
    [-0.3, 0.17, -0.08, 0.1, 0.09, 0.08],
    [-0.2, 0.15, -0.02, 0.07, 0.06, 0.07],
    [0.28, 0.17, -0.09, 0.11, 0.085, 0.085],
    [0.18, 0.15, 0.08, 0.055, 0.045, 0.055]
  ].forEach(([rx, ry, rz, sx, sy, sz], i) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockMat);
    rock.scale.set(sx, sy, sz);
    rock.position.set(rx, ry, rz);
    rock.rotation.set(i * 0.6, i * 1.1, 0.2);
    fishTankGroup.add(rock);
  });

  // Sculpted natural driftwood branch curving through the aquascape
  const driftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.14, -0.06),
    new THREE.Vector3(-0.14, 0.28, -0.04),
    new THREE.Vector3(0.06, 0.34, 0.02),
    new THREE.Vector3(0.24, 0.24, -0.05)
  ]);
  const driftwood = new THREE.Mesh(
    new THREE.TubeGeometry(driftCurve, 18, 0.024, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x6e4a2e, roughness: 0.9 })
  );
  fishTankGroup.add(driftwood);

  // Cute Marimo moss balls + lush layered Vallisneria & Anubias aquatic plants
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x3f8f45, roughness: 0.85 });
  [
    [-0.08, 0.155, 0.1],
    [0.05, 0.152, 0.12],
    [-0.36, 0.155, 0.08]
  ].forEach(([mx, my, mz], i) => {
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.036 + (i % 2) * 0.008, 10, 8), mossMat);
    moss.position.set(mx, my, mz);
    fishTankGroup.add(moss);
  });

  const tallPlantMat = new THREE.MeshStandardMaterial({ color: 0x3b9c4e, roughness: 0.65, side: THREE.DoubleSide });
  const brightPlantMat = new THREE.MeshStandardMaterial({ color: 0x62b858, roughness: 0.6, side: THREE.DoubleSide });
  [
    [-0.39, -0.14, 0.36],
    [-0.33, -0.15, 0.42],
    [-0.27, -0.13, 0.32],
    [-0.18, -0.16, 0.38],
    [0.14, -0.15, 0.34],
    [0.24, -0.14, 0.41],
    [0.33, -0.15, 0.37],
    [0.39, -0.12, 0.3],
    [-0.35, 0.06, 0.22],
    [0.34, 0.07, 0.24]
  ].forEach(([px, pz, h], idx) => {
    const blade = new THREE.Mesh(
      new THREE.PlaneGeometry(0.042, h),
      idx % 2 === 0 ? tallPlantMat : brightPlantMat
    );
    blade.position.set(px, 0.14 + h / 2, pz);
    blade.rotation.y = idx * 0.55;
    blade.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.14;
    fishTankGroup.add(blade);
  });

  // Translucent crystal-aqua water volume + luminous top water surface plane
  const waterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.47, 0.44),
    new THREE.MeshPhysicalMaterial({
      color: 0x6ad9f0,
      transparent: true,
      opacity: 0.26,
      roughness: 0.06,
      clearcoat: 1.0,
      depthWrite: false
    })
  );
  waterMesh.position.y = 0.35;
  fishTankGroup.add(waterMesh);

  const waterSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(0.99, 0.43),
    new THREE.MeshPhysicalMaterial({
      color: 0xc2f5ff,
      transparent: true,
      opacity: 0.42,
      roughness: 0.04,
      metalness: 0.15,
      side: THREE.DoubleSide
    })
  );
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = 0.585;
  fishTankGroup.add(waterSurface);

  // Rimless crystal glass enclosure + sleek corner silicone frame edges
  const tankGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.56, 0.48),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.04,
      clearcoat: 1.0,
      depthWrite: false
    })
  );
  tankGlass.position.y = 0.37;
  fishTankGroup.add(tankGlass);

  const tankEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.045, 0.565, 0.485)),
    new THREE.LineBasicMaterial({ color: 0xdff7ff, transparent: true, opacity: 0.72 })
  );
  tankEdges.position.y = 0.37;
  fishTankGroup.add(tankEdges);

  // Sleek overhead ADA aquascape LED light arch + soft cyan-aqua underwater glow!
  const ledChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e6eb, metalness: 0.85, roughness: 0.2 });
  [-0.48, 0.48].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), ledChromeMat);
    leg.position.set(lx, 0.71, 0);
    fishTankGroup.add(leg);
  });
  const ledBar = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.026, 0.09, 2, 0.008), ledChromeMat);
  ledBar.position.set(0, 0.79, 0);
  fishTankGroup.add(ledBar);

  const ledStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.055),
    new THREE.MeshBasicMaterial({ color: 0xe8fbff, side: THREE.DoubleSide })
  );
  ledStrip.rotation.x = Math.PI / 2;
  ledStrip.position.set(0, 0.775, 0);
  fishTankGroup.add(ledStrip);

  const tankGlowLight = new THREE.PointLight(0x9eeeff, 0.85, 2.6, 1.8);
  tankGlowLight.position.set(0, 0.62, 0.12);
  fishTankGroup.add(tankGlowLight);

  // Continuous rising oxygen air-stone bubbles!
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xc8f4ff,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.72,
    roughness: 0.05
  });
  for (let b = 0; b < 9; b++) {
    const bub = new THREE.Mesh(new THREE.SphereGeometry(0.01 + (b % 3) * 0.004, 8, 8), bubbleMat);
    bub.position.set(-0.38, 0.16, -0.1);
    fishTankGroup.add(bub);
    animated.fishBubbles.push({
      mesh: bub,
      phase: b / 9,
      xBase: -0.37 + (b % 3 - 1) * 0.025,
      zBase: -0.1 + ((b % 2) - 0.5) * 0.03
    });
  }

  // 3 Detailed Animated Fancy Goldfish (Tangerine, Calico White-Red, Golden)!
  const fishConfigs = [
    { bodyCol: 0xff6e24, finCol: 0xffa654, phase: 0.0, yBase: 0.34, rx: 0.3, rz: 0.12, speed: 0.85 },
    { bodyCol: 0xfff3e6, finCol: 0xe84838, phase: 2.1, yBase: 0.44, rx: 0.25, rz: 0.11, speed: 1.05 },
    { bodyCol: 0xffba33, finCol: 0xffe07d, phase: 4.2, yBase: 0.27, rx: 0.28, rz: 0.13, speed: 0.75 }
  ];
  fishConfigs.forEach((fc) => {
    const fish = new THREE.Group();
    const fBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 12, 10),
      new THREE.MeshStandardMaterial({ color: fc.bodyCol, roughness: 0.28 })
    );
    fBody.scale.set(1.55, 0.92, 0.68);
    fish.add(fBody);

    const finMat = new THREE.MeshStandardMaterial({
      color: fc.finCol,
      roughness: 0.35,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide
    });
    // Flowing forked veil tail
    [-0.18, 0.18].forEach((tz) => {
      const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.075, 5), finMat);
      lobe.rotation.z = Math.PI / 2;
      lobe.rotation.y = tz;
      lobe.position.set(-0.082, 0, tz * 0.06);
      fish.add(lobe);
    });
    // Dorsal fin
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.042, 4), finMat);
    dorsal.position.set(-0.005, 0.045, 0);
    dorsal.rotation.z = 0.28;
    fish.add(dorsal);
    // Tiny cute eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
    [-0.022, 0.022].forEach((ez) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), eyeMat);
      eye.position.set(0.048, 0.012, ez);
      fish.add(eye);
    });

    fishTankGroup.add(fish);
    animated.goldfish.push({ group: fish, ...fc });
  });
  tagInteractive(fishTankGroup, 'fishtank', '🐠 夏日 ADA 生态造景鱼缸 · 点击喂鱼冒气泡');
  summerPropsGroup.add(fishTankGroup);
  interactables.push(fishTankGroup);

  // Summer Right-Front Corner: Spinning Retro Mint-Cream Floor Fan!
  const fanGroup = new THREE.Group();
  fanGroup.position.set(1.88, 0.0, 2.48);
  fanGroup.rotation.y = -0.78;
  const fanMintMat = new THREE.MeshStandardMaterial({ color: 0x9ec9b8, roughness: 0.32, metalness: 0.35 });
  const fanChromeMat = new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.22, metalness: 0.85 });

  const fanFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24), fanMintMat);
  fanFoot.position.y = 0.04;
  fanFoot.castShadow = true;
  fanGroup.add(fanFoot);

  const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 1.32, 14), fanChromeMat);
  fanPole.position.y = 0.72;
  fanPole.castShadow = true;
  fanGroup.add(fanPole);

  const fanMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 18), fanMintMat);
  fanMotor.rotation.x = Math.PI / 2;
  fanMotor.position.set(0, 1.4, -0.06);
  fanGroup.add(fanMotor);

  const fanCage = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 10, 32), fanChromeMat);
  fanCage.position.set(0, 1.4, 0.08);
  fanGroup.add(fanCage);

  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, 1.4, 0.06);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.28, 0.015, 2, 0.006), fanMintMat);
    const a = (b / 4) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0);
    blade.rotation.z = a + Math.PI / 2;
    blade.rotation.y = 0.28;
    fanBlades.add(blade);
  }
  fanGroup.add(fanBlades);
  animated.fanBlades = fanBlades;
  tagInteractive(fanGroup, 'fan', '🌀 复古奶油绿落地电风扇 · 点击切换风速');
  summerPropsGroup.add(fanGroup);
  interactables.push(fanGroup);

  // Summer Window Japanese Glass Wind Chime!
  const chimeGroup = new THREE.Group();
  chimeGroup.position.set(-3.36, 3.55, -0.65);
  const chimeBell = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.72),
    new THREE.MeshPhysicalMaterial({ color: 0xa8e2f5, transparent: true, opacity: 0.65, roughness: 0.08, clearcoat: 1 })
  );
  chimeGroup.add(chimeBell);
  const chimeStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.08, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xf56e6e, side: THREE.DoubleSide, roughness: 0.7 })
  );
  chimeStrip.position.y = -0.24;
  chimeGroup.add(chimeStrip);
  animated.windChimeGroup = chimeGroup;
  tagInteractive(chimeGroup, 'windchime', '🎐 日式玻璃风铃 · 点击叮当响起');
  summerPropsGroup.add(chimeGroup);
  interactables.push(chimeGroup);

  // Chilled Watermelon Plate right beside the Summer straw cushion on the moss rug!
  const melonPlate = new THREE.Group();
  melonPlate.position.set(1.12, 0.04, 1.05);
  melonPlate.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.03, 20),
      new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.3 })
    )
  );
  const melonSlice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xe84855, roughness: 0.45 })
  );
  melonSlice.position.set(0, 0.045, 0.02);
  melonPlate.add(melonSlice);
  summerPropsGroup.add(melonPlate);

  // ☀ Summer Window Sill: Hanging Japanese Teru Teru Bozu (晴天娃娃) + Seashell Jar + Ramune Soda!
  const summerSill = new THREE.Group();
  const clothWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfcfbf7, roughness: 0.85 });
  const redRibbonMat = new THREE.MeshStandardMaterial({ color: 0xe35252, roughness: 0.5 });
  [
    [-3.52, 3.08, -0.98, 0],
    [-3.52, 2.96, -0.34, 1.4]
  ].forEach(([tx, ty, tz, ph]) => {
    const bozu = new THREE.Group();
    bozu.position.set(tx, ty, tz);
    const string = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.26, 6),
      new THREE.MeshStandardMaterial({ color: 0xddd8ce })
    );
    string.position.y = 0.13;
    bozu.add(string);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), clothWhiteMat);
    head.position.y = -0.02;
    bozu.add(head);
    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 14), redRibbonMat);
    neck.rotation.x = Math.PI / 2;
    neck.position.y = -0.08;
    bozu.add(neck);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.15, 14), clothWhiteMat);
    skirt.position.y = -0.15;
    bozu.add(skirt);
    summerSill.add(bozu);
    animated.teruBozu.push({ group: bozu, phase: ph });
  });

  // Glass seashell jar & blue ramune soda bottle on window sill
  const shellJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.52, roughness: 0.08, clearcoat: 1 })
  );
  shellJar.position.set(-3.52, 1.27, -0.88);
  summerSill.add(shellJar);
  const ramuneBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.042, 0.2, 12),
    new THREE.MeshPhysicalMaterial({ color: 0x5cc8eb, transparent: true, opacity: 0.78, roughness: 0.1, clearcoat: 1 })
  );
  ramuneBottle.position.set(-3.52, 1.29, -0.44);
  summerSill.add(ramuneBottle);

  // Nostalgic Summer Ceramic Piggy Mosquito Coil Holder (陶瓷小猪蚊香盘) beside Straw Cushion with Rising Smoke!
  const piggyCoil = new THREE.Group();
  piggyCoil.position.set(0.02, 0.04, 1.15);
  piggyCoil.rotation.y = 0.55;
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf7eee3, roughness: 0.35 });
  const pigBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), ceramicMat);
  pigBody.scale.set(1.2, 0.85, 0.95);
  pigBody.position.y = 0.08;
  piggyCoil.add(pigBody);
  const pigSnout = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.04, 12), new THREE.MeshStandardMaterial({ color: 0xf2c6c2, roughness: 0.4 }));
  pigSnout.rotation.z = Math.PI / 2;
  pigSnout.position.set(0.125, 0.085, 0);
  piggyCoil.add(pigSnout);
  [-0.045, 0.045].forEach((ez) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 6), ceramicMat);
    ear.position.set(0.04, 0.165, ez);
    piggyCoil.add(ear);
  });
  const coilRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.008, 6, 16),
    new THREE.MeshStandardMaterial({ color: 0x4b7a47, roughness: 0.8 })
  );
  coilRing.rotation.x = Math.PI / 2;
  coilRing.position.set(0.02, 0.05, 0);
  piggyCoil.add(coilRing);

  // Delicate rising pale-blue smoke wisps from piggy mosquito coil!
  for (let s = 0; s < 5; s++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xdbeeff, transparent: true, opacity: 0.25, depthWrite: false })
    );
    puff.position.set(0.12, 0.12 + s * 0.07, 0);
    piggyCoil.add(puff);
    animated.incensePuffs.push({ mesh: puff, phase: s / 5 });
  }
  summerSill.add(piggyCoil);
  summerPropsGroup.add(summerSill);

  // --- AUTUMN RICH PROPS ---
  const autumnPropsGroup = new THREE.Group();
  autumnPropsGroup.visible = false;
  roomGroup.add(autumnPropsGroup);

  // Autumn Right-Front Hero Corner: Meshy Flagship Terracotta Ginkgo Vase & Pumpkins!
  loadNormalizedGLB({
    url: './models/autumn-vase-pumpkin.glb',
    targetSize: 2.25,
    position: [1.88, 0.0, 2.48],
    rotationY: -0.5,
    interactiveId: 'autumncorner',
    label: '🍁 秋日银杏红枫陶瓶与小南瓜',
    parent: autumnPropsGroup,
    interactables
  });

  // Autumn Bookshelf Top: Meshy Flagship Pinecone & Amber Candle Tray + Warm Flicker Light!
  loadNormalizedGLB({
    url: './models/autumn-candle-tray.glb',
    targetSize: 0.88,
    position: [-2.35, 3.28, -2.92],
    rotationY: 0.25,
    interactiveId: 'autumncorner',
    label: '🕯️ 松果干橙片与琥珀香薰蜡烛',
    parent: autumnPropsGroup,
    interactables
  });
  const autumnCandleLight = new THREE.PointLight(0xffb85c, 1.1, 4.5, 1.8);
  autumnCandleLight.position.set(-2.35, 3.72, -2.85);
  autumnPropsGroup.add(autumnCandleLight);
  animated.autumnCandleLight = autumnCandleLight;

  // Stacked vintage autumn books next to beanbag
  [0x8f4d3f, 0xc78946, 0x5c4232].forEach((c, i) => {
    const vb = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.075, 0.3, 2, 0.012),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 })
    );
    vb.position.set(-0.35, 0.06 + i * 0.078, 2.75);
    vb.rotation.y = i * 0.14;
    vb.castShadow = true;
    autumnPropsGroup.add(vb);
  });

  // 🍁 Autumn Window Sill: Glowing Vintage Amber Oil Lantern + Chestnut & Pinecone Wooden Tray!
  const autumnSill = new THREE.Group();
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.05, 14), brassMat);
  lanternBase.position.set(-3.52, 1.22, -0.88);
  autumnSill.add(lanternBase);
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.072, 0.16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xffe4b5, transparent: true, opacity: 0.48, roughness: 0.12 })
  );
  lanternGlass.position.set(-3.52, 1.32, -0.88);
  autumnSill.add(lanternGlass);
  const lanternFlame = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  lanternFlame.position.set(-3.52, 1.31, -0.88);
  autumnSill.add(lanternFlame);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.06, 14), brassMat);
  lanternCap.position.set(-3.52, 1.43, -0.88);
  autumnSill.add(lanternCap);
  const autumnLanternLight = new THREE.PointLight(0xffb454, 0.85, 3.0, 1.8);
  autumnLanternLight.position.set(-3.36, 1.36, -0.88);
  autumnSill.add(autumnLanternLight);
  animated.autumnLanternLight = autumnLanternLight;

  // Wooden tray of roasted chestnuts & pinecones
  const nutTray = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.028, 16), oakMat);
  nutTray.position.set(-3.52, 1.21, -0.44);
  autumnSill.add(nutTray);
  [
    [-0.04, -0.02, 0x6b3822],
    [0.03, 0.02, 0x7d4428],
    [0.0, -0.04, 0x5c2e1c],
    [-0.02, 0.04, 0x8a4f2d]
  ].forEach(([dx, dz, col]) => {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 }));
    nut.position.set(-3.52 + dx, 1.24, -0.44 + dz);
    autumnSill.add(nut);
  });

  // Caramel chunky-knit throw draped over the cream beanbag sofa!
  const autumnBeanbagThrow = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.08, 0.42, 4, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xb86234, roughness: 0.94 })
  );
  autumnBeanbagThrow.position.set(0.68, 0.46, 2.66);
  autumnBeanbagThrow.rotation.set(0.28, -0.45, -0.32);
  autumnBeanbagThrow.castShadow = true;
  autumnSill.add(autumnBeanbagThrow);
  autumnPropsGroup.add(autumnSill);

  // --- SEASONAL BEANBAG THROW PILLOW (Changes cleanly across all 4 seasons!) ---
  const beanbagPillowMat = new THREE.MeshStandardMaterial({ color: 0xf7b7c6, roughness: 0.85 });
  const beanbagPillow = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.32, 0.14, 4, 0.06),
    beanbagPillowMat
  );
  beanbagPillow.position.set(0.48, 0.56, 2.52);
  beanbagPillow.rotation.set(-0.32, 2.45, 0.12);
  beanbagPillow.castShadow = true;
  tagInteractive(beanbagPillow, 'beanbag', '奶油懒人沙发 · 四季换装抱枕');
  roomGroup.add(beanbagPillow);
  interactables.push(beanbagPillow);
  const winterExtras = new THREE.Group();
  winterExtras.visible = false;
  [
    { x: 1.28, z: 2.75, s: [0.34, 0.28, 0.34], c: 0xb52b2b },
    { x: 1.62, z: 3.02, s: [0.26, 0.22, 0.26], c: 0x245e3c },
    { x: 2.32, z: 2.95, s: [0.3, 0.32, 0.28], c: 0xd9a74a }
  ].forEach((g, idx) => {
    const box = new THREE.Mesh(
      new RoundedBoxGeometry(...g.s, 2, 0.015),
      new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.6 })
    );
    box.position.set(g.x, g.s[1] / 2, g.z);
    box.rotation.y = idx * 0.45;
    box.castShadow = true;
    winterExtras.add(box);
  });

  // ❄ Winter Window Sill: Puffy Snowdrift + Glowing Snow Globe + Mini Gingerbread House + Knitted Christmas Stocking!
  const snowSillMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.82 });
  [-1.02, -0.65, -0.28].forEach((sz, idx) => {
    const drift = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), snowSillMat);
    drift.scale.set(0.55, 0.22, 1.55 + (idx === 1 ? 0.3 : 0));
    drift.position.set(-3.62, 1.21, sz);
    winterExtras.add(drift);
  });

  // Glowing Crystal Snow Globe on window sill
  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.055, 16), walnutMat);
  globeBase.position.set(-3.5, 1.22, -0.88);
  winterExtras.add(globeBase);
  const globeDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1 })
  );
  globeDome.position.set(-3.5, 1.31, -0.88);
  winterExtras.add(globeDome);
  const miniTree = new THREE.Mesh(
    new THREE.ConeGeometry(0.036, 0.088, 8),
    new THREE.MeshStandardMaterial({ color: 0x26613a, roughness: 0.7 })
  );
  miniTree.position.set(-3.5, 1.29, -0.88);
  winterExtras.add(miniTree);
  const globeStar = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe27a })
  );
  globeStar.position.set(-3.5, 1.34, -0.88);
  winterExtras.add(globeStar);

  // Mini Gingerbread House with warm glowing window!
  const gbBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.15, 0.13, 0.16, 2, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xa66238, roughness: 0.85 })
  );
  gbBody.position.set(-3.5, 1.26, -0.4);
  winterExtras.add(gbBody);
  const gbRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.135, 0.09, 4),
    snowSillMat
  );
  gbRoof.rotation.y = Math.PI / 4;
  gbRoof.position.set(-3.5, 1.36, -0.4);
  winterExtras.add(gbRoof);
  const gbWin = new THREE.Mesh(
    new THREE.PlaneGeometry(0.045, 0.045),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  gbWin.rotation.y = Math.PI / 2;
  gbWin.position.set(-3.423, 1.26, -0.4);
  winterExtras.add(gbWin);

  // Cozy Knitted Christmas Stocking hanging at the bed corner!
  const stocking = new THREE.Group();
  stocking.position.set(-3.16, 1.08, 2.74);
  stocking.rotation.y = 0.25;
  const sockRedMat = new THREE.MeshStandardMaterial({ color: 0xb82828, roughness: 0.9 });
  const sockLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.22, 12), sockRedMat);
  stocking.add(sockLeg);
  const sockCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.065, 12), snowSillMat);
  sockCuff.position.y = 0.11;
  stocking.add(sockCuff);
  const sockToe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), sockRedMat);
  sockToe.scale.set(1.45, 0.85, 0.9);
  sockToe.position.set(0.055, -0.1, 0);
  stocking.add(sockToe);
  winterExtras.add(stocking);
  roomGroup.add(winterExtras);

  // =========================================================
  // 9. MESHY 7.1 + 7 FLAGSHIP PHOTOREALISTIC .GLB ASSETS!
  // =========================================================

  // 9a. Seasonal Flagship Puppies: placed right beside the desk & chair!
  const puppyRoot = new THREE.Group();
  puppyRoot.position.set(-0.18, 0.04, -1.12);
  puppyRoot.rotation.y = 0.55;
  roomGroup.add(puppyRoot);

  const puppyLightGLB = loadNormalizedGLB({
    url: './models/puppy-light.glb',
    targetSize: 0.92,
    position: [0, 0, 0],
    rotationY: 0,
    interactiveId: 'puppy',
    label: '春日小狗 · 戴着小花晒太阳 🌸',
    parent: puppyRoot,
    interactables
  });

  const puppyWinterGLB = loadNormalizedGLB({
    url: './models/puppy.glb',
    targetSize: 0.92,
    position: [0, 0, 0],
    rotationY: 0,
    interactiveId: 'puppy',
    label: '冬日小狗 · 戴着围巾和圣诞帽等下雪 ❄',
    parent: puppyRoot,
    interactables
  });
  puppyWinterGLB.visible = false;
  const puppyGLB = puppyRoot;
  animated.puppyGroup = puppyRoot;

  // Seasonal puppy headgear accessories (Spring sakura flower, Summer straw hat, Winter Santa hat!)
  const puppySpringFlower = new THREE.Group();
  puppySpringFlower.position.set(0.05, 0.78, 0.1);
  const pPetalMat = new THREE.MeshStandardMaterial({ color: 0xffb7c5, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pt = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), pPetalMat);
    pt.scale.set(1, 0.45, 1);
    pt.position.set(Math.cos(a) * 0.035, 0, Math.sin(a) * 0.035);
    puppySpringFlower.add(pt);
  }
  puppySpringFlower.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe07d, roughness: 0.4 })
    )
  );
  puppyGLB.add(puppySpringFlower);

  const puppySummerHat = new THREE.Group();
  puppySummerHat.position.set(0, 0.77, 0.05);
  puppySummerHat.visible = false;
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6c88a, roughness: 0.85 });
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.022, 22), strawMat);
  puppySummerHat.add(hatBrim);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.09, 18), strawMat);
  hatCrown.position.y = 0.05;
  puppySummerHat.add(hatCrown);
  const hatRibbon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.138, 0.142, 0.024, 18),
    new THREE.MeshStandardMaterial({ color: 0x6ea8b8, roughness: 0.6 })
  );
  hatRibbon.position.y = 0.025;
  puppySummerHat.add(hatRibbon);
  puppyGLB.add(puppySummerHat);

  const puppyWinterHat = new THREE.Group();
  puppyWinterHat.position.set(0, 0.77, 0.04);
  puppyWinterHat.visible = false;
  const santaTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.135, 0.032, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0xfbf7f0, roughness: 0.9 })
  );
  santaTrim.rotation.x = Math.PI / 2;
  puppyWinterHat.add(santaTrim);
  const santaCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.135, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: 0xc22b2b, roughness: 0.75 })
  );
  santaCone.position.set(-0.02, 0.14, -0.02);
  santaCone.rotation.z = 0.22;
  puppyWinterHat.add(santaCone);
  const santaPom = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfbf7f0, roughness: 0.9 })
  );
  santaPom.position.set(-0.08, 0.28, -0.02);
  puppyWinterHat.add(santaPom);
  puppyGLB.add(puppyWinterHat);

  // 9b. Four Seasonal Flagship Flower Vases on Round Oak Nightstand!
  const flowerRoot = new THREE.Group();
  flowerRoot.position.set(-2.82, 0.9, -0.36);
  roomGroup.add(flowerRoot);

  const seasonalFlowers = {
    spring: loadNormalizedGLB({
      url: './models/peony.glb',
      targetSize: 0.86,
      position: [0, 0, 0],
      rotationY: 0.3,
      interactiveId: 'peony',
      label: '春日粉色芍药 · 关于秋芍药的内心世界',
      parent: flowerRoot,
      interactables
    }),
    summer: loadNormalizedGLB({
      url: './models/flower-summer.glb',
      targetSize: 0.88,
      position: [0, 0, 0],
      rotationY: 0.25,
      interactiveId: 'peony',
      label: '夏日向日葵与蓝绣球 · 点击查看花语',
      parent: flowerRoot,
      interactables
    }),
    autumn: loadNormalizedGLB({
      url: './models/flower-autumn.glb',
      targetSize: 0.9,
      position: [0, 0, 0],
      rotationY: 0.2,
      interactiveId: 'peony',
      label: '秋日焦糖玫瑰与芦苇 · 点击查看花语',
      parent: flowerRoot,
      interactables
    }),
    winter: loadNormalizedGLB({
      url: './models/flower-winter.glb',
      targetSize: 0.88,
      position: [0, 0, 0],
      rotationY: 0.35,
      interactiveId: 'peony',
      label: '冬日冬青红果与白玫瑰 · 点击查看花语',
      parent: flowerRoot,
      interactables
    })
  };
  seasonalFlowers.summer.visible = false;
  seasonalFlowers.autumn.visible = false;
  seasonalFlowers.winter.visible = false;
  animated.peonyGroup = flowerRoot;

  // 9c. Flagship Vintage Silver & Caramel Leather Camera (beside peony on nightstand)
  loadNormalizedGLB({
    url: './models/camera.glb',
    targetSize: 0.36,
    position: [-2.42, 0.9, 0.0],
    rotationY: 0.68,
    interactiveId: 'camera',
    label: '复古相机 · 点击咔嚓拍一张',
    parent: roomGroup,
    interactables
  });

  // Flash glow orb near camera for shutter flash animation
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xfff4d2,
    transparent: true,
    opacity: 0.0
  });
  const flashOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), flashMat);
  flashOrb.position.set(-2.36, 1.06, 0.08);
  roomGroup.add(flashOrb);
  animated.cameraFlashMat = flashMat;

  // 9d. Four Seasonal Flagship Warm Oak Clothing Racks!
  const wardrobeRoot = new THREE.Group();
  wardrobeRoot.position.set(2.75, 0.0, 0.55);
  roomGroup.add(wardrobeRoot);

  const seasonalWardrobes = {
    spring: loadNormalizedGLB({
      url: './models/wardrobe-spring.glb',
      targetSize: 2.34,
      position: [0, 0, 0],
      rotationY: -Math.PI / 2,
      interactiveId: 'wardrobe',
      label: '春季衣架 · 低饱和开衫与牛仔裤',
      parent: wardrobeRoot,
      interactables
    }),
    summer: loadNormalizedGLB({
      url: './models/wardrobe-summer.glb',
      targetSize: 2.34,
      position: [0, 0, 0],
      rotationY: -Math.PI / 2,
      interactiveId: 'wardrobe',
      label: '夏季衣架 · 温柔连衣裙与吊带',
      parent: wardrobeRoot,
      interactables
    }),
    autumn: loadNormalizedGLB({
      url: './models/wardrobe-autumn.glb',
      targetSize: 2.34,
      position: [0, 0, 0],
      rotationY: -Math.PI / 2,
      interactiveId: 'wardrobe',
      label: '秋季衣架 · 美拉德外套与帽子',
      parent: wardrobeRoot,
      interactables
    }),
    winter: loadNormalizedGLB({
      url: './models/wardrobe-winter.glb',
      targetSize: 2.34,
      position: [0, 0, 0],
      rotationY: -Math.PI / 2,
      interactiveId: 'wardrobe',
      label: '冬季衣架 · 大衣、羽绒服与围巾',
      parent: wardrobeRoot,
      interactables
    })
  };
  seasonalWardrobes.summer.visible = false;
  seasonalWardrobes.autumn.visible = false;
  seasonalWardrobes.winter.visible = false;
  animated.clothesPivot = wardrobeRoot;

  // Dynamic seasonal bedding, flowers, wardrobes, drinks, puppy states, Mac wallpaper & Winter HP/Christmas switcher!
  animated.setSeasonVisuals = (season) => {
    Object.entries(seasonalFlowers).forEach(([k, grp]) => {
      grp.visible = k === season;
    });
    Object.entries(seasonalWardrobes).forEach(([k, grp]) => {
      grp.visible = k === season;
    });
    const nextScreen = screenTextures[season] || screenTextures.spring;
    screenMat.map = nextScreen;
    screenMat.emissiveMap = nextScreen;
    screenMat.needsUpdate = true;

    const nextBlanket = blanketTextures[season] || blanketTextures.spring;
    seasonalBlanketMat.map = nextBlanket;
    seasonalBlanketMat.needsUpdate = true;

    // Seasonal Drinks!
    const isSummer = season === 'summer';
    hotMugGroup.visible = !isSummer;
    icedGlassGroup.visible = isSummer;
    steamGroup.visible = !isSummer;
    cocoaToppings.visible = season === 'winter';
    if (season === 'spring') {
      mugMat.color.setHex(0xfaf0f2);
      hotTopMat.map = sakuraTex;
      tagInteractive(latteGroup, 'latte', '春日饮品 · 樱花热拿铁 🌸');
    } else if (season === 'summer') {
      tagInteractive(latteGroup, 'latte', '夏日饮品 · 冰块分层冰拿铁 🧊');
    } else if (season === 'autumn') {
      mugMat.color.setHex(0xf5eadb);
      hotTopMat.map = caramelTex;
      tagInteractive(latteGroup, 'latte', '秋日饮品 · 热焦糖拿铁 🍁');
    } else {
      mugMat.color.setHex(0xb82e2e);
      hotTopMat.map = caramelTex;
      tagInteractive(latteGroup, 'latte', '冬日饮品 · 棉花糖肉桂热可可 🍫');
    }
    hotTopMat.needsUpdate = true;

    // Seasonal Puppy states, scarf swap & hats!
    const isWinterPuppy = season === 'winter';
    puppyLightGLB.visible = !isWinterPuppy;
    puppyWinterGLB.visible = isWinterPuppy;
    puppySpringFlower.visible = season === 'spring';
    puppySummerHat.visible = season === 'summer';
    puppyWinterHat.visible = isWinterPuppy;
    const puppyStates = {
      spring: { rotY: 0.45, rotZ: 0.0, label: '春日小狗 · 戴着小花晒太阳 🌸' },
      summer: { rotY: 0.15, rotZ: 0.0, label: '夏日小狗 · 戴着草帽乘凉中 ☀' },
      autumn: { rotY: -0.55, rotZ: 0.08, label: '秋日小狗 · 窝在落叶旁打盹 🍁' },
      winter: { rotY: 0.65, rotZ: 0.0, label: '冬日小狗 · 戴着围巾和圣诞帽等下雪 ❄' }
    };
    const ps = puppyStates[season] || puppyStates.spring;
    puppyGLB.rotation.y = ps.rotY;
    puppyGLB.rotation.z = ps.rotZ;
    tagInteractive(puppyLightGLB, 'puppy', ps.label);
    tagInteractive(puppyWinterGLB, 'puppy', ps.label);

    // Swap Left-Wall 4-Season Couple Photo Wall (Hero + 4 Derivative Polaroids + 3D Wall Decor!)
    coupleArtMat.map = coupleTextures[season] || coupleTextures.spring;
    coupleArtMat.needsUpdate = true;
    const deriv = photoWallDerivs[season] || photoWallDerivs.spring;
    pwTopLeftMat.map = deriv.topLeft.texture;
    pwTopLeftMat.needsUpdate = true;
    pwBottomLeftMat.map = deriv.bottomLeft.texture;
    pwBottomLeftMat.needsUpdate = true;
    pwTopRightMat.map = deriv.topRight.texture;
    pwTopRightMat.needsUpdate = true;
    pwBottomRightMat.map = deriv.bottomRight.texture;
    pwBottomRightMat.needsUpdate = true;
    Object.entries(photoWallDecor).forEach(([k, grp]) => {
      grp.visible = k === season;
    });
    const coupleLabels = {
      spring: '💕 春日花海情侣照片墙 · 点击翻看相册',
      summer: '🌊 夏日海边情侣照片墙 · 点击翻看相册',
      autumn: '🍁 秋日美拉德情侣照片墙 · 点击翻看相册',
      winter: '⚡ 冬日霍格沃茨情侣照片墙 · 点击翻看相册'
    };
    tagInteractive(coupleWallGroup, 'couple', coupleLabels[season] || coupleLabels.spring);

    const isWinter = season === 'winter';
    xmasTreeGroup.visible = isWinter;
    hpPosterGroup.visible = isWinter;
    winterExtras.visible = isWinter;
    winterHpProps.visible = isWinter;

    // Toggle Spring / Summer / Autumn rich room props & seasonal beanbag pillow!
    springPropsGroup.visible = season === 'spring';
    summerPropsGroup.visible = season === 'summer';
    autumnPropsGroup.visible = season === 'autumn';

    const beanbagColors = {
      spring: 0xf7b7c6, // Sakura daisy pink
      summer: 0x7ec4cf, // Sea-salt coastal blue
      autumn: 0xc97336, // Maillard pumpkin caramel
      winter: 0xa82a2a // Christmas crimson
    };
    beanbagPillowMat.color.setHex(beanbagColors[season] || beanbagColors.spring);
  };

  // 9e. Flagship Scandinavian Oak Desk Chair
  loadNormalizedGLB({
    url: './models/chair.glb',
    targetSize: 1.42,
    position: [0.95, 0.0, -1.34],
    rotationY: Math.PI + 0.32,
    interactiveId: 'laptop',
    label: 'Mac 工作台 · HCI 研究生 & AI 实习',
    parent: roomGroup,
    interactables
  });

  // 9f. Flagship Acoustic Folk Guitar on Wooden Stand (by the sunlit arched window!)
  const guitarGLB = loadNormalizedGLB({
    url: './models/guitar.glb',
    targetSize: 1.56,
    position: [-2.95, 0.0, -1.72],
    rotationY: 0.85,
    interactiveId: 'guitar',
    label: '民谣吉他 · 点击拨响一记和弦',
    parent: roomGroup,
    interactables
  });
  animated.guitarGroup = guitarGLB;

  // 9g. Flagship Cream Corduroy Beanbag Lounge Sofa (cozy reading corner on rug!)
  loadNormalizedGLB({
    url: './models/beanbag.glb',
    targetSize: 1.38,
    position: [0.45, 0.04, 2.48],
    rotationY: 2.55,
    interactiveId: 'beanbag',
    label: '奶油懒人沙发 · 赞美闲散放空角',
    parent: roomGroup,
    interactables
  });

  function spawnPuppyHearts() {
    for (let i = 0; i < 6; i++) {
      const heartMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xf26d85 : 0xff94a8,
        emissive: 0xd94862,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        transparent: true,
        opacity: 0.96
      });
      const h = new THREE.Mesh(heartGeo, heartMat);
      h.scale.setScalar(0.85 + Math.random() * 0.45);
      h.position.set(
        puppyGLB.position.x + (Math.random() - 0.5) * 0.65,
        puppyGLB.position.y + 0.85 + Math.random() * 0.25,
        puppyGLB.position.z + (Math.random() - 0.5) * 0.45
      );
      h.rotation.y = (Math.random() - 0.5) * 0.8;
      roomGroup.add(h);
      animated.hearts.push({
        mesh: h,
        vy: 0.48 + Math.random() * 0.25,
        life: 1.0
      });
    }
  }

  function spawnMagicSparks() {
    for (let i = 0; i < 12; i++) {
      const sparkMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffe07d : 0x9ed8ff,
        transparent: true,
        opacity: 0.98
      });
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), sparkMat);
      s.position.set(
        sortingHatGLB.position.x + (Math.random() - 0.5) * 0.9,
        sortingHatGLB.position.y + 0.5 + Math.random() * 0.6,
        sortingHatGLB.position.z + (Math.random() - 0.5) * 0.9
      );
      roomGroup.add(s);
      animated.hearts.push({
        mesh: s,
        vy: 0.65 + Math.random() * 0.35,
        life: 1.1
      });
    }
  }

  return { interactables, animated, spawnPuppyHearts, spawnMagicSparks };
}
