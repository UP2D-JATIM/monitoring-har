/* Pembacaan sheet dan perhitungan. Sama persis dengan versi sebelumnya; jangan diubah tanpa mencocokkan ulang angkanya. */
/* ---------- pembacaan sheet ---------- */
dash.loader('perencanaan', {description: 'Baris sheet Perencanaan yang punya ID trafo, satu baris per trafo. Prioritas berasal dari file lain; jika semuanya terbaca sama, sheet dibaca ulang paling banyak dua kali.', fn: async ({answer, call, args}) => {
  let v = answer && answer.values;
  if (!Array.isArray(v) || !v.length) throw new Error('Jawaban Google Sheets tidak berisi baris.');
  const t = (r, i) => String(r[i] ?? '').trim();
  const n = (s) => /^-?\d+$/.test(s) ? Number(s) : null;
  const seragam = (a) => new Set(a.slice(1).filter((r) => t(r, 0) && t(r, 9)).map((r) => t(r, 13)).filter(Boolean)).size < 2;
  for (let i = 0; i < 2 && seragam(v); i++) { const l = await call('get_values', args); if (l && Array.isArray(l.values) && l.values.length) v = l.values; }
  const belum = seragam(v);
  const B = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
  const ym = (s) => { const m = s.match(/^([A-Za-z]{3})-(\d{4})$/), i = m ? B.indexOf(m[1].toLowerCase()) : -1; return i < 0 ? null : m[2] + '-' + String(i + 1).padStart(2, '0'); };
  return v.slice(1).filter((r) => t(r, 0)).map((r) => ({id: t(r, 0), gi: t(r, 1), trafo: t(r, 2), zona: t(r, 8), basecamp: t(r, 9), upt: t(r, 11), prioritas: belum ? 'Belum termuat' : t(r, 13), terakhir: t(r, 15), bulan: n(t(r, 17)), rencana: t(r, 19), tempo: ym(t(r, 19)), keterangan: t(r, 20)}));
}});
dash.loader('jadwal', {description: 'Baris sheet InputDraft yang punya uraian. Tanggal mulai diseragamkan ke format tahun-bulan-hari.', fn: ({answer}) => {
  const v = answer && answer.values;
  if (!Array.isArray(v) || !v.length) throw new Error('Jawaban Google Sheets tidak berisi baris.');
  const t = (r, i) => String(r[i] ?? '').trim();
  const M = {jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, aug: 8, ags: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12};
  const iso = (s) => {
    let m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[0];
    m = s.match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
    let d, b, y;
    if (m) [, d, b, y] = m;
    else { m = s.match(/([A-Za-z]{3})[a-z]*\s+(\d{1,2}),\s*(\d{4})/); if (!m) return null; [, b, d, y] = m; }
    const k = M[b.toLowerCase()];
    return k ? y + '-' + String(k).padStart(2, '0') + '-' + String(d).padStart(2, '0') : null;
  };
  return v.map((r, i) => ({baris: i + 2, upt: t(r, 1), lokasi: t(r, 4), uraian: t(r, 5), tegangan: t(r, 6), peralatan: t(r, 8), tanggal: iso(t(r, 12)), selesai: iso(t(r, 13)), jam: t(r, 14), rencana: t(r, 15), mitigasi: t(r, 19), review: t(r, 20), gi: t(r, 22), trafo: t(r, 23)})).slice(1).filter((r) => r.uraian);
}});
dash.loader('kopel', {description: 'Data HAR, kopel, dan beban manuver untuk baris InputDraft yang punya nomor trafo.', fn: ({answer}) => {
  const v = answer && answer.values;
  if (!Array.isArray(v) || !v.length) throw new Error('Jawaban Google Sheets tidak berisi baris.');
  const t = (r, i) => String(r[i] ?? '').trim();
  return v.map((r, i) => ({baris: i + 2, har: t(r, 0), kerja_terakhir: t(r, 1), kopel: t(r, 2), hari_kerja: t(r, 3), sabtu: t(r, 4), minggu: t(r, 5), rekomendasi: t(r, 6), belum: t(r, 7), selisih: t(r, 8), rencana: t(r, 9)})).slice(1).filter((r) => r.har || r.kopel);
}});
dash.loader('realisasi', {description: 'Tabel D di sheet Dashboard: realisasi HAR per bulan, tanpa baris TOTAL.', fn: ({answer}) => {
  const v = (answer && answer.values) || [];
  const t = (r, i) => String(r[i] ?? '').trim();
  const n = (s) => /^-?\d+$/.test(s) ? Number(s) : null;
  const h = v.findIndex((r) => t(r, 0) === 'Bulan');
  if (h < 0) throw new Error('Tabel "Bulan" tidak ditemukan di sheet Dashboard.');
  const out = [];
  for (const r of v.slice(h + 1)) { if (!t(r, 0) || t(r, 0) === 'TOTAL') break; out.push({bulan: t(r, 0), y2025: n(t(r, 1)), y2026: n(t(r, 2)), kum2025: n(t(r, 4)), kum2026: n(t(r, 5))}); }
  return out;
}});
dash.loader('usia', {description: 'Tabel C di sheet Dashboard: jumlah kubikel per zona, tanpa baris TOTAL.', fn: ({answer}) => {
  const v = (answer && answer.values) || [];
  const t = (r, i) => String(r[i] ?? '').trim();
  let c = -1;
  const h = v.findIndex((r) => { c = r.findIndex((x, i) => t(r, i) === 'Zona' && t(r, i + 1) === 'Total Kubikel'); return c >= 0; });
  if (h < 0) throw new Error('Tabel usia per zona tidak ditemukan di sheet Dashboard.');
  const out = [];
  for (const r of v.slice(h + 1)) { if (!t(r, c) || t(r, c) === 'TOTAL') break; out.push({zona: t(r, c), total: Number(t(r, c + 1)), tua: Number(t(r, c + 2)), muda: Number(t(r, c + 3))}); }
  return out;
}});
dash.loader('beban', {description: 'Tabel C2 di sheet Dashboard: trafo dan penyulang berbeban tinggi per zona.', fn: ({answer}) => {
  const v = (answer && answer.values) || [];
  const t = (r, i) => String(r[i] ?? '').trim();
  let c = -1;
  const h = v.findIndex((r) => { c = r.findIndex((x, i) => t(r, i) === 'Zona' && /^Trafo ≥ 80%/.test(t(r, i + 1))); return c >= 0; });
  if (h < 0) throw new Error('Tabel beban per zona tidak ditemukan di sheet Dashboard.');
  const out = [];
  for (const r of v.slice(h + 1)) {
    const z = t(r, c); if (!z) break;
    out.push({zona: z, trafo80: Number(t(r, c + 1)), gi: Number(t(r, c + 2)), penyulang80: Number(t(r, c + 3)), trafo60: Number(t(r, c + 4)), maks: Number(t(r, c + 5).replace('%', '').replace(',', '.'))});
    if (z === 'TOTAL') break;
  }
  return out;
}});

dash.loader('beban_trafo', {description: 'Baris Incoming di sheet summary load. Jenis dan persen beban dibaca terpisah lalu digabung menurut nomor baris.', fn: async ({answer, call, args}) => {
  const [a, b] = await Promise.all(['L', 'W'].map((c) => call('get_values', {...args, range: 'summary load!' + c + '4:' + c + '2507'})));
  const g = answer && answer.values, j = a && a.values, p = b && b.values;
  const t = (v, i, k) => String((v[i] ?? [])[k] ?? '').trim();
  if (!g || !j || !p || t(j, 0, 0) !== 'Jenis' || t(p, 0, 0) !== '% I Nom') throw new Error('Susunan kolom sheet summary load berubah.');
  const out = [];
  for (let i = 1; i < g.length; i++) if (t(j, i, 0) === 'Incoming') { const s = t(p, i, 0).replace('%', '').replace(',', '.'); out.push({gi: t(g, i, 0), trafo: t(g, i, 1), beban: /^\d+(\.\d+)?$/.test(s) ? Number(s) : null}); }
  return out;
}});

/* ---------- perhitungan ---------- */
dash.calc('trafo', {title: 'Status HAR per trafo', description: 'Trafo yang punya basecamp. Kritis ≥ 24 bulan, waspada 18 – 23 bulan. Jadwal dicocokkan lewat gardu induk dan nomor trafo. Padam lain adalah pekerjaan di gardu induk yang sama selain untuk trafo itu.', inputs: ['perencanaan', 'jadwal'], fn: (perencanaan, jadwal) => {
  const k = (s) => s.toUpperCase().replace(/\s+/g, '');
  const per = new Map(), gi = new Map();
  const add = (m, key, v) => { if (!m.has(key)) m.set(key, []); m.get(key).push(v); };
  for (const j of jadwal) { if (!j.gi) continue; add(gi, k(j.gi), j); if (j.trafo) add(per, k(j.gi + j.trafo), j); }
  const awal = (a) => a.map((j) => j.tanggal).filter(Boolean).sort()[0] ?? null;
  return perencanaan.filter((p) => p.basecamp).map((p) => {
    const d = per.get(k(p.id)) ?? [], lain = (gi.get(k(p.gi)) ?? []).filter((j) => !d.includes(j));
    const status = p.bulan === null ? 'Tanpa tanggal' : p.bulan >= 24 ? 'Kritis' : p.bulan >= 18 ? 'Waspada' : 'Aman';
    const ren = p.keterangan.match(/REN [A-Z]{3} \d{4}(?:\s*\(BATAL\))?/g), akhir = ren ? ren[ren.length - 1] : '';
    return {...p, status, terjadwal: d.length > 0, jadwal: awal(d), padam_lain: lain.length, padam_lain_awal: awal(lain), rencana_catatan: !akhir ? '' : /BATAL/.test(akhir) ? 'batal' : 'direncanakan'};
  }).sort((a, b) => (b.bulan ?? -1) - (a.bulan ?? -1) || (a.id < b.id ? -1 : 1));
}});
dash.calc('ringkas', {title: 'Ringkasan status HAR', description: 'Jumlah trafo dan gardu induk per status. Ada padam, batal, dan direncanakan hanya menghitung trafo kritis yang belum terjadwal.', inputs: ['trafo'], fn: (trafo) => {
  const a = trafo.filter((r) => r.status === 'Kritis'), w = trafo.filter((r) => r.status === 'Waspada'), b = a.filter((r) => !r.terjadwal);
  const gi = (x) => new Set(x.map((r) => r.gi)).size;
  return [{total: trafo.length, kritis: a.length, gi_kritis: gi(a), waspada: w.length, gi_waspada: gi(w), waspada_jadwal: w.filter((r) => r.terjadwal).length, terjadwal: a.length - b.length, belum: b.length, ada_padam: b.filter((r) => r.padam_lain > 0).length, batal: b.filter((r) => r.rencana_catatan === 'batal').length, direncanakan: b.filter((r) => r.rencana_catatan === 'direncanakan').length}];
}});
dash.calc('beban_id', {title: 'Beban per trafo', description: 'Beban incoming tertinggi dibanding arus nominal. Jika satu trafo punya lebih dari satu baris incoming, dipakai yang tertinggi.', inputs: ['trafo', 'beban_trafo'], fn: (trafo, beban_trafo) => {
  const k = (s) => s.toUpperCase().replace(/\s+/g, ''), m = new Map();
  for (const b of beban_trafo) if (b.beban !== null) m.set(k(b.gi + b.trafo), Math.max(b.beban, m.get(k(b.gi + b.trafo)) ?? 0));
  return trafo.filter((r) => m.has(k(r.id))).map((r) => ({id: r.id, beban: m.get(k(r.id)), bulan: r.bulan, status: r.status, terjadwal: r.terjadwal}));
}});
dash.calc('beban_berat', {title: 'Kritis berbeban tinggi', description: 'Trafo kritis yang belum terjadwal dengan beban ≥ 80%.', inputs: ['beban_id'], fn: (beban_id) => [{jumlah: beban_id.filter((r) => r.status === 'Kritis' && !r.terjadwal && r.beban >= 80).length}]});
dash.calc('jatuh_tempo', {title: 'Jatuh tempo HAR per bulan', description: '12 bulan sejak bulan jatuh tempo terdekat, untuk trafo yang belum lewat 24 bulan.', inputs: ['trafo'], fn: (trafo) => {
  const a = trafo.filter((r) => r.status !== 'Kritis' && r.tempo), awal = a.map((r) => r.tempo).sort()[0];
  if (!awal) return [];
  const [y, m] = awal.split('-').map(Number);
  return Array.from({length: 12}, (_, i) => { const n = m - 1 + i, bulan = y + Math.floor(n / 12) + '-' + String(n % 12 + 1).padStart(2, '0'); return {bulan, jumlah: a.filter((r) => r.tempo === bulan).length}; });
}});
dash.calc('kebutuhan', {title: 'Kebutuhan HAR 12 bulan', description: 'Trafo yang sudah lewat 24 bulan ditambah yang jatuh tempo. Laju 2026 adalah realisasi 2026 dibagi jumlah bulan yang terisi.', inputs: ['trafo', 'jatuh_tempo', 'realisasi'], fn: (trafo, jatuh_tempo, realisasi) => {
  const s = (a) => a.reduce((x, r) => x + r.jumlah, 0), t = trafo.filter((r) => r.status === 'Kritis').length, r = realisasi.filter((x) => x.y2026 !== null);
  const b6 = t + s(jatuh_tempo.slice(0, 6));
  return [{tunggakan: t, tempo12: s(jatuh_tempo), total: t + s(jatuh_tempo), butuh6: b6, laju6: Math.round(b6 / 6 * 10) / 10, laju: r.length ? Math.round(r.reduce((x, y) => x + y.y2026, 0) / r.length * 10) / 10 : 0}];
}});
dash.calc('per_basecamp', {title: 'Kebutuhan HAR per basecamp', description: 'Trafo kritis dan yang jatuh tempo dalam 12 bulan ke depan, per basecamp.', inputs: ['trafo', 'jatuh_tempo'], fn: (trafo, jatuh_tempo) => {
  const bln = new Set(jatuh_tempo.map((r) => r.bulan)), m = new Map();
  for (const r of trafo) { const o = m.get(r.basecamp) ?? {basecamp: r.basecamp, total: 0, kritis: 0, tempo12: 0}; o.total++; if (r.status === 'Kritis') o.kritis++; else if (bln.has(r.tempo)) o.tempo12++; m.set(r.basecamp, o); }
  return [...m.values()].map((o) => ({...o, kebutuhan: o.kritis + o.tempo12, porsi: Math.round((o.kritis + o.tempo12) / o.total * 100)})).sort((a, b) => b.kebutuhan - a.kebutuhan);
}});
dash.calc('per_hari', {title: 'Pekerjaan per tanggal', description: 'Jumlah pekerjaan menurut tanggal mulai, dipisah antara trafo dan lainnya.', inputs: ['jadwal'], fn: (jadwal) => {
  const m = new Map();
  for (const j of jadwal) if (j.tanggal) { const o = m.get(j.tanggal) ?? {tanggal: j.tanggal, trafo: 0, lain: 0}; j.trafo ? o.trafo++ : o.lain++; m.set(j.tanggal, o); }
  return [...m.values()].sort((a, b) => a.tanggal < b.tanggal ? -1 : 1);
}});
dash.calc('total_realisasi', {title: 'Total realisasi HAR', description: 'Jumlah realisasi seluruh bulan tahun 2025 dan 2026.', inputs: ['realisasi'], fn: (realisasi) => {
  const s = (k) => realisasi.reduce((a, r) => a + (r[k] ?? 0), 0);
  return [{y2025: s('y2025'), y2026: s('y2026'), selisih: s('y2026') - s('y2025')}];
}});
dash.calc('usia_zona', {title: 'Usia kubikel per zona', description: 'Unit ≥ 25 tahun, ≤ 10 tahun, dan sisanya (11 – 24 tahun atau tanpa data usia).', inputs: ['usia'], fn: (usia) => usia.map((u) => ({zona: u.zona, total: u.total, tua: u.tua, tengah: u.total - u.tua - u.muda, muda: u.muda}))});
