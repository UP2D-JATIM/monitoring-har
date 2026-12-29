# Monitoring HAR kubikel 20 kV

Halaman web untuk memantau pemeliharaan (HAR) kubikel 20 kV. Halamannya ada di GitHub Pages, sedangkan datanya tetap di Google Sheets. Pengguna masuk dengan akun Google, lalu data dibaca langsung dengan akun itu. Tidak ada data yang disimpan di repositori ini.

## Sebelum mulai: tutup akses umum spreadsheet

Alamat spreadsheet tertulis di `konfigurasi.js`, dan repositori publik bisa dibaca siapa saja. Jika spreadsheet masih diatur "Anyone with the link" sebagai Editor, siapa pun yang menemukan repositori ini bisa **mengubah atau menghapus isinya**.

Di spreadsheet: **Share > General access > Restricted**, lalu undang orang yang perlu sebagai Viewer.

## 1. Unggah ke GitHub

1. Buat repositori baru di github.com. GitHub Pages pada paket gratis membutuhkan repositori **Public**.
2. **Add file > Upload files**, lalu unggah semua berkas di folder ini: `index.html`, `gaya.css`, `konfigurasi.js`, `data.js`, `hitung.js`, `tampilan.js`, `README.md`.
3. **Settings > Pages > Deploy from a branch > main > / (root) > Save**.
4. Alamat web muncul di halaman itu setelah beberapa menit, bentuknya `https://NAMA.github.io/NAMA-REPOSITORI/`.

Jangan unggah folder `pratinjau`. Isinya salinan data asli.

## 2. Buat Client ID Google

Di [console.cloud.google.com](https://console.cloud.google.com), dengan akun pemilik:

1. Buat proyek baru, lalu aktifkan **Google Sheets API** di **APIs & Services > Library**.
2. Atur **OAuth consent screen** dengan jenis **External**. Tambahkan izin `spreadsheets.readonly`, lalu daftarkan email pengguna di **Test users**.
3. **Credentials > Create credentials > OAuth client ID > Web application**.
4. Di **Authorized JavaScript origins** isi `https://NAMA.github.io` (tanpa nama repositori dan tanpa garis miring di akhir).
5. Salin **Client ID**. Client secret tidak dipakai; jangan ditaruh di repositori.

## 3. Isi Client ID

Buka `konfigurasi.js` di GitHub, tekan ikon pensil, isi `CLIENT_ID`, lalu **Commit changes**. Tunggu beberapa menit dan buka alamat web.

## Yang perlu diketahui

- Hanya orang yang diberi akses ke spreadsheet yang bisa melihat angkanya. Halaman masuknya sendiri bisa dilihat siapa saja.
- Sesi Google berlaku sekitar satu jam. Setelah itu tombolnya berubah menjadi **Masuk lagi**.
- Selama aplikasi belum diverifikasi Google, pengguna melihat peringatan dan jumlah penggunanya dibatasi 100.
- Nama sheet dan susunan kolom di spreadsheet jangan diubah. Jika berubah, sesuaikan `RENTANG` di `data.js` dan pembacaannya di `hitung.js`.
