/* Membuka data-terkunci.json dengan username dan kata sandi, lalu menyimpan hasil hitungan di memori halaman.
   Versi 2: tiap pengguna punya kunci sendiri. Versi 1 (satu kata sandi bersama) masih bisa dibuka.
   Kata sandi dan data tidak pernah ditulis ke penyimpanan peramban atau dikirim ke tempat lain. */
(() => {
  const PESAN = {
    SANDI: 'Kata sandi tidak cocok. Periksa huruf besar dan kecilnya, lalu coba lagi.',
    AKUN: 'Username atau kata sandi tidak cocok. Periksa lagi, lalu coba sekali lagi.',
    GANTI: 'Akun atau kata sandi Anda berubah di data terbaru. Tekan Keluar, lalu masuk lagi.',
    KOSONG: 'Berkas data belum diunggah. Minta pengelola mengunggah data-terkunci.json.',
    RUSAK: 'Berkas data tidak bisa dibaca. Minta pengelola membuat dan mengunggahnya lagi.',
    PERAMBAN: 'Peramban ini terlalu lama untuk membuka data. Gunakan Chrome, Edge, Firefox, atau Safari versi terbaru.',
    LAIN: 'Berkas data tidak bisa diambil. Periksa koneksi, lalu coba lagi.'
  };
  const $ = (id) => document.getElementById(id);
  const salah = (kode) => Object.assign(new Error(kode), {kode});
  const L = {}, C = {}, D = {}, selesai = [];
  let simpan = {}, sibuk = false, kapan = null, sandi = '', pengguna = '', tungguSambut, terakhir = 0;

  const bita = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const ambil = async () => {
    const r = await fetch('data-terkunci.json', {cache: 'no-cache'});
    if (!r.ok) throw salah(r.status === 404 ? 'KOSONG' : 'LAIN');
    let b;
    try { b = await r.json(); if (b.versi !== 1 && !(b.versi === 2 && Array.isArray(b.pengguna))) throw 0; } catch (e) { throw salah('RUSAK'); }
    const v2 = b.versi === 2;
    document.querySelectorAll('[data-v2]').forEach((e) => { e.hidden = !v2; if (e.id === 'pengguna') e.disabled = !v2; });
    return b;
  };
  const huruf = new TextEncoder();
  const kunciSandi = async (kataSandi, k) => crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: bita(k.salt), iterations: k.putaran}, await crypto.subtle.importKey('raw', huruf.encode(kataSandi), 'PBKDF2', false, ['deriveKey']), {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  const buka = async (nama, kataSandi) => {
    if (!window.crypto || !crypto.subtle || !window.DecompressionStream) throw salah('PERAMBAN');
    const b = await ambil();
    let kunci, padat;
    if (b.versi === 1) kunci = await kunciSandi(kataSandi, b);
    else {
      const id = new Uint8Array(await crypto.subtle.digest('SHA-256', huruf.encode(b.garam + '|' + nama)));
      const p = b.pengguna.find((x) => x.id === btoa(String.fromCharCode(...id)));
      if (!p) throw salah('AKUN');
      let pribadi;
      try { pribadi = await crypto.subtle.decrypt({name: 'AES-GCM', iv: bita(p.iv)}, await kunciSandi(kataSandi, p), bita(p.pribadi)); } catch (e) { throw salah('AKUN'); }
      try {
        const rsa = await crypto.subtle.importKey('pkcs8', pribadi, {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['decrypt']);
        kunci = await crypto.subtle.importKey('raw', await crypto.subtle.decrypt({name: 'RSA-OAEP'}, rsa, bita(p.kunci)), 'AES-GCM', false, ['decrypt']);
      } catch (e) { throw salah('RUSAK'); }
    }
    try { padat = await crypto.subtle.decrypt({name: 'AES-GCM', iv: bita(b.iv)}, kunci, bita(b.isi)); } catch (e) { throw salah(b.versi === 1 ? 'SANDI' : 'RUSAK'); }
    try { return JSON.parse(await new Response(new Blob([padat]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); } catch (e) { throw salah('RUSAK'); }
  };

  const data = (id) => {
    if (simpan[id]) return simpan[id];
    if (!C[id]) return {status: 'loading', data: null};
    const m = C[id].inputs.map(data);
    if (m.some((x) => x.status === 'error')) return {status: 'error', data: null};
    if (m.some((x) => x.status !== 'ok')) return {status: 'loading', data: null};
    try { return simpan[id] = {status: 'ok', data: C[id].fn(...m.map((x) => x.data))}; }
    catch (e) { console.error(id, e); return simpan[id] = {status: 'error', data: null}; }
  };

  const nf = new Intl.NumberFormat('id-ID');
  const gambar = (nama) => document.querySelectorAll('[data-draw="' + nama + '"]').forEach((e) => {
    if (e.closest('[hidden]')) return;
    try { D[nama](e); } catch (x) { console.error(nama, x); }
  });
  const gambarSemua = () => {
    document.querySelectorAll('[data-f]').forEach((e) => {
      const [id, kolom] = e.dataset.f.split('.'), s = data(id), n = s.status === 'ok' ? s.data[0][kolom] : null;
      e.textContent = n === null ? '—' : ('tanda' in e.dataset && n > 0 ? '+' : '') + nf.format(n);
    });
    Object.keys(D).forEach(gambar);
  };

  const tulisStatus = (kode) => {
    const jam = kapan && new Intl.DateTimeFormat('id-ID', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'}).format(kapan);
    $('waktu').textContent = sibuk ? 'Membuka data…' : jam ? 'Data per ' + jam : '';
    $('muat').disabled = $('masuk').disabled = sibuk;
    $('masuk').title = sibuk ? 'Membuka data' : 'Masuk'; $('masuk').setAttribute('aria-label', $('masuk').title);
    $('masuk').querySelector('use').setAttribute('href', sibuk ? '#i-muat' : '#i-masuk');
    $('galat').hidden = $('gerbang-galat').hidden = $('gerbang-info').hidden = true;
    $('gerbang').classList.toggle('membuka', sibuk); $('gerbang').classList.toggle('gagal', !!kode);
    if (kode) { const g = $(kapan ? 'galat' : 'gerbang-galat'); g.hidden = false; g.textContent = (PESAN[kode] || PESAN.LAIN) + (kapan ? ' Angka di bawah masih dari data sebelumnya.' : ''); }
  };

  const tutupSambut = () => { clearTimeout(tungguSambut); $('sambut').hidden = true; };
  const sambut = (nama) => {
    const n = data('ringkas'), belum = n.status === 'ok' ? n.data[0].belum : 0;
    $('sambut-nama').textContent = 'Selamat datang' + (nama ? ', ' + nama : '');
    $('sambut-isi').textContent = belum ? nf.format(belum) + ' trafo kritis belum punya jadwal padam.' : 'Semua trafo kritis sudah punya jadwal padam.';
    if (n.status !== 'ok') $('sambut-isi').textContent = '';
    $('sambut').hidden = false; clearTimeout(tungguSambut); tungguSambut = setTimeout(tutupSambut, 8000);
  };

  const muat = async (nama, kataSandi) => {
    if (sibuk) return;
    sibuk = true; tulisStatus('');
    let kode = ''; const pertama = !kapan;
    try {
      const r = await buka(nama, kataSandi);
      const isi = (id) => r[['realisasi', 'usia', 'beban'].includes(id) ? 'dashboard' : id];
      const call = async (_, a) => a.range.includes('!L') ? r.beban_jenis : a.range.includes('!W') ? r.beban_persen : r.perencanaan;
      const baru = {};
      await Promise.all(Object.keys(L).map(async (id) => {
        try { baru[id] = {status: 'ok', data: await L[id]({answer: isi(id), args: {range: id}, call})}; }
        catch (e) { console.error(id, e); baru[id] = {status: 'error', data: null}; }
      }));
      simpan = baru; kapan = new Date(r.dibuat); sandi = kataSandi; pengguna = nama; $('sandi').value = '';
      const lengkap = r.pengguna && Object.hasOwn(r.pengguna, nama) ? String(r.pengguna[nama]) : '';
      $('siapa').textContent = $('siapa').title = lengkap; $('sapa').hidden = !lengkap;
      if (pertama) {
        terakhir = Date.now();
        /* setiap kali masuk, mulai dari Ringkasan */
        history.replaceState(null, '', '#ringkasan'); dispatchEvent(new Event('hashchange'));
        sambut(lengkap);
      }
      $('tautan-sheet').hidden = !/^https:\/\/docs\.google\.com\//.test(r.sheet || ''); if (r.sheet) $('tautan-sheet').href = r.sheet;
    } catch (e) {
      kode = e.kode || 'LAIN'; if (!e.kode) console.error(e);
      if ((kode === 'SANDI' || kode === 'AKUN') && kapan) kode = 'GANTI';
    }
    sibuk = false; tulisStatus(kode);
    if (kapan) { $('gerbang').hidden = true; $('aplikasi').hidden = false; } else $('sandi').select();
    if (!kode) selesai.forEach((f) => f());
    gambarSemua();
  };

  const keluar = () => {
    if (sibuk) return;
    sandi = pengguna = ''; simpan = {}; kapan = null; tutupSambut(); $('siapa').textContent = $('siapa').title = ''; $('sapa').hidden = true; $('tautan-sheet').removeAttribute('href');
    if ($('diam').open) $('diam').close();
    if ($('rinci').open) $('rinci').close();
    $('rinci-isi').replaceChildren(); $('hasil').replaceChildren();
    gambarSemua(); $('aplikasi').hidden = true; $('gerbang').hidden = false; tulisStatus(''); $($('pengguna').disabled ? 'sandi' : 'pengguna').focus();
  };

  /* Keluar otomatis bila tidak ada kegiatan. Memakai jam, bukan hitungan mundur, supaya tetap benar setelah komputer tidur. */
  const DIAM = 15 * 60000, INGATKAN = 60000;
  const periksaDiam = () => {
    if (!kapan || sibuk) return;
    const sisa = DIAM - (Date.now() - terakhir);
    if (sisa <= 0) { $('keluar').click(); $('gerbang-info').hidden = false; }
    else if (sisa <= INGATKAN) { $('diam-detik').textContent = Math.ceil(sisa / 1000); if (!$('diam').open) $('diam').showModal(); }
  };
  const aktif = () => {
    if (!kapan) return;
    if (Date.now() - terakhir >= DIAM) return periksaDiam();
    terakhir = Date.now(); if ($('diam').open) $('diam').close();
  };

  window.dash = {
    aktif,
    loader: (id, o) => { L[id] = o.fn; },
    calc: (id, o) => { C[id] = o; },
    data, gambarSemua,
    draw: (nama, f) => { if (f) D[nama] = f; else if (D[nama]) gambar(nama); },
    onData: (f) => { selesai.push(f); }
  };

  document.addEventListener('DOMContentLoaded', () => {
    $('form-masuk').addEventListener('submit', (e) => { e.preventDefault(); if ($('sandi').value) muat($('pengguna').disabled ? '' : $('pengguna').value.trim().toLowerCase(), $('sandi').value); });
    $('sambut-tutup').addEventListener('click', tutupSambut);
    ambil().then(() => { if ($('pengguna').disabled && document.activeElement === document.body) $('sandi').focus(); }).catch(() => {});
    $('muat').addEventListener('click', () => muat(pengguna, sandi));
    $('keluar').addEventListener('click', keluar);
    $('diam-lanjut').addEventListener('click', aktif);
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((n) => addEventListener(n, aktif, {passive: true, capture: true}));
    /* peramban kadang mengirim gerakan kosong saat gambar di bawah kursor berubah */
    addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) aktif(); }, {passive: true, capture: true});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) periksaDiam(); });
    setInterval(periksaDiam, 1000);
    let lebar = innerWidth, tunggu;
    addEventListener('resize', () => { if (innerWidth === lebar) return; lebar = innerWidth; clearTimeout(tunggu); tunggu = setTimeout(gambarSemua, 150); });
  });
})();
