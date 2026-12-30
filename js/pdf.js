/* Builds a real multi-page A4 PDF in the browser with no library.
   Pages are painted on canvas first, so Hindi and Marathi shape correctly. */
async function reportPDF(r, L) {
  const W = 1240, H = 1754, M = 100, pages = [];
  const body = '"Anek",sans-serif', head = body;
  await Promise.all([`400 24px ${body}`, `600 24px ${body}`, `400 40px ${head}`].map(f => document.fonts.load(f, 'Aक')));
  let c, g, y;
  const newPage = () => {
    c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); pages.push(c);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#0f3631'; g.fillRect(0, 0, W, 16); y = 100;
  };
  const wrap = (s, w) => { const out = []; let l = ''; for (const k of s.split(' ')) { if (l && g.measureText(l + ' ' + k).width > w) { out.push(l); l = k; } else l = l ? l + ' ' + k : k; } return [...out, l]; };
  const text = (s, { x = M, w = W - M - x, size = 25, weight = 400, face = body, color = '#143430', lh = 1.5 } = {}) => {
    g.font = `${weight} ${size}px ${face}`;
    for (const l of wrap(s, w)) { if (y + size * lh > H - 110) { newPage(); } g.font = `${weight} ${size}px ${face}`; g.fillStyle = color; g.fillText(l, x, y + size); y += size * lh; }
  };
  const title = s => { if (y > H - 300) newPage(); y += 34; text(s, { size: 36, face: head, color: '#0f3631', lh: 1.4 }); g.fillStyle = '#2f9c70'; g.fillRect(M, y + 4, 60, 3); y += 22; };
  const bullet = (s, sub) => { if (y > H - 200) newPage(); const p = new Path2D(petal(22, 8)); g.save(); g.translate(M + 12, y + 32); g.fillStyle = '#2f9c70'; g.fill(p); g.restore(); text(s, { x: M + 38, weight: sub ? 600 : 400 }); if (sub) text(sub, { x: M + 38, size: 23, color: '#4a625c' }); y += 6; };

  newPage();
  text(T('brand'), { size: 27, weight: 600, color: '#1d6b50' });
  text(T('rpT'), { size: 58, face: head, color: '#0f3631', lh: 1.3 });
  text(T('repOf', { d: L.date(r.at) }), { color: '#4a625c' });
  g.save(); g.translate(W / 2, y + 290); g.scale(1.25, 1.25);
  DIMENSIONS.forEach((d, i) => {
    g.save(); g.rotate(i * 40 * Math.PI / 180);
    g.strokeStyle = '#b9cfc6'; g.lineWidth = 1.2; g.fillStyle = '#eef5f1'; const o = new Path2D(petal(PETAL.R, PETAL.w)); g.fill(o); g.stroke(o);
    const v = r.scores[d.id]; if (v != null) { g.fillStyle = d.color; g.globalAlpha = .88; g.fill(new Path2D(petal(petalLen(v), PETAL.w * (.72 + .28 * v / 100)))); }
    g.restore();
  });
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.fill(); g.textAlign = 'center'; g.fillStyle = '#0f3631'; g.font = `400 40px "Anek",sans-serif`; g.fillText(r.overall + '%', 0, 8); g.font = `400 16px ${body}`; g.fillText(T('overall'), 0, 30); g.restore();
  y += 580;
  text(L.summary(r), { size: 27 }); y += 18;
  for (const id of r.sel) {
    if (y > H - 170) newPage();
    const d = byId(id), v = r.scores[id]; g.font = `600 24px ${body}`; g.fillStyle = '#143430'; g.fillText(X(d.name), M, y + 26);
    g.fillStyle = '#dfeae5'; g.beginPath(); g.roundRect(M + 330, y + 10, 600, 18, 9); g.fill(); g.fillStyle = d.color; g.beginPath(); g.roundRect(M + 330, y + 10, Math.max(18, 6 * v), 18, 9); g.fill();
    g.fillStyle = '#143430'; g.fillText(v + '%', M + 955, y + 26); y += 47;
  }
  const lab = ([id, i]) => X(byId(id).q[i][1]) + ' (' + X(byId(id).name) + ')';
  if (r.concerns.length) { title(T('refT')); text(T('refP')); r.concerns.forEach(k => bullet(lab(k))); text(T('refDoc')); if (L.mind(r)) text(T('refMind'), { weight: 600 }); }
  title(T('strT')); r.strengths.length ? r.strengths.forEach(k => bullet(lab(k))) : text(T('strNone'));
  title(T('impT')); r.improve.length ? r.improve.forEach(id => bullet(X(byId(id).name) + ' ' + r.scores[id] + '%')) : text(T('impNone'));
  title(T('patT')); r.patterns.length ? r.patterns.forEach(k => bullet(lab(k), T('youSaid', { a: X(SCALE[k[2]]) }))) : text(T('patNone'));
  const foc = L.focus(r);
  title(T('guiT')); foc.forEach(id => bullet(X(byId(id).name), X(byId(id).guide)));
  if (r.habits.length) { title(T('habT')); r.habits.forEach(([id, i]) => bullet(X(byId(id).q[i][3]))); }
  title(T('careT')); foc.forEach(id => bullet(X(byId(id).care)));
  title(T('thT')); foc.forEach(id => bullet(X(byId(id).prog)));
  title(T('reT', { d: L.date(r.at + 30 * 864e5) })); text(T('reP'));
  y += 20; text(T('disc'), { size: 21, color: '#4a625c' }); text(T('proto'), { size: 21, color: '#4a625c' });
  pages.forEach((p, i) => { const k = p.getContext('2d'); k.fillStyle = '#4a625c'; k.font = `400 20px ${body}`; k.textAlign = 'right'; k.fillText(T('page', { i: i + 1, n: pages.length }), W - M, H - 50); k.textAlign = 'left'; k.fillText(T('brand'), M, H - 50); });

  // --- minimal PDF writer: one JPEG per page ---
  const enc = new TextEncoder(), out = [], off = []; let len = 0;
  const put = b => { b = typeof b === 'string' ? enc.encode(b) : b; out.push(b); len += b.length; };
  const obj = (n, f) => { off[n] = len; put(n + ' 0 obj\n'); f(); put('\nendobj\n'); };
  put('%PDF-1.4\n');
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2, () => put(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`));
  for (let i = 0; i < pages.length; i++) {
    const n = 3 + i * 3, jpg = new Uint8Array(await (await new Promise(z => pages[i].toBlob(z, 'image/jpeg', .9))).arrayBuffer()), s = 'q 595 0 0 842 0 0 cm /I Do Q';
    obj(n, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`));
    obj(n + 1, () => put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
    obj(n + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`); put(jpg); put('\nendstream'); });
  }
  const at = len, n = off.length;
  put(`xref\n0 ${n}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${n}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
  return new Blob(out, { type: 'application/pdf' });
}
