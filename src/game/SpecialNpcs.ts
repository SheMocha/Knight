import * as THREE from 'three';
import { SpecialNpcKind } from './types';

const INK = '#0a0910';

export interface SpecialNpcSpec {
  kind: SpecialNpcKind;
  label: string;
  forbidden: boolean;
  failTitle?: string;
  failReason?: string;
  width: number;
  height: number;
  speedMult: number;
  bonusGold: number;
  bonusPoints: number;
  badgeText: string;
  badgeColor: string;
}

const NPC_SPECS: Record<SpecialNpcKind, SpecialNpcSpec> = {
  princess: {
    kind: 'princess',
    label: 'Prenses',
    forbidden: true,
    failTitle: 'PRENSESİ ÖLDÜRDÜN!',
    failReason: 'Kraliyet Prensesine saldırdığın için bölüm hemen sona erdi.',
    width: 1.55,
    height: 2.35,
    speedMult: 0.88,
    bonusGold: 0,
    bonusPoints: 0,
    badgeText: 'DOKUNMA!',
    badgeColor: '#ef4444',
  },
  king: {
    kind: 'king',
    label: 'Kral',
    forbidden: true,
    failTitle: 'KRALA SALDIRDIN!',
    failReason: 'Krallığın hükümdarına vurduğun için bölüm anında başarısız oldu.',
    width: 1.7,
    height: 2.55,
    speedMult: 0.84,
    bonusGold: 0,
    bonusPoints: 0,
    badgeText: 'KRAL! VURMA',
    badgeColor: '#dc2626',
  },
  priest: {
    kind: 'priest',
    label: 'Rahip',
    forbidden: true,
    failTitle: 'KUTSAL GÖREVİ İHLAL ETTİN!',
    failReason: 'Masum rahibe saldırdığın için sefer anında iptal edildi.',
    width: 1.55,
    height: 2.4,
    speedMult: 0.9,
    bonusGold: 0,
    bonusPoints: 0,
    badgeText: 'DOKUNMA!',
    badgeColor: '#ef4444',
  },
  child: {
    kind: 'child',
    label: 'Köylü Çocuk',
    forbidden: true,
    failTitle: 'MASUM BİRİNE VURDUN!',
    failReason: 'Köylü çocuğa vurduğun için bölüm hemen sonlandırıldı.',
    width: 1.35,
    height: 1.85,
    speedMult: 1.05,
    bonusGold: 0,
    bonusPoints: 0,
    badgeText: 'MASUM! VURMA',
    badgeColor: '#ef4444',
  },
  gold_merchant: {
    kind: 'gold_merchant',
    label: 'Altın Tüccarı',
    forbidden: false,
    width: 1.75,
    height: 2.35,
    speedMult: 1.15,
    bonusGold: 85,
    bonusPoints: 185,
    badgeText: 'ALTIN +',
    badgeColor: '#facc15',
  },
  chicken: {
    kind: 'chicken',
    label: 'Tavuk',
    forbidden: false,
    width: 1.25,
    height: 1.25,
    speedMult: 1.32,
    bonusGold: 18,
    bonusPoints: 120,
    badgeText: 'Gıdak!',
    badgeColor: '#fb923c',
  },
  traveler: {
    kind: 'traveler',
    label: 'Gezgin',
    forbidden: false,
    width: 1.6,
    height: 2.35,
    speedMult: 1.02,
    bonusGold: 48,
    bonusPoints: 155,
    badgeText: 'SÜRPRİZ?',
    badgeColor: '#38bdf8',
  },
};

export function getSpecialNpcSpec(kind: SpecialNpcKind): SpecialNpcSpec {
  return NPC_SPECS[kind];
}

const npcTexCache = new Map<string, THREE.CanvasTexture>();
const npcBadgeTexCache = new Map<string, THREE.CanvasTexture>();
const npcBadgeMatCache = new Map<string, THREE.MeshBasicMaterial>();
let sharedBadgeGeo: THREE.PlaneGeometry | null = null;

const BADGE_CANVAS_W = 512;
const BADGE_CANVAS_H = 128;
const BADGE_PLANE_W = 2.88;
const BADGE_PLANE_H = 0.72;

// Karakter dokusundaki (256x320) baş/taç/şapka üst piksel Y noktası — rozet tam üstüne hizalanır
const HEAD_TOP_CANVAS_Y: Record<SpecialNpcKind, number> = {
  princess: 34,
  king: 34,
  priest: 28,
  child: 86,
  gold_merchant: 46,
  chicken: 145,
  traveler: 30,
};

function makeNpcBadgeTex(kind: SpecialNpcKind): THREE.CanvasTexture {
  const key = `npc_badge_${kind}`;
  const cached = npcBadgeTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = BADGE_CANVAS_W;
  canvas.height = BADGE_CANVAS_H;
  const ctx = canvas.getContext('2d')!;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const spec = NPC_SPECS[kind];
  const cx = BADGE_CANVAS_W / 2;
  const cy = BADGE_CANVAS_H / 2;

  // Okunaklı ve taşmayan dinamik yazı boyutu
  const maxTextWidth = BADGE_CANVAS_W - 84;
  let fontSize = 54;
  ctx.font = `900 ${fontSize}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  let measuredWidth = ctx.measureText(spec.badgeText).width;
  if (measuredWidth > maxTextWidth) {
    fontSize = Math.max(40, Math.floor(fontSize * (maxTextWidth / measuredWidth)));
    ctx.font = `900 ${fontSize}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    measuredWidth = ctx.measureText(spec.badgeText).width;
  }

  const pillW = Math.min(BADGE_CANVAS_W - 20, Math.max(256, Math.ceil(measuredWidth + 76)));
  const pillH = 92;
  const pillX = cx - pillW / 2;
  const pillY = cy - pillH / 2;
  const pillRadius = pillH / 2;

  // Arka plandan net ayrışma için yumuşak koyu gölge + dolgun rozet gövdesi
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = spec.forbidden ? 'rgba(127, 29, 29, 0.96)' : 'rgba(15, 23, 42, 0.95)';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillRadius);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = spec.badgeColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillRadius);
  ctx.stroke();

  // Kalın dış kontur + yüksek kontrastlı dolgu ile mobilde net okunurluk
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#09090b';
  ctx.strokeText(spec.badgeText, cx, cy + 2);
  ctx.fillStyle = spec.forbidden ? '#ffffff' : spec.badgeColor;
  ctx.fillText(spec.badgeText, cx, cy + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  npcBadgeTexCache.set(key, tex);
  return tex;
}

function getNpcBadgeMaterial(kind: SpecialNpcKind): THREE.MeshBasicMaterial {
  const cached = npcBadgeMatCache.get(kind);
  if (cached) return cached;
  const mat = new THREE.MeshBasicMaterial({
    map: makeNpcBadgeTex(kind),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  npcBadgeMatCache.set(kind, mat);
  return mat;
}

function getSharedBadgeGeo(): THREE.PlaneGeometry {
  if (!sharedBadgeGeo) {
    sharedBadgeGeo = new THREE.PlaneGeometry(BADGE_PLANE_W, BADGE_PLANE_H);
  }
  return sharedBadgeGeo;
}

function makeNpcTex(kind: SpecialNpcKind): THREE.CanvasTexture {
  const key = `npc_${kind}`;
  const cached = npcTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const cx = 128;

  // Zemin gölgesi
  ctx.fillStyle = 'rgba(8, 7, 12, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, 302, 54, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;

  if (kind === 'chicken') {
    // Komik tombul çizgi film tavuğu
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(116, 260);
    ctx.lineTo(112, 294);
    ctx.moveTo(142, 260);
    ctx.lineTo(146, 294);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(134, 230, 52, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Kanat
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.ellipse(144, 232, 26, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Baş + kırmızı ibik + sarı gaga (sola bakar)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(92, 186, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(88, 156, 11, 0, Math.PI * 2);
    ctx.arc(102, 158, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(68, 184);
    ctx.lineTo(44, 194);
    ctx.lineTo(68, 200);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0a0910';
    ctx.beginPath();
    ctx.arc(84, 182, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // İnsansı karakterler için ortak stilize gövde + benzersiz kraliyet / meslek kıyafetleri
    const isChild = kind === 'child';
    const topY = isChild ? 124 : 84;
    const headR = isChild ? 26 : 30;
    const bodyTop = topY + headR + 6;
    const bodyH = 296 - bodyTop;

    // Pelerin / elbise / cübbe
    if (kind === 'princess') {
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(cx - 24, bodyTop);
      ctx.lineTo(cx + 24, bodyTop);
      ctx.lineTo(cx + 68, 294);
      ctx.lineTo(cx - 68, 294);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.moveTo(cx, bodyTop + 10);
      ctx.lineTo(cx + 26, 294);
      ctx.lineTo(cx - 26, 294);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'king') {
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(cx - 42, bodyTop);
      ctx.lineTo(cx + 42, bodyTop);
      ctx.lineTo(cx + 70, 294);
      ctx.lineTo(cx - 70, 294);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - 48, bodyTop, 96, 24);
      ctx.strokeRect(cx - 48, bodyTop, 96, 24);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 10, bodyTop + 24, 20, bodyH - 24);
    } else if (kind === 'priest') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(cx - 34, bodyTop);
      ctx.lineTo(cx + 34, bodyTop);
      ctx.lineTo(cx + 52, 294);
      ctx.lineTo(cx - 52, 294);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 9, bodyTop + 24, 18, 72);
      ctx.fillRect(cx - 26, bodyTop + 42, 52, 16);
    } else if (kind === 'child') {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(cx - 32, bodyTop, 64, bodyH - 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 26, 266, 18, 28);
      ctx.fillRect(cx + 8, 266, 18, 28);
    } else if (kind === 'gold_merchant') {
      // Sırtında taşan dev altın çuvalı!
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.ellipse(cx + 42, bodyTop + 48, 42, 54, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx + 34, bodyTop + 8, 16, 0, Math.PI * 2);
      ctx.arc(cx + 54, bodyTop + 14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.roundRect(cx - 42, bodyTop, 74, bodyH - 12, 16);
      ctx.fill();
      ctx.stroke();
    } else {
      // Gezgin (mavi-kahverengi pelerin + değnek)
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.moveTo(cx - 34, bodyTop);
      ctx.lineTo(cx + 36, bodyTop);
      ctx.lineTo(cx + 56, 294);
      ctx.lineTo(cx - 46, 294);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx - 56, 118);
      ctx.lineTo(cx - 64, 294);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
    }

    // Baş
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(cx, topY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gözler
    ctx.fillStyle = '#0a0910';
    ctx.beginPath();
    ctx.arc(cx - 11, topY - 2, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 4, topY - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Başlık / taç / şapka
    if (kind === 'princess' || kind === 'king') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(cx - 26, topY - headR + 6);
      ctx.lineTo(cx - 20, topY - headR - 20);
      ctx.lineTo(cx, topY - headR - 4);
      ctx.lineTo(cx + 20, topY - headR - 20);
      ctx.lineTo(cx + 26, topY - headR + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (kind === 'king') {
        // Kral sakalı
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(cx - 2, topY + 22, 18, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    } else if (kind === 'priest') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(cx - 24, topY - headR + 8);
      ctx.lineTo(cx, topY - headR - 26);
      ctx.lineTo(cx + 24, topY - headR + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'gold_merchant') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(cx, topY - headR + 4, 38, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'traveler') {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(cx - 38, topY - headR + 8);
      ctx.lineTo(cx + 8, topY - headR - 24);
      ctx.lineTo(cx + 38, topY - headR + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'child') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, topY - 12, headR, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  npcTexCache.set(key, tex);
  return tex;
}

export function createSpecialNpcMesh(kind: SpecialNpcKind): THREE.Group {
  const spec = NPC_SPECS[kind];
  const tex = makeNpcTex(kind);
  const group = new THREE.Group();
  const planeH = spec.height * 1.25;
  const planeW = planeH * (256 / 320);
  const geo = new THREE.PlaneGeometry(planeW, planeH);
  geo.translate(0, planeH * 0.48, 0);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const bodyMesh = new THREE.Mesh(geo, mat);
  group.add(bodyMesh);

  // Üstte yüksek çözünürlüklü, tüm NPC'lerde eşit ve net okunabilir ayrı yazı rozeti
  const headTopWorldY = planeH * (0.98 - HEAD_TOP_CANVAS_Y[kind] / 320);
  const badgeMesh = new THREE.Mesh(getSharedBadgeGeo(), getNpcBadgeMaterial(kind));
  badgeMesh.position.set(0, headTopWorldY + BADGE_PLANE_H * 0.62, 0.08);
  badgeMesh.renderOrder = 10;
  badgeMesh.name = 'npcBadge';
  group.add(badgeMesh);

  // Zemin aura halkası: Yasaklı NPC'ler kırmızı, Bonus NPC'ler altın-mavi parlar
  const ringGeo = new THREE.RingGeometry(0.62, 0.85, 22);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: spec.forbidden ? 0xef4444 : 0xfacc15,
    transparent: true,
    opacity: spec.forbidden ? 0.72 : 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = 0.05;
  ring.name = 'npcAura';
  group.add(ring);

  return group;
}

export function disposeSpecialNpcCache(): void {
  npcTexCache.forEach((tex) => tex.dispose());
  npcTexCache.clear();
  npcBadgeTexCache.forEach((tex) => tex.dispose());
  npcBadgeTexCache.clear();
  npcBadgeMatCache.forEach((mat) => mat.dispose());
  npcBadgeMatCache.clear();
  if (sharedBadgeGeo) {
    sharedBadgeGeo.dispose();
    sharedBadgeGeo = null;
  }
}
