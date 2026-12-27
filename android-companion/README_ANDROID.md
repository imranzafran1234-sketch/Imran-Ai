# IMRAN AI — Projek APK Android 9+ & Android TV (Boleh Ekstrak & Bina di GitHub)

Pelayan lalai dikonfigurasi: **https://ais-pre-jdepryrdgxrrwmbuvyzk7h-452421907463.asia-northeast1.run.app**

## Cara 1: Bina & Muat Turun APK Terus dari GitHub (Percuma, Tanpa PC Berat)
1. Muat naik folder ini ke repositori GitHub anda (atau klik butang **GitHub** di AI Studio).
2. Buka tab **Actions** di GitHub → pilih **Build IMRAN AI Android 9+ & TV APK**.
3. Selepas siap (~2 minit), muat turun **IMRAN-AI-Android9-TV.apk** daripada bahagian **Artifacts** atau **Releases**.
4. Pasang fail `.apk` di telefon Android 9+ atau Android TV anda (benarkan *Install unknown apps* jika diminta).

## Cara 2: Ekstrak ZIP & Bina Menggunakan Android Studio
1. Ekstrak fail `.zip` ini.
2. Buka folder yang diekstrak di **Android Studio** (percuma).
3. Tunggu Gradle sync selesai.
4. Klik **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Fail `.apk` tersedia di `app/build/outputs/apk/debug/app-debug.apk`.

## Apa yang Disokong
- **Android 9.0 (API 28) ke atas** & **Android TV** (`LEANBACK_LAUNCHER` + navigasi D-Pad).
- **Split-Screen / Apps Melebar Panjang** (`resizeableActivity="true"`).
- **Pembantu Digital Sistem** (`ACTION_ASSIST` & `VoiceInteractionService`).
- **Tetingkap Terapung & Cahaya Hujung Warna-Warni** (`ImranAssistantOverlayService` dengan animasi SweepGradient RGB).
- **Toggle Quick Settings Panel Sistem Android** (`ImranQuickSettingsTile`).
- **Izin Data Peranti Eksplisit** (`ImranDeviceDataBridge` hanya membaca bateri/rangkaian/skrin apabila pengguna izinkan).

## Nota Jujur
Pelayan web prototaip tidak mempunyai Android SDK terbina dalam untuk menyusun binari `.apk` secara langsung di pelayar. Oleh itu, pek ini menyediakan projek Gradle Android penuh yang sedia diekstrak **dan** automasi GitHub Actions percuma untuk menjana fail `.apk` sebenar yang boleh dimuat turun di telefon atau TV anda.
