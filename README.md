# Sentinel Toolkit

Toolkit keamanan berbasis web: 20 tool, peta & lokasi, SMTP email, dan node workflow, dengan backend Express berbasis plugin.

## Menjalankan
```bash
npm install
cp .env.example .env      # isi SMTP_* dan APP_TOKEN
npm start                 # http://localhost:3000
```
Butuh Node.js 18+ dan koneksi internet (ikon Lucide, Leaflet, tile peta, geocoding).

## Struktur
```
server/index.js        bootstrap Express, rate limit, auto-load plugin
server/plugins/        satu file = satu modul backend (network, mail, example)
public/index.html      shell aplikasi
public/js/tools.js     registry 20 tool (tambah tool = satu add(...))
public/js/map.js       peta Leaflet, geocoding, IP, Google Maps embed
public/js/workflow.js  editor node + eksekutor
public/js/app.js       router & tampilan
```

## Memperluas
- **Backend**: salin `server/plugins/example.js`, ubah route, restart.
- **Tool**: tambahkan `add(id, nama, ikon, deskripsi, fields, run)` di `tools.js`; otomatis muncul di dashboard dan di node Tool pada workflow.

## Catatan keamanan
- Email butuh `APP_TOKEN` dan dibatasi 5 permintaan/menit; jangan expose server ke publik tanpa autentikasi yang layak.
- Tool header menolak alamat internal (anti-SSRF). Lokasi IP hanya perkiraan kota. Pakai tool hanya pada sistem milik Anda atau yang Anda diizinkan uji.
- Google Maps dipakai lewat embed dan tautan (tanpa API key). Untuk Maps JavaScript API resmi, tambahkan key sendiri.

## Versi 1.1
Modul baru: Terminal (xterm + WebSocket), Nmap, API Lab (HTTP client, ping TCP, WebSocket), Cuaca + radar, AI Assistant (Anthropic + semua API kompatibel OpenAI), Globe 3D (ancaman botnet nyata, simulasi, kabel bawah laut), Ekstensi GitHub, node workflow baru (HTTP, WebSocket, AI, Kondisi), dan 4 tool baru (Breach Check, CVE, RDAP, TLS).

Flag `.env` penting: `ENABLE_EXEC` (terminal, install paket, ekstensi; default mati), `ALLOW_PRIVATE`, `ALLOWED_TARGETS` (target publik untuk nmap), `HOST` (default 127.0.0.1). Semua endpoint sensitif butuh header `x-app-token` = `APP_TOKEN`; UI akan menanyakannya sekali per sesi.

Kode pihak ketiga dari GitHub dijalankan dengan hak akses pengguna server: gunakan VM/kontainer. Data globe: Feodo Tracker (abuse.ch), TeleGeography (CC BY-NC-SA), Open-Meteo, RainViewer.
