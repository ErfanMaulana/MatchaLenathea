# Matcha Lenathea Design System

Dokumen ini menjadi acuan visual untuk halaman dan komponen Matcha Lenathea. Gunakan bersama empat referensi desain: Color, Typography, Logo System, dan Components.

## Prinsip brand

- Tampilkan karakter yang segar, hangat, dan terkurasi.
- Gunakan Deep Forest untuk teks dan struktur agar informasi mudah dibaca.
- Gunakan Vibrant Matcha sebagai aksen brand, bukan sebagai warna untuk semua elemen.
- Gunakan Strawberry Coral secara selektif untuk promosi dan momen musiman.
- Utamakan konsistensi, keterbacaan, dan hierarki yang jelas daripada dekorasi tambahan.

## Warna

| Nama | Nilai | Token CSS saat ini | Peran |
| --- | --- | --- | --- |
| Creamy Pale Lime | `#F3FDE1` | `--cream` | Permukaan utama yang terang |
| Vibrant Matcha | `#668D12` | `--green` | Aksen brand, penanda, dan grafik ekspresif |
| Deep Forest | `#384A0D` | `--forest` | Teks, struktur, ikon, dan tombol utama |
| Strawberry Coral | `#F48394` | `--pink` | Sorotan promosi dan badge musiman |

### Aturan penggunaan

- Gunakan Deep Forest untuk teks utama di atas Creamy Pale Lime.
- Gunakan Vibrant Matcha untuk aksen; jangan mengandalkannya sebagai warna teks kecil tanpa pemeriksaan kontras.
- Strawberry Coral adalah warna sorotan, bukan warna permukaan untuk konten teks panjang.
- Untuk teks kecil, tempatkan teks Deep Forest di atas Creamy Pale Lime.
- Kombinasi Deep Forest di atas Strawberry Coral memiliki rasio kontras sekitar `3.96:1`; batasi untuk teks tebal berukuran minimal `19px` atau elemen non-teks. Jangan gunakan untuk teks kecil.
- Kombinasi Deep Forest di atas Creamy Pale Lime memiliki rasio kontras sekitar `9.26:1`.
- Warna pendukung yang sudah ada, seperti `--paper`, `--muted`, dan `--line`, boleh digunakan untuk permukaan sekunder, teks sekunder, dan pembatas. Jangan sampai menggantikan peran empat warna inti.

## Tipografi

### Keluarga font

- **Display:** Fraunces, dengan bobot tebal/Black untuk judul ekspresif.
- **Body dan UI:** Plus Jakarta Sans untuk deskripsi, navigasi, tombol, label, dan harga.
- Pertahankan fallback font yang sudah ditetapkan di aplikasi.

### Skala tipografi

Ukuran ditulis sebagai `font-size / line-height`.

| Gaya | Ukuran | Penggunaan |
| --- | --- | --- |
| Hero | `88 / 105px` | Judul utama yang ekspresif |
| Menu | `58 / 60px` | Judul display untuk area menu |
| Section | `32 / 40px` | Judul bagian |
| Item | `22 / 28px` | Nama produk |
| Body | `16 / 25px` | Deskripsi dan paragraf |
| Price | `22 / 28px` | Harga yang perlu terlihat jelas |
| Micro | `11 / 16px` | Label lokasi, kategori, dan informasi ringkas |
| Promo | `19 / 25px` | Pesan atau label promosi |
| Action | `14 / 20px` | Teks tombol |

### Aturan tipografi

- Gunakan Fraunces untuk display dan heading yang menjadi fokus; hindari untuk paragraf panjang atau label UI.
- Gunakan Plus Jakarta Sans untuk teks yang perlu dipindai cepat.
- Jaga hierarki melalui ukuran dan bobot, bukan dengan memakai banyak keluarga font.
- Format harga dalam Rupiah tanpa spasi setelah `Rp`, dan gunakan `K` huruf besar untuk harga dalam ribuan, misalnya `Rp28K`.
- Aktifkan angka tabular pada kolom atau daftar harga agar angka sejajar.

## Sistem logo

Logo resmi brand adalah [`public/Matcha Lenathea-Logo.svg`](public/Matcha%20Lenathea-Logo.svg). Gunakan aset ini sebagai sumber logo; jangan menggantinya dengan wordmark atau simbol buatan.

### Lockup dan penempatan

- **Horizontal:** untuk header atau area lebar.
- **Stacked:** untuk penempatan terpusat jika tersedia sebagai aset resmi.
- **Mark-only:** hanya jika nama brand sudah terlihat di dekatnya dan file mark resmi tersedia.
- Sisakan clear space sekurang-kurangnya setengah tinggi ilustrasi whisk di sekeliling logo.
- Gunakan logo pada permukaan putih atau Creamy Pale Lime. Untuk permukaan Deep Forest, gunakan varian terang yang disetujui brand.
- Jangan mengubah proporsi, memotong, atau menambahkan efek pada logo.
- Repositori saat ini memuat satu file logo utama. Jangan membuat varian terang atau lockup lain dengan mengedit bentuk/logo tanpa aset brand yang disetujui.

## Komponen

### Kartu menu

Urutan informasi:

1. Area visual produk.
2. Nomor produk jika menu memang menggunakan penomoran.
3. Badge promosi atau kategori, bila relevan.
4. Nama produk dan deskripsi singkat.
5. Harga dan aksi tambah ke pesanan.

Gunakan permukaan Creamy Pale Lime atau netral terang, radius sudut yang konsisten, dan jarak yang cukup antar elemen. Sembunyikan nomor bila menu tidak menggunakannya. Gambar pada slot visual dapat diganti tanpa mengubah struktur informasi kartu.

Gunakan foto produk yang sesuai dari `public/menu/` dan tetapkan path-nya pada data produk di `src/data/menu.ts`. Render foto dengan `next/image` pada area visual berlatar terang; jangan memakai foto produk yang berbeda sebagai pengganti item. Untuk bagian Matcha Bar, gunakan foto acara `public/Live matcha bar photography.png`.

### Badge

- Bentuk pill untuk kategori atau promosi.
- Gunakan Strawberry Coral untuk sorotan promosi musiman.
- Gunakan Creamy Pale Lime untuk badge sekunder.
- Gunakan Deep Forest untuk badge kontras pada latar terang.
- Jaga label tetap singkat; badge bukan tempat untuk deskripsi.

### Tombol aksi

- **Primary:** latar Deep Forest dengan teks/ikon Creamy Pale Lime. Gunakan untuk aksi utama seperti menambah item atau memulai pemesanan.
- **Secondary / outline:** latar transparan atau terang, garis Deep Forest, dan teks Deep Forest. Gunakan untuk aksi alternatif.
- Gunakan label aksi yang jelas, misalnya `Add` atau `Order matcha`.
- Pastikan tombol memiliki area klik yang nyaman, status hover/focus yang terlihat, dan state disabled yang dapat dibedakan.

## Aksesibilitas dan responsif

- Jangan menyampaikan status hanya melalui warna; sertakan teks, ikon, atau label.
- Pastikan teks interaktif dapat dibaca dan fokus keyboard terlihat jelas.
- Pertahankan urutan informasi ketika komponen berubah ukuran layar.
- Uji layout kartu, navigasi, badge, dan tombol pada layar kecil maupun lebar.
- Periksa kontras setiap kombinasi warna sebelum digunakan pada teks atau kontrol.

## Panduan implementasi

- Pertahankan token CSS inti di `src/app/globals.css` dan gunakan token tersebut alih-alih mengulang nilai warna literal.
- Letakkan penyesuaian visual responsif di `src/app/storefront-refresh.css` dan gunakan token warna/font yang sama.
- Atur keluarga font di `src/app/layout.tsx`; gunakan token font global pada komponen.
- Gunakan logo resmi dari folder `public/`.
- Saat membuat atau menyesuaikan komponen, ikuti peran dan varian yang didefinisikan di dokumen ini.
- Jika desain baru memerlukan warna, font, lockup, atau varian komponen tambahan, perbarui dokumen ini agar menjadi acuan bersama.
