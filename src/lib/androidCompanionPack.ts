import JSZip from 'jszip';
import { buildAndroidProjectFiles, sanitizeServerUrl } from '../../shared/androidProjectBuilder';

const GITHUB_APK_URL_KEY = 'imran_github_apk_url_v1';

export function buildAndroidCompanionFiles(serverUrl: string) {
  return buildAndroidProjectFiles(serverUrl);
}

export function getAndroidZipDownloadUrl(serverUrl: string): string {
  const clean = sanitizeServerUrl(serverUrl);
  return `/api/android/download-zip?serverUrl=${encodeURIComponent(clean)}`;
}

export function getGithubApkUrl(): string {
  try {
    return localStorage.getItem(GITHUB_APK_URL_KEY) || '';
  } catch {
    return '';
  }
}

export function setGithubApkUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    try {
      localStorage.removeItem(GITHUB_APK_URL_KEY);
    } catch {
      // ignore storage errors
    }
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    const clean = parsed.toString();
    localStorage.setItem(GITHUB_APK_URL_KEY, clean);
    return clean;
  } catch {
    return '';
  }
}

export async function downloadAndroidCompanionZip(serverUrl: string): Promise<'server' | 'client'> {
  const zipFilename = 'imran-ai-android9-tv-apk-project.zip';
  const serverEndpoint = getAndroidZipDownloadUrl(serverUrl);

  // Prefer server-side ZIP stream so Android WebViews / DownloadManager handle it reliably
  try {
    const res = await fetch(serverEndpoint, { method: 'GET' });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = zipFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      return 'server';
    }
  } catch {
    // Fallback to client-side JSZip generation below
  }

  const zip = new JSZip();
  const files = buildAndroidProjectFiles(serverUrl);
  for (const [name, content] of Object.entries(files)) {
    zip.file(name, content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipFilename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'client';
}
