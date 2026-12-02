# Sentinel Toolkit

Toolkit keamanan berbasis web: 24 tool, peta & cuaca, globe 3D, terminal, nmap, API lab, AI, SMTP, ekstensi GitHub, dan node workflow, dengan backend Express berbasis plugin.

## Menjalankan
```bash
npm install
npm start          # http://localhost:3000
```
Node.js 18+ dan internet (ikon, peta, globe, geocoding).

Pertama kali dijalankan, konfigurasi dibuat **otomatis** di folder tersembunyi `~/.sentinel-toolkit/.env` (di luar project, izin 600, aman dari zip/git) beserta `APP_TOKEN` acak yang dicetak di konsol. Lihat token lagi: `npm run token`. Ubah lokasi dengan variabel `SENTINEL_HOME`. Jika ada `.env` lama di folder project, isinya diimpor sekali.

Atur email lewat menu **Pengaturan**: pilih penyedia (Gmail, Microsoft 365, Yahoo, Zoho, Brevo, kustom), isi email dan sandi, lalu "Simpan & tes koneksi". Host, port, dan TLS terisi otomatis. Kunci AI dan ALLOWED_TARGETS diatur di sana juga.

## Struktur
```
server/index.js        bootstrap Express + WebSocket, auto-load plugin
server/lib/            config (auto .env), guard (auth, SSRF, target), smtp
server/plugins/        network, ops, intel, ai, ext, mail, settings, example
public/js/             tools (24 tool), pages (modul), map, workflow, app
workspace/ extensions/ ruang kerja terminal dan tool GitHub
```

## Memperluas
- **Backend**: salin `server/plugins/example.js`. Plugin yang gagal dimuat dilewati dan dilaporkan di konsol.
- **Tool**: tambahkan `add(...)` di `public/js/tools.js`; otomatis muncul di dashboard dan node Tool workflow.

## Keamanan
- Endpoint sensitif butuh header `x-app-token`. Server hanya mendengarkan di `127.0.0.1` secara default.
- `ENABLE_EXEC` (terminal, install paket, ekstensi), `ALLOW_PRIVATE`, dan `HOST` hanya bisa diubah dengan mengedit file konfigurasi, tidak dari UI.
- Nmap: jaringan privat/localhost, atau target publik di `ALLOWED_TARGETS`. Pindai hanya sistem yang Anda miliki atau berwenang uji.
- Kode GitHub pihak ketiga berjalan dengan hak akses pengguna server: gunakan VM/kontainer.
- Data: Feodo Tracker (abuse.ch), TeleGeography (CC BY-NC-SA), Open-Meteo, RainViewer.
