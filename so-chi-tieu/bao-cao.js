// Dựng báo cáo tháng thành file PDF khổ A4. Trả về Blob.
// d = {m:'2026-12', rows, prev (khoản của tháng trước, có thể rỗng), budget, swiped (khoản quẹt thẻ), income (khoản thu), wasIncome, cards:[{name,charged,paid,debt}], name(mã nhóm), sample}
window.baoCao = (() => {
  const need = (src) => new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = () => { s.remove(); no(new Error('thu vien')) }; document.head.append(s);
  });
  const font = async (f) => {
    const r = await fetch(f); if (!r.ok) throw new Error('font');
    const a = new Uint8Array(await r.arrayBuffer()); let s = '';
    for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
    return btoa(s);
  };
  let fonts;
  const nf = new Intl.NumberFormat('vi-VN'), vnd = (n) => nf.format(Math.round(n)) + 'đ';
  const sum = (a) => a.reduce((t, x) => t + x.amt, 0);
  const clean = (s) => String(s).normalize('NFC').replace(/[\p{Extended_Pictographic}\p{Cf}\p{Cc}]/gu, '').replace(/\s+/g, ' ').trim();
  const TEAL = '#0f4a4d', INK = '#0e2a2c', SOFT = '#516a6b', HOT = '#d85f28', TINT = '#e9f1f0', LINE = '#dbe5e4';

  return async (d) => {
    if (!window.jspdf) await need('jspdf.umd.min.js');
    fonts = fonts || await Promise.all([font('Regular.ttf'), font('Bold.ttf')]);
    const p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    ['normal', 'bold'].forEach((w, i) => { p.addFileToVFS(w + '.ttf', fonts[i]); p.addFont(w + '.ttf', 'BVP', w) });
    const L = 18, R = 192, W = R - L;
    const tx = (s, x, y, size, color = INK, bold = false, align = 'left') => {
      p.setFont('BVP', bold ? 'bold' : 'normal'); p.setFontSize(size); p.setTextColor(color); p.text(s, x, y, { align });
    };
    const fit = (s, max, size) => { // cắt bớt cho vừa một dòng
      p.setFont('BVP', 'normal'); p.setFontSize(size);
      if (p.getTextWidth(s) <= max) return s;
      const a = [...s]; while (a.length && p.getTextWidth(a.join('') + '…') > max) a.pop();
      return a.join('').trimEnd() + '…';
    };
    const box = (x, y, w, h, c) => { p.setFillColor(c); p.rect(x, y, w, h, 'F') };
    const rule = (y) => { p.setDrawColor(LINE); p.setLineWidth(.2); p.line(L, y, R, y) };
    const [Y, M] = d.m.split('-').map(Number), pm = M === 1 ? 12 : M - 1, days = new Date(Y, M, 0).getDate();
    const total = sum(d.rows), was = sum(d.prev);
    p.setProperties({ title: `Báo cáo thu chi tháng ${M}/${Y}` });

    box(0, 0, 210, 74, TEAL);
    tx(`Báo cáo thu chi tháng ${M}/${Y}`, L, 22, 15, '#f3f8f6', true);
    if (d.sample) tx('Bản mẫu, số liệu giả', R, 22, 10, '#b4d0cd', false, 'right');
    tx('Tổng đã chi', L, 37, 10.5, '#b4d0cd');
    tx(vnd(total), L, 51, 32, '#f3f8f6', true);
    const diff = total - was;
    tx(!was ? `Tháng ${pm} chưa ghi khoản nào nên chưa so sánh được`
      : diff === 0 ? `Bằng tháng ${pm}` : `${diff > 0 ? 'Nhiều' : 'Ít'} hơn tháng ${pm}: ${vnd(Math.abs(diff))} (${Math.round(Math.abs(diff) / was * 100)}%)`, L, 63, 11.5, '#f3f8f6');

    const got = sum(d.income || []), net = got - total;
    if (got) {
      tx('Thu nhập', 138, 37, 10.5, '#b4d0cd'); tx(vnd(got), R, 37, 14, '#7fd6c6', true, 'right');
      tx('Đã chi', 138, 46, 10.5, '#b4d0cd'); tx(vnd(total), R, 46, 14, '#f7a77f', true, 'right');
      p.setDrawColor('#5d8b8b'); p.setLineWidth(.3); p.line(138, 50, R, 50);
      tx(net < 0 ? 'Chi vượt' : 'Còn lại', 138, 57, 10.5, '#b4d0cd'); tx(vnd(Math.abs(net)), R, 57, 14, '#f3f8f6', true, 'right');
      if (d.wasIncome) { const c = got - d.wasIncome; tx(c === 0 ? `Thu bằng tháng ${pm}` : `Thu ${c > 0 ? 'nhiều' : 'ít'} hơn tháng ${pm}: ${vnd(Math.abs(c))}`, R, 65, 9, '#b4d0cd', false, 'right') }
    }

    const left = d.budget - total;
    const K = [['Trung bình mỗi ngày', vnd(total / days)], ['Số khoản đã ghi', String(d.rows.length)],
      d.budget ? [left < 0 ? `Vượt ngân sách ${vnd(d.budget)}` : `Dư so với ngân sách ${vnd(d.budget)}`, vnd(Math.abs(left))] : ['Ngân sách', 'Chưa đặt']];
    K.forEach(([a, b], i) => { const x = L + [0, 56, 100][i]; tx(a, x, 86, 9.5, SOFT); tx(b, x, 94, 15, i === 2 && d.budget && left < 0 ? HOT : INK, true) });

    let y = 112;
    const room = (h) => { if (y + h > 280) { p.addPage(); y = 24 } };
    const group = (a) => a.reduce((o, x) => { const k = d.name(x.cat); o[k] = (o[k] || 0) + x.amt; return o }, {});
    const now = group(d.rows), old = group(d.prev), cats = Object.entries(now).sort((a, b) => b[1] - a[1]);
    tx('Tiền đi đâu', L, y, 14, INK, true);
    if (was) tx(`so với tháng ${pm}`, R, y, 9.5, SOFT, false, 'right');
    y += 9;
    for (const [k, v] of cats) {
      tx(k, L, y, 10.5); tx(Math.round(v / total * 100) + '%', L + 44, y, 10.5, SOFT, false, 'right');
      tx(vnd(v), was ? R - 38 : R, y, 10.5, INK, true, 'right');
      if (was) { const c = v - (old[k] || 0); tx(!old[k] ? 'mới có' : c === 0 ? 'không đổi' : (c > 0 ? '+' : '−') + vnd(Math.abs(c)), R, y, 10.5, c > 0 ? HOT : SOFT, false, 'right') }
      const bx = L + 49, bw = (was ? R - 70 : R - 34) - bx; box(bx, y - 3, bw, 3, TINT); box(bx, y - 3, bw * v / cats[0][1], 3, HOT);
      y += 8;
    }

    if (d.cards?.length) {
      y += 8; room(18 + d.cards.length * 7.4); tx('Nợ thẻ', L, y, 14, INK, true); y += 8;
      const X = [L + 96, L + 134, R]; ['Quẹt trong tháng', 'Đã trả', 'Nợ cuối tháng'].forEach((h, i) => tx(h, X[i], y, 9.5, SOFT, false, 'right')); y += 7;
      for (const c of d.cards) {
        room(6); tx(fit(clean(c.name) || 'Thẻ', 62, 10), L, y, 10); tx(vnd(c.charged), X[0], y, 10, INK, false, 'right'); tx(vnd(c.paid), X[1], y, 10, INK, false, 'right');
        tx(c.debt < 0 ? 'Dư ' + vnd(-c.debt) : vnd(c.debt), R, y, 10, c.debt > 0 ? HOT : INK, true, 'right'); rule(y + 2.6); y += 7.4;
      }
    }

    const top = [...d.rows].sort((a, b) => b.amt - a.amt).slice(0, 5), dm = (s) => +s.slice(8) + '/' + +s.slice(5, 7);
    const row = (x) => {
      const k = d.name(x.cat), n = clean(x.note);
      tx(dm(x.date), L, y, 10, SOFT); tx(fit(n || k, 82, 10), L + 16, y, 10);
      if (n) tx(k, L + 102, y, 10, SOFT); tx(vnd(x.amt), R, y, 10, INK, true, 'right');
      rule(y + 2.6); y += 7.4;
    };
    if (d.rows.length > 5) { y += 8; room(10 + top.length * 7.4); tx('5 khoản lớn nhất', L, y, 14, INK, true); y += 9; top.forEach(row) }
    if (got) { y += 8; room(26); tx('Thu nhập', L, y, 14, INK, true); y += 9; for (const x of [...d.income].sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at)) { room(6); row(x) } }
    y += 8; room(26); tx(got ? 'Tất cả các khoản chi' : 'Tất cả các khoản', L, y, 14, INK, true); y += 9;
    for (const x of [...d.rows].sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at)) { room(6); row(x) }

    if (d.swiped?.length) {
      y += 8; room(32); tx('Khoản quẹt thẻ', L, y, 14, INK, true); tx('chưa tính vào chi, tính khi trả thẻ', R, y, 9.5, SOFT, false, 'right'); y += 9;
      for (const x of [...d.swiped].sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at)) { room(6); row(x) }
    }

    const n = p.getNumberOfPages();
    for (let i = 1; i <= n; i++) { p.setPage(i); tx(`Sổ thu chi, tháng ${M}/${Y}`, L, 290, 9, SOFT); tx(`Trang ${i}/${n}`, R, 290, 9, SOFT, false, 'right') }
    return p.output('blob');
  };
})();
