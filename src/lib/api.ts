const SERVER_URL_KEY = 'imran_server_url_v1';

export function normalizeServerUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return u.origin;
  } catch {
    return '';
  }
}

export function getServerBaseUrl(): string {
  try {
    const saved = localStorage.getItem(SERVER_URL_KEY);
    return saved ? normalizeServerUrl(saved) : '';
  } catch {
    return '';
  }
}

export function setServerBaseUrl(raw: string): string {
  const normalized = normalizeServerUrl(raw);
  try {
    if (normalized) localStorage.setItem(SERVER_URL_KEY, normalized);
    else localStorage.removeItem(SERVER_URL_KEY);
  } catch {
    // ignore storage errors
  }
  return normalized;
}

function resolveApiUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const base = getServerBaseUrl();
  return base ? `${base}${url}` : url;
}

export async function testServerConnection(rawUrl?: string): Promise<{ ok: boolean; latencyMs: number; url: string; error?: string }> {
  const base = rawUrl !== undefined ? normalizeServerUrl(rawUrl) : getServerBaseUrl();
  if (rawUrl !== undefined && rawUrl.trim() && !base) {
    return { ok: false, latencyMs: 0, url: rawUrl, error: 'URL mesti bermula dengan http:// atau https://' };
  }
  const target = base ? `${base}/api/health` : '/api/health';
  const start = performance.now();
  try {
    const res = await fetch(target, { headers: { 'X-Requested-With': 'IMRAN-AI' } });
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    if (!res.ok) return { ok: false, latencyMs, url: base || window.location.origin, error: `HTTP ${res.status}` };
    const data = (await res.json()) as { ok?: boolean };
    return { ok: Boolean(data?.ok), latencyMs, url: base || window.location.origin };
  } catch {
    return {
      ok: false,
      latencyMs: Math.max(1, Math.round(performance.now() - start)),
      url: base || window.location.origin,
      error: 'Tidak dapat menghubungi pelayan (semak URL atau CORS).',
    };
  }
}

// In-memory Bearer token store (never stored in localStorage/sessionStorage for security)
let memoryAuthToken: string | null = null;

export function setAuthToken(token: string | null) {
  memoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'IMRAN-AI',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryAuthToken) {
    headers['Authorization'] = `Bearer ${memoryAuthToken}`;
  }

  const res = await fetch(resolveApiUrl(url), {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    let msg = `Ralat pelayan (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export interface StreamCallbacks {
  onMeta?: (data: { chatId: string; title: string }) => void;
  onReasoning?: (data: { steps: unknown[]; sources: unknown[]; searchNote: string }) => void;
  onDelta?: (data: { text: string; assistantId: string }) => void;
  onDone?: (data: { message: unknown; chatId: string; title: string }) => void;
  onError?: (error: string) => void;
}

export async function streamChat(
  body: Record<string, unknown>,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'IMRAN-AI',
  };
  if (memoryAuthToken) {
    headers['Authorization'] = `Bearer ${memoryAuthToken}`;
  }

  const res = await fetch(resolveApiUrl('/api/chat/stream'), {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    let msg = 'Sambungan penstriman terputus.';
    try {
      const d = await res.json();
      if (d?.error) msg = d.error;
    } catch {
      // ignore
    }
    callbacks.onError?.(msg);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() ?? '';

    for (const block of blocks) {
      const lines = block.split('\n');
      let eventName = 'message';
      let dataLine = '';
      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
      }
      if (!dataLine) continue;
      try {
        const parsed = JSON.parse(dataLine);
        if (eventName === 'meta') callbacks.onMeta?.(parsed);
        else if (eventName === 'reasoning') callbacks.onReasoning?.(parsed);
        else if (eventName === 'delta') callbacks.onDelta?.(parsed);
        else if (eventName === 'done') callbacks.onDone?.(parsed);
        else if (eventName === 'error') callbacks.onError?.(parsed.error || 'Ralat tidak diketahui.');
      } catch {
        // ignore malformed chunk
      }
    }
  }
}

export function triggerBase64Download(filename: string, mimeType: string, base64: string) {
  const byteChars = atob(base64);
  const bytes = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    bytes[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
