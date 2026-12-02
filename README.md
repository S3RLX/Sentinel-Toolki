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
