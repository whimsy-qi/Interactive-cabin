import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodTexture(base = '#c89f72', dark = '#9f7549', planks = 6) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle grain waves
  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    ctx.strokeStyle = i % 3 === 0 ? dark : 'rgba(255, 236, 210, 0.22)';
    ctx.globalAlpha = 0.14 + (i % 5) * 0.03;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.4) * 3.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Plank seams
  if (planks > 1) {
    ctx.globalAlpha = 0.26;
    ctx.strokeStyle = '#5e4124';
    ctx.lineWidth = 2;
    const step = 512 / planks;
    for (let p = 1; p < planks; p++) {
      const y = p * step;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  return toTexture(canvas);
}

export function createRugTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#e7dfd0';
  ctx.fillRect(0, 0, 512, 512);

  // Inner sage-cream woven panel
  ctx.fillStyle = '#8b9d83';
  ctx.fillRect(28, 28, 456, 456);

  ctx.fillStyle = '#dfd5c3';
  ctx.fillRect(58, 58, 396, 396);

  // Soft geometric weave lines
  ctx.strokeStyle = 'rgba(116, 134, 108, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 68; i < 448; i += 14) {
    ctx.beginPath();
    ctx.moveTo(64, i);
    ctx.lineTo(448, i);
    ctx.stroke();
  }

  // Warm terracotta diamond motif
  ctx.strokeStyle = '#c07a5c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 110);
  ctx.lineTo(390, 256);
  ctx.lineTo(256, 402);
  ctx.lineTo(122, 256);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#7b8f74';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(256, 155);
  ctx.lineTo(345, 256);
  ctx.lineTo(256, 357);
  ctx.lineTo(167, 256);
  ctx.closePath();
  ctx.stroke();

  return toTexture(canvas);
}

export function createCaishenTexture() {
  const { canvas, ctx } = makeCanvas(384, 512);

  // Cream woodblock paper
  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(0, 0, 384, 512);

  // Inner frame
  ctx.fillStyle = '#ef7b38';
  ctx.fillRect(24, 24, 336, 444);

  // Bold ink outline
  ctx.strokeStyle = '#1f232c';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 336, 444);

  // Top-left yellow "财" badge
  ctx.fillStyle = '#f6c83b';
  ctx.fillRect(36, 36, 94, 94);
  ctx.strokeStyle = '#1f232c';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 94, 94);
  ctx.fillStyle = '#1f232c';
  ctx.font = 'bold 58px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('财', 83, 86);

  // Top-right playful text "Money to My Home"
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Money to', 150, 74);
  ctx.fillText('My Home', 150, 108);

  // Deity hat (traditional blue)
  ctx.fillStyle = '#2d6ea3';
  ctx.beginPath();
  ctx.roundRect(128, 138, 128, 52, 16);
  ctx.fill();
  ctx.stroke();
  // Hat wings
  ctx.fillStyle = '#f6c83b';
  ctx.fillRect(92, 160, 40, 16);
  ctx.fillRect(252, 160, 40, 16);

  // Face
  ctx.fillStyle = '#fae1c3';
  ctx.beginPath();
  ctx.arc(192, 224, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Happy eyes & rosy cheeks
  ctx.fillStyle = '#1f232c';
  ctx.beginPath();
  ctx.arc(174, 218, 5, 0, Math.PI * 2);
  ctx.arc(210, 218, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f08784';
  ctx.beginPath();
  ctx.arc(158, 232, 9, 0, Math.PI * 2);
  ctx.arc(226, 232, 9, 0, Math.PI * 2);
  ctx.fill();

  // Beard
  ctx.fillStyle = '#232836';
  ctx.beginPath();
  ctx.moveTo(150, 246);
  ctx.quadraticCurveTo(192, 316, 234, 246);
  ctx.closePath();
  ctx.fill();

  // Gold ingot held in hand
  ctx.fillStyle = '#f7cf46';
  ctx.beginPath();
  ctx.ellipse(112, 336, 44, 24, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(112, 322, 16, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Cute pink tiger at bottom (matching Photo 1!)
  ctx.fillStyle = '#f48fa1';
  ctx.beginPath();
  ctx.roundRect(148, 338, 148, 96, 36);
  ctx.fill();
  ctx.stroke();
  // Tiger ears
  ctx.beginPath();
  ctx.arc(174, 342, 18, 0, Math.PI * 2);
  ctx.arc(270, 342, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tiger "王" mark
  ctx.fillStyle = '#1f232c';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.fillText('王', 222, 366);
  // Tiger smile
  ctx.beginPath();
  ctx.arc(204, 392, 5, 0, Math.PI * 2);
  ctx.arc(240, 392, 5, 0, Math.PI * 2);
  ctx.fill();

  // Red woodblock seal stamp at bottom
  ctx.fillStyle = '#cf3b2b';
  ctx.fillRect(306, 474, 30, 28);

  return toTexture(canvas);
}

export function createLaptopScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#1e2128');
  grad.addColorStop(1, '#2a2420');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Top bar
  ctx.fillStyle = '#15171c';
  ctx.fillRect(0, 0, 512, 26);
  ['#e06c75', '#e5c07b', '#98c379'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(18 + i * 16, 13, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Left sidebar
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(14, 40, 120, 260);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 1 ? '#d99b43' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(26, 58 + i * 28, 76 - (i % 3) * 14, 8);
  }

  // Main HCI/AI prototype canvas
  ctx.fillStyle = 'rgba(255, 245, 230, 0.08)';
  ctx.beginPath();
  ctx.roundRect(150, 44, 342, 160, 12);
  ctx.fill();

  ctx.fillStyle = '#f3eadc';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('HCI × AI Studio', 172, 82);
  ctx.fillStyle = '#c8b8a2';
  ctx.font = '13px sans-serif';
  ctx.fillText('whimsy-qi · Designing warm intelligence', 172, 108);

  // Node flow diagram
  const nodes = [
    { x: 186, y: 152, c: '#d99b43' },
    { x: 292, y: 152, c: '#b86f52' },
    { x: 398, y: 152, c: '#7d9b76' }
  ];
  ctx.strokeStyle = 'rgba(243,234,220,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(212, 152);
  ctx.lineTo(398, 152);
  ctx.stroke();
  nodes.forEach((n) => {
    ctx.fillStyle = n.c;
    ctx.beginPath();
    ctx.roundRect(n.x - 24, n.y - 16, 48, 32, 8);
    ctx.fill();
  });

  // Bottom terminal lines
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.roundRect(150, 218, 342, 82, 10);
  ctx.fill();
  ctx.fillStyle = '#98c379';
  ctx.font = '12px monospace';
  ctx.fillText('> prototype ready · human-centered AI', 166, 246);
  ctx.fillStyle = '#e5c07b';
  ctx.fillText('> status: believing in a kind world ✨', 166, 272);

  return toTexture(canvas);
}

export function createAlbumTexture(title, subtitle, c1, c2, textColor = '#fff7ec') {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle artistic circle
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.arc(178, 84, 58, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.font = '600 16px sans-serif';
  ctx.fillText('BAEKHYUN', 22, 42);
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText(title, 22, 206);
  ctx.font = '14px sans-serif';
  ctx.globalAlpha = 0.8;
  ctx.fillText(subtitle, 22, 232);
  ctx.globalAlpha = 1;

  return toTexture(canvas);
}

export function createCorkboardTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = '#c39768';
  ctx.fillRect(0, 0, 512, 320);

  // Cork speckles
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92,60,30,0.18)' : 'rgba(255,232,198,0.15)';
    ctx.fillRect(Math.random() * 512, Math.random() * 320, 3, 3);
  }

  // Pinned sticky notes
  const notes = [
    { x: 34, y: 36, w: 108, h: 96, c: '#fce8a6', rot: -0.06, txt: '欢迎来访!' },
    { x: 164, y: 28, w: 120, h: 104, c: '#f9d6cf', rot: 0.04, txt: '秋芍药' },
    { x: 314, y: 40, w: 112, h: 94, c: '#dcead7', rot: -0.03, txt: '留言角 ✎' },
    { x: 76, y: 164, w: 116, h: 98, c: '#fff8ec', rot: 0.05, txt: '相信美好' },
    { x: 230, y: 168, w: 126, h: 96, c: '#fbe4b8', rot: -0.04, txt: 'INFJ × ♏' }
  ];

  notes.forEach((n) => {
    ctx.save();
    ctx.translate(n.x + n.w / 2, n.y + n.h / 2);
    ctx.rotate(n.rot);
    ctx.fillStyle = 'rgba(40,25,10,0.16)';
    ctx.fillRect(-n.w / 2 + 4, -n.h / 2 + 5, n.w, n.h);
    ctx.fillStyle = n.c;
    ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    // Pushpin
    ctx.fillStyle = '#c85a44';
    ctx.beginPath();
    ctx.arc(0, -n.h / 2 + 12, 6, 0, Math.PI * 2);
    ctx.fill();
    // Text
    ctx.fillStyle = '#4a3c30';
    ctx.font = 'bold 17px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(n.txt, 0, 8);
    ctx.restore();
  });

  return toTexture(canvas);
}

export function createAltayPosterTexture() {
  const { canvas, ctx } = makeCanvas(256, 320);
  // Warm sky
  const sky = ctx.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, '#8db4c9');
  sky.addColorStop(1, '#ecdcc2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 320);

  // Distant snowy mountains
  ctx.fillStyle = '#a4b7bd';
  ctx.beginPath();
  ctx.moveTo(0, 195);
  ctx.lineTo(72, 118);
  ctx.lineTo(146, 174);
  ctx.lineTo(204, 108);
  ctx.lineTo(256, 172);
  ctx.lineTo(256, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  // Golden meadow
  ctx.fillStyle = '#97a675';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(128, 178, 256, 215);
  ctx.lineTo(256, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  // Caption band
  ctx.fillStyle = '#f8f2e7';
  ctx.fillRect(0, 266, 256, 54);
  ctx.fillStyle = '#4c4237';
  ctx.font = '600 16px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('MY ALTAY · 我的阿勒泰', 128, 298);

  return toTexture(canvas);
}

export function createTabletScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 340);
  // Cinematic golden-hour mountain/lake frame (Links style)
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#3a5473');
  sky.addColorStop(0.55, '#c78a6a');
  sky.addColorStop(1, '#f4cf9b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 340);

  // Sun glow
  ctx.fillStyle = 'rgba(255, 240, 200, 0.72)';
  ctx.beginPath();
  ctx.arc(365, 118, 34, 0, Math.PI * 2);
  ctx.fill();

  // Mountain silhouettes
  ctx.fillStyle = '#445263';
  ctx.beginPath();
  ctx.moveTo(0, 230);
  ctx.lineTo(105, 138);
  ctx.lineTo(195, 198);
  ctx.lineTo(305, 122);
  ctx.lineTo(415, 188);
  ctx.lineTo(512, 146);
  ctx.lineTo(512, 340);
  ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fill();

  // Lake reflection
  const lake = ctx.createLinearGradient(0, 228, 0, 340);
  lake.addColorStop(0, '#6e7c8c');
  lake.addColorStop(1, '#26303d');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 228, 512, 112);

  // Bilibili-inspired subtle top-left badge
  ctx.fillStyle = 'rgba(251, 114, 153, 0.9)';
  ctx.beginPath();
  ctx.roundRect(18, 18, 136, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('▶ B站 · Links', 32, 37);

  // Bottom translucent player bar
  ctx.fillStyle = 'rgba(18, 20, 25, 0.62)';
  ctx.fillRect(0, 294, 512, 46);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(20, 306, 472, 4);
  ctx.fillStyle = '#fb7299';
  ctx.fillRect(20, 306, 265, 4);
  ctx.fillStyle = '#f6efe6';
  ctx.font = '13px "Noto Sans SC", sans-serif';
  ctx.fillText('去看更大的世界 · 4K 风景 Vlog', 20, 329);

  return toTexture(canvas);
}

export function createLatteArtTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  // Rich espresso-milk crema
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, '#b57b4a');
  grad.addColorStop(0.75, '#965d32');
  grad.addColorStop(1, '#754421');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Creamy foam heart latte art
  ctx.fillStyle = '#f8efe0';
  ctx.beginPath();
  ctx.moveTo(128, 182);
  ctx.bezierCurveTo(64, 140, 62, 74, 102, 74);
  ctx.bezierCurveTo(118, 74, 126, 88, 128, 96);
  ctx.bezierCurveTo(130, 88, 138, 74, 154, 74);
  ctx.bezierCurveTo(194, 74, 192, 140, 128, 182);
  ctx.fill();

  // Inner subtle crema swirl
  ctx.strokeStyle = 'rgba(181, 123, 74, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();

  return toTexture(canvas);
}

export function createPlasterTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#f2ece0';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(170, 154, 134, 0.055)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  return toTexture(canvas, { repeatX: 2, repeatY: 2 });
}

export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(42, 31, 20, 0.42)');
  grad.addColorStop(0.55, 'rgba(42, 31, 20, 0.16)');
  grad.addColorStop(1, 'rgba(42, 31, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return toTexture(canvas, { srgb: false });
}

export function createChibiFaceTexture(skin = '#f9dec4', blush = '#f09b9b') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);

  // Cute big soft eyes
  ctx.fillStyle = '#2c221d';
  ctx.beginPath();
  ctx.ellipse(98, 132, 10, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(158, 132, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye sparkles
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(95, 127, 3.5, 0, Math.PI * 2);
  ctx.arc(155, 127, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Soft rosy cheeks
  ctx.fillStyle = blush;
  ctx.globalAlpha = 0.48;
  ctx.beginPath();
  ctx.ellipse(76, 150, 15, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(180, 150, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Tiny gentle smile
  ctx.strokeStyle = '#6c493b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 152, 8, 0.2, Math.PI - 0.2);
  ctx.stroke();

  return toTexture(canvas);
}

export function createSeasonalDesktopTexture(season = 'spring') {
  const { canvas, ctx } = makeCanvas(512, 320);
  const configs = {
    spring: {
      c1: '#f7dce3',
      c2: '#f4ece1',
      accent: '#d97a90',
      title: 'Spring · HCI × AI Studio',
      sub: 'whimsy-qi · 樱花漫游与春日灵感 🌸',
      dark: false
    },
    summer: {
      c1: '#74b8d4',
      c2: '#dff2e1',
      accent: '#3b8c9c',
      title: 'Summer · Coastal Workspace',
      sub: 'whimsy-qi · 旭日、海风与冰美式 ☀',
      dark: false
    },
    autumn: {
      c1: '#4d3224',
      c2: '#b36e3e',
      accent: '#f0b36a',
      title: 'Autumn · Maillard Film Lab',
      sub: 'whimsy-qi · 焦糖落叶与热拿铁 🍁',
      dark: true
    },
    winter: {
      c1: '#142038',
      c2: '#2d3b59',
      accent: '#f5cc6b',
      title: 'Winter · Hogwarts Magic OS',
      sub: 'whimsy-qi · 雪夜、圣诞与咒语 ✨',
      dark: true
    }
  };
  const cfg = configs[season] || configs.spring;

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, cfg.c1);
  grad.addColorStop(1, cfg.c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Decorative seasonal wallpaper motif
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  if (season === 'winter') {
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      ctx.arc((i * 73) % 512, (i * 41) % 300, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.arc(415, 92, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(82, 245, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  // macOS menu bar
  ctx.fillStyle = cfg.dark ? 'rgba(15, 18, 28, 0.55)' : 'rgba(255, 255, 255, 0.55)';
  ctx.fillRect(0, 0, 512, 24);
  ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(16 + i * 14, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Floating glass window
  ctx.fillStyle = cfg.dark ? 'rgba(20, 24, 34, 0.62)' : 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.roundRect(42, 54, 428, 198, 16);
  ctx.fill();

  ctx.fillStyle = cfg.dark ? '#f7f1e6' : '#332b26';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(cfg.title, 68, 102);

  ctx.fillStyle = cfg.dark ? '#d4c8b8' : '#6c6057';
  ctx.font = '14px "Noto Sans SC", sans-serif';
  ctx.fillText(cfg.sub, 68, 130);

  // Colored UI cards inside window
  [0, 1, 2].forEach((i) => {
    ctx.fillStyle = i === 0 ? cfg.accent : cfg.dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)';
    ctx.beginPath();
    ctx.roundRect(68 + i * 128, 156, 114, 68, 10);
    ctx.fill();
  });

  // macOS bottom Dock
  ctx.fillStyle = cfg.dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.roundRect(146, 276, 220, 30, 12);
  ctx.fill();

  return toTexture(canvas);
}

export function createSeasonalBlanketTexture(season = 'spring') {
  const { canvas, ctx } = makeCanvas(512, 512);
  if (season === 'spring') {
    ctx.fillStyle = '#f7d6df';
    ctx.fillRect(0, 0, 512, 512);
    // Soft white & blush knit checks
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 10;
    for (let i = 0; i < 512; i += 48) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  } else if (season === 'summer') {
    ctx.fillStyle = '#eaf6f7';
    ctx.fillRect(0, 0, 512, 512);
    // Crisp coastal sky-blue stripes
    ctx.fillStyle = '#7ec4cf';
    for (let i = 0; i < 512; i += 44) {
      ctx.fillRect(i, 0, 18, 512);
    }
  } else if (season === 'autumn') {
    ctx.fillStyle = '#b86d3b';
    ctx.fillRect(0, 0, 512, 512);
    // Rich Maillard caramel & espresso plaid
    ctx.fillStyle = 'rgba(74, 42, 24, 0.42)';
    for (let i = 0; i < 512; i += 64) {
      ctx.fillRect(i, 0, 22, 512);
      ctx.fillRect(0, i, 512, 22);
    }
    ctx.strokeStyle = '#e8c088';
    ctx.lineWidth = 4;
    for (let i = 32; i < 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  } else {
    // Winter: Faithful Harry Potter Midnight-Navy Knit Tapestry Blanket (Photo 2!)
    ctx.fillStyle = '#151929';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle knitted stitch texture lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Warm Gryffindor crimson-amber-gold Nordic stripe bands (matching Photo 2!)
    [42, 236, 444].forEach((by) => {
      ctx.fillStyle = '#a82c24';
      ctx.fillRect(0, by, 512, 16);
      ctx.fillStyle = '#e3882b';
      ctx.fillRect(0, by + 16, 512, 10);
      ctx.fillStyle = '#f2c76b';
      ctx.fillRect(0, by + 26, 512, 6);
    });

    // Small crimson diamond motif borders
    ctx.fillStyle = '#b83c2c';
    for (let x = 16; x < 512; x += 28) {
      [26, 86, 218, 282, 426, 492].forEach((dy) => {
        ctx.beginPath();
        ctx.moveTo(x, dy - 6);
        ctx.lineTo(x + 6, dy);
        ctx.lineTo(x, dy + 6);
        ctx.lineTo(x - 6, dy);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Golden Hedwig Owl wings + round glasses + lightning bolt + golden starbursts + red stag silhouettes!
    const drawStarburst = (sx, sy, r) => {
      ctx.strokeStyle = '#f2dfb0';
      ctx.lineWidth = 3;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
        ctx.stroke();
      }
    };
    const drawGlasses = (gx, gy) => {
      ctx.strokeStyle = '#f2dfb0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(gx - 15, gy, 11, 0, Math.PI * 2);
      ctx.arc(gx + 15, gy, 11, 0, Math.PI * 2);
      ctx.stroke();
      // Lightning bolt
      ctx.strokeStyle = '#e8862b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(gx - 2, gy - 26);
      ctx.lineTo(gx - 8, gy - 15);
      ctx.lineTo(gx + 2, gy - 15);
      ctx.lineTo(gx - 4, gy - 5);
      ctx.stroke();
    };
    const drawOwlWings = (ox, oy) => {
      ctx.fillStyle = '#e8cf94';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox - 42, oy - 30, ox - 56, oy + 4);
      ctx.quadraticCurveTo(ox - 24, oy + 14, ox, oy + 12);
      ctx.quadraticCurveTo(ox + 24, oy + 14, ox + 56, oy + 4);
      ctx.quadraticCurveTo(ox + 42, oy - 30, ox, oy);
      ctx.fill();
      // Owl body
      ctx.fillStyle = '#151929';
      ctx.beginPath();
      ctx.arc(ox, oy + 4, 10, 0, Math.PI * 2);
      ctx.fill();
    };
    const drawCrestH = (hx, hy) => {
      ctx.strokeStyle = '#d98836';
      ctx.lineWidth = 4;
      ctx.strokeRect(hx - 16, hy - 18, 32, 36);
      ctx.fillStyle = '#a82c24';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('H', hx, hy + 9);
    };

    // Row 1 motifs
    drawOwlWings(95, 152);
    drawGlasses(230, 158);
    drawStarburst(340, 150, 22);
    drawCrestH(445, 154);

    // Row 2 motifs
    drawCrestH(78, 354);
    drawStarburst(184, 356, 22);
    drawOwlWings(310, 352);
    drawGlasses(438, 358);
  }
  return toTexture(canvas);
}

export function createBookSpineTexture(title, author, bg = '#6b8269', ink = '#fbf6ec') {
  const { canvas, ctx } = makeCanvas(128, 512);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 512);

  // Subtle cloth/paper grain & top/bottom gold foil bands
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(114, 0, 14, 512);

  ctx.fillStyle = 'rgba(242, 212, 155, 0.72)';
  ctx.fillRect(14, 34, 100, 6);
  ctx.fillRect(14, 468, 100, 6);

  // Vertical Chinese title characters
  ctx.fillStyle = ink;
  ctx.font = 'bold 42px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(title);
  const startY = 92;
  const stepY = Math.min(54, 285 / Math.max(chars.length, 1));
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, 64, startY + idx * stepY);
  });

  // Author name near bottom
  ctx.font = '500 22px "Noto Sans SC", sans-serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(author, 64, 434);
  ctx.globalAlpha = 1;

  return toTexture(canvas);
}

export function createSakuraLatteTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 128);
  grad.addColorStop(0, '#f7c5d0');
  grad.addColorStop(0.75, '#e89eb0');
  grad.addColorStop(1, '#d17b90');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // White milk foam heart
  ctx.fillStyle = '#fff7f9';
  ctx.beginPath();
  ctx.moveTo(128, 180);
  ctx.bezierCurveTo(68, 140, 66, 78, 104, 78);
  ctx.bezierCurveTo(118, 78, 126, 90, 128, 98);
  ctx.bezierCurveTo(130, 90, 138, 78, 152, 78);
  ctx.bezierCurveTo(190, 78, 188, 140, 128, 180);
  ctx.fill();
  return toTexture(canvas);
}

export function createHogwartsPosterTexture() {
  const { canvas, ctx } = makeCanvas(320, 440);
  // Deep magical winter midnight sky
  const grad = ctx.createLinearGradient(0, 0, 0, 440);
  grad.addColorStop(0, '#0d1629');
  grad.addColorStop(0.65, '#1d2f4f');
  grad.addColorStop(1, '#101826');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 440);

  // Golden border
  ctx.strokeStyle = '#d9b15f';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 292, 412);

  // Stars & moon
  ctx.fillStyle = '#fff1c1';
  ctx.beginPath();
  ctx.arc(235, 86, 26, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 28; i++) {
    ctx.fillRect(28 + ((i * 53) % 264), 28 + ((i * 37) % 180), 3, 3);
  }

  // Hogwarts castle silhouette with glowing golden windows
  ctx.fillStyle = '#0c111d';
  ctx.beginPath();
  ctx.moveTo(30, 310);
  ctx.lineTo(65, 220);
  ctx.lineTo(80, 170);
  ctx.lineTo(95, 220);
  ctx.lineTo(130, 210);
  ctx.lineTo(160, 132);
  ctx.lineTo(190, 210);
  ctx.lineTo(228, 195);
  ctx.lineTo(244, 158);
  ctx.lineTo(260, 220);
  ctx.lineTo(290, 310);
  ctx.closePath();
  ctx.fill();

  // Warm castle windows
  ctx.fillStyle = '#ffd166';
  [
    [77, 215],
    [156, 180],
    [156, 215],
    [140, 248],
    [172, 248],
    [241, 205]
  ].forEach(([wx, wy]) => {
    ctx.fillRect(wx, wy, 7, 13);
  });

  // Platform 9 3/4 golden badge
  ctx.fillStyle = '#9e2626';
  ctx.beginPath();
  ctx.arc(160, 344, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5c16c';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#fff4d4';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('9¾', 160, 351);

  ctx.fillStyle = '#e8cb80';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText('HOGWARTS', 160, 398);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('Winter Magic · Harry Potter', 160, 416);

  return toTexture(canvas);
}

export function createMaraudersMapPosterTexture() {
  const { canvas, ctx } = makeCanvas(320, 420);
  // Vintage parchment paper
  const grad = ctx.createLinearGradient(0, 0, 320, 420);
  grad.addColorStop(0, '#ead9b7');
  grad.addColorStop(1, '#d2b88b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 420);

  // Ornate burgundy border
  ctx.strokeStyle = '#6b2824';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 292, 392);
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 276, 376);

  // Architectural corridors sketch
  ctx.strokeStyle = 'rgba(107, 40, 36, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.strokeRect(46 + i * 16, 132 + (i % 3) * 28, 120 - i * 10, 95);
  }

  // Footprints path
  ctx.fillStyle = '#4a1c19';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.ellipse(72 + i * 24, 278 - Math.sin(i * 0.7) * 24, 5, 2.8, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Banner ribbon
  ctx.fillStyle = '#6b2824';
  ctx.fillRect(36, 48, 248, 48);
  ctx.fillStyle = '#f5e7c6';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("THE MARAUDER'S MAP", 160, 78);

  ctx.fillStyle = '#5c231f';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('I solemnly swear that', 160, 344);
  ctx.fillText('I am up to no good.', 160, 368);

  return toTexture(canvas);
}

export function createGoldenSnitchPosterTexture() {
  const { canvas, ctx } = makeCanvas(320, 420);
  const grad = ctx.createLinearGradient(0, 0, 320, 420);
  grad.addColorStop(0, '#5e171c');
  grad.addColorStop(1, '#2b0d11');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 420);

  ctx.strokeStyle = '#e0b85c';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 292, 392);

  // Radiant golden halo
  const halo = ctx.createRadialGradient(160, 190, 10, 160, 190, 110);
  halo.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
  halo.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(30, 70, 260, 240);

  // Delicate silver-gold wings
  ctx.fillStyle = '#f5e1a4';
  ctx.beginPath();
  ctx.moveTo(132, 185);
  ctx.quadraticCurveTo(58, 128, 34, 158);
  ctx.quadraticCurveTo(72, 192, 132, 198);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(188, 185);
  ctx.quadraticCurveTo(262, 128, 286, 158);
  ctx.quadraticCurveTo(248, 192, 188, 198);
  ctx.fill();

  // Golden Snitch sphere
  const orb = ctx.createRadialGradient(150, 178, 6, 160, 190, 32);
  orb.addColorStop(0, '#fff4c2');
  orb.addColorStop(0.55, '#e5b340');
  orb.addColorStop(1, '#9c6d1a');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(160, 190, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5d98c';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('QUIDDITCH', 160, 74);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('The Golden Snitch', 160, 346);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('GRYFFINDOR · WINTER CUP', 160, 372);

  return toTexture(canvas);
}

// =========================================================
// SEASONAL WINDOW SCENERY, CURTAINS, DAPPLED SUNLIGHT & TRUE LEAVES
// =========================================================

export function createWindowSceneTexture(season = 'spring', isNight = false) {
  const { canvas, ctx } = makeCanvas(512, 768);

  if (season === 'spring') {
    const sky = ctx.createLinearGradient(0, 0, 0, 768);
    if (!isNight) {
      sky.addColorStop(0, '#c8e4f5');
      sky.addColorStop(0.55, '#fff3dc');
      sky.addColorStop(1, '#d6e6b8');
    } else {
      sky.addColorStop(0, '#162436');
      sky.addColorStop(0.65, '#243a4d');
      sky.addColorStop(1, '#1c2b29');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 768);

    // Sunlit blooming hydrangeas, daisies & lush spring foliage outside window (Photo 1!)
    const leafCols = isNight ? ['#223b32', '#2c4a3e'] : ['#6ea65b', '#8bc26e', '#528745'];
    for (let i = 0; i < 48; i++) {
      ctx.fillStyle = leafCols[i % leafCols.length];
      ctx.beginPath();
      ctx.arc((i * 89) % 512, 260 + ((i * 67) % 500), 38 + (i % 4) * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    const bloomCols = isNight
      ? ['#5c7fa3', '#96819c', '#c9b497']
      : ['#6fa8e8', '#9cbcf2', '#ffb7c5', '#fff4cc', '#f7d688'];
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = bloomCols[i % bloomCols.length];
      ctx.beginPath();
      ctx.arc(36 + ((i * 97) % 440), 220 + ((i * 73) % 510), 16 + (i % 3) * 10, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isNight) {
      const sunGlow = ctx.createRadialGradient(380, 140, 10, 380, 140, 260);
      sunGlow.addColorStop(0, 'rgba(255, 248, 215, 0.82)');
      sunGlow.addColorStop(1, 'rgba(255, 248, 215, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, 512, 768);
    }
  } else if (season === 'summer') {
    const sky = ctx.createLinearGradient(0, 0, 0, 768);
    if (!isNight) {
      sky.addColorStop(0, '#9ad4eb');
      sky.addColorStop(0.5, '#e8f7d4');
      sky.addColorStop(1, '#8ec46a');
    } else {
      sky.addColorStop(0, '#101d30');
      sky.addColorStop(0.65, '#1b3042');
      sky.addColorStop(1, '#142921');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 768);

    // Dense sunlit emerald tree canopy (Photo 2!)
    const canopyCols = isNight
      ? ['#163326', '#1e4231', '#27523d']
      : ['#4b8f42', '#6db356', '#94cf69', '#bfe386', '#3a7535'];
    for (let i = 0; i < 75; i++) {
      ctx.fillStyle = canopyCols[i % canopyCols.length];
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.ellipse(
        (i * 71) % 512,
        60 + ((i * 83) % 660),
        46 + (i % 4) * 16,
        30 + (i % 3) * 14,
        (i % 5) * 0.4,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!isNight) {
      // Bright sunbeams filtering through summer leaves
      const rays = ctx.createRadialGradient(260, 180, 15, 260, 260, 320);
      rays.addColorStop(0, 'rgba(255, 255, 224, 0.78)');
      rays.addColorStop(1, 'rgba(255, 255, 224, 0)');
      ctx.fillStyle = rays;
      ctx.fillRect(0, 0, 512, 768);
    } else {
      // Twinkling summer fireflies outside window
      ctx.fillStyle = '#ffe999';
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        ctx.arc(40 + ((i * 83) % 430), 120 + ((i * 61) % 540), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (season === 'autumn') {
    const sky = ctx.createLinearGradient(0, 0, 0, 768);
    if (!isNight) {
      sky.addColorStop(0, '#f5d4a8');
      sky.addColorStop(0.55, '#fae7c8');
      sky.addColorStop(1, '#d9b584');
    } else {
      sky.addColorStop(0, '#131a29');
      sky.addColorStop(0.6, '#232c3d');
      sky.addColorStop(1, '#1e1918');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 768);

    // Tree trunks
    ctx.fillStyle = isNight ? '#211915' : '#6e4c36';
    [110, 385].forEach((tx) => {
      ctx.fillRect(tx - 16, 360, 32, 410);
    });

    // Golden & crimson maple forest canopy (Photo 3!)
    const mapleCols = isNight
      ? ['#3b2722', '#4f3126', '#2e221e']
      : ['#d9561e', '#e88b2c', '#f2ba49', '#b83c1c', '#e07228'];
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = mapleCols[i % mapleCols.length];
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc((i * 83) % 512, 110 + ((i * 59) % 440), 36 + (i % 4) * 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (isNight) {
      ctx.fillStyle = '#f5ebd6';
      ctx.beginPath();
      ctx.arc(270, 140, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Winter: Daytime snowy pine hills / Nighttime Starry Iceland Aurora Borealis! (Photo 4!)
    const sky = ctx.createLinearGradient(0, 0, 0, 768);
    if (!isNight) {
      sky.addColorStop(0, '#bfd4e8');
      sky.addColorStop(0.65, '#e8f1fa');
      sky.addColorStop(1, '#ffffff');
    } else {
      sky.addColorStop(0, '#091124');
      sky.addColorStop(0.55, '#132542');
      sky.addColorStop(1, '#1c2b3d');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 768);

    if (isNight) {
      // Luminous sweeping emerald & violet Aurora Borealis ribbons!
      const drawRibbon = (cx, colorTop, colorBot) => {
        const g = ctx.createLinearGradient(cx - 80, 60, cx + 60, 480);
        g.addColorStop(0, 'rgba(130, 80, 220, 0.0)');
        g.addColorStop(0.28, colorTop);
        g.addColorStop(0.65, colorBot);
        g.addColorStop(1, 'rgba(40, 220, 160, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - 90, 520);
        ctx.bezierCurveTo(cx - 140, 320, cx + 110, 220, cx + 30, 60);
        ctx.lineTo(cx + 120, 80);
        ctx.bezierCurveTo(cx + 170, 250, cx - 20, 360, cx + 40, 520);
        ctx.closePath();
        ctx.fill();
      };
      drawRibbon(190, 'rgba(138, 92, 246, 0.48)', 'rgba(52, 240, 168, 0.72)');
      drawRibbon(345, 'rgba(72, 224, 194, 0.45)', 'rgba(84, 255, 166, 0.65)');

      // Crisp stars
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 55; i++) {
        ctx.globalAlpha = 0.45 + (i % 4) * 0.16;
        ctx.beginPath();
        ctx.arc((i * 79) % 512, (i * 53) % 500, 1.4 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Snowy rolling hill at bottom of window
    ctx.fillStyle = isNight ? '#cad8eb' : '#f7faff';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(256, 510, 512, 575);
    ctx.lineTo(512, 768);
    ctx.lineTo(0, 768);
    ctx.closePath();
    ctx.fill();

    // Distant snow-dusted pines
    ctx.fillStyle = isNight ? '#1b3330' : '#4a6b5c';
    [70, 130, 405, 455].forEach((px, idx) => {
      const h = 110 + (idx % 2) * 35;
      ctx.beginPath();
      ctx.moveTo(px, 565 - h);
      ctx.lineTo(px - 36, 575);
      ctx.lineTo(px + 36, 575);
      ctx.closePath();
      ctx.fill();
    });
  }

  return toTexture(canvas);
}

export function createCurtainTexture(season = 'spring') {
  const { canvas, ctx } = makeCanvas(256, 512);
  if (season === 'spring') {
    ctx.fillStyle = '#fcf7ee';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = 'rgba(218, 200, 178, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 8; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
  } else if (season === 'summer') {
    // Airy sheer white gauze with subtle horizontal weave lines (Photo 2!)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = 'rgba(210, 235, 220, 0.35)';
    for (let y = 32; y < 512; y += 64) {
      ctx.fillRect(0, y, 256, 6);
    }
  } else if (season === 'autumn') {
    // Rich warm maple-orange botanical fabric (Photo 3!)
    const g = ctx.createLinearGradient(0, 0, 256, 512);
    g.addColorStop(0, '#e37b2c');
    g.addColorStop(0.5, '#d66524');
    g.addColorStop(1, '#c4541d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);
    // Soft golden-amber leaf print pattern
    ctx.fillStyle = 'rgba(255, 212, 128, 0.36)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(24 + ((i * 67) % 210), 28 + ((i * 53) % 460), 18, 10, i * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Winter: Plush heavy cream-wool & velvet weave with rich lace embroidery
    ctx.fillStyle = '#f5efe6';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = 'rgba(184, 158, 128, 0.28)';
    ctx.lineWidth = 3;
    for (let y = 20; y < 512; y += 32) {
      for (let x = 20; x < 256; x += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Thick festive crimson-gold trim along inner edge
    ctx.fillStyle = '#9e2626';
    ctx.fillRect(0, 0, 26, 512);
    ctx.fillStyle = '#e5bc65';
    ctx.fillRect(26, 0, 7, 512);
  }
  return toTexture(canvas);
}

export function createWinterVelvetCurtainTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  // Deep cozy burgundy-crimson heavy winter wool/velvet tartan drape!
  ctx.fillStyle = '#7c1f24';
  ctx.fillRect(0, 0, 256, 512);

  // Forest-green thick wool plaid bands
  ctx.fillStyle = 'rgba(24, 68, 44, 0.55)';
  for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 22, 512);
  for (let y = 0; y < 512; y += 64) ctx.fillRect(0, y, 256, 22);

  // Warm gold fine threads
  ctx.strokeStyle = 'rgba(235, 192, 105, 0.65)';
  ctx.lineWidth = 3;
  for (let x = 36; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 36; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  return toTexture(canvas);
}

export function createDappledSunlightTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Soft sunlit base glow
  const base = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
  base.addColorStop(0, 'rgba(255, 248, 205, 0.85)');
  base.addColorStop(0.65, 'rgba(255, 244, 190, 0.45)');
  base.addColorStop(1, 'rgba(255, 244, 190, 0)');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Carve organic tree-leaf shadows using destination-out (true dappled sunlight!)
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    const rad = 55 + (i % 5) * 34;
    const x = 256 + Math.cos(ang * 2.3) * rad;
    const y = 256 + Math.sin(ang * 1.9) * rad;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    ctx.beginPath();
    ctx.ellipse(x, y, 24 + (i % 3) * 10, 12 + (i % 2) * 7, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  return toTexture(canvas);
}

export function createMapleLeafTexture(colorA = '#d94b1e', colorB = '#f2a93b') {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(64, 66, 8, 64, 64, 56);
  grad.addColorStop(0, colorB);
  grad.addColorStop(1, colorA);
  ctx.fillStyle = grad;

  // Classic 5-pointed maple leaf silhouette!
  ctx.beginPath();
  ctx.moveTo(64, 108); // stem base
  ctx.lineTo(59, 84);
  ctx.lineTo(24, 92);
  ctx.lineTo(34, 72);
  ctx.lineTo(12, 56);
  ctx.lineTo(38, 48);
  ctx.lineTo(34, 28);
  ctx.lineTo(54, 42);
  ctx.lineTo(64, 12); // top tip
  ctx.lineTo(74, 42);
  ctx.lineTo(94, 28);
  ctx.lineTo(90, 48);
  ctx.lineTo(116, 56);
  ctx.lineTo(94, 72);
  ctx.lineTo(104, 92);
  ctx.lineTo(69, 84);
  ctx.closePath();
  ctx.fill();

  // Stem & delicate veins
  ctx.strokeStyle = 'rgba(90, 32, 12, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(64, 120);
  ctx.lineTo(64, 26);
  ctx.moveTo(64, 76);
  ctx.lineTo(24, 58);
  ctx.moveTo(64, 76);
  ctx.lineTo(104, 58);
  ctx.stroke();

  return toTexture(canvas);
}

export function createPetalTexture(colorA = '#ffb7c5', colorB = '#ffe6ec') {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createLinearGradient(64, 18, 64, 112);
  grad.addColorStop(0, colorB);
  grad.addColorStop(1, colorA);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(64, 112);
  ctx.bezierCurveTo(22, 82, 24, 26, 54, 22);
  ctx.lineTo(64, 34); // cherry blossom notch
  ctx.lineTo(74, 22);
  ctx.bezierCurveTo(104, 26, 106, 82, 64, 112);
  ctx.fill();
  return toTexture(canvas);
}

export function createGreenLeafTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createLinearGradient(20, 20, 108, 108);
  grad.addColorStop(0, '#96d468');
  grad.addColorStop(1, '#4b8c3f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(22, 104);
  ctx.quadraticCurveTo(24, 30, 106, 22);
  ctx.quadraticCurveTo(98, 104, 22, 104);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 255, 200, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(24, 102);
  ctx.lineTo(98, 28);
  ctx.stroke();
  return toTexture(canvas);
}

export function createSeasonArtPosterTexture(season = 'spring', variant = 0) {
  const { canvas, ctx } = makeCanvas(300, 400);
  // Gallery cream mat border
  ctx.fillStyle = '#f8f3ea';
  ctx.fillRect(0, 0, 300, 400);

  const ix = 22;
  const iy = 22;
  const iw = 256;
  const ih = 304;

  if (season === 'spring') {
    const g = ctx.createLinearGradient(ix, iy, ix, iy + ih);
    if (variant === 0) {
      g.addColorStop(0, '#c8dff0');
      g.addColorStop(0.55, '#d9ebd8');
      g.addColorStop(1, '#7ea892');
    } else {
      g.addColorStop(0, '#fce6ec');
      g.addColorStop(0.6, '#fff3de');
      g.addColorStop(1, '#c8dfb8');
    }
    ctx.fillStyle = g;
    ctx.fillRect(ix, iy, iw, ih);

    // Impressionist Monet water lilies / spring blooms
    const cols = variant === 0 ? ['#f7b7c6', '#fff2d6', '#88b378', '#9bc2e6'] : ['#ffb7c5', '#f7d58b', '#9bc48c', '#ffffff'];
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(ix + 20 + ((i * 59) % 216), iy + 60 + ((i * 47) % 220), 18, 9, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#5a5248';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(variant === 0 ? 'MONET GARDEN · 春日睡莲' : 'SPRING BLOOM · 繁花诗集', 150, 364);
  } else if (season === 'summer') {
    const g = ctx.createLinearGradient(ix, iy, ix, iy + ih);
    if (variant === 0) {
      g.addColorStop(0, '#4ca3d9');
      g.addColorStop(0.6, '#9ed8f0');
      g.addColorStop(1, '#3b82b5');
    } else {
      g.addColorStop(0, '#58b4e3');
      g.addColorStop(0.75, '#d4f0fa');
      g.addColorStop(1, '#7ab86c');
    }
    ctx.fillStyle = g;
    ctx.fillRect(ix, iy, iw, ih);

    // Puffy Ghibli-style summer clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    [
      [110, 130, 42],
      [154, 118, 52],
      [200, 136, 38],
      [148, 146, 46]
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
    if (variant === 0) {
      ctx.fillStyle = '#2d70a6';
      ctx.fillRect(ix, iy + 220, iw, 84);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(ix + 25 + i * 28, iy + 240 + (i % 3) * 18, 24, 3);
      }
    }
    ctx.fillStyle = '#485866';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(variant === 0 ? 'SUMMER SEA · 蔚蓝海岸' : 'CLOUD DRIFT · 夏日晴空', 150, 364);
  } else {
    // Autumn: Golden Ginkgo & Retro Film
    const g = ctx.createLinearGradient(ix, iy, ix, iy + ih);
    g.addColorStop(0, variant === 0 ? '#f2c88b' : '#c98856');
    g.addColorStop(0.6, '#e09b4e');
    g.addColorStop(1, '#6b3e24');
    ctx.fillStyle = g;
    ctx.fillRect(ix, iy, iw, ih);

    // Golden autumn tree silhouettes
    const cols = ['#e8a832', '#d95f1e', '#f5cb5c', '#a83c1c'];
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(ix + 18 + ((i * 63) % 220), iy + 36 + ((i * 49) % 210), 20 + (i % 3) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#574333';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(variant === 0 ? 'GOLDEN GINKGO · 秋日银杏' : 'AUTUMN FILM · 胶片散步', 150, 364);
  }

  return toTexture(canvas);
}

// Hand-illustrated 4-season derivative Polaroids & Postcards for the Left-Wall Couple Photo Wall!
export function createPhotoWallDerivativeTextures(season) {
  const buildPolaroid = (drawArt, caption, dateStr, paperBg = '#fcfaf5') => {
    const { canvas, ctx } = makeCanvas(340, 400);
    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, 340, 400);
    ctx.strokeStyle = 'rgba(120,98,78,0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 336, 396);

    // Photo window
    ctx.save();
    ctx.beginPath();
    ctx.rect(24, 24, 292, 286);
    ctx.clip();
    drawArt(ctx, 24, 24, 292, 286);
    ctx.restore();

    // Subtle inner border
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 292, 286);

    // Handwritten Polaroid footer
    ctx.fillStyle = '#4a3d33';
    ctx.font = '600 20px "Noto Serif SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption, 170, 352);
    ctx.fillStyle = '#998778';
    ctx.font = '500 14px Georgia, serif';
    ctx.fillText(dateStr, 170, 378);

    return {
      texture: toTexture(canvas),
      dataUrl: canvas.toDataURL('image/png'),
      caption,
      dateStr
    };
  };

  const buildPostcard = (drawScene, title, stampText, stampColor) => {
    const { canvas, ctx } = makeCanvas(400, 310);
    ctx.fillStyle = '#fbf6ec';
    ctx.fillRect(0, 0, 400, 310);
    ctx.strokeStyle = 'rgba(130,104,80,0.25)';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 394, 304);

    // Left scenic half
    ctx.save();
    ctx.beginPath();
    ctx.rect(18, 18, 224, 274);
    ctx.clip();
    drawScene(ctx, 18, 18, 224, 274);
    ctx.restore();

    // Right postcard lines & stamp
    ctx.fillStyle = stampColor;
    ctx.fillRect(322, 22, 56, 66);
    ctx.strokeStyle = '#fbf6ec';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(326, 26, 48, 58);
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stampText, 350, 62);

    // Postmark waves
    ctx.strokeStyle = 'rgba(110,90,74,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(308, 58, 20, 0, Math.PI * 2);
    ctx.stroke();

    // Address lines
    ctx.strokeStyle = 'rgba(130,110,92,0.35)';
    ctx.lineWidth = 2;
    [138, 176, 214, 252].forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(258, ly);
      ctx.lineTo(378, ly);
      ctx.stroke();
    });
    ctx.fillStyle = '#5a483a';
    ctx.font = '600 16px "Noto Serif SC", serif';
    ctx.textAlign = 'left';
    ctx.fillText('To: 秋芍药', 260, 130);
    ctx.font = '500 14px "Noto Serif SC", serif';
    ctx.fillText(title, 260, 168);
    ctx.fillStyle = '#9a8472';
    ctx.fillText('with love ♥', 260, 206);

    return {
      texture: toTexture(canvas),
      dataUrl: canvas.toDataURL('image/png'),
      caption: title,
      dateStr: 'POSTCARD'
    };
  };

  // Helper: cute anime couple back-view silhouette
  const drawCoupleSilhouette = (ctx, cx, baseY, coat1, coat2) => {
    // Girl (left)
    ctx.fillStyle = coat1;
    ctx.beginPath();
    ctx.moveTo(cx - 50, baseY);
    ctx.quadraticCurveTo(cx - 46, baseY - 68, cx - 26, baseY - 72);
    ctx.quadraticCurveTo(cx - 8, baseY - 68, cx - 4, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b2b26';
    ctx.beginPath();
    ctx.arc(cx - 26, baseY - 92, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 44, baseY - 92, 36, 32);

    // Boy (right)
    ctx.fillStyle = coat2;
    ctx.beginPath();
    ctx.moveTo(cx + 2, baseY);
    ctx.quadraticCurveTo(cx + 4, baseY - 82, cx + 28, baseY - 86);
    ctx.quadraticCurveTo(cx + 52, baseY - 82, cx + 56, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#262324';
    ctx.beginPath();
    ctx.arc(cx + 28, baseY - 106, 21, 0, Math.PI * 2);
    ctx.fill();

    // Small glowing heart between them
    ctx.fillStyle = 'rgba(255, 130, 155, 0.9)';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', cx + 2, baseY - 118);
  };

  if (season === 'spring') {
    const topLeft = buildPolaroid(
      (ctx, x, y, w, h) => {
        // Pink gingham picnic cloth
        ctx.fillStyle = '#fff2f4';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(247, 178, 194, 0.32)';
        for (let i = 0; i < w; i += 28) ctx.fillRect(x + i, y, 14, h);
        for (let j = 0; j < h; j += 28) ctx.fillRect(x, y + j, w, 14);

        // Cream plate + strawberry shortcake
        ctx.fillStyle = '#fffdf9';
        ctx.beginPath();
        ctx.ellipse(x + 120, y + 188, 74, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff5e6';
        ctx.beginPath();
        ctx.moveTo(x + 82, y + 188);
        ctx.lineTo(x + 158, y + 188);
        ctx.lineTo(x + 158, y + 140);
        ctx.lineTo(x + 82, y + 154);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e84a5f';
        ctx.fillRect(x + 82, y + 166, 76, 8);
        ctx.beginPath();
        ctx.arc(x + 120, y + 136, 13, 0, Math.PI * 2);
        ctx.fill();

        // Sakura iced latte glass
        ctx.fillStyle = 'rgba(255, 198, 212, 0.85)';
        ctx.fillRect(x + 206, y + 96, 54, 108);
        ctx.fillStyle = '#fff8fa';
        ctx.fillRect(x + 206, y + 96, 54, 24);
        ctx.strokeStyle = '#d96b85';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 236, y + 70);
        ctx.lineTo(x + 228, y + 188);
        ctx.stroke();
      },
      '春日野餐 · 草莓蛋糕',
      'SPRING · 04.12'
    );

    const bottomLeft = buildPolaroid(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#9bd4f5');
        g.addColorStop(0.55, '#fce4ec');
        g.addColorStop(1, '#a8d59a');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        // Flower meadow dots
        const cols = ['#ffb7c5', '#fff0f5', '#ffe08a', '#f48fb1'];
        for (let i = 0; i < 48; i++) {
          ctx.fillStyle = cols[i % cols.length];
          ctx.beginPath();
          ctx.arc(x + ((i * 37) % w), y + 170 + ((i * 23) % 110), 7 + (i % 4) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCoupleSilhouette(ctx, x + w / 2, y + h, '#f6b8c6', '#f7f9fc');
      },
      '花海牵手散步',
      'WALK WITH YOU'
    );

    const topRight = buildPostcard(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#78bce8');
        g.addColorStop(0.55, '#d6eefc');
        g.addColorStop(0.72, '#5ba4cf');
        g.addColorStop(1, '#d8c5a8');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        // Distant Cangshan mountain
        ctx.fillStyle = '#7b9ec2';
        ctx.beginPath();
        ctx.moveTo(x, y + 150);
        ctx.lineTo(x + 70, y + 95);
        ctx.lineTo(x + 155, y + 120);
        ctx.lineTo(x + w, y + 88);
        ctx.lineTo(x + w, y + 165);
        ctx.lineTo(x, y + 165);
        ctx.fill();
        // Sakura branch
        ctx.fillStyle = '#ffb7c5';
        for (let i = 0; i < 14; i++) {
          ctx.beginPath();
          ctx.arc(x + 20 + i * 14, y + 26 + Math.sin(i) * 16, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      '大理春信',
      '🌸',
      '#f29cb0'
    );

    const bottomRight = buildPolaroid(
      (ctx, x, y, w, h) => {
        ctx.fillStyle = '#fdf8f2';
        ctx.fillRect(x, y, w, h);
        // Botanical pressed sakura & daisy
        ctx.strokeStyle = '#6f9663';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 146, y + 250);
        ctx.quadraticCurveTo(x + 130, y + 150, x + 158, y + 72);
        ctx.stroke();
        [
          [156, 86, '#ffb7c5'],
          [116, 134, '#ffd3df'],
          [184, 158, '#fff2b2']
        ].forEach(([fx, fy, fc]) => {
          ctx.fillStyle = fc;
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(x + fx + Math.cos(a) * 16, y + fy + Math.sin(a) * 16, 12, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#f6c85f';
          ctx.beginPath();
          ctx.arc(x + fx, y + fy, 8, 0, Math.PI * 2);
          ctx.fill();
        });
      },
      '春日干花标本',
      'BLOOM · SPRING'
    );
    return { topLeft, bottomLeft, topRight, bottomRight };
  }

  if (season === 'summer') {
    const topLeft = buildPolaroid(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#c8f0fa');
        g.addColorStop(1, '#f7e6c4');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        // Sparkling blue soda glass
        ctx.fillStyle = '#4fc3e8';
        ctx.fillRect(x + 64, y + 86, 68, 132);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        [0, 1, 2].forEach((i) => ctx.fillRect(x + 76 + i * 16, y + 104 + (i % 2) * 18, 16, 16));
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(x + 126, y + 88, 16, 0, Math.PI * 2);
        ctx.fill();
        // Chilled watermelon slice
        ctx.fillStyle = '#389e5a';
        ctx.beginPath();
        ctx.arc(x + 210, y + 190, 56, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#f25260';
        ctx.beginPath();
        ctx.arc(x + 210, y + 190, 46, 0, Math.PI);
        ctx.fill();
      },
      '海盐汽水与冰西瓜',
      'SUMMER · 07.18'
    );

    const bottomLeft = buildPolaroid(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#5ea8e6');
        g.addColorStop(0.45, '#f7b29c');
        g.addColorStop(0.62, '#3a9ec4');
        g.addColorStop(1, '#e6c59c');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#fff3b8';
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 150, 32, 0, Math.PI * 2);
        ctx.fill();
        drawCoupleSilhouette(ctx, x + w / 2, y + h, '#ffffff', '#edf6fa');
      },
      '橘子海日落背影',
      'SEA SUNSET'
    );

    const topRight = buildPostcard(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#3694e0');
        g.addColorStop(0.5, '#9edcf5');
        g.addColorStop(0.55, '#2596b8');
        g.addColorStop(0.82, '#88dce0');
        g.addColorStop(1, '#ebd4ad');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x + 70, y + 70, 28, 0, Math.PI * 2);
        ctx.arc(x + 102, y + 64, 34, 0, Math.PI * 2);
        ctx.arc(x + 134, y + 74, 24, 0, Math.PI * 2);
        ctx.fill();
      },
      '仲夏海风',
      '🐚',
      '#4ca6c4'
    );

    const bottomRight = buildPolaroid(
      (ctx, x, y, w, h) => {
        ctx.fillStyle = '#eef8fa';
        ctx.fillRect(x, y, w, h);
        // Retro coastal ferry ticket
        ctx.fillStyle = '#4ca8c4';
        ctx.fillRect(x + 28, y + 72, 236, 144);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(x + 38, y + 82, 216, 124);
        ctx.setLineDash([]);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('SUMMER FERRY', x + 146, y + 132);
        ctx.font = '15px sans-serif';
        ctx.fillText('ISLAND · TICKET NO.07', x + 146, y + 166);
      },
      '海岛渡轮票根',
      'BEACH FERRY'
    );
    return { topLeft, bottomLeft, topRight, bottomRight };
  }

  if (season === 'autumn') {
    const topLeft = buildPolaroid(
      (ctx, x, y, w, h) => {
        ctx.fillStyle = '#efe0c8';
        ctx.fillRect(x, y, w, h);
        // Two caramel latte mugs
        [
          [x + 98, '#d98a4e'],
          [x + 196, '#8f5232']
        ].forEach(([cx, col]) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx, y + 158, 44, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#b56e3b';
          ctx.beginPath();
          ctx.arc(cx, y + 158, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff4e6';
          ctx.beginPath();
          ctx.arc(cx, y + 158, 12, 0, Math.PI * 2);
          ctx.fill();
        });
      },
      '双杯热焦糖拿铁',
      'AUTUMN · 10.22'
    );

    const bottomLeft = buildPolaroid(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#e8a052');
        g.addColorStop(0.55, '#f5c77e');
        g.addColorStop(1, '#8c4a27');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        const cols = ['#c94228', '#e68a2e', '#f2bd49'];
        for (let i = 0; i < 36; i++) {
          ctx.fillStyle = cols[i % 3];
          ctx.beginPath();
          ctx.arc(x + ((i * 41) % w), y + ((i * 29) % 160), 14 + (i % 3) * 6, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCoupleSilhouette(ctx, x + w / 2, y + h, '#d4a373', '#4a3224');
      },
      '金秋枫林漫步',
      'MAPLE WALK'
    );

    const topRight = buildPostcard(
      (ctx, x, y, w, h) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#e39a4b');
        g.addColorStop(0.55, '#f2ca7e');
        g.addColorStop(1, '#b8682e');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        // Winding blue river through golden meadow
        ctx.strokeStyle = '#3a6e94';
        ctx.lineWidth = 28;
        ctx.beginPath();
        ctx.moveTo(x + 30, y + 270);
        ctx.bezierCurveTo(x + 170, y + 200, x + 50, y + 120, x + 190, y + 60);
        ctx.stroke();
      },
      '大兴安岭秋信',
      '🍁',
      '#c45d2c'
    );

    const bottomRight = buildPolaroid(
      (ctx, x, y, w, h) => {
        ctx.fillStyle = '#f8efe2';
        ctx.fillRect(x, y, w, h);
        // Pressed golden ginkgo & crimson maple leaf
        ctx.fillStyle = '#e8a832';
        ctx.beginPath();
        ctx.moveTo(x + 116, y + 200);
        ctx.arc(x + 116, y + 148, 48, Math.PI * 1.15, Math.PI * 1.85);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#c43e25';
        ctx.beginPath();
        ctx.arc(x + 188, y + 130, 32, 0, Math.PI * 2);
        ctx.fill();
      },
      '银杏红枫标本卡',
      'AUTUMN LEAF'
    );
    return { topLeft, bottomLeft, topRight, bottomRight };
  }

  // Winter: Cozy Christmas & Hogwarts Photo Wall derivatives!
  const topLeft = buildPolaroid(
    (ctx, x, y, w, h) => {
      ctx.fillStyle = '#1b243b';
      ctx.fillRect(x, y, w, h);
      // Warm fairy bokeh
      ctx.fillStyle = 'rgba(255, 214, 128, 0.35)';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(x + 24 + ((i * 53) % 240), y + 24 + ((i * 37) % 100), 12, 0, Math.PI * 2);
        ctx.fill();
      }
      // Two red Christmas hot cocoa mugs with marshmallows
      [x + 100, x + 194].forEach((cx) => {
        ctx.fillStyle = '#b52b2b';
        ctx.fillRect(cx - 32, y + 150, 64, 72);
        ctx.fillStyle = '#5c3322';
        ctx.fillRect(cx - 28, y + 146, 56, 12);
        ctx.fillStyle = '#fff9f2';
        ctx.beginPath();
        ctx.arc(cx - 10, y + 144, 8, 0, Math.PI * 2);
        ctx.arc(cx + 8, y + 142, 8, 0, Math.PI * 2);
        ctx.fill();
      });
    },
    '圣诞夜棉花糖热可可',
    'WINTER · 12.24'
  );

  const bottomLeft = buildPolaroid(
    (ctx, x, y, w, h) => {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, '#101a38');
      g.addColorStop(0.55, '#2b3d6b');
      g.addColorStop(1, '#cfd9e8');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      // Snowflakes
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 28; i++) {
        ctx.beginPath();
        ctx.arc(x + ((i * 47) % w), y + ((i * 31) % 200), 3, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCoupleSilhouette(ctx, x + w / 2, y + h, '#242228', '#1c1b22');
      // Red scarves
      ctx.fillStyle = '#b52b2b';
      ctx.fillRect(x + w / 2 - 42, y + h - 76, 32, 10);
      ctx.fillRect(x + w / 2 + 12, y + h - 88, 32, 10);
    },
    '霍格沃茨雪夜同行',
    'SNOWY NIGHT'
  );

  const topRight = buildPostcard(
    (ctx, x, y, w, h) => {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, '#0d1930');
      g.addColorStop(0.45, '#1e5b52');
      g.addColorStop(0.75, '#1b2c4a');
      g.addColorStop(1, '#dde6f0');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      // Red-roof Iceland church silhouette
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 86, y + 165, 56, 46);
      ctx.fillStyle = '#b82e2e';
      ctx.beginPath();
      ctx.moveTo(x + 80, y + 166);
      ctx.lineTo(x + 114, y + 132);
      ctx.lineTo(x + 148, y + 166);
      ctx.fill();
    },
    '冰岛极光冬信',
    '🦉',
    '#8c2626'
  );

  const bottomRight = buildPolaroid(
    (ctx, x, y, w, h) => {
      ctx.fillStyle = '#1b1d28';
      ctx.fillRect(x, y, w, h);
      // Hogwarts Express 9 3/4 golden ticket
      ctx.fillStyle = '#d9b15f';
      ctx.fillRect(x + 22, y + 72, 248, 142);
      ctx.strokeStyle = '#6b2220';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 32, y + 82, 228, 122);
      ctx.fillStyle = '#6b2220';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOGWARTS EXPRESS', x + 146, y + 126);
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('PLATFORM 9¾', x + 146, y + 166);
    },
    '霍格沃茨特快车票',
    'PLATFORM 9¾'
  );
  return { topLeft, bottomLeft, topRight, bottomRight };
}
