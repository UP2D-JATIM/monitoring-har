# Monitoring HAR kubikel 20 kV

Halaman web untuk memantau pemeliharaan (HAR) kubikel 20 kV. Halaman ini hanya memakai GitHub Pages dan dibuka dengan username dan kata sandi.

Datanya ada di `data-terkunci.json`, dikunci dengan AES-256-GCM. Tiap pengguna membuka kunci datanya dengan kata sandinya sendiri (PBKDF2-SHA-256, 1.000.000 putaran, lalu RSA-OAEP), dan data baru dibuka di peramban pengguna.

## Memperbarui data

1. Buka halaman **Kunci data untuk web** (proyek Apps Script "Monitoring HAR") dengan akun pemilik spreadsheet.
2. Tekan **Kunci dan unduh**.
3. Di repositori ini tekan **Add file > Upload files**, pilih `data-terkunci.json` yang baru, lalu **Commit changes**. Nama berkasnya harus sama persis; hapus tambahan seperti "(1)".
4. Tunggu beberapa menit, lalu tekan **Muat ulang** di halaman web.

## Pengguna dan kata sandi

- Pengguna ditambah, diubah, dan dihapus di halaman pengunci. Perubahan berlaku setelah `data-terkunci.json` yang baru diunggah.
- Berkas terkunci bisa diunduh siapa saja, jadi satu kata sandi yang mudah ditebak membuka seluruh data. Minimal 7 karakter, sebaiknya 14 atau lebih.
- Jangan menulis kata sandi di repositori ini.
- Data lama di riwayat repositori tetap bisa dibuka dengan kata sandi lama.

Jangan pernah mengunggah spreadsheet, CSV, atau data lain yang tidak terkunci ke repositori ini.
