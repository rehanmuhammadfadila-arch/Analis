# Football Match Analyzer PRO

Aplikasi web statistik sepak bola berbahasa Indonesia. Fitur:
- Daftar pertandingan berdasarkan tanggal.
- Pencarian kompetisi berdasarkan nama liga/negara.
- Perbandingan performa dan statistik musim kedua tim.
- Lima hasil pertandingan terakhir.
- Klasemen liga berdasarkan ID kompetisi.
- Tampilan responsif untuk HP Android.

Aplikasi ini menampilkan statistik informatif, bukan rekomendasi taruhan, odds, handicap, atau prediksi taruhan.

## 1. Buat API key

1. Buka https://dashboard.api-football.com/register
2. Buat akun dan verifikasi email jika diminta.
3. Masuk ke dashboard, buka **Account → My Access**.
4. Salin API key. Jangan kirim atau unggah key ke chat, GitHub, atau file frontend.

Periksa kuota dan ketentuan paket langsung di dashboard karena batas paket dapat berubah.

## 2. Deploy melalui HP Android dengan Vercel

1. Buat akun GitHub di https://github.com jika belum punya.
2. Buat repository baru, misalnya `football-match-analyzer-pro`.
3. Unggah seluruh isi folder proyek ini ke repository (bukan folder ZIP-nya).
4. Buka https://vercel.com dan masuk menggunakan GitHub.
5. Tekan **Add New → Project**, lalu impor repository tersebut.
6. Pada bagian **Environment Variables**, tambahkan:
   - Name: `API_FOOTBALL_KEY`
   - Value: tempel API key milikmu.
7. Tekan **Deploy**.
8. Setelah selesai, buka alamat website Vercel yang diberikan.

Jika sudah pernah deploy dan baru menambahkan/mengubah API key, lakukan redeploy agar variabel diterapkan.

## 3. Menjalankan lokal (opsional)

Perlu Node.js dan Vercel CLI:
```bash
npm install
npx vercel dev
```
Atur environment variable `API_FOOTBALL_KEY` di pengaturan proyek lokal Vercel. Jangan masukkan key ke `public/app.js`.

## 4. Cara menggunakan

1. Buka website.
2. Pilih tanggal pertandingan.
3. Isi nama liga/negara jika ingin mempersempit pencarian.
4. Tekan **Cari pertandingan**.
5. Tekan **Analisis statistik** pada pertandingan untuk melihat data kedua tim.
6. Untuk klasemen, masukkan ID liga. Contoh umum: Premier League = 39, La Liga = 140, Serie A = 135, Bundesliga = 78, Ligue 1 = 61. Pastikan ID dan cakupan musim diperiksa kembali dari data API.

## 5. Keamanan dan batasan

- API key hanya disimpan sebagai environment variable server Vercel.
- Jangan pernah menaruh API key di HTML, JavaScript frontend, repository publik, atau tangkapan layar.
- Data statistik dapat kosong jika kompetisi tidak menyediakan cakupan statistik tertentu.
- Paket API memiliki batas permintaan. Hindari menekan pencarian berulang kali tanpa perlu.
- Versi awal ini belum menyediakan login pengguna, database pribadi, atau pembaruan skor live otomatis.
