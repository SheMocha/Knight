import { GraphicsQualityMode, ResolvedGraphicsTier } from './types';

export interface GraphicsProfile {
  tier: ResolvedGraphicsTier;
  label: string;
  description: string;
  pixelRatioCap: number;
  antialias: boolean;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  useEnvMap: boolean;
  toneMapping: 'aces' | 'none';
  maxAnisotropy: number;
  textureScale: number;
  enableAtmosphereLayers: boolean;
  ambientMoteRatio: number;
  particleScale: number;
  debrisScale: number;
  maxCoinsPerBurst: number;
  hudEmitInterval: number;
  screenFxScale: number;
}

export interface DeviceHardwareInfo {
  detectedTier: ResolvedGraphicsTier;
  isMobile: boolean;
  isSoftwareGl: boolean;
  ramGb: number | null;
  cpuCores: number | null;
  gpuRenderer: string | null;
  summaryText: string;
}

export const GRAPHICS_PROFILES: Record<ResolvedGraphicsTier, GraphicsProfile> = {
  low: {
    tier: 'low',
    label: 'Düşük',
    description: 'Eski / düşük RAM telefonlar için maksimum akıcılık ve yüksek FPS',
    pixelRatioCap: 0.9,
    antialias: false,
    shadowsEnabled: false,
    shadowMapSize: 0,
    useEnvMap: false,
    toneMapping: 'none',
    maxAnisotropy: 1,
    textureScale: 0.5,
    enableAtmosphereLayers: false,
    ambientMoteRatio: 0,
    particleScale: 0.4,
    debrisScale: 0.4,
    maxCoinsPerBurst: 6,
    hudEmitInterval: 0.095,
    screenFxScale: 0.38,
  },
  medium: {
    tier: 'medium',
    label: 'Orta',
    description: 'Dengeli görsel kalite, hafif gölgeler ve stabil performans',
    pixelRatioCap: 1.35,
    antialias: false,
    shadowsEnabled: true,
    shadowMapSize: 512,
    useEnvMap: true,
    toneMapping: 'aces',
    maxAnisotropy: 2,
    textureScale: 0.75,
    enableAtmosphereLayers: true,
    ambientMoteRatio: 0.5,
    particleScale: 0.7,
    debrisScale: 0.7,
    maxCoinsPerBurst: 10,
    hudEmitInterval: 0.06,
    screenFxScale: 0.68,
  },
  high: {
    tier: 'high',
    label: 'Yüksek',
    description: 'Tam çözünürlük, yumuşak gölgeler, tüm atmosfer ve ışık efektleri',
    pixelRatioCap: 2.0,
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    useEnvMap: true,
    toneMapping: 'aces',
    maxAnisotropy: 8,
    textureScale: 1.0,
    enableAtmosphereLayers: true,
    ambientMoteRatio: 1.0,
    particleScale: 1.0,
    debrisScale: 1.0,
    maxCoinsPerBurst: 15,
    hudEmitInterval: 0.045,
    screenFxScale: 1.0,
  },
};

export const VALID_GRAPHICS_MODES: readonly GraphicsQualityMode[] = [
  'auto',
  'low',
  'medium',
  'high',
];

export function sanitizeGraphicsQuality(raw: unknown): GraphicsQualityMode {
  if (raw === 'low' || raw === 'medium' || raw === 'high' || raw === 'auto') {
    return raw;
  }
  return 'auto';
}

const SOFTWARE_GL_REGEX = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i;

// Giriş seviyesi / düşük bant genişlikli mobil GPU'lar (örn. Redmi 9T: Adreno 610)
const LOW_END_MOBILE_GPU_REGEX =
  /Adreno\s*\(TM\)\s*(?:3\d\d|4\d\d|5\d\d|605|610|612|616|618|619)\b|Mali-(?:4\d\d|T\d\d\d|G31|G51|G52|G57|G68|G71|G72|G76)\b|PowerVR\s*(?:GE8\d\d\d|Rogue)|IMG\s*BXM/i;

// Orta segment mobil GPU'lar
const MID_TIER_MOBILE_GPU_REGEX =
  /Adreno\s*\(TM\)\s*(?:620|630|640|642|650|660|710|720|725)\b|Mali-(?:G77|G78|G610|G615)\b/i;

// Üst segment mobil & masaüstü GPU'lar (örn. Poco X7 Pro: Mali-G720, Adreno 730+/8xx)
const HIGH_END_GPU_REGEX =
  /Adreno\s*\(TM\)\s*(?:730|735|740|750|8\d\d)\b|Mali-(?:G710|G715|G720)\b|Immortalis|Apple\s*GPU|NVIDIA|GeForce|RTX|GTX|Radeon|AMD|Intel.*(?:Arc|Iris)/i;

export function classifyHardwareTier(input: {
  gpuRenderer: string | null;
  ramGb: number | null;
  cpuCores: number | null;
  isMobile: boolean;
  isSoftwareGl: boolean;
}): ResolvedGraphicsTier {
  const { gpuRenderer, ramGb, cpuCores, isMobile, isSoftwareGl } = input;

  if (isSoftwareGl) return 'low';

  const gpu = gpuRenderer || '';
  if (LOW_END_MOBILE_GPU_REGEX.test(gpu)) {
    return 'low';
  }

  // Mobil cihazlarda <= 4 GB RAM (örn. Redmi 9T 4GB) doğrudan Düşük profile alınır
  if (isMobile && ramGb !== null && ramGb <= 4) {
    return 'low';
  }

  if (cpuCores !== null && cpuCores <= 4) {
    return isMobile ? 'low' : 'medium';
  }

  if (MID_TIER_MOBILE_GPU_REGEX.test(gpu)) {
    return ramGb !== null && ramGb <= 4 ? 'low' : 'medium';
  }

  if (HIGH_END_GPU_REGEX.test(gpu)) {
    if (isMobile && ramGb !== null && ramGb <= 6) {
      return 'medium';
    }
    return 'high';
  }

  // GPU string'i gizli/genel ise (bazı Android WebView sürümlerinde) RAM ve mobil bilgisine göre güvenli seçim
  if (isMobile) {
    if (ramGb !== null) {
      if (ramGb <= 4) return 'low';
      if (ramGb <= 6) return 'medium';
      return 'high';
    }
    return 'medium';
  }

  return 'high';
}

function probeGpuRendererString(): { gpuRenderer: string | null; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { gpuRenderer: null, isSoftwareGl: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { gpuRenderer: null, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const raw = String(gl.getParameter(param) || '').trim();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = SOFTWARE_GL_REGEX.test(raw);
    return { gpuRenderer: raw || null, isSoftwareGl };
  } catch {
    return { gpuRenderer: null, isSoftwareGl: false };
  }
}

let cachedHardwareInfo: DeviceHardwareInfo | null = null;

export function detectDeviceHardware(): DeviceHardwareInfo {
  if (cachedHardwareInfo) return cachedHardwareInfo;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const navAny = (typeof navigator !== 'undefined' ? navigator : {}) as {
    deviceMemory?: number;
    hardwareConcurrency?: number;
  };
  const ramGb =
    typeof navAny.deviceMemory === 'number' && Number.isFinite(navAny.deviceMemory) && navAny.deviceMemory > 0
      ? navAny.deviceMemory
      : null;
  const cpuCores =
    typeof navAny.hardwareConcurrency === 'number' &&
    Number.isFinite(navAny.hardwareConcurrency) &&
    navAny.hardwareConcurrency > 0
      ? navAny.hardwareConcurrency
      : null;

  const { gpuRenderer, isSoftwareGl } = probeGpuRendererString();

  const detectedTier = classifyHardwareTier({
    gpuRenderer,
    ramGb,
    cpuCores,
    isMobile,
    isSoftwareGl,
  });

  const parts: string[] = [];
  if (ramGb !== null) parts.push(`${ramGb} GB RAM`);
  if (gpuRenderer) {
    // ANGLE (Qualcomm, Adreno (TM) 610, OpenGL ES 3.2) -> kısa ve okunur GPU adı
    const angleMatch = gpuRenderer.match(/ANGLE\s*\([^,]+,\s*([^,)]+)/i);
    const shortGpu = (angleMatch ? angleMatch[1] : gpuRenderer).trim().slice(0, 28);
    if (shortGpu) parts.push(shortGpu);
  }
  if (parts.length === 0 && cpuCores !== null) {
    parts.push(`${cpuCores} Çekirdek`);
  }

  cachedHardwareInfo = {
    detectedTier,
    isMobile,
    isSoftwareGl,
    ramGb,
    cpuCores,
    gpuRenderer,
    summaryText: parts.join(' · ') || (isMobile ? 'Mobil Cihaz' : 'Masaüstü'),
  };
  return cachedHardwareInfo;
}

export function resolveGraphicsTier(
  mode: GraphicsQualityMode,
  hardware: DeviceHardwareInfo = detectDeviceHardware(),
  autoOverrideTier?: ResolvedGraphicsTier | null,
): ResolvedGraphicsTier {
  if (mode !== 'auto') {
    return mode;
  }
  if (autoOverrideTier) {
    const order: ResolvedGraphicsTier[] = ['low', 'medium', 'high'];
    const baseIdx = order.indexOf(hardware.detectedTier);
    const overIdx = order.indexOf(autoOverrideTier);
    return order[Math.min(baseIdx, overIdx)];
  }
  return hardware.detectedTier;
}

export function getGraphicsProfile(tier: ResolvedGraphicsTier): GraphicsProfile {
  return GRAPHICS_PROFILES[tier];
}

export function stepDownGraphicsTier(tier: ResolvedGraphicsTier): ResolvedGraphicsTier {
  if (tier === 'high') return 'medium';
  return 'low';
}
