/* Membuka data-terkunci.json dengan kata sandi, lalu menyimpan hasil hitungan di memori halaman.
   Kata sandi dan data tidak pernah ditulis ke penyimpanan peramban atau dikirim ke tempat lain. */
(() => {
  const PESAN = {
    SANDI: 'Kata sandi tidak cocok. Periksa huruf besar dan kecilnya, lalu coba lagi.',
    GANTI: 'Data terbaru memakai kata sandi baru. Tekan Keluar, lalu masuk dengan kata sandi yang baru.',
    KOSONG: 'Berkas data belum diunggah. Minta pengelola mengunggah data-terkunci.json.',
    RUSAK: 'Berkas data tidak bisa dibaca. Minta pengelola membuat dan mengunggahnya lagi.',
    PERAMBAN: 'Peramban ini terlalu lama untuk membuka data. Gunakan Chrome, Edge, Firefox, atau Safari versi terbaru.',
    LAIN: 'Berkas data tidak bisa diambil. Periksa koneksi, lalu coba lagi.'
  };
  const $ = (id) => document.getElementById(id);
  const salah = (kode) => Object.assign(new Error(kode), {kode});
  const L = {}, C = {}, D = {}, selesai = [];
  let simpan = {}, sibuk = false, kapan = null, sandi = '';

  const bita = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const buka = async (kataSandi) => {
    if (!window.crypto || !crypto.subtle || !window.DecompressionStream) throw salah('PERAMBAN');
    const r = await fetch('data-terkunci.json', {cache: 'no-cache'});
    if (!r.ok) throw salah(r.status === 404 ? 'KOSONG' : 'LAIN');
    let b, salt, iv, isi;
    try { b = await r.json(); salt = bita(b.salt); iv = bita(b.iv); isi = bita(b.isi); if (b.versi !== 1 || !(b.putaran >= 1)) throw 0; } catch (e) { throw salah('RUSAK'); }
    const dasar = await crypto.subtle.importKey('raw', new TextEncoder().encode(kataSandi), 'PBKDF2', false, ['deriveKey']);
    const kunci = await crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: b.putaran}, dasar, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
    let padat;
    try { padat = await crypto.subtle.decrypt({name: 'AES-GCM', iv}, kunci, isi); } catch (e) { throw salah('SANDI'); }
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
    $('masuk').textContent = sibuk ? 'Membuka data…' : 'Buka dashboard';
    $('galat').hidden = $('gerbang-galat').hidden = true;
    $('gerbang').classList.toggle('membuka', sibuk); $('gerbang').classList.toggle('gagal', !!kode);
    if (kode) { const g = $(kapan ? 'galat' : 'gerbang-galat'); g.hidden = false; g.textContent = (PESAN[kode] || PESAN.LAIN) + (kapan ? ' Angka di bawah masih dari data sebelumnya.' : ''); }
  };

  const muat = async (kataSandi) => {
    if (sibuk) return;
    sibuk = true; tulisStatus('');
    let kode = '';
    try {
      const r = await buka(kataSandi);
      const isi = (id) => r[['realisasi', 'usia', 'beban'].includes(id) ? 'dashboard' : id];
      const call = async (_, a) => a.range.includes('!L') ? r.beban_jenis : a.range.includes('!W') ? r.beban_persen : r.perencanaan;
      const baru = {};
      await Promise.all(Object.keys(L).map(async (id) => {
        try { baru[id] = {status: 'ok', data: await L[id]({answer: isi(id), args: {range: id}, call})}; }
        catch (e) { console.error(id, e); baru[id] = {status: 'error', data: null}; }
      }));
      simpan = baru; kapan = new Date(r.dibuat); sandi = kataSandi; $('sandi').value = '';
      $('tautan-sheet').hidden = !/^https:\/\/docs\.google\.com\//.test(r.sheet || ''); if (r.sheet) $('tautan-sheet').href = r.sheet;
    } catch (e) {
      kode = e.kode || 'LAIN'; if (!e.kode) console.error(e);
      if (kode === 'SANDI' && kapan) kode = 'GANTI';
    }
    sibuk = false; tulisStatus(kode);
    if (kapan) { $('gerbang').hidden = true; $('aplikasi').hidden = false; } else $('sandi').select();
    if (!kode) selesai.forEach((f) => f());
    gambarSemua();
  };

  const keluar = () => {
    if (sibuk) return;
    sandi = ''; simpan = {}; kapan = null; $('tautan-sheet').removeAttribute('href');
    if ($('rinci').open) $('rinci').close();
    $('rinci-isi').replaceChildren(); $('hasil').replaceChildren();
    gambarSemua(); $('aplikasi').hidden = true; $('gerbang').hidden = false; tulisStatus(''); $('sandi').focus();
  };

  window.dash = {
    loader: (id, o) => { L[id] = o.fn; },
    calc: (id, o) => { C[id] = o; },
    data, gambarSemua,
    draw: (nama, f) => { if (f) D[nama] = f; else if (D[nama]) gambar(nama); },
    onData: (f) => { selesai.push(f); }
  };

  document.addEventListener('DOMContentLoaded', () => {
    $('form-masuk').addEventListener('submit', (e) => { e.preventDefault(); if ($('sandi').value) muat($('sandi').value); });
    $('muat').addEventListener('click', () => muat(sandi));
    $('keluar').addEventListener('click', keluar);
    let lebar = innerWidth, tunggu;
    addEventListener('resize', () => { if (innerWidth === lebar) return; lebar = innerWidth; clearTimeout(tunggu); tunggu = setTimeout(gambarSemua, 150); });
  });
})();
