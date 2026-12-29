/* Masuk dengan Google, membaca spreadsheet (baca saja), dan menyimpan hasil hitungan di memori halaman.
   Token dan data tidak pernah ditulis ke penyimpanan peramban atau dikirim ke tempat lain. */
(() => {
  const {CLIENT_ID, ID_SPREADSHEET} = window.KONFIGURASI;
  const IZIN = 'https://www.googleapis.com/auth/spreadsheets.readonly';
  const RENTANG = {
    perencanaan: 'Perencanaan!A2:U400',
    jadwal: 'InputDraft!A2:X1000',
    kopel: 'InputDraft!Z2:AJ1000',
    dashboard: 'Dashboard!B1:N80',
    beban_trafo: "'summary load'!C4:D2507",
    beban_jenis: "'summary load'!L4:L2507",
    beban_persen: "'summary load'!W4:W2507"
  };
  const KOLOM_NAMA = 10; // kolom K InputDraft berisi nama orang; tidak dipakai, jadi dikosongkan
  const PESAN = {
    BELUM_DIATUR: 'Halaman ini belum diatur. Isi CLIENT_ID di konfigurasi.js sesuai langkah di README.',
    GOOGLE: 'Layanan masuk Google belum termuat. Periksa koneksi atau pemblokir iklan, lalu muat ulang halaman.',
    BATAL: 'Proses masuk belum selesai. Tekan Masuk dengan Google untuk mencoba lagi.',
    IZIN: 'Izin melihat spreadsheet belum dicentang. Masuk lagi, lalu centang izin tersebut.',
    AKSES: 'Akun Google ini belum punya akses ke spreadsheet REN OPHAR. Minta pemiliknya membagikan ke akun Anda, atau masuk dengan akun lain.',
    LAYANAN: 'Google Sheets API belum aktif di proyek Google Cloud. Ikuti langkah 2 di README.',
    SESI: 'Sesi Google sudah berakhir. Tekan Masuk lagi untuk memperbarui data.',
    LAIN: 'Data tidak bisa dibaca dari Google Sheets. Periksa koneksi, lalu tekan Muat ulang.'
  };
  const $ = (id) => document.getElementById(id);
  const salah = (kode, pesan) => Object.assign(new Error(pesan || kode), {kode});

  const L = {}, C = {}, D = {}, selesai = [];
  let simpan = {}, gagal = false, sibuk = false, kapan = null, token = '', habis = 0, klien = null;

  const tokenSah = () => token && Date.now() < habis;

  const baca = async (kunci) => {
    const q = new URLSearchParams(kunci.map((k) => ['ranges', RENTANG[k]]));
    const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + ID_SPREADSHEET + '/values:batchGet?' + q, {headers: {Authorization: 'Bearer ' + token}});
    if (!r.ok) {
      const p = await r.json().then((j) => j.error.message, () => '');
      throw salah(r.status === 401 ? 'SESI' : r.status === 403 ? (/has not been used|disabled/i.test(p) ? 'LAYANAN' : 'AKSES') : r.status === 404 ? 'AKSES' : 'LAIN', p);
    }
    const j = await r.json(), hasil = {};
    kunci.forEach((k, i) => { hasil[k] = {values: j.valueRanges[i].values || []}; });
    if (hasil.jadwal) hasil.jadwal.values.slice(1).forEach((b) => { if (b.length > KOLOM_NAMA) b[KOLOM_NAMA] = ''; });
    return hasil;
  };

  const data = (id) => {
    if (simpan[id]) return simpan[id];
    if (!C[id]) return {status: gagal ? 'error' : 'loading', data: null};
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
    $('waktu').textContent = sibuk ? 'Membaca Google Sheets…' : jam ? 'Data dibaca ' + jam : 'Data belum terbaca';
    $('muat').disabled = sibuk;
    $('muat').textContent = !sibuk && token && !tokenSah() ? 'Masuk lagi' : 'Muat ulang';
    const g = kapan ? $('galat') : $('gerbang-galat');
    $('galat').hidden = $('gerbang-galat').hidden = true;
    if (kode) { g.hidden = false; g.textContent = (PESAN[kode] || PESAN.LAIN) + (kapan ? ' Angka di bawah masih dari pembacaan terakhir.' : ''); }
    $('masuk').disabled = sibuk;
    $('masuk').textContent = sibuk ? 'Membaca data…' : 'Masuk dengan Google';
  };

  const muat = async () => {
    if (sibuk) return;
    if (!tokenSah()) { habis = 0; return tulisStatus('SESI'); }
    sibuk = true; tulisStatus('');
    let kode = '';
    try {
      const r = await baca(Object.keys(RENTANG));
      const isi = (id) => r[['realisasi', 'usia', 'beban'].includes(id) ? 'dashboard' : id];
      const call = async (_, a) => a.range.includes('!L') ? r.beban_jenis : a.range.includes('!W') ? r.beban_persen : (await baca(['perencanaan'])).perencanaan;
      const baru = {};
      await Promise.all(Object.keys(L).map(async (id) => {
        try { baru[id] = {status: 'ok', data: await L[id]({answer: isi(id), args: {range: id}, call})}; }
        catch (e) { console.error(id, e); baru[id] = {status: 'error', data: null}; }
      }));
      if (!token) { sibuk = false; return; } // keluar saat data masih dibaca
      simpan = baru; gagal = false; kapan = new Date();
    } catch (e) {
      console.error(e); kode = e.kode || 'LAIN'; if (kode === 'SESI') habis = 0;
    }
    sibuk = false; tulisStatus(kode);
    if (kapan) { $('gerbang').hidden = true; $('aplikasi').hidden = false; }
    if (!kode) selesai.forEach((f) => f());
    gambarSemua();
  };

  const masuk = () => {
    if (!CLIENT_ID) return tulisStatus('BELUM_DIATUR');
    if (!window.google || !google.accounts || !google.accounts.oauth2) return tulisStatus('GOOGLE');
    klien = klien || google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: IZIN,
      callback: (j) => {
        if (j.error) return tulisStatus('BATAL');
        if (!google.accounts.oauth2.hasGrantedAllScopes(j, IZIN)) return tulisStatus('IZIN');
        token = j.access_token; habis = Date.now() + (Number(j.expires_in) - 60) * 1000; muat();
      },
      error_callback: () => tulisStatus('BATAL')
    });
    klien.requestAccessToken({prompt: ''});
  };
  const keluar = () => {
    token = ''; habis = 0; simpan = {}; kapan = null;
    if ($('rinci').open) $('rinci').close();
    gambarSemua(); $('aplikasi').hidden = true; $('gerbang').hidden = false; tulisStatus('');
  };

  window.dash = {
    loader: (id, o) => { L[id] = o.fn; },
    calc: (id, o) => { C[id] = o; },
    data, gambarSemua,
    draw: (nama, f) => { if (f) D[nama] = f; else if (D[nama]) gambar(nama); },
    onData: (f) => { selesai.push(f); }
  };

  document.addEventListener('DOMContentLoaded', () => {
    $('tautan-sheet').href = 'https://docs.google.com/spreadsheets/d/' + ID_SPREADSHEET + '/edit';
    $('masuk').addEventListener('click', masuk);
    $('muat').addEventListener('click', () => tokenSah() ? muat() : masuk());
    $('keluar').addEventListener('click', keluar);
    let lebar = innerWidth, tunggu;
    addEventListener('resize', () => { if (innerWidth === lebar) return; lebar = innerWidth; clearTimeout(tunggu); tunggu = setTimeout(gambarSemua, 150); });
    setInterval(() => {
      if (document.hidden || !kapan || sibuk) return;
      if (!tokenSah()) { if ($('muat').textContent !== 'Masuk lagi') tulisStatus('SESI'); }
      else if (Date.now() - kapan > 10 * 60 * 1000) muat();
    }, 60 * 1000);
    if (!CLIENT_ID) tulisStatus('BELUM_DIATUR');
  });
})();
