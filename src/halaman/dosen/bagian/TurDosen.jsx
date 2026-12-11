'use client'

import { useMemo } from 'react'
import TurSorot from '../../../components/kerangka/TurSorot'
import { ID_MENU_SAMPING } from '../../../components/kerangka/KerangkaKerja'
import {
  IconAksesibilitas,
  IconBuilding,
  IconChat,
  IconList,
  IconMenu,
  IconSearch,
  IconTarget,
  IconUsers,
} from '../../../components/Icons'
import { CONFIG } from '../../../lib/config'
import { useTeks } from '../../../lib/bahasa'

/* Tur pengenalan panel dosen: sambutan, kelas yang diampu, tiap halaman di menu samping, kartu-kartu Beranda, kendali
   bilah atas, lalu tombol bantuan. Kapan ia terbuka diatur useTurPanel (src/lib/tur.js) di DosenLayout: sekali per akun
   saat Beranda pertama kali terbuka sesudah masuk, dan bisa diulang dari tombol bantuan dan menu akun. Mesinnya
   TurSorot.jsx, sama dengan panel mahasiswa; sasaran langkahnya ditandai data-tur di DosenLayout dan dosen/Beranda.jsx.
   Lihat README.md › Tur panel dosen. */

/* Langkah tur. Teksnya ditulis di sini sebagai t('...') supaya ikut terbaca scripts/bahasa.mjs. Butir menu tanpa
   keterangan di `arti` tidak ikut dijelaskan. */
function susunLangkah(t, menu, nama) {
  const arti = {
    '/dosen': t(
      'Pantau nilai kelas Anda: berapa nilai yang sudah masuk, rata-rata kelas, kelengkapan tiap tugas, dan nilai setiap mahasiswa. Halaman ini yang pertama terbuka setiap kali Anda masuk.',
    ),
    '/dosen/nilai': t(
      'Unduh templat Excel kelas Anda, isi nilainya, lalu unggah. Berkasnya diperiksa dulu, dan setelah Anda simpan, nilainya langsung tampil di transkrip mahasiswa.',
    ),
    '/dosen/profil': t('Lengkapi kontak dan foto profil Anda, dan lihat penugasan mengajar yang tercatat untuk akun ini.'),
    '/dosen/tentang': t('Arti nama VIBE dan makna di balik logonya.'),
  }
  const ringkas = {
    '/dosen': t('pantau nilai kelas'),
    '/dosen/nilai': t('unggah rekap Excel'),
    '/dosen/profil': t('kontak, foto, dan penugasan'),
    '/dosen/tentang': t('makna nama dan logo'),
  }
  const halaman = menu.filter((m) => arti[m.to])

  return [
    {
      id: 'sambutan',
      sambutan: true,
      judul: t('Selamat datang di VIBE, {nama}!', { nama }),
      isi: t(
        'Tur singkat ini mengenalkan isi panel dosen: halaman yang tersedia, cara nilai kelas Anda masuk dan dipantau, dan tempat meminta bantuan. Anda bisa mengulangnya kapan saja dari tombol bantuan di pojok kanan bawah.',
      ),
    },
    // Kotak Kelas Anda di menu samping; bila menu samping tidak tampil (HP, atau disembunyikan), baris kelas di atas isi
    // halaman. Keduanya bertanda data-tur="kelas", dan yang disorot yang pertama terlihat.
    {
      id: 'kelas',
      sasaran: '[data-tur="kelas"]',
      sisi: 'kanan',
      ikon: IconBuilding,
      judul: t('Kelas Anda'),
      isi: t(
        'Kelas yang Anda ampu, ditetapkan Super Admin. Mahasiswa di Beranda dan di templat Unggah Nilai berasal dari kelas ini; bila keliru, hubungi Super Admin.',
      ),
    },
    // Menu samping (mulai 1024px, selama tidak disembunyikan): satu langkah per halaman.
    ...halaman.map((m) => ({
      id: 'menu:' + m.to,
      sasaran: '#' + ID_MENU_SAMPING + ' nav a[href="' + m.to + '"]',
      sisi: 'kanan',
      jarak: 4,
      ikon: m.icon,
      judul: t(m.label),
      isi: arti[m.to],
    })),
    // HP, tablet, dan menu samping yang disembunyikan: satu langkah untuk tombol menu, dengan daftar halamannya.
    {
      id: 'menu',
      sasaran: '.kepala-merek button',
      sisi: 'bawah',
      ikon: IconMenu,
      judul: t('Menu halaman'),
      isi: t('Semua halaman panel dosen ada di menu ini:'),
      daftar: halaman.map((m) => ({ ikon: m.icon, judul: t(m.label), isi: ringkas[m.to] })),
    },
    {
      id: 'ringkasan',
      sasaran: '[data-tur="ringkasan"]',
      sisi: 'bawah',
      jarak: 8,
      ikon: IconTarget,
      judul: t('Ringkasan kelas'),
      isi: t(
        'Nilai yang sudah masuk dari seluruh nilai yang ditunggu, jumlah mahasiswa, rata-rata kelas, dan mahasiswa yang rata-ratanya di bawah {n} sehingga perlu perhatian.',
        { n: CONFIG.AMBANG_SERTIFIKAT },
      ),
    },
    {
      id: 'per-tugas',
      sasaran: '[data-tur="per-tugas"]',
      sisi: 'kanan',
      jarak: 8,
      ikon: IconList,
      judul: t('Kelengkapan per tugas'),
      isi: t(
        'Untuk tiap tugas: berapa mahasiswa yang nilainya sudah masuk, dan rata-ratanya. Bilah yang belum penuh menandai nilai yang masih ditunggu.',
      ),
    },
    // Hanya ada bila kelasnya sudah punya mahasiswa.
    {
      id: 'nilai-mahasiswa',
      sasaran: '[data-tur="nilai-mahasiswa"]',
      sisi: 'kanan',
      jarak: 8,
      ikon: IconSearch,
      judul: t('Nilai mahasiswa'),
      isi: t('Cari mahasiswa dengan nama atau NIM, lalu buka Rincian untuk melihat nilainya per tugas.'),
    },
    {
      id: 'tampilan',
      sasaran: '[data-tur="tampilan"]',
      sisi: 'bawah',
      sudut: 18,
      ikon: IconAksesibilitas,
      judul: t('Bahasa, tema, dan aksesibilitas'),
      isi: t(
        'Ganti bahasa Indonesia atau Inggris, pilih mode terang atau gelap, dan buka menu aksesibilitas untuk memperbesar tulisan, mengatur kontras, atau menyalakan alat bantu baca.',
      ),
      // Di bawah 640px pemilih bahasa pindah ke laci.
      judulSempit: t('Tema dan aksesibilitas'),
      isiSempit: t(
        'Pilih mode terang atau gelap, dan buka menu aksesibilitas untuk memperbesar tulisan, mengatur kontras, atau menyalakan alat bantu baca. Pemilih bahasa ada di menu halaman.',
      ),
    },
    {
      id: 'akun',
      sasaran: '[data-tur="akun"]',
      sisi: 'bawah',
      sudut: 20,
      ikon: IconUsers,
      judul: t('Akun Anda'),
      isi: t('Buka Profil untuk melengkapi kontak dan foto Anda, baca Tentang VIBE, ulangi tur ini, atau keluar dari VIBE.'),
    },
    {
      id: 'bantuan',
      sasaran: '.layanan-tombol',
      sisi: 'atas',
      ikon: IconChat,
      judul: t('Butuh bantuan?'),
      isi: t(
        'Tanya Asisten VIBE soal VIBE dan nilai kelas Anda, atau hubungi petugas lewat WhatsApp, telepon, dan surel. Tur ini juga bisa diulang dari sini.',
      ),
    },
  ]
}

/** `menu`: MENU DosenLayout (to, label, icon); `nama`: nama dosen tanpa gelar di belakang koma, untuk sambutan. */
export default function TurDosen({ buka, onTutup, menu, nama }) {
  const t = useTeks()
  const langkah = useMemo(() => susunLangkah(t, menu, nama), [t, menu, nama])
  return <TurSorot buka={buka} langkah={langkah} onTutup={onTutup} />
}
