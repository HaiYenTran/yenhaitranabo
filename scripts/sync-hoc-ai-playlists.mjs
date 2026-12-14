#!/usr/bin/env node
/*
 * Đồng bộ video từ playlist YouTube vào js/hoc-ai-videos.js.
 * - Đọc danh sách playlist trong data/hoc-ai-playlists.json.
 * - Lấy video từ trang playlist (đủ tới ~100 video); nếu không đọc được thì dùng RSS
 *   https://www.youtube.com/feeds/videos.xml?playlist_id=... (không cần API key).
 * - Video nào đã có trong file (so theo mã video 11 ký tự) thì bỏ qua, nên Yến sửa
 *   title/note/topic bằng tay thoải mái, lần chạy sau không ghi đè.
 * - Video mới được chèn lên đầu mảng window.YEN_AI_VIDEOS, giữ thứ tự trong playlist.
 * Chạy thử: node scripts/sync-hoc-ai-playlists.mjs [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const videosFile = path.join(root, 'js/hoc-ai-videos.js');
const configFile = path.join(root, 'data/hoc-ai-playlists.json');
const dryRun = process.argv.includes('--dry-run');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

function decodeXml(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .trim();
}

function runsText(node) {
  if (!node) return '';
  if (node.simpleText) return node.simpleText;
  if (Array.isArray(node.runs)) return node.runs.map((r) => r.text).join('');
  return '';
}

function findAll(obj, key, out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) { obj.forEach((v) => findAll(v, key, out)); return out; }
  for (const [k, v] of Object.entries(obj)) {
    if (k === key) out.push(v);
    else findAll(v, key, out);
  }
  return out;
}

async function fromPlaylistPage(id) {
  const res = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(id)}&hl=vi`, {
    headers: { 'user-agent': UA, 'accept-language': 'vi,en;q=0.8', cookie: 'CONSENT=YES+1' }
  });
  if (!res.ok) throw new Error(`playlist page HTTP ${res.status}`);
  const html = await res.text();
  const m = html.match(/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/) || html.match(/ytInitialData"\]\s*=\s*(\{[\s\S]*?\});/);
  if (!m) throw new Error('không thấy ytInitialData');
  const data = JSON.parse(m[1]);
  let videos = findAll(data, 'playlistVideoRenderer').map((r) => ({
    id: r.videoId,
    title: runsText(r.title),
    channel: runsText(r.shortBylineText)
  }));
  if (!videos.length) {
    // Bố cục mới của YouTube: lockupViewModel
    videos = findAll(data, 'lockupViewModel').filter((l) => l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO').map((l) => {
      const meta = l.metadata && l.metadata.lockupMetadataViewModel;
      const rows = findAll(meta, 'metadataParts').flat();
      return {
        id: l.contentId,
        title: meta && meta.title && meta.title.content || '',
        channel: rows[0] && rows[0].text && rows[0].text.content || ''
      };
    });
  }
  return videos.filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.id || ''));
}

async function fromRss(id) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(id)}`, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`RSS HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: decodeXml((e.match(/<yt:videoId>([\s\S]*?)<\/yt:videoId>/) || [])[1]),
    title: decodeXml((e.match(/<title>([\s\S]*?)<\/title>/) || [])[1]),
    channel: decodeXml((e.match(/<author>\s*<name>([\s\S]*?)<\/name>/) || [])[1])
  })).filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.id));
}

async function getPlaylist(id) {
  const tries = [['trang playlist', fromPlaylistPage], ['RSS', fromRss]];
  for (const [label, fn] of tries) {
    try {
      const list = await fn(id);
      if (list.length) { console.log(`Playlist ${id}: ${list.length} video (đọc từ ${label})`); return list; }
      console.log(`Playlist ${id}: ${label} không có video`);
    } catch (err) {
      console.log(`Playlist ${id}: lỗi ${label}: ${err.message}`);
    }
  }
  return null;
}

const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
let source = fs.readFileSync(videosFile, 'utf8');
const marker = 'window.YEN_AI_VIDEOS = [';
const at = source.indexOf(marker);
if (at === -1) throw new Error(`Không thấy "${marker}" trong ${videosFile}`);

const known = new Set([...source.slice(at).matchAll(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/g)].map((m) => m[1]));
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
const fresh = [];
let failed = 0;

for (const pl of config.playlists || []) {
  const list = await getPlaylist(pl.id);
  if (!list) { failed++; continue; }
  for (const v of list) {
    if (known.has(v.id) || !v.title || /^\[(Private|Deleted) video\]$/i.test(v.title)) continue;
    known.add(v.id);
    fresh.push({
      link: `https://www.youtube.com/watch?v=${v.id}`,
      title: v.title,
      channel: v.channel || '',
      topic: pl.topic || 'AI là gì',
      note: '',
      added: today,
      playlist: pl.id
    });
  }
}

if (!fresh.length) {
  console.log('Không có video mới.');
} else {
  const block = fresh.map((v) => '  ' + JSON.stringify(v, null, 2).replace(/\n/g, '\n  ').replace(/^(\s*)"(\w+)":/gm, '$1$2:')).join(',\n');
  const after = source.slice(at + marker.length);
  const hasItems = !/^\s*\]/.test(after);
  source = source.slice(0, at + marker.length) + '\n' + block + (hasItems ? ',' : '') + after.replace(/^\s*\n/, '\n');
  console.log(`Thêm ${fresh.length} video:`);
  fresh.forEach((v) => console.log(`  + ${v.title} (${v.link})`));
  if (!dryRun) fs.writeFileSync(videosFile, source);
}

if (failed && failed === (config.playlists || []).length) process.exit(1);
