# Product Catalog: Cascading Filters

## Fitur

- **Dropdown bertingkat (cascading).** Sub-Category hanya menampilkan data milik kategori yang dipilih, dan Brand hanya menampilkan data milik sub-kategori yang dipilih.
- **Filter tetap ada setelah refresh.** Semua state filter disimpan di query string URL.
- **Breadcrumb dan daftar produk** otomatis menyesuaikan filter yang sedang aktif.
- **Tombol Reset Filter** mengembalikan halaman ke kondisi awal.
- **Simulasi pengambilan data** melalui `loader` React Router dengan jeda 300 ms, lengkap dengan skeleton dan indikator loading.
- **URL tidak valid diperbaiki otomatis.** URL yang diubah manual dengan filter yang tidak cocok akan di-redirect ke kombinasi valid terdekat.
- **Tampilan responsif.** Satu kolom di ponsel, hingga empat kolom di desktop.
- **Markup yang aksesibel.** Setiap select memiliki label, breadcrumb aktif memakai `aria-current`, dan daftar produk memakai `aria-busy` saat loading.

## Tech Stack

| Tool | Versi | Kegunaan |
| --- | --- | --- |
| [React](https://react.dev) | 19 | UI |
| [React Router DOM](https://reactrouter.com) | 7 | Routing, `loader`, URL search params |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling (melalui `@tailwindcss/vite`) |
| [Vite](https://vite.dev) | 8 | Dev server dan build |
| [TypeScript](https://www.typescriptlang.org) | 7 | Pengecekan tipe |

Tidak ada library state management maupun form yang digunakan. Semua state ditangani oleh React Router dan hook bawaan React.

## Struktur Proyek

```text
src/
├── main.tsx                  Entry point, me-mount <RouterProvider>
├── router.tsx                Konfigurasi createBrowserRouter (route, loader, fallback)
├── api.ts                    Simulasi request jaringan untuk data katalog JSON
├── types.ts                  Tipe TypeScript yang dipakai bersama
├── index.css                 Import Tailwind
├── data/
│   └── catalog.json          Data dummy dari challenge
├── routes/
│   ├── catalog-loader.ts     Membaca URL, memvalidasi filter, mengembalikan data halaman
│   ├── CatalogPage.tsx       Halaman utama: filter, breadcrumb, grid produk
│   └── RouteStates.tsx       Skeleton loading dan halaman error
└── components/
    ├── FilterSelect.tsx      <select> berlabel untuk ketiga filter
    ├── Breadcrumb.tsx        Breadcrumb berdasarkan filter yang dipilih
    └── ProductCard.tsx       Kartu untuk satu produk di grid
```

## Cara Kerja

### URL sebagai satu-satunya sumber kebenaran

Halaman ini tidak menyimpan state filter di `useState`. Alur setiap perubahan:

```mermaid
flowchart LR
    A[User memilih opsi] --> B[setSearchParams memperbarui URL]
    B --> C[React Router menjalankan catalogLoader]
    C --> D[Loader membaca URL, memvalidasi, dan memfilter data]
    D --> E[useLoaderData me-render ulang dropdown, breadcrumb, dan produk]
```

Karena halaman selalu dibangun ulang dari URL, refresh browser, tombol back/forward, maupun membuka link yang dibagikan akan menampilkan hasil yang sama tanpa kode tambahan.

### Loader

[`catalogLoader`](src/routes/catalog-loader.ts) dijalankan sebelum halaman di-render dan setiap kali URL berubah. Loader ini:

1. Memanggil [`fetchCatalog()`](src/api.ts), yang mengembalikan data JSON setelah 300 ms untuk meniru API sungguhan. Request dibatalkan jika user mengubah filter lagi sebelum request selesai.
2. Mencocokkan setiap filter, dan hanya menerimanya jika filter tersebut milik level di atasnya. Contoh: `subcategory=S3` diabaikan saat `category=C1`, karena S3 milik C2.
3. Melakukan redirect ke URL yang bersih jika ada filter yang tidak dikenal atau tidak cocok.
4. Mengembalikan:
   - `categories`: selalu semua kategori.
   - `subCategories`: hanya milik kategori yang dipilih, atau list kosong.
   - `brands`: hanya milik sub-kategori yang dipilih, atau list kosong.
   - `products`: difilter berdasarkan level terdalam yang dipilih, masing-masing digabung dengan nama brand, sub-kategori, dan kategorinya.
   - `selected`: objek kategori, sub-kategori, dan brand yang terpilih, dipakai oleh breadcrumb dan judul.

### Aturan cascading

Handler di [`CatalogPage.tsx`](src/routes/CatalogPage.tsx) selalu menyusun ulang query string dari level teratas, sehingga mengganti filter induk akan menghapus semua filter di bawahnya:

| Aksi user | URL baru |
| --- | --- |
| Pilih kategori `C1` | `?category=C1` |
| Pilih sub-kategori `S1` | `?category=C1&subcategory=S1` |
| Pilih brand `B2` | `?category=C1&subcategory=S1&brand=B2` |
| Ganti kategori ke `C2` | `?category=C2` (sub-kategori dan brand dihapus) |
| Klik **Reset Filter** | `/` (query string kosong) |

Dropdown anak tetap disabled dan tanpa opsi sampai loader selesai mengembalikan data untuk induknya. Ini mencegah Sub-Category sempat menampilkan isi kategori sebelumnya selagi data baru dimuat.

### State loading

- **Load pertama:** `HydrateFallback` pada route menampilkan skeleton sampai loader selesai.
- **Perubahan berikutnya:** produk sebelumnya tetap tampil namun diredupkan, indikator "Loading…" muncul di header, dan `<section>` produk mendapat `aria-busy="true"`. Dropdown langsung menampilkan nilai yang baru dipilih, dibaca dari `useNavigation().location`.
- **Error:** `errorElement` pada route menampilkan pesan dan link untuk kembali ke katalog.

## Komponen

### `FilterSelect`

`<select>` berlabel dengan opsi placeholder (nilai `""`) di urutan pertama, diikuti opsi yang diberikan.

| Prop | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `string` | ID elemen, terhubung ke `<label>` |
| `name` | `"category" \| "subcategory" \| "brand"` | Atribut `name` yang diwajibkan |
| `label` | `string` | Label yang ditampilkan |
| `placeholder` | `string` | Teks opsi kosong pertama |
| `options` | `{ id, name }[]` | Daftar opsi; nilai opsi adalah `id` |
| `value` | `string` | ID yang dipilih, atau `""` |
| `disabled` | `boolean` | Menonaktifkan select |
| `onChange` | `(value: string) => void` | Dipanggil dengan ID yang baru |

### `Breadcrumb`

Menampilkan `All Products / Kategori / Sub-Kategori / Brand`, berhenti di level terdalam yang dipilih. Wrapper-nya adalah `<nav class="product-breadcrumb" aria-label="breadcrumb">`. Setiap crumb kecuali yang terakhir adalah link ke URL level tersebut, jadi mengklik *Electronics* pada *All Products / Electronics / Laptop* akan kembali ke `?category=C1`. Crumb terakhir memakai `aria-current="page"`.

| Prop | Tipe |
| --- | --- |
| `category` | `Category \| null` |
| `subCategory` | `SubCategory \| null` |
| `brand` | `Brand \| null` |

### `ProductCard`

Menampilkan gambar placeholder berwarna dengan inisial brand, tag sub-kategori dan brand, nama produk, serta harga dalam Rupiah (contoh: `Rp 30.000.000`).

| Prop | Tipe |
| --- | --- |
| `product` | `ProductView` (produk yang digabung dengan brand, sub-kategori, dan kategorinya) |

## Model Data

Data di [`src/data/catalog.json`](src/data/catalog.json) berbentuk pohon empat level yang dihubungkan dengan ID:

```mermaid
erDiagram
    CATEGORY ||--o{ SUB_CATEGORY : "categoryId"
    SUB_CATEGORY ||--o{ BRAND : "subCategoryId"
    BRAND ||--o{ PRODUCT : "brandId"
```

| Kategori | Sub-kategori | Brand |
| --- | --- | --- |
| Electronics (`C1`) | Laptop (`S1`), Smartphone (`S2`) | Asus, Apple / Samsung, Xiaomi |
| Apparel (`C2`) | Men's Tops (`S3`), Footwear (`S4`) | Erigo, Uniqlo / Nike, Adidas |

Setiap brand memiliki satu produk, sehingga total ada 8 produk di katalog.
