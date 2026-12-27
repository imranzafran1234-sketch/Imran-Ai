# IMRAN AI — Independent Artificial Intelligence Ecosystem

Ekosistem kecerdasan buatan bebas yang dibangunkan tanpa bergantung kepada OpenAI, Claude, Gemini, DeepSeek, Dola, atau mana-mana API AI pihak ketiga.

## Seni Bina 10 Enjin Sendiri

| Enjin | Fail | Status Sebenar |
| --- | --- | --- |
| IMRAN Language Model | `server/engines/languageModel.ts` | Aktif — model statistik n-gram (bigram/trigram) + TF-IDF tempatan yang boleh dilatih secara berperingkat (`Tetapan → Codex`). |
| IMRAN Reasoning Engine | `server/engines/reasoningEngine.ts` | Aktif — penghurai matematik rekursif selamat (bebas `eval()`), peratus, penukaran unit, persamaan kuadratik, dan jejak berfikir langkah demi langkah. |
| IMRAN Vision | `server/engines/visionEngine.ts` + `src/lib/imageVisionClient.ts` | Aktif — analisis metadata binari, dimensi, orientasi, kecerahan, kontras dan palet warna secara tempatan. |
| IMRAN Image Generator | `server/engines/imageGenerator.ts` | Aktif (Vektor/Prosedural) — 7 gaya (Logo, Karakter, Anime, Realistik, Poster, Ilustrasi, Produk) dengan variasi & suntingan kanvas. |
| IMRAN Voice Engine | `src/lib/voice.ts` + `src/components/LiveVoiceOverlay.tsx` | Aktif — pengecaman suara berterusan & TTS mengalir serentak ayat demi ayat. |
| IMRAN Memory Engine | `server/engines/memoryEngine.ts` | Aktif — carian TF-IDF, pengekstrakan automatik, kemas kini percanggahan, arahan lupa & CRUD penuh. |
| IMRAN Agent Engine | `server/engines/agentEngine.ts` | Aktif — orkestrasi semua enjin dalaman & barisan tugasan ejen. |
| IMRAN Search Engine | `server/engines/searchEngine.ts` | Aktif — carian automatik sentiasa hidup dengan semakan `robots.txt`, tapisan SSRF, Wikipedia/DDG awam dan indeks tempatan. |
| IMRAN Code Engine | `server/engines/codeEngine.ts` | Aktif — templat web/permainan/kalkulator selamat dalam `sandbox` iframe + pengimbas keselamatan kod. |
| IMRAN Interactive Engine | `server/engines/interactiveEngine.ts` + `src/components/InteractiveWidgets.tsx` | Aktif — kuiz, betul/salah, soalan terbuka, borang, jadual, carta Recharts, peta Malaysia, sintesis Web Audio, teka-teki, susun perkataan, matematik & pengembaraan teks. |

## Pemasangan & Ujian Tempatan

```bash
npm install
npm run dev      # Menjalankan Express + Vite di port 3000
npm run lint     # Semakan TypeScript
npm run build    # Binaan frontend (dist/) + backend (dist-server/server.js)
npm start        # Pelayan produksi
```

## Ketelusan & Kos Operasi

- **Tiada API AI berbayar**: 0 caj langganan API AI pihak ketiga.
- **Kos sebenar**: perkakasan/komputer tempatan, elektrik, storan, sambungan internet, domain, dan pelayan awan (jika dihoskan dalam talian 24/7).
- **Ciri belum aktif pada perkakasan ringan ini**:
  1. Model bahasa neural berskala bilion parameter (memerlukan kluster GPU & dataset besar).
  2. Model difusi fotorealistik tempatan (memerlukan GPU khusus).
  3. Pengecaman objek visi neural semantik.
  4. Pekerja awan/VM jarak jauh luaran & pelayan e-mel SMTP untuk tetapan semula kata laluan automatik.
  5. Pembungkusan Android APK asli (sokongan PWA boleh dipasang terus pada Android & desktop).
