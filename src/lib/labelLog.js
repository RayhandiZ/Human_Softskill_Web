/* Label jenis tindakan Log Aktivitas (aksi di LogAktivitas, src/server/log.js) dan sasaran log yang ditulis server,
   untuk halaman Log Aktivitas, Pusat Kendali, dan lonceng admin. Label di sini kalimat kamus; layar menerjemahkannya
   lewat t(). */

export const LABEL_LOG = {
  KUNCI_ANGKATAN: 'Sahkan nilai angkatan',
  UBAH_DATA_TERKUNCI: 'Ubah data yang sudah final',
  ROLLBACK_DATA_TERKUNCI: 'Batalkan perubahan data yang sudah final',
  UBAH_PENGUNCIAN: 'Ubah tanda final/sementara',
  UBAH_BOBOT: 'Ubah bobot',
  AJUKAN_PERSETUJUAN: 'Ajukan persetujuan',
  PUTUSKAN_PERSETUJUAN: 'Putuskan persetujuan',
  TARIK_PERMINTAAN: 'Tarik permintaan',
  UBAH_PENILAIAN: 'Ubah penilaian aspek',
  // Dicatat /api/akses/ubah setelah dibuat di back-end; lihat README.md › Panel Super Admin › Akses Pengguna.
  UBAH_AKSES: 'Ubah akses akun',
  UBAH_PERIODE: 'Ubah periode akademik',
  UBAH_SYARAT_SERTIFIKAT: 'Ubah syarat kelayakan sertifikat',
  TANDAI_SYARAT_SERTIFIKAT: 'Tandai syarat sertifikat',
  // Menu Sertifikat Super Admin: gambar latar, teks, dan letak isian lembar sertifikat (src/server/desainSertifikat.js).
  UBAH_DESAIN_SERTIFIKAT: 'Ubah desain sertifikat',
  // Sakelar, keterangan per sel, dan kebijakan tertulis di halaman Peran & Wewenang (src/server/wewenang.js).
  UBAH_WEWENANG: 'Ubah wewenang peran',
  UBAH_KETERANGAN_WEWENANG: 'Ubah keterangan wewenang',
  TAMBAH_TINDAKAN_WEWENANG: 'Tambah kebijakan wewenang',
  UBAH_TINDAKAN_WEWENANG: 'Ubah kebijakan wewenang',
  ARSIPKAN_TINDAKAN_WEWENANG: 'Arsipkan kebijakan wewenang',
  PULIHKAN_TINDAKAN_WEWENANG: 'Pulihkan kebijakan wewenang',
  TAMBAH_AKUN: 'Tambah akun',
  DAFTAR_AKUN: 'Daftar akun sendiri',
  // Laporan "bukan saya yang mendaftar" dari email selamat datang (src/server/laporAkun.js), 7 Des 2026.
  LAPOR_AKUN: 'Akun dilaporkan pemilik email',
  UBAH_AKUN: 'Ubah akun',
  HAPUS_AKUN: 'Hapus akun',
  // Lupa kata sandi lewat email (src/server/lupaSandi.js), 16 Nov 2026.
  ATUR_ULANG_SANDI: 'Atur ulang kata sandi',
  // Izin kelola data master (src/server/akses.js) dan perubahan data master (src/server/dataMaster.js).
  UBAH_IZIN: 'Ubah izin data master',
  TAMBAH_ANGKATAN: 'Tambah angkatan',
  UBAH_ANGKATAN: 'Ubah angkatan',
  TAMBAH_FAKULTAS: 'Tambah fakultas',
  UBAH_FAKULTAS: 'Ubah fakultas',
  TAMBAH_PRODI: 'Tambah program studi',
  UBAH_PRODI: 'Ubah program studi',
  // Kelas di dalam prodi (sejak 12 Nov 2026); berbeda dengan UBAH_KELAS_DOSEN, yaitu prodi, semester, angkatan, dan
  // kelas yang diampu seorang dosen.
  TAMBAH_KELAS: 'Tambah kelas prodi',
  UBAH_KELAS: 'Ubah kelas prodi',
  // Mahasiswa yang dimasukkan ke kelas atau dikeluarkan dari kelas (Data Master › Kelas › Atur mahasiswa, 13 Nov 2026).
  ATUR_KELAS_MAHASISWA: 'Atur kelas mahasiswa',
  // Aspek CPMK itu sendiri (src/server/aspek.js).
  TAMBAH_ASPEK: 'Tambah aspek',
  UBAH_ASPEK: 'Ubah struktur aspek',
  ARSIPKAN_ASPEK: 'Arsipkan aspek',
  PULIHKAN_ASPEK: 'Pulihkan aspek',
  // Persetujuan dua lapis (rapat 24 Okt 2026): admin meneruskan, super admin menyetujui.
  TERUSKAN_KOREKSI: 'Teruskan pengajuan ubah nilai',
  SETUJUI_KOREKSI: 'Setujui dan terapkan ubah nilai',
  TOLAK_KOREKSI: 'Tolak pengajuan ubah nilai',
  TERUSKAN_SERTIFIKAT: 'Teruskan akses cetak sertifikat',
  SETUJUI_SERTIFIKAT: 'Setujui akses cetak sertifikat',
  TOLAK_SERTIFIKAT: 'Tolak akses cetak sertifikat',
  CABUT_SERTIFIKAT: 'Cabut akses cetak sertifikat',
  UBAH_KELAS_DOSEN: 'Ubah kelas dosen',
  UBAH_AKSES_ANGKATAN: 'Ubah akses angkatan admin',
  CETAK_SERTIFIKAT: 'Buka sertifikat untuk dicetak',
  // Batch nilai tanpa data terkunci (src/server/nilai.js), usulan dosen yang lama, dan tindakan mahasiswa atau
  // pemilik akun sendiri.
  SIMPAN_NILAI: 'Simpan nilai',
  BATALKAN_BATCH: 'Batalkan batch nilai',
  SETUJUI_USULAN: 'Setujui usulan nilai dosen',
  TOLAK_USULAN: 'Tolak usulan nilai dosen',
  AJUKAN_KOREKSI: 'Ajukan koreksi nilai',
  MINTA_SERTIFIKAT: 'Minta akses cetak sertifikat',
  UBAH_PROFIL: 'Ubah profil',
}

import { namaPeran } from './wewenang.js'

/* Sasaran log ditulis server sebagai teks Indonesia jadi ('akun x@umn.ac.id', 'penguncian (2 mahasiswa)'; lihat
   catatLog di src/server). Polanya sedikit dan tetap, jadi diterjemahkan di sini menurut awalannya; yang tidak
   dikenali tampil apa adanya. 'penguncian' ditampilkan sebagai tanda final, istilah yang dipakai layar sejak
   rapat 24 Okt 2026. */
const POLA_SASARAN = [
  [/^penguncian \((\d+) mahasiswa\)$/, (m, t) => t('tanda final ({n} mahasiswa)', { n: m[1] })],
  [/^aspek (\S+) \(kurikulum versi (\S+)\)$/, (m, t) => t('aspek {kode} (kurikulum versi {v})', { kode: m[1], v: m[2] })],
  [/^kurikulum versi (\S+)$/, (m, t) => t('kurikulum versi {v}', { v: m[1] })],
  [/^periode (Ganjil|Genap) (\S+)$/, (m, t) => t('periode {nama}', { nama: t(m[1]) + ' ' + m[2] })],
  [/^syarat sertifikat$/, (m, t) => t('syarat sertifikat')],
  [/^desain sertifikat$/, (m, t) => t('desain sertifikat')],
  [/^syarat sertifikat (.+)$/, (m, t) => t('syarat sertifikat {nama}', { nama: m[1] })],
  [/^akun (.+)$/, (m, t) => t('akun {nama}', { nama: m[1] })],
  [/^angkatan (.+)$/, (m, t) => t('angkatan {nama}', { nama: m[1] })],
  [/^batch (.+)$/, (m, t) => t('batch {nama}', { nama: m[1] })],
  [/^fakultas (.+)$/, (m, t) => t('fakultas {nama}', { nama: m[1] })],
  [/^prodi (.+)$/, (m, t) => t('prodi {nama}', { nama: m[1] })],
  // 'kelas Sistem Informasi A' (dataMaster.js): nama prodi lalu nama kelas.
  [/^kelas (.+)$/, (m, t) => t('kelas {nama}', { nama: m[1] })],
  [/^mahasiswa (\S+)$/, (m, t) => t('mahasiswa {nim}', { nim: m[1] })],
  [/^permintaan (P-\d+)$/, (m, t) => t('permintaan {id}', { id: m[1] })],
  // 'wewenang Mahasiswa: Mengajukan koreksi nilai' (src/server/wewenang.js): nama kolom dan baris matriks. Nama kolom
  // disebut satu per satu karena 'Super Admin' berspasi. Nama kebijakan tertulis diketik Super Admin, jadi apa adanya.
  [
    /^wewenang (Mahasiswa|Dosen|Kemahasiswaan|Super Admin): (.+)$/,
    (m, t) => t('wewenang {peran}: {tindakan}', { peran: t(namaPeran(m[1])), tindakan: t(m[2]) }),
  ],
  [/^kebijakan wewenang (.+)$/, (m, t) => t('kebijakan wewenang {tindakan}', { tindakan: m[1] })],
  [/^usulan (U-\d+)$/, (m, t) => t('usulan {id}', { id: m[1] })],
]

export function labelSasaran(sasaran, t) {
  for (const [pola, susun] of POLA_SASARAN) {
    const m = String(sasaran).match(pola)
    if (m) return susun(m, t)
  }
  return sasaran
}
