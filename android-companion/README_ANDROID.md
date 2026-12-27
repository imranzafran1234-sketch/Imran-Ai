# IMRAN AI — Projek APK Android 9+ & Android TV (v1.1)

Pelayan lalai dikonfigurasi: **https://ais-pre-jdepryrdgxrrwmbuvyzk7h-452421907463.asia-northeast1.run.app**

## Apa yang Telah Dibaiki dalam v1.1
- **Tiada lagi skrin hitam `net::ERR_HTTP_RESPONSE_CODE_FAILURE`**: Jika URL pelayan memulangkan HTTP 404/403 atau tiada internet, APK kini memaparkan skrin **IMRAN AI Luar Talian & Tetapan Server** yang kemas (dengan pembantu asas, kiraan matematik, izin data peranti, dan penukar URL pelayan!).
- **Safe-area / Status Bar Inset Android 9–15+**: Kandungan tidak lagi bertindih dengan jam/notifikasi/ikon status bar di bahagian atas telefon.
- **Tetingkap Terapung RGB + Butang Tutup**: Overlay mempunyai butang `✕ Tutup` dan skrin fallback sendiri jika pelayan gagal dicapai.
- **Quick Settings Tile Android 14/15**: Menggunakan `PendingIntent` yang serasi pada API 34+ dan `Intent` pada Android 9–13.
- **Nota Penting `ais-pre-...run.app`**: Pautan pratonton AI Studio akan memulangkan HTTP 404 jika aplikasi belum diterbitkan. Terbitkan aplikasi atau masukkan URL server awam/LAN anda terus di dalam APK!

## Cara 1: Bina & Muat Turun APK Terus dari GitHub (Percuma)
1. Tolak kemas kini ini ke repositori GitHub anda.
2. Buka tab **Actions** di GitHub → pilih **Build IMRAN AI Android 9+ & TV APK**.
3. Selepas siap (~2 minit), muat turun **IMRAN-AI-Android9-TV.apk** daripada **Artifacts** atau **Releases**.
4. Pasang APK baru di telefon Android 9+ atau Android TV anda.

## Cara 2: Ekstrak ZIP & Bina Menggunakan Android Studio
1. Ekstrak fail `.zip` ini.
2. Buka folder di **Android Studio** → tunggu Gradle sync selesai.
3. Klik **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Fail `.apk` tersedia di `app/build/outputs/apk/debug/app-debug.apk`.
