# NESAKA CBT — Admin Cloud (pengembangan)

Sistem CBT untuk SMP Negeri 1 Kadipaten, tahun ajaran 2026/2027.

## Status
- `index.html`: dashboard Admin/Proktor awal, terhubung ke proyek Supabase `nvnqwzrkgwaihheqfrpi`.
- Login memakai Supabase Auth dan memeriksa `app_metadata.cbt_role === "admin"`.
- Manajemen data dasar: peserta, pengawas, jadwal/token, bank soal; pembacaan sesi dan hasil.
- **Belum siap produksi**: portal ujian siswa, import Word/Excel, verifikasi token server, penilaian sisi server, monitoring real-time, pengujian beban, dan proses deployment masih perlu dibuat.
- Dashboard awal ini **bukan** salinan penuh file lokal NESAKA CBT V2.4 dan tampilan referensi BAYUKAS. Komponen desain dan fitur perlu diintegrasikan bertahap.

## Menjalankan
Buka `index.html` di browser atau sajikan melalui hosting HTTPS statis. Perlu koneksi internet untuk memuat Supabase JS dan API.

Admin perlu akun di Supabase Authentication yang memiliki `app_metadata.cbt_role` berisi `admin` (diatur dari sisi server/admin). Jangan menambahkan service-role key, database password, atau PIN admin di repositori.

## Konfigurasi keamanan
URL proyek dan **publishable** key pada frontend bukan rahasia. Akses database tetap dibatasi oleh RLS; tabel sensitif tidak boleh diberi kebijakan `FOR ALL TO anon USING (true)`. Jangan memakai client-side checks sebagai pengganti kebijakan server.

## Struktur awal
- `index.html` — halaman login admin dan dashboard API.
- `README.md` — dokumentasi pengembangan.

Repository ini private dan belum dipublikasikan sebagai website. Untuk dipakai ujian sekolah perlu autentikasi siswa, validasi ujian, dan uji keamanan tambahan.
