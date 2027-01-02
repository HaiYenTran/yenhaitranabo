// Sổ nằm ngay trong máy này (IndexedDB), không gửi đi đâu.
// Lớp này cung cấp đúng các hàm mà index.html gọi: db, user, downloads; thêm phần sao lưu.
(() => {
  const ROOT = 'data/users/toi', cache = new Map(), subs = new Set();
  let idb;
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('so-chi-tieu', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
  });
  const load = () => new Promise((ok, no) => {
    const t = idb.transaction('docs'), s = t.objectStore('docs'), k = s.getAllKeys(), v = s.getAll();
    t.oncomplete = () => { cache.clear(); k.result.forEach((p, i) => cache.set(p, v.result[i])); ok() };
    t.onerror = t.onabort = () => no(t.error);
  });
  // ghi một hay nhiều dòng cùng lúc: được hết hoặc không được dòng nào
  const write = (ops) => new Promise((ok, no) => {
    const t = idb.transaction('docs', 'readwrite'), s = t.objectStore('docs');
    for (const [p, v] of ops) v === null ? s.delete(p) : s.put(v, p);
    t.oncomplete = () => { for (const [p, v] of ops) v === null ? cache.delete(p) : cache.set(p, v); tell(); chan?.postMessage(1); ok() };
    t.onerror = t.onabort = () => no(Object.assign(new Error('luu'), { code: t.error?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'unavailable' }));
  });
  const tell = () => subs.forEach((f) => f());
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('so-chi-tieu') : null;
  if (chan) chan.onmessage = () => idb && load().then(tell);

  const meta = { fromCache: false, hasPendingWrites: false }, copy = (v) => JSON.parse(JSON.stringify(v));
  const snap = (p) => ({ id: p.split('/').pop(), exists: cache.has(p), data: () => cache.get(p), metadata: meta });
  const watch = (f) => { subs.add(f); queueMicrotask(f); return () => subs.delete(f) };
  const newId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(36).padStart(2, '0')).join('');
  const doc = (p) => ({ id: p.split('/').pop(), set: (v) => write([[p, copy(v)]]), delete: () => write([[p, null]]), onSnapshot: (n) => watch(() => n(snap(p))) });
  const OPS = { '==': (a, b) => a === b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b };
  const query = (p, w) => ({
    where: (k, o, v) => query(p, [...w, [k, OPS[o], v]]), limit: () => query(p, w),
    onSnapshot: (n) => watch(() => {
      const docs = []; for (const [k, v] of cache) if (k.startsWith(p + '/') && w.every(([f, o, x]) => o(v[f], x))) docs.push(snap(k));
      n({ docs, size: docs.length, metadata: meta });
    }),
  });
  const db = { doc, collection: (p) => ({ ...query(p, []), doc: (i) => doc(p + '/' + (i || newId())) }) };

  // ---- lưu file: bảng Chia sẻ của iPhone, máy khác thì tải xuống
  const TYPES = { pdf: 'application/pdf', csv: 'text/csv', json: 'application/json' };
  const share = async (f) => {
    try { await navigator.share({ files: [f] }) }
    catch (e) { throw Object.assign(new Error('share'), { code: e.name === 'AbortError' ? 'declined' : e.name === 'NotAllowedError' ? 'tap' : 'unavailable' }) }
  };
  const phone = /iPhone|iPad|Android/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const save = async ({ filename, data }) => {
    const f = new File([data], filename, { type: TYPES[filename.split('.').pop()] || '' });
    if (phone && navigator.canShare?.({ files: [f] })) {
      try { return await share(f) }
      catch (e) {
        if (e.code !== 'tap') throw e;
        // iPhone đòi một lần chạm mới, vì làm file mất vài giây
        const d = document.getElementById('filed');
        document.getElementById('filen').textContent = filename;
        return await new Promise((ok, no) => {
          let busy = false;
          document.getElementById('fileo').onclick = () => { busy = true; share(f).then(ok, no).finally(() => d.close()) };
          d.onclose = () => { if (!busy) no(Object.assign(new Error('thôi'), { code: 'declined' })) };
          d.showModal();
        });
      }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };

  // ---- sao lưu và khôi phục
  const LISTS = ['chi', 'thu', 'the', 'tra', 'dinh'], DAY = /^\d{4}-\d\d-\d\d$/;
  const good = (l, x) => x && typeof x === 'object' && !Array.isArray(x) && (l === 'the'
    ? DAY.test(x.od) && typeof x.name === 'string' && Number.isFinite(x.open)
    : l === 'dinh' ? /^\d{4}-\d\d$/.test(x.last) && Number.isFinite(x.amt) && Number.isInteger(x.day)
    : DAY.test(x.date) && Number.isFinite(x.amt) && (l === 'tra' ? typeof x.card === 'string' : x.m === x.date.slice(0, 7)));
  const all = () => LISTS.reduce((n, l) => n + [...cache.keys()].filter((k) => k.startsWith(`${ROOT}/lists/${l}/`)).length, 0);
  const backup = {
    count: all,
    first: () => { let m = Date.now(); for (const v of cache.values()) if (v.at && v.at < m) m = v.at; return m },
    dump: () => {
      const lists = {}; for (const l of LISTS) { const p = `${ROOT}/lists/${l}/`; lists[l] = [...cache].filter(([k]) => k.startsWith(p)).map(([k, v]) => [k.slice(p.length), v]) }
      return JSON.stringify({ app: 'so-chi-tieu', v: 1, at: Date.now(), caidat: cache.get(ROOT + '/caidat') || {}, lists });
    },
    read: (text) => { // trả về các dòng sẽ ghi, hoặc báo lỗi nếu file không đúng
      const j = JSON.parse(text); if (j?.app !== 'so-chi-tieu' || j.v !== 1 || !j.lists) throw new Error('sai file');
      const ops = [];
      for (const l of LISTS) for (const [id, x] of j.lists[l] || []) { if (!/^[\w-]{1,60}$/.test(id) || !good(l, x)) throw new Error('hỏng file'); ops.push([`${ROOT}/lists/${l}/${id}`, x]) }
      const n = ops.length, c = cache.get(ROOT + '/caidat');
      if (!c?.budget && Number.isFinite(j.caidat?.budget)) ops.push([ROOT + '/caidat', { ...c, ...j.caidat }]);
      return { n, at: +j.at || 0, ops };
    },
    restore: (r) => write(r.ops),
  };

  const ready = open().then((d) => { idb = d; d.onversionchange = () => d.close(); return load() }).then(() => { navigator.storage?.persist?.().catch(() => {}); return true }, () => false);
  const caps = { db, user: { id: async () => 'toi' }, downloads: { save } };
  window.claude = { use: async (n) => (await ready) ? caps[n] || null : null };
  window.saoLuu = backup;
})();
