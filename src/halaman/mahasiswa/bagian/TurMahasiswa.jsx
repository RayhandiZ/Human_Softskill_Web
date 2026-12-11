'use client'

import { useMemo } from 'react'
import TurSorot from '../../../components/kerangka/TurSorot'
import { ID_MENU_SAMPING } from '../../../components/kerangka/KerangkaKerja'
import {
  IconAksesibilitas,
  IconBell,
  IconChat,
  IconGrid,
  IconMenu,
  IconTarget,
  IconUsers,
} from '../../../components/Icons'
import { useTeks } from '../../../lib/bahasa'

/* Tur pengenalan panel mahasiswa: sambutan, tiap halaman di menu samping, kartu utama Beranda, kendali bilah atas, lalu
   tombol bantuan. Kapan ia terbuka diatur useTurPanel (src/lib/tur.js) di MahasiswaLayout: sekali per akun saat Beranda
   pertama kali terbuka sesudah masuk, dan bisa diulang dari tombol bantuan dan menu akun. Mesinnya TurSorot.jsx;
   sasaran langkahnya ditandai data-tur di MahasiswaLayout, Beranda, dan LoncengMahasiswa. Lihat README.md › Tur panel
   mahasiswa. */

/* Langkah tur. Teksnya ditulis di sini sebagai t('...') supaya ikut terbaca scripts/bahasa.mjs. Butir menu tanpa
   keterangan di `arti` tidak ikut dijelaskan. */
function susunLangkah(t, menu, nama) {
  const arti = {
    '/mahasiswa': t(
      'Ringkasan nilai Anda: nilai akhir dan grade, perkembangan per semester, aspek yang sudah dinilai, dan status sertifikat. Halaman ini yang pertama terbuka setiap kali Anda masuk.',
    ),
    '/mahasiswa/transkrip': t(
      'Nilai setiap aspek beserta komponennya, lengkap dengan panduan kodenya. Transkrip bisa dicetak atau disimpan sebagai PDF, dan dari sini Anda bisa mengajukan koreksi bila ada nilai yang keliru.',
    ),
    '/mahasiswa/peta': t(
      'Perjalanan Anda dari semester ke semester. Pilih satu semester untuk melihat kegiatan, aspek, dan nilainya.',
    ),
    '/mahasiswa/riwayat': t(
      'Catatan setiap nilai yang sudah masuk: komponen apa, dari jalur mana, siapa yang menetapkannya, dan kapan. Bisa dicari dan disaring.',
    ),
    '/mahasiswa/sertifikat': t(
      'Syarat sertifikat dan izin cetaknya. Begitu semua syarat terpenuhi, minta akses cetak di sini; setelah disetujui, sertifikat Anda bisa dicetak dari halaman ini.',
    ),
    '/mahasiswa/tentang': t('Arti nama VIBE dan makna di balik logonya.'),
  }
  const ringkas = {
    '/mahasiswa': t('ringkasan nilai'),
    '/mahasiswa/transkrip': t('nilai lengkap, cetak, dan koreksi'),
    '/mahasiswa/peta': t('kegiatan dan nilai per semester'),
    '/mahasiswa/riwayat': t('catatan setiap nilai'),
    '/mahasiswa/sertifikat': t('syarat dan cetak sertifikat'),
    '/mahasiswa/tentang': t('makna nama dan logo'),
  }
  const halaman = menu.filter((m) => arti[m.to])

  return [
    {
      id: 'sambutan',
      sambutan: true,
      judul: t('Selamat datang di VIBE, {nama}!', { nama }),
      isi: t(
        'Tur singkat ini mengenalkan isi panel mahasiswa: halaman yang tersedia, tempat nilai Anda ditampilkan, dan tempat meminta bantuan. Anda bisa mengulangnya kapan saja dari tombol bantuan di pojok kanan bawah.',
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
      isi: t('Semua halaman panel mahasiswa ada di menu ini:'),
      daftar: halaman.map((m) => ({ ikon: m.icon, judul: t(m.label), isi: ringkas[m.to] })),
    },
    {
      id: 'nilai-akhir',
      sasaran: '[data-tur="nilai-akhir"]',
      sisi: 'kanan',
      jarak: 8,
      ikon: IconTarget,
      judul: t('Nilai akhir'),
      isi: t(
        'Nilai akhir dan grade Anda saat ini. Begitu nilai mulai masuk, grafik di kartu ini menunjukkan perkembangannya dari semester ke semester.',
      ),
    },
    {
      id: 'aspek',
      sasaran: '[data-tur="aspek"]',
      sisi: 'kanan',
      jarak: 8,
      ikon: IconGrid,
      judul: t('Aspek penilaian'),
      isi: t(
        'Semua aspek yang dinilai beserta statusnya. Pilih satu aspek untuk melihat komponen nilainya, atau saring daftarnya dengan tab di atasnya.',
      ),
    },
    // Lonceng hanya ada selama masih ada komponen yang belum dinilai.
    {
      id: 'lonceng',
      sasaran: '[data-tur="lonceng"]',
      sisi: 'bawah',
      ikon: IconBell,
      judul: t('Nilai yang belum masuk'),
      isi: t('Lonceng ini muncul selama masih ada komponen yang belum dinilai. Buka untuk melihat daftarnya.'),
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
        'Tanya Asisten VIBE soal VIBE dan nilai Anda, atau hubungi petugas lewat WhatsApp, telepon, dan surel. Tur ini juga bisa diulang dari sini.',
      ),
    },
  ]
}

/** `menu`: MENU MahasiswaLayout (to, label, icon); `nama`: nama depan untuk sambutan. */
export default function TurMahasiswa({ buka, onTutup, menu, nama }) {
  const t = useTeks()
  const langkah = useMemo(() => susunLangkah(t, menu, nama), [t, menu, nama])
  return <TurSorot buka={buka} langkah={langkah} onTutup={onTutup} />
}
