# Portal Power BI Klasifikasi dan Kesiapan Lahan Kab. Tanah Laut

Halaman web statis untuk menampilkan laporan interaktif Power BI **Klasifikasi, Kesiapan Lahan, dan Indikasi Pohon Kabupaten Tanah Laut, Kalimantan Selatan** melalui GitHub Pages.

## Tautan Langsung

- **Portal GitHub Pages:** https://ivanzl887.github.io/tanah-laut-klasifikasi-lahan/
- **Sumber Power BI (Publish to Web):** https://app.powerbi.com/view?r=eyJrIjoiNDE3YTYzZjgtMTFmZC00MTEyLWJkMTEtZTRkODk4MzU1ZDNjIiwidCI6IjA2NWRlODU2LTE3NzAtNGZiZS05N2U0LTdjZTA1MTMxYThhNSIsImMiOjEwfQ%3D%3D

## Cakupan Laporan

- Total luas tutupan lahan: 912,43 ha (15.972 poligon)
- Wilayah: 3 kecamatan (Bumi Makmur, Bati Bati, Takisung) pada 13 lokasi Poktan/Gapoktan
- Empat halaman interaktif: `P1 RINGKAS`, `P2 PETA`, `P3 POHON & QA`, dan `P4 TABEL`

## Fitur Portal

- Bingkai penuh responsif dengan tema Neo-Brutalism yang selaras dengan laporan Power BI
- Mode layar penuh (Fullscreen API dengan cadangan mode fokus tombol Escape)
- Muat ulang bingkai laporan, salin tautan portal, jendela informasi cakupan data, dan tautan langsung ke Power BI
- Penanganan status muat, gagal/offline, dan tautan belum terkonfigurasi

## Mengganti Tautan Embed Power BI

Perbarui alamat URL pada dua berkas berikut jika tautan Publish to Web berubah:
1. `app.js` pada properti `CONFIG.powerBiUrl`
2. `index.html` (dan `404.html`) pada atribut `src` iframe serta tautan langsung Power BI
