# Monitoring HAR kubikel 20 kV

Halaman web untuk memantau pemeliharaan (HAR) kubikel 20 kV. Halaman ini hanya memakai GitHub Pages dan dibuka dengan kata sandi.

Datanya ada di `data-terkunci.json`, dikunci dengan AES-256-GCM. Kuncinya diturunkan dari kata sandi (PBKDF2-SHA-256, 600.000 putaran), dan data baru dibuka di peramban pengguna.

## Memperbarui data

1. Buka halaman **Kunci data untuk web** (proyek Apps Script "Monitoring HAR") dengan akun pemilik spreadsheet.
2. Isi kata sandi, lalu tekan **Kunci dan unduh**.
3. Di repositori ini tekan **Add file > Upload files**, pilih `data-terkunci.json` yang baru, lalu **Commit changes**. Nama berkasnya harus sama persis; hapus tambahan seperti "(1)".
4. Tunggu beberapa menit, lalu tekan **Muat ulang** di halaman web.

## Kata sandi

- Berkas terkunci bisa diunduh siapa saja, jadi kata sandinya harus panjang dan sulit ditebak. Gunakan tombol pembuat kata sandi di halaman pengunci.
- Jangan menulis kata sandi di repositori ini.
- Mengganti kata sandi berarti mengunci ulang data dengan kata sandi baru. Data lama di riwayat repositori tetap bisa dibuka dengan kata sandi lama.

Jangan pernah mengunggah spreadsheet, CSV, atau data lain yang tidak terkunci ke repositori ini.
