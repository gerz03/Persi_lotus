[Uploading README.md…]()
# Lotus — Operasional Toko

```
Lotus-Project/
├── frontend/
│   ├── index.html      # struktur halaman
│   ├── css/style.css   # seluruh gaya
│   └── js/
│       ├── app.js      # logika aplikasi (tidak diubah)
│       └── sync.js     # mengirim perubahan data ke backend
├── backend/server.js   # server Node.js (tanpa dependensi)
└── database/           # database berbasis file JSON
```

Jalankan: `npm start` (atau `node backend/server.js`), lalu buka http://localhost:3000

## Login

Halaman login tersedia saat aplikasi dibuka. Gunakan akun demo berikut:

| Peran | Nama pengguna | Kata sandi |
|---|---|---|
| Pemilik Toko | `owner` | `lotus123` |
| Kasir | `cashier` | `lotus123` |

---

## Penjelasan isi folder

Anggap aplikasi ini seperti toko dengan tiga bagian: **etalase** (yang dilihat pengguna), **kasir di belakang** (yang mengurus data), dan **buku catatan** (tempat semua data disimpan).

### `frontend/` — etalase (tampilan yang dilihat di browser)

| File | Fungsinya |
|---|---|
| `index.html` | Kerangka halaman: menu samping (sidebar), bilah atas (navbar), dan area isi. Isi tiap halaman diisi otomatis oleh `app.js`. |
| `css/style.css` | Semua urusan tampilan: warna, ukuran huruf, jarak, kartu, tabel, tombol. Mau mengubah penampilan? Cukup file ini. |
| `js/app.js` | "Otak" aplikasi. Menampilkan tiap halaman, menangani klik tombol, menghitung keranjang kasir, dan **mengurangi stok otomatis saat barang terjual**. |
| `js/sync.js` | "Petugas pencatat". Tiap 1 detik ia memeriksa apakah ada data yang berubah, lalu mengirimnya ke backend agar tersimpan. |

### `backend/` — kasir di belakang

| File | Fungsinya |
|---|---|
| `server.js` | Server kecil yang jalan di komputer kamu. Tugasnya ada tiga: menyajikan halaman ke browser, memberikan data terakhir saat halaman dibuka, dan menyimpan perubahan ke folder `database/`. Tidak perlu `npm install` karena tidak memakai library tambahan. |

### `database/` — buku catatan (semua data toko)

Semua data disimpan sebagai file teks biasa (`.json`) yang bisa dibuka dengan editor. Isinya:

| File | Isinya |
|---|---|
| `products.json` | Daftar produk: nama, kategori, harga beli, harga jual, stok, batas stok minimum, tanggal kedaluwarsa, dan status. |
| `stockLog.json` | Riwayat setiap pergerakan stok: penjualan, retur, repack, koreksi, atau stok masuk, lengkap dengan waktu dan petugasnya. |
| `salesLog.json` | Catatan transaksi penjualan: nomor transaksi, jam, kasir, total, dan metode bayar. |
| `expenses.json` | Pengajuan pengeluaran operasional beserta statusnya (menunggu, disetujui, ditolak). |
| `returns.json` | Catatan retur dan produk yang mendekati kedaluwarsa. |
| `state.json` | Angka penghitung: penjualan hari ini, jumlah transaksi, nomor transaksi berikutnya, dan aktivitas terbaru. |

> **Jangan hapus atau ubah manual file di `database/` saat server sedang berjalan**, karena server menimpa file-file ini setiap ada perubahan dari aplikasi. Kalau perlu mengubahnya, matikan server dulu.

### Alur singkat: apa yang terjadi saat barang terjual?

1. Kasir memilih produk, lalu menekan **Lanjut ke Pembayaran** dan menyelesaikan pembayaran.
2. `app.js` langsung **mengurangi stok** produk tersebut dan menambah catatan di riwayat stok.
3. Tampilan Pemilik Toko ikut berubah: kalau stok menyentuh batas minimum, produk muncul sebagai **Stok menipis** (atau **Habis** jika 0) di dashboard, Data Produk, dan angka merah di menu Persediaan & Stok.
4. Sekitar 1 detik kemudian `sync.js` mengirim perubahan ke `server.js`, dan `server.js` menuliskannya ke file di `database/`. Saat halaman dibuka lagi, data terakhir tetap ada.

### Cara menjalankan

```
npm start
```

Lalu buka http://localhost:3000. Untuk berpindah antara tampilan **Pemilik Toko** dan **Kasir**, gunakan pilihan "Mode tampilan" di bagian atas halaman.
