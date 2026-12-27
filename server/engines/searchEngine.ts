import type { SearchSource } from '../../src/types';
import { loadDb, saveDb } from '../db';
import { tokenize } from './memoryEngine';

const robotsCache = new Map<string, { disallow: string[]; fetchedAt: number }>();

function isPrivateOrBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === 'localhost' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h === '[::1]' ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4 = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

export function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    if (isPrivateOrBlockedHost(u.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

async function isAllowedByRobots(targetUrl: string): Promise<boolean> {
  try {
    const u = new URL(targetUrl);
    const origin = u.origin;
    const cached = robotsCache.get(origin);
    let disallow: string[] = [];
    if (cached && Date.now() - cached.fetchedAt < 1000 * 60 * 60) {
      disallow = cached.disallow;
    } else if (isSafePublicUrl(`${origin}/robots.txt`)) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1800);
      try {
        const res = await fetch(`${origin}/robots.txt`, {
          signal: controller.signal,
          headers: { 'User-Agent': 'IMRAN-AI-Search/1.0 (+independent-search)' },
        });
        if (res.ok) {
          const text = await res.text();
          let active = false;
          for (const line of text.split('\n')) {
            const trimmed = line.trim();
            if (/^user-agent:\s*(\*|imran)/i.test(trimmed)) active = true;
            else if (/^user-agent:/i.test(trimmed)) active = false;
            else if (active && /^disallow:/i.test(trimmed)) {
              const path = trimmed.split(':').slice(1).join(':').trim();
              if (path) disallow.push(path);
            }
          }
        }
      } catch {
        // Allow gracefully if robots.txt unreachable
      } finally {
        clearTimeout(timeout);
      }
      robotsCache.set(origin, { disallow, fetchedAt: Date.now() });
    }
    return !disallow.some((prefix) => prefix === '/' || u.pathname.startsWith(prefix));
  } catch {
    return false;
  }
}

export function isRealtimeNewsQuery(query: string): boolean {
  const lower = query.toLowerCase();
  return /(berita|news|terkini|terbaru|latest|hari ini|today|cuaca|weather|gempar|trending|peristiwa semasa|keputusan\s+(bola|pilihan raya|perlawanan)|harga\s+.*(hari ini|terkini|semasa|sekarang))/.test(lower);
}

export function shouldTriggerWebSearch(query: string): boolean {
  const lower = query.toLowerCase();
  return /(berita|terkini|terbaru|latest|news|hari ini|today|2025|2026|harga|price|cuaca|weather|siapa|who is|sejarah|history|definisi|what is|apa itu|fakta|fact|cari|search|google|wiki|sumber|source|populasi|ibu negara|capital|president|perdana menteri|pm|negara|country|sains|teknologi|penyakit|undang-undang)/.test(lower);
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xml: string, limit = 4): SearchSource[] {
  const out: SearchSource[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;
  while ((match = itemRegex.exec(xml)) !== null && out.length < limit) {
    const block = match[1];
    const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(block);
    const linkMatch = /<link>([\s\S]*?)<\/link>/i.exec(block);
    const descMatch = /<description>([\s\S]*?)<\/description>/i.exec(block);
    const pubMatch = /<pubDate>([\s\S]*?)<\/pubDate>/i.exec(block);
    const sourceMatch = /<source[^>]*>([\s\S]*?)<\/source>/i.exec(block);
    const url = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
    const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
    if (!title || !url || !isSafePublicUrl(url)) continue;
    const rawDesc = descMatch ? decodeXmlEntities(descMatch[1]) : '';
    const srcName = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : new URL(url).hostname;
    const pub = pubMatch ? decodeXmlEntities(pubMatch[1]) : new Date().toISOString();
    out.push({
      title: title.slice(0, 140),
      url,
      snippet: rawDesc ? rawDesc.slice(0, 220) : srcName,
      domain: srcName,
      sourceType: 'web',
      fetchedAt: pub,
    });
  }
  return out;
}

async function fetchTextWithTimeout(url: string, timeoutMs = 2600): Promise<string | null> {
  if (!isSafePublicUrl(url)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'IMRAN-AI-Search/1.0 (independent crawler)',
        Accept: 'application/rss+xml, application/xml, text/xml, text/plain',
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function indexSourcesLocally(sources: SearchSource[]) {
  if (sources.length === 0) return;
  const db = loadDb();
  for (const s of sources) {
    if (!db.searchIndex.some((item) => item.url === s.url)) {
      db.searchIndex.unshift({
        url: s.url,
        title: s.title,
        snippet: s.snippet,
        domain: s.domain,
        tokens: Array.from(new Set(tokenize(`${s.title} ${s.snippet}`))).slice(0, 32),
        fetchedAt: s.fetchedAt,
      });
    }
  }
  if (db.searchIndex.length > 250) {
    db.searchIndex = db.searchIndex.slice(0, 250);
  }
  saveDb(db);
}

function searchLocalIndex(query: string, limit = 3): SearchSource[] {
  const db = loadDb();
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  const qSet = new Set(qTokens);
  return db.searchIndex
    .map((entry) => {
      const hits = entry.tokens.filter((t) => qSet.has(t)).length;
      return { entry, score: hits / Math.sqrt(Math.max(1, entry.tokens.length)) };
    })
    .filter((x) => x.score > 0.15)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => ({
      title: entry.title,
      url: entry.url,
      snippet: entry.snippet,
      domain: entry.domain,
      sourceType: 'local-index' as const,
      fetchedAt: entry.fetchedAt,
    }));
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 2600): Promise<unknown | null> {
  if (!isSafePublicUrl(url)) return null;
  const allowed = await isAllowedByRobots(url);
  if (!allowed) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'IMRAN-AI-Search/1.0 (independent crawler)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Always-on independent search engine combining Google News RSS, Wikipedia REST, DuckDuckGo Instant Answer, and IMRAN local inverted index
export async function runImranSearch(
  rawQuery: string,
  lang: 'ms' | 'en' = 'ms'
): Promise<{ sources: SearchSource[]; note: string }> {
  const isNews = isRealtimeNewsQuery(rawQuery);
  const query = rawQuery
    .replace(/^(cuba\s+)?(tolong\s+)?(cari|carikan|search|semak|siapa|apa itu|what is|who is)\s+/i, '')
    .trim()
    .slice(0, 120);

  if (!query) {
    return { sources: [], note: lang === 'ms' ? 'Tiada kata kunci carian.' : 'Empty search query.' };
  }

  const sources: SearchSource[] = [];
  const now = new Date().toISOString();

  // 0. For news / current events, try open Google News RSS first (fixed public HTTPS endpoint, zero key)
  if (isNews) {
    const newsTopic = query.replace(/^(berita\s*(terkini|terbaru|semasa)?|latest\s*news|news)\s*/i, '').trim();
    const rssUrl = newsTopic
      ? lang === 'ms'
        ? `https://news.google.com/rss/search?q=${encodeURIComponent(newsTopic)}&hl=ms&gl=MY&ceid=MY:ms`
        : `https://news.google.com/rss/search?q=${encodeURIComponent(newsTopic)}&hl=en&gl=MY&ceid=MY:en`
      : lang === 'ms'
        ? 'https://news.google.com/rss?hl=ms&gl=MY&ceid=MY:ms'
        : 'https://news.google.com/rss?hl=en&gl=US&ceid=US:en';
    const xml = await fetchTextWithTimeout(rssUrl, 2800);
    if (xml && xml.includes('<item>')) {
      sources.push(...parseRssItems(xml, 5));
    }
  }

  // 1. Wikipedia REST search (Malay or English based on language)
  if (!isNews || sources.length === 0) {
    const wikiHost = lang === 'ms' ? 'ms.wikipedia.org' : 'en.wikipedia.org';
    const wikiUrl = `https://${wikiHost}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=3&origin=*`;
    const wikiData = (await fetchJsonWithTimeout(wikiUrl, 2500)) as {
      query?: { search?: { title: string; snippet: string }[] };
    } | null;

    if (wikiData?.query?.search) {
      for (const item of wikiData.query.search.slice(0, 3)) {
        const cleanSnippet = item.snippet.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
        sources.push({
          title: item.title,
          url: `https://${wikiHost}/wiki/${encodeURIComponent(item.title.replace(/\s+/g, '_'))}`,
          snippet: cleanSnippet,
          domain: wikiHost,
          sourceType: 'wikipedia',
          fetchedAt: now,
        });
      }
    }

    // Fallback to English Wikipedia if Malay returned nothing
    if (sources.length === 0 && lang === 'ms') {
      const enWikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=2&origin=*`;
      const enData = (await fetchJsonWithTimeout(enWikiUrl, 2500)) as {
        query?: { search?: { title: string; snippet: string }[] };
      } | null;
      if (enData?.query?.search) {
        for (const item of enData.query.search.slice(0, 2)) {
          sources.push({
            title: item.title,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/\s+/g, '_'))}`,
            snippet: item.snippet.replace(/<[^>]+>/g, '').trim(),
            domain: 'en.wikipedia.org',
            sourceType: 'wikipedia',
            fetchedAt: now,
          });
        }
      }
    }
  }

  // 2. DuckDuckGo Instant Answer API (zero key, public summary)
  if (!isNews || sources.length === 0) {
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const ddgData = (await fetchJsonWithTimeout(ddgUrl, 2300)) as {
      Heading?: string;
      AbstractText?: string;
      AbstractURL?: string;
      RelatedTopics?: { Text?: string; FirstURL?: string }[];
    } | null;

    if (ddgData?.AbstractText && ddgData?.AbstractURL && isSafePublicUrl(ddgData.AbstractURL)) {
      const domain = new URL(ddgData.AbstractURL).hostname;
      sources.push({
        title: ddgData.Heading || query,
        url: ddgData.AbstractURL,
        snippet: ddgData.AbstractText.slice(0, 260),
        domain,
        sourceType: 'web',
        fetchedAt: now,
      });
    } else if (ddgData?.RelatedTopics?.length) {
      for (const topic of ddgData.RelatedTopics.slice(0, 2)) {
        if (topic.Text && topic.FirstURL && isSafePublicUrl(topic.FirstURL)) {
          sources.push({
            title: topic.Text.split(' - ')[0]?.slice(0, 65) || query,
            url: topic.FirstURL,
            snippet: topic.Text.slice(0, 240),
            domain: new URL(topic.FirstURL).hostname,
            sourceType: 'web',
            fetchedAt: now,
          });
        }
      }
    }
  }

  // Save fetched hits into IMRAN local inverted index
  indexSourcesLocally(sources);

  // 3. Merge with local index cache if live web had few/no results
  if (sources.length === 0) {
    const localHits = searchLocalIndex(query, 3);
    if (localHits.length > 0 && !isNews) {
      return {
        sources: localHits,
        note:
          lang === 'ms'
            ? 'Hasil diambil daripada indeks tempatan IMRAN Search (rangkaian luar mungkin terhad atau data disimpan sebelum ini).'
            : 'Results retrieved from the local IMRAN Search index (live web may be unavailable).',
      };
    }
    return {
      sources: [],
      note:
        lang === 'ms'
          ? 'Carian web langsung IMRAN tidak menerima respons dari sumber luar buat masa ini (sekatan rangkaian pelayan). Tiada berita atau fakta palsu direka.'
          : 'IMRAN live web search received no external response right now (server network restriction). No fabricated news or facts were returned.',
    };
  }

  return {
    sources: sources.slice(0, 5),
    note:
      lang === 'ms'
        ? `Carian web automatik aktif — ${sources.length} sumber diperoleh.`
        : `Automatic web search active — ${sources.length} sources retrieved.`,
  };
}
