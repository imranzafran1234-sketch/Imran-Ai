export type DevicePermissionKey = 'battery' | 'network' | 'screen' | 'location' | 'clipboard';

export interface DevicePermissions {
  battery: boolean;
  network: boolean;
  screen: boolean;
  location: boolean;
  clipboard: boolean;
  updatedAt: string;
}

export interface DeviceContextSnapshot {
  collectedAt: string;
  granted: DevicePermissionKey[];
  platform?: string;
  androidVersion?: string;
  isTvMode?: boolean;
  isSplitScreen?: boolean;
  online?: boolean;
  battery?: {
    levelPct: number;
    charging: boolean;
    chargingTimeMin?: number | null;
    dischargingTimeMin?: number | null;
  };
  network?: {
    effectiveType?: string;
    type?: string;
    downlinkMbps?: number;
    rttMs?: number;
    saveData?: boolean;
  };
  screen?: {
    width: number;
    height: number;
    viewportWidth: number;
    viewportHeight: number;
    orientation: 'landscape' | 'portrait';
    aspectRatio: string;
    pixelRatio: number;
    cpuCores?: number;
    memoryGb?: number;
    language?: string;
    timezone?: string;
  };
  location?: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
  };
  clipboardPreview?: string;
}

const PERM_STORAGE_KEY = 'imran_device_permissions_v1';

export function getDefaultPermissions(): DevicePermissions {
  return {
    battery: false,
    network: false,
    screen: false,
    location: false,
    clipboard: false,
    updatedAt: '',
  };
}

export function loadDevicePermissions(): DevicePermissions {
  try {
    const raw = localStorage.getItem(PERM_STORAGE_KEY);
    if (!raw) return getDefaultPermissions();
    const parsed = JSON.parse(raw) as Partial<DevicePermissions>;
    return {
      battery: Boolean(parsed.battery),
      network: Boolean(parsed.network),
      screen: Boolean(parsed.screen),
      location: Boolean(parsed.location),
      clipboard: Boolean(parsed.clipboard),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return getDefaultPermissions();
  }
}

export function saveDevicePermissions(perms: DevicePermissions): DevicePermissions {
  const next: DevicePermissions = {
    ...perms,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PERM_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function hasAnyDevicePermission(perms: DevicePermissions): boolean {
  return perms.battery || perms.network || perms.screen || perms.location || perms.clipboard;
}

export function getGrantedKeys(perms: DevicePermissions): DevicePermissionKey[] {
  const keys: DevicePermissionKey[] = [];
  if (perms.battery) keys.push('battery');
  if (perms.network) keys.push('network');
  if (perms.screen) keys.push('screen');
  if (perms.location) keys.push('location');
  if (perms.clipboard) keys.push('clipboard');
  return keys;
}

export function isDeviceDataQuery(query: string): boolean {
  const q = query.toLowerCase();
  return /(bateri|battery|cas telefon|charging|rangkaian|wifi|data mudah alih|4g|5g|kelajuan internet|saiz skrin|resolusi skrin|orientasi|data telefon|data peranti|status telefon|status peranti|info telefon|spek telefon|spesifikasi telefon|memori ram telefon|cpu telefon|lokasi saya|di mana saya|gps saya|papan keratan|clipboard|tengok skrin|baca telefon|akses telefon)/.test(
    q
  );
}

export function detectAndroidInfo(): { isAndroid: boolean; androidVersion: string | null; isLikelyTv: boolean; isSplitScreen: boolean } {
  if (typeof navigator === 'undefined') {
    return { isAndroid: false, androidVersion: null, isLikelyTv: false, isSplitScreen: false };
  }
  const ua = navigator.userAgent || '';
  const isAndroid = /android/i.test(ua);
  const verMatch = /android\s+([0-9]+(?:\.[0-9]+)?)/i.exec(ua);
  const androidVersion = verMatch ? verMatch[1] : null;
  const isLikelyTv = /\b(tv|aftm|aftt|afts|bravia|shield|chromecast|googletv|android tv|smarttv|webos|tizen)\b/i.test(ua) ||
    (window.innerWidth >= 1280 && window.innerHeight >= 720 && window.innerWidth / Math.max(1, window.innerHeight) >= 1.65 && !('ontouchstart' in window && window.innerWidth < 1100));
  const isSplitScreen =
    window.innerHeight < window.screen.height * 0.72 ||
    window.innerWidth < window.screen.width * 0.72;
  return { isAndroid, androidVersion, isLikelyTv, isSplitScreen };
}

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

interface NetworkInfoLike {
  effectiveType?: string;
  type?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

export async function collectPermittedDeviceContext(
  perms: DevicePermissions
): Promise<DeviceContextSnapshot | null> {
  const granted = getGrantedKeys(perms);
  if (granted.length === 0) return null;

  const info = detectAndroidInfo();
  const snap: DeviceContextSnapshot = {
    collectedAt: new Date().toISOString(),
    granted,
    platform: info.isAndroid ? 'Android' : navigator.platform || 'Web',
    androidVersion: info.androidVersion || undefined,
    isTvMode: document.documentElement.classList.contains('imran-tv-mode') || info.isLikelyTv,
    isSplitScreen: info.isSplitScreen,
    online: navigator.onLine,
  };

  if (perms.battery) {
    try {
      const navWithBat = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
      if (typeof navWithBat.getBattery === 'function') {
        const b = await navWithBat.getBattery();
        snap.battery = {
          levelPct: Math.round((b.level ?? 0) * 100),
          charging: Boolean(b.charging),
          chargingTimeMin: Number.isFinite(b.chargingTime) && b.chargingTime > 0 ? Math.round(b.chargingTime / 60) : null,
          dischargingTimeMin: Number.isFinite(b.dischargingTime) && b.dischargingTime > 0 ? Math.round(b.dischargingTime / 60) : null,
        };
      }
    } catch {
      // Browser may block Battery API on some devices
    }
  }

  if (perms.network) {
    try {
      const navWithConn = navigator as Navigator & { connection?: NetworkInfoLike };
      const conn = navWithConn.connection;
      if (conn) {
        snap.network = {
          effectiveType: conn.effectiveType,
          type: conn.type,
          downlinkMbps: typeof conn.downlink === 'number' ? Number(conn.downlink.toFixed(1)) : undefined,
          rttMs: typeof conn.rtt === 'number' ? conn.rtt : undefined,
          saveData: Boolean(conn.saveData),
        };
      }
    } catch {
      // ignore unsupported connection API
    }
  }

  if (perms.screen) {
    const w = window.screen?.width || window.innerWidth;
    const h = window.screen?.height || window.innerHeight;
    const navExtra = navigator as Navigator & { deviceMemory?: number };
    snap.screen = {
      width: w,
      height: h,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      orientation: window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait',
      aspectRatio: `${(w / Math.max(1, h)).toFixed(2)}:1`,
      pixelRatio: Number((window.devicePixelRatio || 1).toFixed(2)),
      cpuCores: navigator.hardwareConcurrency || undefined,
      memoryGb: typeof navExtra.deviceMemory === 'number' ? navExtra.deviceMemory : undefined,
      language: navigator.language || undefined,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || undefined,
    };
  }

  if (perms.location && typeof navigator.geolocation?.getCurrentPosition === 'function') {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 3500,
          maximumAge: 60_000,
        });
      });
      snap.location = {
        latitude: Number(pos.coords.latitude.toFixed(4)),
        longitude: Number(pos.coords.longitude.toFixed(4)),
        accuracyMeters: Math.round(pos.coords.accuracy || 0),
      };
    } catch {
      // User declined OS GPS prompt or unavailable
    }
  }

  if (perms.clipboard && typeof navigator.clipboard?.readText === 'function') {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip && clip.trim()) {
        snap.clipboardPreview = clip.trim().slice(0, 200);
      }
    } catch {
      // Browser requires active document focus / gesture
    }
  }

  return snap;
}
