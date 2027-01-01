/* Menggambar halaman: menu, pencarian, papan mimic, grafik, tabel, dan rincian trafo. */
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; };
const nf = new Intl.NumberFormat('id-ID');
const BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const tgl = (s) => { if (!s) return ''; const d = new Date(s + 'T00:00:00Z'); return HR[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + BL[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const bln = (s) => BL[Number(s.slice(5)) - 1] + ' ' + s.slice(0, 4);
const rapat = (s) => s.toUpperCase().replace(/\s+/g, '');
const pesan = (s) => s === 'error' ? 'Bagian data ini tidak bisa dibaca.' : 'Memuat data…';
const siap = (box, id) => { const s = dash.data(id); if (s.status === 'ok') return s.data; box.replaceChildren(el('div', 'pesan', pesan(s.status))); return null; };
const barisPesan = (tb, n, t) => { const tr = el('tr'), td = el('td', 'pesan', t); td.colSpan = n; tr.append(td); tb.replaceChildren(tr); return null; };
const isi = (tb, id, n) => { const s = dash.data(id); return s.status === 'ok' ? s.data : barisPesan(tb, n, pesan(s.status)); };

const WARNA = {Kritis: 'var(--kritis)', Waspada: 'var(--waspada)', Aman: 'var(--aman)', 'Tanpa tanggal': 'var(--tanpa)'};
const KELAS = {Kritis: 'k-kritis', Waspada: 'k-waspada', Aman: 'k-aman', 'Tanpa tanggal': 'k-tanpa'};
const label = (status) => { const s = el('span', 'label'); s.append(el('span', 'titik ' + KELAS[status]), status); return s; };
const sel = {basecamp: '', prioritas: '', status: '', cariT: '', upt: '', tanggal: '', cariK: '', hanya: false, semua: false, gi: '', chip: '', urut: 'bulan', naik: false, laju: null};
const beban = () => { const s = dash.data('beban_id'); return new Map(s.status === 'ok' ? s.data.map((r) => [r.id, r.beban]) : []); };
const persen = (m, id) => m.has(id) ? nf.format(m.get(id)) : '–';

/* ---------- keterangan melayang ---------- */
const tip = el('div', 'tip'); tip.hidden = true; document.body.append(tip);
const tipOn = (node, text) => {
  const show = () => {
    tip.textContent = text; tip.hidden = false;
    const r = node.getBoundingClientRect(), y = r.top - tip.offsetHeight - 8;
    tip.style.left = Math.max(6, Math.min(r.left + r.width / 2 - tip.offsetWidth / 2, document.documentElement.clientWidth - tip.offsetWidth - 6)) + 'px';
    tip.style.top = (y < 6 ? Math.min(r.bottom + 8, innerHeight - tip.offsetHeight - 6) : y) + 'px';
  };
  const hide = () => { tip.hidden = true; };
  node.addEventListener('pointerenter', show); node.addEventListener('pointerleave', hide);
  node.addEventListener('focus', show); node.addEventListener('blur', hide); node.addEventListener('click', hide);
};
addEventListener('scroll', () => { tip.hidden = true; }, true);

/* ---------- menu ---------- */
const BAGIAN = [...document.querySelectorAll('.bagian')].map((s) => s.id);
const menu = (buka) => { $('sisi').classList.toggle('buka', buka); $('tirai').hidden = !buka; $('buka-menu').setAttribute('aria-expanded', String(buka)); };
/* Halaman yang terbuka dicatat di riwayat peramban, bukan di alamat, supaya alamat web tetap pendek. Tombol Kembali tetap jalan. */
let rute = '';
const keRute = (id, ganti) => { rute = id; history[ganti ? 'replaceState' : 'pushState']({rute: id}, '', location.pathname); tampil(); };
const tampil = () => {
  const isian = rute.startsWith('input-') && Object.hasOwn(MASUKAN, rute.slice(6)) ? rute.slice(6) : '';
  const id = isian ? 'input' : BAGIAN.includes(rute) && rute !== 'input' ? rute : BAGIAN[0], hal = isian ? rute : id;
  tip.hidden = true;
  document.querySelectorAll('.bagian').forEach((s) => { s.hidden = s.id !== id; });
  document.querySelectorAll('.sisi nav a').forEach((a) => a.hash === '#' + hal ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (isian) { if ($('sub-input').querySelector('a[href="#' + hal + '"]')) subInput(true); bukaInput(isian); }
  menu(false); scrollTo(0, 0); dash.gambarSemua(); segarkanHari();
};

/* ---------- input data: halaman Google Apps Script di dalam bingkai ---------- */
const ALAMAT_INPUT = 'https://script.google.com/macros/s/AKfycbxtDUttqUyA-YMJ_btJjY1BSoJGBooezLkD6kfdI_3IWmpk-TVjSBQbwJ5ODYEwhcQ8/exec';
const ASAL_INPUT = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/;
const MASUKAN = {
  realisasi: ['Realisasi HAR', 'Pilih trafo, lalu isi tanggal HAR. Sheet Perencanaan dan Dashboard ikut berubah lewat rumusnya.'],
  rencana: ['Perencanaan', 'Ubah keterangan, siklus, UPT, dan riwayat HAR 2021 sampai 2024. HAR 2025 ke atas diisi lewat menu Realisasi HAR.'],
  rot: ['ROT', 'Rencana Operasi Tahunan: jadwal padam setahun, diambil dari sheet Gabungan.'],
  rob: ['ROB', 'Rencana Operasi Bulanan. Pilih tahun dan bulannya; yang tampil pertama adalah bulan terbaru di tahun berjalan.'],
  rom: ['ROM', 'Rencana Operasi Mingguan, Jumat sampai Kamis. Pilih minggu, atau isi tanggal awal dan akhir.'],
  roh: ['ROH', 'Rencana Operasi Harian. Tabel A dan B tersusun sendiri dari ROM, monitoring padam, dan jadwal KP. Tabel C diunggah dari Excel.'],
  jurnal: ['Realisasi ROH', 'Jadwal trafo di ROH dicocokkan dengan jurnal pelepasan PMT. Jam mulai dan selesai diambil dari PMT incoming.'],
  rekap: ['Rekap pekerjaan', 'Semua pekerjaan trafo yang sudah selesai masuk ke sini otomatis. Tekan gardu induknya untuk melihat rincian dan mengisi kendala.'],
  evaluasi: ['Evaluasi pekerjaan', 'Ketepatan waktu, pekerjaan batal, pembebanan, musim, dan kendala.'],
  kopel: ['Kopel', 'Kemampuan manuver kopel antartrafo. Persen beban: kuning mulai 80%, merah mulai 100%.'],
  aset: ['Master aset', 'Data kubikel 20 kV per gardu induk. Pilih satu kubikel untuk melihat semua datanya.'],
  beban: ['Beban trafo', 'Beban tertinggi trafo dan penyulang. Persen I nom: kuning mulai 60%, merah mulai 80%.']
};
let bingkai = null, lawan = null, isianKini = '', batasTunggu, lamaTunggu = false;
const subInput = (buka) => { $('sub-input').hidden = !buka; $('buka-input').setAttribute('aria-expanded', String(buka)); };
/* Tanpa submenu terbuka, halaman input hanya diminta menyiapkan datanya. */
const kirimInput = () => { if (lawan) lawan.jendela.postMessage({har: isianKini ? 'tampil' : 'siapkan', tab: isianKini, tema: document.documentElement.dataset.tema}, lawan.asal); };
const tutupInput = () => { clearTimeout(batasTunggu); if (bingkai) bingkai.remove(); bingkai = lawan = null; isianKini = ''; lamaTunggu = false; kosongkanHari(); };
const bukaInput = (nama) => {
  isianKini = nama; $('input-kabar').hidden = true;
  $('input-judul').textContent = MASUKAN[nama][0]; $('input-info').textContent = MASUKAN[nama][1];
  if ($('aplikasi').hidden) return;
  /* percobaan di belakang layar yang gagal diulang saat submenu diklik */
  if (bingkai && !lawan && lamaTunggu) { tutupInput(); isianKini = nama; }
  if (bingkai) kirimInput(); else siapkanInput();
};
/* Dijalankan sejak login supaya submenu langsung tampil saat diklik. */
const siapkanInput = () => {
  $('input-tunggu').hidden = false; $('input-tunggu').textContent = 'Membuka halaman input' + String.fromCharCode(8230);
  bingkai = el('iframe'); bingkai.title = 'Input data HAR'; bingkai.src = ALAMAT_INPUT + '?web=1';
  $('bingkai').prepend(bingkai);
  batasTunggu = setTimeout(() => { lamaTunggu = true; hari.galat = 'Status hari ini dibaca lewat akun Google. Pastikan peramban ini sudah masuk ke akun yang punya izin, lalu muat ulang halaman ini.'; dash.draw('hari-ini'); $('input-tunggu').textContent = 'Halaman input belum terbuka.\nPastikan peramban ini sudah masuk ke akun Google yang punya izin, lalu muat ulang halaman ini.'; const a = el('a'); a.href = ALAMAT_INPUT; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Buka halaman input di tab baru'; $('input-tunggu').append(a); }, 20000);
};
/* Pesan hanya diterima dari jendela di dalam bingkai input. */
const dariBingkai = (w) => { for (let i = 0; i < 5 && bingkai; i++) { if (w === bingkai.contentWindow) return true; if (w === w.parent) return false; w = w.parent; } return false; };
addEventListener('message', (e) => {
  if (!e.data || !ASAL_INPUT.test(e.origin) || !dariBingkai(e.source)) return;
  if (e.data.har === 'aktif') dash.aktif();
  if (e.data.har === 'siap') { lawan = {jendela: e.source, asal: e.origin}; clearTimeout(batasTunggu); lamaTunggu = false; $('input-tunggu').hidden = true; mintaHari(); kirimInput(); }
  if (e.data.har === 'hari') terimaHari(e.data);
  if (e.data.har === 'tertahan' && Object.hasOwn(MASUKAN, e.data.tab) && e.data.tab !== isianKini) {
    keRute('input-' + e.data.tab, true);
    $('input-kabar').textContent = 'Simpan atau batalkan dulu isian yang sedang terbuka, lalu pindah menu.'; $('input-kabar').hidden = false;
  }
});
$('buka-input').addEventListener('click', () => { const b = $('sub-input').hidden; subInput(b); if (b) $('sub-input').scrollIntoView({block: 'nearest'}); });
$('keluar').addEventListener('click', tutupInput);
dash.onData(() => { if (bingkai) return; if (rute.startsWith('input-')) tampil(); else siapkanInput(); });

/* ---------- pekerjaan hari ini: dikirim halaman input, yang membacanya dari jurnal dan ROH ---------- */
const hari = {isi: null, galat: '', umur: 0, geser: 0, minta: 0}, SEGAR_HARI = 180000;
/* Angka tanggal spreadsheet, waktu Jawa Timur. */
const jamWib = () => Date.now() / 864e5 + 25569 + 7 / 24;
const saatHari = () => jamWib() + hari.geser;
const lamaWaktu = (v) => { const m = Math.max(0, Math.round(v * 1440)), j = Math.floor(m / 60); return [j ? j + ' jam' : '', m % 60 || !j ? m % 60 + ' menit' : ''].filter(Boolean).join(' '); };
const jamHari = (v) => { const m = Math.round(v * 1440), d = Math.floor(m / 1440), t = new Date((d - 25569) * 864e5), j = String(Math.floor(m % 1440 / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); return d === hari.isi.tanggal ? j : t.getUTCDate() + ' ' + BL[t.getUTCMonth()] + ' ' + j; };
const mintaHari = (segar) => { if (!lawan) return; hari.minta = Date.now(); $('hari-muat').disabled = true; lawan.jendela.postMessage({har: 'hari', segar: !!segar}, lawan.asal); };
const segarkanHari = () => { if (lawan && !$('aplikasi').hidden && !$('ringkasan').hidden && !document.hidden && Date.now() - hari.minta > SEGAR_HARI) mintaHari(); };
const kosongkanHari = () => { Object.assign(hari, {isi: null, galat: '', umur: 0, geser: 0, minta: 0}); $('hari-jam').textContent = ''; $('hari-muat').disabled = false; dash.draw('hari-ini'); };
const terimaHari = (p) => {
  $('hari-muat').disabled = false; hari.galat = p.galat || '';
  if (p.isi) { hari.isi = p.isi; hari.umur = Date.now(); hari.geser = p.isi.saat - jamWib(); if (Math.abs(hari.geser) < 5 / 1440) hari.geser = 0; }
  dash.draw('hari-ini');
};
$('hari-muat').addEventListener('click', () => { if (lawan) mintaHari(true); });
setInterval(() => { segarkanHari(); if (hari.isi) dash.draw('hari-ini'); }, 30000);
document.addEventListener('visibilitychange', () => segarkanHari());
const WARNA_HARI = {'On progres': 'k-waspada', Normal: 'k-baik', 'Belum mulai': 'k-tanpa'};
dash.draw('hari-ini', (box) => {
  const h = hari.isi; $('hari-jam').textContent = h ? 'Dibaca ' + new Intl.DateTimeFormat('id-ID', {hour: '2-digit', minute: '2-digit'}).format(hari.umur) : '';
  const galat = hari.galat ? [el('p', 'pesan', hari.galat + (h ? ' Yang tampil masih bacaan sebelumnya.' : ''))] : [];
  if (!h) { box.replaceChildren(...(galat.length ? galat : [el('p', 'pesan', 'Memuat pekerjaan hari ini' + String.fromCharCode(8230))])); return; }
  const kini = saatHari(), lewat = (r) => r.status === 'On progres' && r.batas && kini > r.batas, n = (s) => h.baris.filter((r) => !r.lanjut && r.status === s).length;
  const tulis = new Date((h.tanggal - 25569) * 864e5), tanggal = tgl(tulis.toISOString().slice(0, 10));
  if (!h.baris.length) { box.replaceChildren(...galat, el('p', 'pesan', (h.rom ? 'Tidak ada pekerjaan trafo di ROH untuk ' : 'ROM untuk minggu ini belum ada di spreadsheet, dan jurnal belum mencatat trafo yang dilepas pada ') + tanggal + '.')); return; }
  const baris = (r) => {
    const nama = el('td'), status = el('td', 'nw'), st = el('span', 'label'), sisa = el('span', 'sisa-hari'), t = lewat(r);
    nama.append(el('strong', '', r.gi), ', ' + r.alat, el('small', 'kerja-hari', r.kerja)); nama.title = r.kerja;
    st.append(el('span', 'titik ' + (WARNA_HARI[r.status] || 'k-kritis')), r.status); status.append(st);
    const akhir = r.normal || kini, durasi = !r.lepas || r.status === 'Jam perlu diperiksa' ? '–' : lamaWaktu(r.lama || akhir - r.lepas);
    let hasil = '', telat = false;
    if (r.status === 'On progres') { if (r.batas) { telat = t; hasil = t ? 'Lewat ' + lamaWaktu(kini - r.batas) : 'Sisa ' + lamaWaktu(r.batas - kini); } }
    else if (r.status === 'Normal') { if (r.batas) { const m = Math.round((r.normal - r.batas) * 1440); telat = m > 0; hasil = m > 0 ? 'Terlambat ' + lamaWaktu(m / 1440) : m < 0 ? 'Lebih cepat ' + lamaWaktu(-m / 1440) : 'Tepat waktu'; } }
    else if (r.status === 'Belum mulai' && r.dari && kini > r.dari) hasil = 'Mundur ' + lamaWaktu(kini - r.dari);
    else if (r.status === 'Belum mulai' && r.dari) hasil = 'Rencana mulai ' + jamHari(r.dari);
    if (!r.roh) hasil = 'Tidak ada di ROH';
    sisa.textContent = hasil; if (telat) sisa.classList.add('telat-hari'); if (hasil) status.append(sisa);
    return tr(nama, status, td(durasi, 'nw'), td(r.lepas ? jamHari(r.lepas) : '–', 'nw'), td(r.batas ? jamHari(r.batas) : '–', 'nw'), td(r.normal ? jamHari(r.normal) : '–', 'nw'));
  };
  const nilai = (r) => lewat(r) ? 0 : ['On progres', 'Jam perlu diperiksa', 'Belum tercatat', 'Belum mulai', 'Normal'].indexOf(r.status) + 1;
  const tabel = (a) => { const g = el('div', 'gulir'), t = el('table', 'tbl-hari'), kepala = el('tr'), b = el('tbody'); ['Pekerjaan', 'Status', 'Durasi', 'Mulai', 'Batas selesai', 'Normal'].forEach((x) => kepala.append(el('th', '', x))); const hd = el('thead'); hd.append(kepala); b.append(...[...a].sort((x, y) => nilai(x) - nilai(y) || x.dari - y.dari).map(baris)); t.append(hd, b); g.append(t); return g; };
  const ini = h.baris.filter((r) => !r.lanjut), lanjut = h.baris.filter((r) => r.lanjut), telat = ini.filter(lewat).length, isi = [...galat];
  if (ini.length) {
    const k = el('p', 'hari-jumlah');
    k.append(...['On progres', 'Normal', 'Belum mulai'].map((s) => { const x = el('span'); x.append(el('b', '', n(s)), ' ' + s.toLowerCase()); return x; }));
    if (telat) { const x = el('span', 'telat-hari'); x.append(el('b', '', telat), ' lewat batas'); k.append(x); }
    isi.push(k, tabel(ini));
  } else isi.push(el('p', 'pesan', (h.rom ? 'Tidak ada pekerjaan trafo di ROH untuk ' : 'ROM untuk minggu ini belum ada di spreadsheet. Jurnal juga belum mencatat trafo yang dilepas pada ') + tanggal + '.'));
  if (lanjut.length) isi.push(el('h3', '', 'Belum ditutup dari hari sebelumnya'), el('p', 'ket', 'Batas selesainya sudah lewat, tetapi jam normal di jurnal masih kosong. Kalau pekerjaannya sudah selesai, lengkapi jurnalnya.'), tabel(lanjut));
  const gulir = [...box.querySelectorAll('.gulir')].map((g) => [g.scrollLeft, g.scrollTop]);
  box.replaceChildren(...isi); box.querySelectorAll('.gulir').forEach((g, i) => { if (gulir[i]) [g.scrollLeft, g.scrollTop] = gulir[i]; });
});
const buka = (id) => { if (rute === id) tampil(); else keRute(id); };
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); buka(a.hash.slice(1));
});
addEventListener('popstate', (e) => { if (location.hash) return; rute = e.state && e.state.rute || ''; tampil(); });
/* tautan lama yang masih memakai # tetap dikenali, lalu alamatnya dirapikan */
addEventListener('hashchange', () => { if (location.hash) keRute(location.hash.slice(1), true); });
addEventListener('masuk-awal', () => keRute('ringkasan', true));
if (location.hash) history.replaceState(null, '', location.pathname);
$('buka-menu').addEventListener('click', () => { menu(true); document.querySelector('.sisi nav a').focus(); });
$('tirai').addEventListener('click', () => menu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('sisi').classList.contains('buka')) { menu(false); $('buka-menu').focus(); } });

const tema = (t) => { document.documentElement.dataset.tema = t; const nama = t === 'gelap' ? 'Mode terang' : 'Mode gelap'; $('tema').title = nama; $('tema').setAttribute('aria-label', nama); $('tema').querySelector('use').setAttribute('href', t === 'gelap' ? '#i-matahari' : '#i-bulan'); };
let temaAwal = 'terang'; try { temaAwal = localStorage.getItem('tema') === 'gelap' ? 'gelap' : 'terang'; } catch (e) { /* penyimpanan diblokir */ }
tema(temaAwal);
$('tema').addEventListener('click', () => { const t = document.documentElement.dataset.tema === 'gelap' ? 'terang' : 'gelap'; tema(t); kirimInput(); try { localStorage.setItem('tema', t); } catch (e) { /* penyimpanan diblokir */ } });

/* ---------- papan mimic ---------- */
const teksTrafo = (r, b) => r.id + '\n' + r.status + (r.bulan === null ? '' : ', ' + r.bulan + ' bulan') + (b === undefined ? '' : '\nBeban ' + nf.format(b) + '%') + '\n' + r.prioritas + '\n' + (r.terjadwal ? 'Padam ' + (tgl(r.jadwal) || 'terjadwal') : 'Belum terjadwal');
let sudahNyala = false;
dash.draw('mimic', (box) => {
  const d = siap(box, 'trafo'); if (!d) return;
  if (!sudahNyala) { sudahNyala = true; $('mimic').classList.add('nyala'); setTimeout(() => $('mimic').classList.remove('nyala'), 2200); }
  const m = beban(), g = new Map(), n = (a, s) => a.filter((r) => r.status === s).length;
  for (const r of d) { if (!g.has(r.basecamp)) g.set(r.basecamp, []); g.get(r.basecamp).push(r); }
  box.replaceChildren(...[...g].sort((a, b) => n(b[1], 'Kritis') - n(a[1], 'Kritis')).map(([nama, a], i) => {
    const w = el('div', 'cabang'), h = el('div', 'pmt'), t = el('div'), c = el('div', 'sel'), k = n(a, 'Kritis');
    w.style.setProperty('--n', i);
    t.append(el('strong', '', nama), el('small', '', n(a, 'Waspada') + ' waspada dari ' + a.length + ' trafo'));
    h.append(el('b', k ? '' : 'nol', k), t);
    for (const r of a) { const s = el('button'); s.type = 'button'; s.tabIndex = -1; s.setAttribute('aria-label', r.id + ', ' + r.status); s.style.borderColor = WARNA[r.status]; s.style.background = r.terjadwal ? 'none' : WARNA[r.status]; tipOn(s, teksTrafo(r, m.get(r.id))); s.addEventListener('click', () => rinci(r.id)); c.append(s); }
    w.append(h, c); return w;
  }));
});

/* ---------- grafik ---------- */
const NS = 'http://www.w3.org/2000/svg';
const sv = (t, a, text) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; return e; };
dash.draw('matriks', (box) => {
  const b = siap(box, 'beban_id'), d = siap(box, 'trafo'); if (!b || !d) return;
  const info = new Map(d.map((r) => [r.id, r])), a = b.filter((r) => r.bulan !== null);
  const W = Math.max(260, box.clientWidth), H = 400, L = 36, R = 12, T = 24, B = 44, mx = Math.max(30, ...a.map((r) => r.bulan)) + 2, my = Math.max(100, ...a.map((r) => r.beban));
  const x = (n) => L + n / mx * (W - L - R), y = (n) => T + (1 - n / my) * (H - T - B);
  const s = sv('svg', {viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': 'Sebaran ' + a.length + ' trafo menurut bulan sejak HAR terakhir dan beban'});
  const zona = sv('rect', {x: x(24), y: y(my), width: x(mx) - x(24), height: y(80) - y(my)}); zona.style.cssText = 'fill:var(--kritis);opacity:.16'; s.append(zona);
  const garis = (o, c) => { const g = sv('line', o); g.style.stroke = c; s.append(g); };
  for (const n of [0, 20, 40, 60, 80, 100]) { garis({x1: L, x2: W - R, y1: y(n), y2: y(n)}, n === 80 ? 'var(--redup)' : 'var(--grid)'); s.append(sv('text', {x: L - 7, y: y(n) + 4, 'text-anchor': 'end'}, n)); }
  for (let n = 0; n <= mx; n += 6) if (n % 12 === 0 || W > 420) s.append(sv('text', {x: x(n), y: H - B + 19, 'text-anchor': 'middle'}, n));
  garis({x1: x(24), x2: x(24), y1: T, y2: H - B}, 'var(--redup)');
  s.append(sv('text', {x: W - R, y: H - 4, 'text-anchor': 'end'}, 'Bulan sejak HAR terakhir'), sv('text', {x: 0, y: 12}, 'Beban (% arus nominal)'));
  const urut = {Aman: 0, Waspada: 1, Kritis: 2}, hits = [], label = [];
  for (const r of [...a].sort((p, q) => urut[p.status] - urut[q.status])) {
    const c = sv('circle', {cx: x(r.bulan), cy: y(r.beban), r: r.status === 'Aman' ? 4 : 5.5}), w = WARNA[r.status];
    c.style.cssText = r.terjadwal ? 'fill:var(--panel);stroke:' + w + ';stroke-width:2.5' : 'fill:' + w + ';stroke:var(--panel);stroke-width:1.5'; s.append(c);
    const h = sv('circle', {cx: x(r.bulan), cy: y(r.beban), r: 10}); h.style.cssText = 'fill:transparent;cursor:pointer'; hits.push([h, r]);
    if (r.status === 'Kritis' && !r.terjadwal && r.beban >= 80) { const kiri = x(r.bulan) > W - 130; label.push(sv('text', {class: 'nama', x: x(r.bulan) + (kiri ? -10 : 10), y: y(r.beban) + 4, 'text-anchor': kiri ? 'end' : 'start'}, r.id)); }
  }
  s.append(...label); box.replaceChildren(s);
  for (const [h, r] of hits) { s.append(h); tipOn(h, teksTrafo(info.get(r.id), r.beban)); h.addEventListener('click', () => rinci(r.id)); }
});
const batang = (h, c, cls) => { const b = el('div', 'batang' + (cls ? ' ' + cls : '')); b.style.height = h + '%'; b.style.background = c; return b; };
const kolom = (box, rows) => {
  const max = Math.max(1, ...rows.map((r) => r.n)) * 1.14, cols = el('div', 'kolom'), ax = el('div', 'sumbu');
  for (const r of rows) { const c = el('div'), b = batang(r.n / max * 100, r.c, 'lebar'); b.append(el('em', '', nf.format(r.n))); c.append(b); tipOn(c, r.t); cols.append(c); ax.append(el('span', '', r.l)); }
  box.replaceChildren(cols, ax);
};
dash.draw('tempo', (box) => {
  const d = siap(box, 'jatuh_tempo'), k = siap(box, 'kebutuhan'); if (!d || !k) return;
  kolom(box, [{n: k[0].tunggakan, c: 'var(--kritis)', l: 'Lewat', t: 'Sudah lewat 24 bulan: ' + k[0].tunggakan + ' trafo'}, ...d.map((r) => ({n: r.jumlah, c: 'var(--seri1)', l: BL[Number(r.bulan.slice(5)) - 1], t: bln(r.bulan) + '\nJatuh tempo: ' + r.jumlah + ' trafo'}))]);
});
dash.draw('realisasi', (box) => {
  const d = siap(box, 'realisasi'); if (!d) return;
  const max = Math.max(1, ...d.flatMap((r) => [r.y2025 ?? 0, r.y2026 ?? 0])) * 1.12, cols = el('div', 'kolom'), ax = el('div', 'sumbu');
  for (const r of d) {
    const c = el('div'), b = batang((r.y2026 ?? 0) / max * 100, 'var(--seri1)'); if (r.y2026 !== null) b.append(el('em', '', r.y2026));
    c.append(batang((r.y2025 ?? 0) / max * 100, 'var(--abu)'), b);
    tipOn(c, r.bulan + '\n2025: ' + (r.y2025 ?? '–') + '\n2026: ' + (r.y2026 ?? '–') + '\nKumulatif: ' + (r.kum2025 ?? '–') + ' dan ' + (r.kum2026 ?? '–'));
    cols.append(c); ax.append(el('span', '', r.bulan.slice(0, 3)));
  }
  box.replaceChildren(cols, ax);
});
dash.draw('usia', (box) => {
  const d = siap(box, 'usia_zona'); if (!d) return;
  const max = Math.max(1, ...d.map((r) => r.total)), B = [['tua', '25 tahun ke atas', 'var(--seri1)'], ['tengah', '11 – 24 tahun atau tanpa data', 'var(--abu)'], ['muda', '10 tahun ke bawah', 'var(--seri2)']];
  box.replaceChildren(...d.map((r) => {
    const w = el('div', 'baris-zona'), t = el('div', 'lintasan');
    for (const [k, , c] of B) if (r[k] > 0) { const s = el('i'); s.style.cssText = 'width:' + r[k] / max * 100 + '%;background:' + c; t.append(s); }
    w.append(el('span', '', r.zona), t, el('span', '', nf.format(r.total)));
    tipOn(w, r.zona + '\n' + B.map(([k, n]) => n + ': ' + nf.format(r[k])).join('\n') + '\nTotal: ' + nf.format(r.total)); return w;
  }));
});
const gambarK = () => ['hari', 'n-kerja', 'tbl-kerja'].forEach((n) => dash.draw(n));
dash.draw('hari', (box) => {
  const d = siap(box, 'per_hari'); if (!d) return;
  if (!d.length) { box.replaceChildren(el('div', 'pesan', 'Belum ada tanggal di jadwal.')); return; }
  const max = Math.max(1, ...d.map((r) => r.trafo + r.lain)), cols = el('div', 'kolom'), ax = el('div', 'sumbu'), padat = box.clientWidth / d.length < 24;
  d.forEach((r, i) => {
    const on = sel.tanggal === r.tanggal, c = el('button', 'kol'), s = batang((r.trafo + r.lain) / max * 100, 'none', 'tumpuk' + (sel.tanggal && !on ? ' pudar' : ''));
    c.type = 'button'; c.setAttribute('aria-pressed', String(on)); c.setAttribute('aria-label', tgl(r.tanggal) + ', ' + (r.trafo + r.lain) + ' pekerjaan');
    for (const [n, w] of [[r.lain, 'var(--abu)'], [r.trafo, 'var(--seri1)']]) if (n) { const p = el('div'); p.style.cssText = 'flex:' + n + ' 0 0;background:' + w; s.append(p); }
    c.append(s); tipOn(c, tgl(r.tanggal) + '\nTrafo: ' + r.trafo + '\nLainnya: ' + r.lain);
    c.addEventListener('click', () => { sel.tanggal = on ? '' : r.tanggal; sel.semua = false; gambarK(); });
    cols.append(c); ax.append(el('span', '', padat && i % 3 ? '' : Number(r.tanggal.slice(8))));
  });
  box.replaceChildren(cols, ax);
});

/* ---------- simulasi ---------- */
const laju = () => { const k = dash.data('kebutuhan'); return sel.laju ?? (k.status === 'ok' ? Math.round(k.data[0].laju * 2) / 2 : null); };
const simulasi = () => {
  const d = dash.data('jatuh_tempo'), k = dash.data('kebutuhan'), l = laju(); if (d.status !== 'ok' || k.status !== 'ok') return null;
  let sisa = k.data[0].tunggakan;
  return d.data.map((r) => { sisa = Math.max(0, sisa + r.jumlah - l); return {bulan: r.bulan, sisa: Math.ceil(sisa)}; });
};
dash.draw('laju-nilai', (e) => { const l = laju(); e.textContent = l === null ? '—' : nf.format(l); });
dash.draw('simulasi-teks', (e) => {
  const s = simulasi(); if (!s || !s.length) { e.textContent = '—'; return; }
  const p = s.reduce((a, b) => b.sisa > a.sisa ? b : a), i = s.findIndex((r) => r.sisa === 0), z = s[s.length - 1];
  e.textContent = 'Dengan ' + nf.format(laju()) + ' HAR per bulan, ' + (i >= 0 ? 'trafo yang lewat siklus habis pada ' + bln(s[i].bulan) + '.' : 'masih ada ' + z.sisa + ' trafo yang lewat siklus pada akhir ' + bln(z.bulan) + '.') + (p.sisa > 0 ? ' Puncaknya ' + p.sisa + ' trafo pada akhir ' + bln(p.bulan) + '.' : '');
});
dash.draw('simulasi', (box) => { if (!siap(box, 'jatuh_tempo') || !siap(box, 'kebutuhan')) return; kolom(box, simulasi().map((r) => ({n: r.sisa, c: 'var(--kritis)', l: BL[Number(r.bulan.slice(5)) - 1], t: 'Akhir ' + bln(r.bulan) + ' (simulasi)\nLewat siklus: ' + r.sisa + ' trafo'}))); });
const gambarSim = () => ['laju-nilai', 'simulasi-teks', 'simulasi'].forEach((n) => dash.draw(n));
const setelLaju = () => { const l = laju(); if (l !== null) $('laju').value = l; };
dash.onData(setelLaju);
$('laju').addEventListener('input', (e) => { sel.laju = Number(e.target.value); gambarSim(); });
$('laju-reset').addEventListener('click', () => { sel.laju = null; setelLaju(); gambarSim(); });

/* ---------- tabel ---------- */
const taut = (teks, f, ket) => { const b = el('button', 'taut', teks); b.type = 'button'; if (ket) b.setAttribute('aria-label', ket); b.addEventListener('click', f); return b; };
const td = (v, cls) => { const e = el('td', cls); e.append(v); return e; };
const tr = (...sel) => { const e = el('tr'); e.append(...sel); return e; };
const angka = (tb, id, kunci) => { const d = isi(tb, id, kunci.length); if (d) tb.replaceChildren(...d.map((r) => tr(...kunci.map((k, i) => td(i ? nf.format(r[k]) : r[k], i ? 'num' : 'nw'))))); };
dash.draw('tbl-basecamp', (tb) => angka(tb, 'per_basecamp', ['basecamp', 'total', 'kritis', 'tempo12', 'kebutuhan', 'porsi']));
dash.draw('tbl-beban', (tb) => angka(tb, 'beban', ['zona', 'trafo80', 'gi', 'penyulang80', 'trafo60', 'maks']));
const bukaGI = (gi) => { if ($('rinci').open) $('rinci').close(); kosongkanK(); sel.gi = gi; buka('jadwal'); };
dash.draw('tbl-tindakan', (tb) => {
  const d = isi(tb, 'trafo', 7); if (!d) return;
  const m = beban(), f = {padam: (r) => r.padam_lain > 0, batal: (r) => r.rencana_catatan === 'batal', rencana: (r) => r.rencana_catatan === 'direncanakan', beban: (r) => (m.get(r.id) ?? 0) >= 80}[sel.chip] ?? (() => true);
  const v = (r) => sel.urut === 'beban' ? m.get(r.id) ?? -1 : r[sel.urut] ?? -1;
  const a = d.filter((r) => r.status === 'Kritis' && !r.terjadwal && f(r)).sort((x, y) => (v(x) < v(y) ? -1 : v(x) > v(y) ? 1 : 0) * (sel.naik ? 1 : -1) || (y.bulan ?? 0) - (x.bulan ?? 0));
  if (!a.length) return barisPesan(tb, 7, 'Tidak ada trafo dalam kelompok ini.');
  tb.replaceChildren(...a.map((r) => {
    const p = el('td', 'nw');
    if (r.padam_lain) p.append(taut(r.padam_lain + ' pekerjaan', () => bukaGI(r.gi), 'Lihat ' + r.padam_lain + ' pekerjaan di ' + r.gi), r.padam_lain_awal ? ', mulai ' + tgl(r.padam_lain_awal) : ''); else p.textContent = 'Tidak ada';
    return tr(td(taut(r.id, () => rinci(r.id)), 'nw'), td(r.prioritas, 'nw'), td(String(r.bulan), 'num'), td(persen(m, r.id), 'num'), td(r.basecamp, 'nw'), td(r.keterangan.replace(/\s*\n\s*/g, ' ') || '–', 'catatan'), p);
  }));
});
const saringT = (d) => { const q = rapat(sel.cariT); return d.filter((r) => (!sel.basecamp || r.basecamp === sel.basecamp) && (!sel.prioritas || r.prioritas === sel.prioritas) && (!sel.status || r.status === sel.status) && (!q || rapat(r.id + ' ' + r.gi).includes(q))); };
const gambarT = () => ['n-trafo', 'tbl-trafo'].forEach((n) => dash.draw(n));
dash.draw('n-trafo', (e) => { const s = dash.data('trafo'); e.textContent = s.status === 'ok' ? nf.format(saringT(s.data).length) + ' dari ' + nf.format(s.data.length) + ' trafo' : '—'; });
dash.draw('tbl-trafo', (tb) => {
  const d = isi(tb, 'trafo', 10); if (!d) return; const a = saringT(d), m = beban();
  if (!a.length) return barisPesan(tb, 10, 'Tidak ada trafo yang cocok. Ubah atau hapus filter.');
  tb.replaceChildren(...a.map((r) => tr(td(taut(r.id, () => rinci(r.id)), 'nw'), td(label(r.status)), td(String(r.bulan ?? '–'), 'num'), td(r.terakhir || '–', 'nw'), td(r.rencana || '–', 'nw'), td(persen(m, r.id), 'num'), td(r.prioritas, 'nw'), td(r.basecamp, 'nw'), td(r.upt || '–', 'nw'), td(r.terjadwal ? tgl(r.jadwal) || 'Terjadwal' : '–', 'nw'))));
});
const saringK = (d) => { const q = sel.cariK.toLowerCase().trim(); return d.filter((r) => (!sel.upt || r.upt === sel.upt) && (!sel.gi || rapat(r.gi) === rapat(sel.gi)) && (!sel.tanggal || r.tanggal === sel.tanggal) && (!sel.hanya || r.trafo) && (!q || cocokK(r, q))).sort((a, b) => (a.tanggal ?? '9') < (b.tanggal ?? '9') ? -1 : (a.tanggal ?? '9') > (b.tanggal ?? '9') ? 1 : a.baris - b.baris); };
const cocokK = (r, q) => (r.lokasi + ' ' + r.uraian + ' ' + r.peralatan).toLowerCase().includes(q);
const trafoDari = (j) => { const s = dash.data('trafo'); return s.status === 'ok' && j.trafo ? s.data.find((r) => rapat(r.id) === rapat(j.gi + j.trafo)) : null; };
dash.draw('j-kerja', (e) => { const s = dash.data('jadwal'); e.textContent = s.status === 'ok' ? nf.format(s.data.length) : '—'; });
dash.draw('n-kerja', (e) => { const s = dash.data('jadwal'); e.textContent = s.status === 'ok' ? nf.format(saringK(s.data).length) + ' dari ' + nf.format(s.data.length) + ' pekerjaan' + (sel.gi ? ', gardu induk ' + sel.gi : '') + (sel.tanggal ? ', ' + tgl(sel.tanggal) : '') : '—'; });
dash.draw('tbl-kerja', (tb) => {
  const d = isi(tb, 'jadwal', 8); if (!d) return; const a = saringK(d);
  $('semua-kerja').hidden = sel.semua || a.length <= 60;
  if (!a.length) return barisPesan(tb, 8, 'Tidak ada pekerjaan yang cocok. Ubah atau hapus filter.');
  tb.replaceChildren(...(sel.semua ? a : a.slice(0, 60)).map((r) => { const t = trafoDari(r); return tr(td(tgl(r.tanggal) || '–', 'nw'), td(r.lokasi, 'nw'), td(r.uraian, 'uraian'), td(t ? taut(r.trafo, () => rinci(t.id), 'Rincian ' + t.id) : r.trafo || '–'), td(r.upt, 'nw'), td(r.mitigasi || '–', 'nw'), td(r.review || '–'), td(String(r.baris), 'num')); }));
});
const pilih = (nama, key, semua, src, ulang) => dash.draw(nama, (s) => {
  const g = dash.data(src), a = g.status === 'ok' ? [...new Set(g.data.map((r) => r[key]).filter(Boolean))].sort() : [];
  s.replaceChildren(new Option(semua, ''), ...a.map((x) => new Option(x, x))); s.value = sel[key]; s.onchange = () => { sel[key] = s.value; ulang(); };
});
pilih('f-basecamp', 'basecamp', 'Semua basecamp', 'trafo', gambarT);
pilih('f-prioritas', 'prioritas', 'Semua prioritas', 'trafo', gambarT);
pilih('f-upt', 'upt', 'Semua UPT', 'jadwal', gambarK);

const kosongkanK = () => { Object.assign(sel, {gi: '', upt: '', tanggal: '', cariK: '', hanya: false, semua: false}); $('cari-kerja').value = ''; $('f-hanya').checked = false; };
const kosongkanT = (o) => { Object.assign(sel, {cariT: '', basecamp: '', prioritas: '', status: ''}, o); $('cari-trafo').value = sel.cariT; $('f-status').value = sel.status; };
$('cari-trafo').addEventListener('input', (e) => { sel.cariT = e.target.value; gambarT(); });
$('f-status').addEventListener('change', (e) => { sel.status = e.target.value; gambarT(); });
$('reset-trafo').addEventListener('click', () => { kosongkanT(); dash.gambarSemua(); });
$('cari-kerja').addEventListener('input', (e) => { sel.cariK = e.target.value; gambarK(); });
$('f-hanya').addEventListener('change', (e) => { sel.hanya = e.target.checked; gambarK(); });
$('semua-kerja').addEventListener('click', () => { sel.semua = true; dash.draw('tbl-kerja'); });
$('reset-kerja').addEventListener('click', () => { kosongkanK(); dash.gambarSemua(); });
document.querySelector('[data-status]').addEventListener('click', (e) => kosongkanT({status: e.currentTarget.dataset.status}));
document.querySelectorAll('[data-chip]').forEach((c) => c.addEventListener('click', () => { sel.chip = c.dataset.chip; document.querySelectorAll('[data-chip]').forEach((e) => e.setAttribute('aria-pressed', String(e === c))); dash.draw('tbl-tindakan'); }));
document.querySelectorAll('[data-urut]').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.urut; sel.naik = sel.urut === k ? !sel.naik : !['bulan', 'beban'].includes(k); sel.urut = k;
  document.querySelectorAll('[data-urut]').forEach((e) => e === b ? e.closest('th').setAttribute('aria-sort', sel.naik ? 'ascending' : 'descending') : e.closest('th').removeAttribute('aria-sort'));
  dash.draw('tbl-tindakan');
}));

/* ---------- rincian trafo ---------- */
const dlist = (a) => { const d = el('dl'); for (const [k, v] of a) { const w = el('div'); w.append(el('dt', '', k), el('dd', '', v || '–')); d.append(w); } return d; };
const daftarKerja = (a) => { const u = el('ul', 'kerja'); for (const j of a) { const l = el('li'); l.append(el('small', '', (tgl(j.tanggal) || 'Tanpa tanggal') + (j.jam ? ', ' + j.jam : '')), el('span', '', j.uraian), el('small', '', [j.lokasi, j.mitigasi && 'Mitigasi: ' + j.mitigasi, j.review && 'Review: ' + j.review].filter(Boolean).join('. '))); u.append(l); } return u; };
const tabelKopel = (k) => {
  const baca = (x) => { const m = new Map(); for (const l of x.split('\n')) { const p = l.split('│').map((y) => y.trim()), g = p[0].match(/^(\S+)\s+(.+)$/); if (g) m.set(g[2], g[1] + ' ' + (p[1] ?? '').replace('Bbn ', '')); } return m; };
  const hk = baca(k.hari_kerja), sb = baca(k.sabtu), mg = baca(k.minggu), w = el('div', 'gulir'), t = el('table'), h = el('thead'), b = el('tbody'), hr = el('tr');
  for (const x of ['Jalur', '80% I nominal', 'Kabel', 'Setting', 'Manuver', 'N-1', 'Hari kerja (siang/malam)', 'Sabtu', 'Minggu']) hr.append(el('th', '', x));
  for (const l of k.kopel.split('\n')) { const p = l.split('│').map((y) => y.trim()); b.append(tr(...[p[0], (p[1] ?? '').replace('80%In ', ''), p[2], (p[3] ?? '').replace('Set ', ''), p[4], (p[5] ?? '').replace(' N-1', ''), hk.get(p[0]), sb.get(p[0]), mg.get(p[0])].map((x) => td(x || '–')))); }
  h.append(hr); t.append(h, b); w.append(t); return w;
};
function rinci(id) {
  const s = dash.data('trafo'), r = s.status === 'ok' && s.data.find((x) => x.id === id); if (!r) return;
  const J = dash.data('jadwal').data ?? [], K = dash.data('kopel').data ?? [], b = beban().get(id);
  const diGI = J.filter((j) => j.gi && rapat(j.gi) === rapat(r.gi)).sort((x, y) => (x.tanggal ?? '9') < (y.tanggal ?? '9') ? -1 : 1);
  const milik = diGI.filter((j) => j.trafo && rapat(j.gi + j.trafo) === rapat(r.id)), lain = diGI.filter((j) => !milik.includes(j));
  const box = $('rinci-isi'), h = el('header'), j = el('h2', '', r.id), t = el('button', 'tombol', 'Tutup'), kiri = el('div');
  j.id = 'rinci-judul'; t.type = 'button'; t.addEventListener('click', () => $('rinci').close());
  kiri.append(j, label(r.status)); h.append(kiri, t); box.replaceChildren(h);
  if (r.bulan !== null) {
    const mx = Math.max(36, r.bulan), sk = el('div', 'skala'), i = el('i'), g = el('span'), n = el('small', '', 'Batas siklus 24 bulan');
    i.style.cssText = 'width:' + Math.max(0, r.bulan) / mx * 100 + '%;background:' + WARNA[r.status]; g.style.left = n.style.left = 24 / mx * 100 + '%';
    const w = el('div'); w.append(el('p', '', r.bulan + ' bulan sejak HAR terakhir'), sk); sk.append(i, g, n); box.append(w);
  }
  box.append(dlist([['HAR terakhir', r.terakhir], ['HAR berikutnya', r.rencana], ['Beban tertinggi', b === undefined ? '' : nf.format(b) + '% arus nominal'], ['Prioritas', r.prioritas], ['Basecamp', r.basecamp], ['UPT', r.upt], ['Zona', r.zona], ['Catatan rencana', r.keterangan.replace(/\s*\n\s*/g, ' ')]]));
  box.append(el('h3', '', 'Jadwal padam trafo ini'), milik.length ? daftarKerja(milik) : el('p', 'ket', 'Belum ada pekerjaan trafo ini di jadwal padam.'));
  const k = K.find((x) => milik.some((m) => m.baris === x.baris));
  if (k) { box.append(el('h3', '', 'Kopel dan beban manuver')); if (k.rekomendasi) box.append(el('p', 'ket', 'Rekomendasi hari: ' + k.rekomendasi)); box.append(k.kopel ? tabelKopel(k) : el('p', 'ket', 'Data kopel tidak tersedia.')); }
  box.append(el('h3', '', 'Padam lain di gardu induk ' + r.gi));
  if (lain.length) { box.append(daftarKerja(lain.slice(0, 5))); const a = taut('Lihat semua ' + diGI.length + ' pekerjaan di ' + r.gi, () => bukaGI(r.gi)); a.style.justifySelf = 'start'; box.append(a); } else box.append(el('p', 'ket', 'Tidak ada pekerjaan lain di gardu induk ini.'));
  if (!$('rinci').open) $('rinci').showModal(); $('rinci').scrollTop = 0;
}
$('rinci').addEventListener('click', (e) => { if (e.target === $('rinci')) $('rinci').close(); });

/* ---------- pencarian ---------- */
let pilihan = [], kini = -1;
const tutupHasil = () => { $('hasil').hidden = true; $('cari').setAttribute('aria-expanded', 'false'); $('cari').removeAttribute('aria-activedescendant'); kini = -1; };
const sorot = (n) => { kini = n; [...$('hasil').querySelectorAll('[role=option]')].forEach((e, i) => { e.setAttribute('aria-selected', String(i === n)); if (i === n) { e.scrollIntoView({block: 'nearest'}); $('cari').setAttribute('aria-activedescendant', e.id); } }); };
const jalankan = (n) => { const p = pilihan[n]; if (!p) return; $('cari').value = ''; tutupHasil(); p.f(); };
const cari = () => {
  const q = $('cari').value.trim(), T = dash.data('trafo').data, J = dash.data('jadwal').data;
  if (!q || !T || !J) return tutupHasil();
  const t = T.filter((r) => rapat(r.id + ' ' + r.gi).includes(rapat(q))), k = J.filter((r) => cocokK(r, q.toLowerCase()));
  pilihan = t.slice(0, 7).map((r) => ({a: label(r.status), n: r.id, i: (r.bulan === null ? '' : r.bulan + ' bulan, ') + r.basecamp, f: () => rinci(r.id)}));
  if (t.length > 1) pilihan.push({n: 'Tampilkan di daftar trafo', i: t.length + ' trafo', f: () => { kosongkanT({cariT: q}); buka('trafo'); }});
  if (k.length) pilihan.push({n: 'Tampilkan di jadwal padam', i: k.length + ' pekerjaan', f: () => { kosongkanK(); sel.cariK = q; $('cari-kerja').value = q; buka('jadwal'); }});
  $('hasil').replaceChildren(...(pilihan.length ? pilihan.map((p, i) => { const d = el('div'); d.id = 'hasil-' + i; d.setAttribute('role', 'option'); if (p.a) d.append(p.a.firstChild); d.append(el('span', '', p.n), el('span', '', p.i)); d.addEventListener('pointerdown', (e) => { e.preventDefault(); jalankan(i); }); return d; }) : [el('p', '', 'Tidak ada trafo, gardu induk, atau pekerjaan yang cocok.')]));
  $('hasil').hidden = false; $('cari').setAttribute('aria-expanded', 'true'); if (pilihan.length) sorot(0);
};
$('cari').addEventListener('input', cari); $('cari').addEventListener('focus', cari); $('cari').addEventListener('blur', tutupHasil);
$('cari').addEventListener('keydown', (e) => {
  if ($('hasil').hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (pilihan.length) sorot((kini + (e.key === 'ArrowDown' ? 1 : -1) + pilihan.length) % pilihan.length); }
  else if (e.key === 'Enter') { e.preventDefault(); jalankan(kini); } else if (e.key === 'Escape') tutupHasil();
});

tampil();
