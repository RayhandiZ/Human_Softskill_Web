// Paling awal: uji berjalan tanpa server (lihat scripts/modeLokal.js).
import './modeLokal'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import Penyedia from '../app/penyedia'
import { RequireRole, panelPengguna } from '../src/lib/auth'
import { AUDIT_LOG, COHORTS, MASTER_AWAL, PENGAJUAN_KOREKSI, STUDENTS, batasiAngkatan, getStudent, getStudentByNim, isiData, isiMaster, komponenDosen, mahasiswaKelas, pasangPeriode, periodeSetelah, labelPeriode, programSelesai, resetTranskripCache, samaPeriode, PERIODE_AKTIF } from '../src/lib/data'
import { getAspekList, getKomponen, getKomponenById, isiKurikulum } from '../src/lib/curriculum'
import { bobotKomponen } from '../src/lib/scoring'
import { CONFIG, updateConfig } from '../src/lib/config'
import { kelayakanSertifikat } from '../src/lib/rules'
import { PENDAFTARAN } from '../src/lib/daftar'
import { DATA_CONTOH, DOSEN, PERSONA_SEMESTER, getDosenByEmail, getStudentByEmail } from './dataContoh'
import {
  AKUN_LOKAL,
  BATCH_SESI,
  MATRIKS_SA,
  NOTIFIKASI_LOKAL,
  PERMINTAAN,
  PERMINTAAN_SERTIFIKAT,
  bersihkanPerubahan,
  catatCetakSertifikat,
  desainSertifikatBerlaku,
  mintaSertifikat,
  muatAkses,
  permintaanMenunggu,
  putuskanKoreksi,
  putuskanSertifikat,
  segarkanData,
  siapkanDesainCetak,
  simpanDesainSertifikat,
} from '../src/lib/store'
import {
  DESAIN_BAWAAN,
  HURUF,
  JENIS_HURUF,
  TATA_BAWAAN,
  bacaUkuranGambar,
  gayaIsian,
  isiPola,
  isianAsing,
  periksaDesain,
  rapikanDesain,
} from '../src/lib/desainSertifikat'
import { aturJalur, rekamNavigasi } from './palsu-next-navigation'
import { jalurMulus } from '../src/lib/kurva'
import { SAKELAR, pasangWewenang } from '../src/lib/wewenang'

import Masuk from '../src/halaman/akun/Masuk'
import LupaSandi from '../src/halaman/akun/LupaSandi'
import AturSandi from '../src/halaman/akun/AturSandi'
import LaporAkun from '../src/halaman/akun/LaporAkun'
import TentangVibe from '../src/halaman/tentang/TentangVibe'
import Profil from '../src/halaman/akun/Profil'
import MahasiswaLayout from '../src/halaman/mahasiswa/MahasiswaLayout'
import BerandaMahasiswa from '../src/halaman/mahasiswa/Beranda'
import Transkrip from '../src/halaman/mahasiswa/Transkrip'
import PetaPerjalanan from '../src/halaman/mahasiswa/PetaPerjalanan'
import Riwayat from '../src/halaman/mahasiswa/Riwayat'
import Sertifikat from '../src/halaman/mahasiswa/Sertifikat'
import AdminLayout from '../src/halaman/admin/AdminLayout'
import BerandaAdmin from '../src/halaman/admin/Beranda'
import DataMahasiswa from '../src/halaman/admin/DataMahasiswa'
import DetailMahasiswa from '../src/halaman/admin/DetailMahasiswa'
import ProgramStudi from '../src/halaman/admin/ProgramStudi'
import NilaiMahasiswa from '../src/halaman/admin/NilaiMahasiswa'
import PersetujuanNilaiDosen from '../src/halaman/admin/PersetujuanNilaiDosen'
import CetakSertifikat from '../src/halaman/admin/CetakSertifikat'
import Angkatan from '../src/halaman/admin/Angkatan'
import KurikulumCPMK from '../src/halaman/admin/KurikulumCPMK'
import Persetujuan from '../src/halaman/admin/Persetujuan'
import LogAktivitas, { Rincian, ringkasan } from '../src/halaman/admin/LogAktivitas'
import DataMaster from '../src/halaman/admin/DataMaster'
import SuperLayout from '../src/halaman/super/SuperLayout'
import PusatKendali from '../src/halaman/super/PusatKendali'
import PeranWewenang from '../src/halaman/super/PeranWewenang'
import AturanSistem from '../src/halaman/super/AturanSistem'
import PenilaianBobot from '../src/halaman/super/PenilaianBobot'
import AksesPengguna from '../src/halaman/super/AksesPengguna'
import SertifikatSuper from '../src/halaman/super/Sertifikat'
import { pasIsian } from '../src/halaman/mahasiswa/bagian/LembarSertifikat'
import DosenLayout from '../src/halaman/dosen/DosenLayout'
import BerandaDosen from '../src/halaman/dosen/Beranda'
import UnggahNilai from '../src/halaman/dosen/UnggahNilai'

/* Dibuka untuk uji sinkronisasi foto profil. */
export { kunciSesi, simpanProfil } from '../src/lib/profil'
export { BATAS_BARIS_ASPEK } from '../src/halaman/mahasiswa/Beranda'

/* --------------------------------------------------------------------------
   Data untuk uji.

   Halaman aplikasi dimulai tanpa data. Hampir seluruh uji di berkas ini
   memeriksa isi — sebaran huruf mutu, alur dosen, transkrip persona — jadi
   data contoh dimuat sejak modul dibuka. Uji keadaan kosong memanggil
   kosongkanData() lebih dulu, lalu pakaiDataContoh() untuk mengembalikannya.
   -------------------------------------------------------------------------- */
export function pakaiDataContoh() {
  isiData(DATA_CONTOH)
  bersihkanPerubahan()
}

export function kosongkanData() {
  isiData()
  bersihkanPerubahan()
}

pakaiDataContoh()

/* Data master seperti yang dipasang app/layout.jsx dari basis data. Uji lain
   memakai isi awal dari kode; pakaiMaster(MASTER_AWAL) mengembalikannya. */
export const pakaiMaster = (master) => isiMaster(master)
export { MASTER_AWAL }

/** Sesi berbentuk sama dengan yang disimpan auth.jsx setelah masuk, untuk sebuah akun contoh. */
export function sesiLogin(email) {
  const m = getStudentByEmail(email)
  if (m) {
    return {
      role: 'student',
      studentId: m.id,
      nim: m.nim,
      email: m.email,
      name: m.name,
      initials: m.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
      subtitle: m.program,
      cohort: m.angkatanId,
      semesterAktif: m.semesterAktif,
    }
  }
  const d = getDosenByEmail(email)
  if (d) {
    return {
      role: 'dosen',
      nip: d.nip,
      email: d.email,
      name: d.nama,
      initials: d.inisial,
      subtitle: d.jabatan,
      sumber: d.sumber,
      semester: d.semester,
      prodi: d.prodi,
      fakultas: d.fakultas,
    }
  }
  return null
}

/** Seluruh NIM data contoh — untuk memastikan tidak satu pun bocor ke halaman kosong. */
export const nimContoh = () => DATA_CONTOH.mahasiswa.map((m) => m.nim)

/* --------------------------------------------------------------------------
   Peta rute untuk uji.

   Next menyusun halaman dari berkas: app/mahasiswa/layout.jsx membungkus
   app/mahasiswa/page.jsx, dan seterusnya. Di jsdom tidak ada penyusun itu,
   jadi susunannya ditulis ulang di sini — TERMASUK RequireRole dan layoutnya,
   supaya yang diuji benar-benar sama dengan yang dilihat pengguna, bukan
   halaman telanjang tanpa kerangka.

   Kalau nanti ada rute baru di app/, tambahkan juga di sini.
   -------------------------------------------------------------------------- */
const mahasiswa = (isi) => (
  <RequireRole role="student">
    <MahasiswaLayout>{isi}</MahasiswaLayout>
  </RequireRole>
)

const admin = (isi) => (
  <RequireRole role="admin">
    <AdminLayout>{isi}</AdminLayout>
  </RequireRole>
)

const dosen = (isi) => (
  <RequireRole role="dosen">
    <DosenLayout>{isi}</DosenLayout>
  </RequireRole>
)

const superAdmin = (isi) => (
  <RequireRole role="admin" superAdmin>
    <SuperLayout>{isi}</SuperLayout>
  </RequireRole>
)

const RUTE = {
  '/masuk': { pohon: () => <Masuk />, params: {} },
  // Lupa kata sandi lewat email (16 Nov 2026). Tanpa token di alamat, /atur-sandi langsung berkeadaan "tautan tidak berlaku".
  '/lupa-sandi': { pohon: () => <LupaSandi />, params: {} },
  '/atur-sandi': { pohon: () => <AturSandi />, params: {} },
  // Laporan akun dari email selamat datang (7 Des 2026). Tanpa token di alamat, langsung "tautan tidak berlaku".
  '/laporkan-akun': { pohon: () => <LaporAkun />, params: {} },
  '/mahasiswa': { pohon: () => mahasiswa(<BerandaMahasiswa />) },
  // Tentang VIBE: satu halaman di dalam panel mahasiswa dan panel dosen.
  '/mahasiswa/tentang': { pohon: () => mahasiswa(<TentangVibe />) },
  '/dosen/tentang': { pohon: () => dosen(<TentangVibe />) },
  '/mahasiswa/transkrip': { pohon: () => mahasiswa(<Transkrip />) },
  '/mahasiswa/peta': { pohon: () => mahasiswa(<PetaPerjalanan />) },
  '/mahasiswa/riwayat': { pohon: () => mahasiswa(<Riwayat />) },
  '/mahasiswa/sertifikat': { pohon: () => mahasiswa(<Sertifikat />) },
  '/mahasiswa/profil': { pohon: () => mahasiswa(<Profil />) },
  '/admin': { pohon: () => admin(<BerandaAdmin />) },
  '/admin/mahasiswa': { pohon: () => admin(<DataMahasiswa />) },
  '/admin/mahasiswa/DEMO-3': { pohon: () => admin(<DetailMahasiswa />), params: { id: 'DEMO-3' } },
  // Mahasiswa contoh yang layak sertifikat, untuk mode tinjau akses cetak (ujiAlurSertifikat).
  '/admin/mahasiswa/DEMO-LAYAK': { pohon: () => admin(<DetailMahasiswa />), params: { id: 'DEMO-LAYAK' } },
  '/admin/sertifikat': { pohon: () => admin(<CetakSertifikat />) },
  '/admin/angkatan': { pohon: () => admin(<Angkatan />) },
  '/admin/kurikulum': { pohon: () => admin(<KurikulumCPMK />) },
  '/admin/persetujuan': { pohon: () => admin(<Persetujuan />) },
  '/admin/program-studi': { pohon: () => admin(<ProgramStudi />) },
  '/admin/nilai': { pohon: () => admin(<NilaiMahasiswa />) },
  '/admin/profil': { pohon: () => admin(<Profil />) },
  '/admin/usulan': { pohon: () => admin(<PersetujuanNilaiDosen />) },
  '/admin/log': { pohon: () => admin(<LogAktivitas />) },
  '/admin/data-master': { pohon: () => admin(<DataMaster />) },
  '/super': { pohon: () => superAdmin(<PusatKendali />) },
  '/super/persetujuan': { pohon: () => superAdmin(<Persetujuan />) },
  '/super/penilaian': { pohon: () => superAdmin(<PenilaianBobot />) },
  '/super/akses': { pohon: () => superAdmin(<AksesPengguna />) },
  '/super/log': { pohon: () => superAdmin(<LogAktivitas />) },
  '/super/wewenang': { pohon: () => superAdmin(<PeranWewenang />) },
  '/super/aturan': { pohon: () => superAdmin(<AturanSistem />) },
  '/super/sertifikat': { pohon: () => superAdmin(<SertifikatSuper />) },
  '/super/profil': { pohon: () => superAdmin(<Profil />) },
  '/dosen': { pohon: () => dosen(<BerandaDosen />) },
  '/dosen/nilai': { pohon: () => dosen(<UnggahNilai />) },
  '/dosen/profil': { pohon: () => dosen(<Profil />) },
}

/* Memasang satu rute lengkap dengan penyedia konteks yang sama persis dengan
   app/layout.jsx — supaya uji tidak pernah memakai susunan provider sendiri
   yang diam-diam berbeda dari aplikasinya. */
async function pasang(rute) {
  /* Query string dilepas saat mencari pohonnya: '/admin/nilai?semester=3&...'
     tetap halaman yang sama, hanya sasarannya berbeda. */
  const entri = RUTE[String(rute).split('?')[0]]
  if (!entri) throw new Error('Rute belum terdaftar di scripts/smoke.jsx: ' + rute)
  aturJalur(rute, entri.params ?? {})

  const el = document.createElement('div')
  document.body.appendChild(el)
  const root = createRoot(el)
  await act(async () => {
    root.render(<Penyedia>{entri.pohon()}</Penyedia>)
  })
  await act(async () => { await new Promise((r) => setTimeout(r, 30)) })
  const lepas = () => {
    root.unmount()
    el.remove()
  }
  return { el, lepas }
}

/* Peristiwa penunjuk. jsdom belum punya PointerEvent, jadi dipakai MouseEvent
   yang ditempeli pointerId — React membaca peristiwa aslinya dari nama dan
   propertinya, bukan dari kelas pembungkusnya. */
const tunjuk = async (node, jenis, clientX) => {
  await act(async () => {
    const ev = new window.MouseEvent(jenis, {
      bubbles: true,
      cancelable: true,
      clientX,
      button: 0,
    })
    ev.pointerId = 1
    node?.dispatchEvent(ev)
  })
}

/* detail 0 meniru klik dari papan ketik atau .click() dari kode; 1 atau lebih
   meniru klik dari tetikus. Pemilih bahasa membedakan keduanya. */
const klik = async (node, detail = 0) => {
  await act(async () => {
    node?.dispatchEvent(
      new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }),
    )
  })
}

export async function render(rute) {
  const { el, lepas } = await pasang(rute)
  const html = el.innerHTML
  lepas()
  return html
}

/**
 * Menguji perilaku menu di layar kecil dengan benar-benar menekannya.
 *
 * Memeriksa markup saja tidak cukup: laci yang selalu ada di DOM, atau tombol
 * yang tidak tersambung ke apa pun, tetap akan lolos. Yang diperiksa di sini
 * adalah perubahan keadaan sesudah klik.
 */
export async function ujiMenuHp(rute) {
  const { el, lepas } = await pasang(rute)
  const cariLaci = () => el.querySelector('[role="dialog"][aria-label="Menu navigasi"]')

  const hasil = {}
  const hamburger = el.querySelector('[aria-label="Buka menu navigasi"]')
  hasil.adaHamburger = !!hamburger
  hasil.laciTertutupAwal = !cariLaci()

  await klik(hamburger)
  const laci = cariLaci()
  hasil.laciTerbuka = !!laci
  hasil.tautanDiLaci = laci ? laci.querySelectorAll('a').length : 0
  hasil.gulirTerkunci = document.body.style.overflow === 'hidden'

  await klik(laci?.querySelector('a'))
  hasil.laciTertutupSetelahPilih = !cariLaci()
  hasil.gulirPulih = document.body.style.overflow !== 'hidden'

  lepas()
  return hasil
}

/**
 * Menu samping yang bisa disembunyikan (mulai 1024px; README.md › Panel kerja), dengan benar-benar menekan kedua
 * tombolnya: kelas akar panel dan menu samping, pilihan yang tersimpan, dan fokus yang pindah ke tombol yang tetap
 * terlihat. Geserannya sendiri (CSS) diperiksa di peramban sungguhan, bukan di sini.
 */
export async function ujiMenuSamping(rute) {
  const { el, lepas } = await pasang(rute)
  const akar = () => el.querySelector('.akar-a11y')?.className ?? ''
  const menu = () => el.querySelector('aside#menu-samping')
  const lebarMenu = /(?:^| )lg:pl-\[2(?:64|72)px\](?: |$)/
  const tunggu = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)) })
  const hasil = {}

  const sembunyikan = menu()?.querySelector('button[aria-label="Sembunyikan menu samping"]')
  const tampilkan = () => el.querySelector('header button[aria-label="Tampilkan menu samping"]')
  hasil.adaTombol = !!sembunyikan && !!tampilkan()
  hasil.tersambung = [sembunyikan, tampilkan()].every((b) => b?.getAttribute('aria-controls') === 'menu-samping')
  const kelasTampilkan = tampilkan()?.className.split(' ') ?? []
  hasil.tampilkanLayarLebarSaja = kelasTampilkan.includes('hidden') && kelasTampilkan.includes('lg:grid')
  hasil.awalTampil = lebarMenu.test(akar()) && !/samping-sembunyi/.test(akar()) && !menu()?.hasAttribute('inert')

  await klik(sembunyikan)
  hasil.bergeser = /(?:^| )samping-bergeser(?: |$)/.test(akar())
  await tunggu(20)
  hasil.tersembunyi = /(?:^| )samping-sembunyi(?: |$)/.test(akar()) && !lebarMenu.test(akar())
  hasil.menuInert = !!menu()?.hasAttribute('inert') && menu().className.split(' ').includes('invisible')
  hasil.tersimpan = window.localStorage.getItem('sk5c.menuSamping') === 'sembunyi'
  hasil.fokusKeBilahAtas = document.activeElement?.id === 'tampilkan-menu-samping'

  await klik(tampilkan())
  await tunggu(20)
  hasil.tampilLagi = lebarMenu.test(akar()) && !/samping-sembunyi/.test(akar()) && !menu()?.hasAttribute('inert')
  hasil.pilihanDihapus = window.localStorage.getItem('sk5c.menuSamping') === null
  hasil.fokusKeMenuSamping = document.activeElement?.id === 'sembunyikan-menu-samping'
  // Kelas transisi dicabut sesudah geseran (400ms), supaya ganti ukuran layar tidak ikut menggeser isi.
  await tunggu(450)
  hasil.transisiDicabut = !/samping-bergeser/.test(akar())

  lepas()
  return hasil
}

/** Kaca panel dosen: kelas yang dipakai index.css ada pada unsur yang berkaca, dan isi halaman tidak memakainya. */
export async function ujiKacaDosen() {
  const { el, lepas } = await pasang('/dosen')
  await klik(el.querySelector('button[aria-label="Menu akun"]'))
  const hasil = {
    bilahAtas: Boolean(el.querySelector('.panel-dosen header.kepala-kerja .bilah-kerja')),
    menuAkun: Boolean(el.querySelector('.panel-dosen .lapisan-kaca')),
    tombolBantuan: Boolean(el.querySelector('.panel-dosen .layanan-tombol')),
    isiTanpaKaca: !el.querySelector('main .kaca, main .lapisan-kaca, main .layanan-tombol, main .bilah-kerja'),
  }
  lepas()
  return hasil
}

/**
 * Tab penyaring dan baris aspek yang bisa dibuka di dashboard mahasiswa.
 * Angka di tab harus sama dengan jumlah baris yang benar-benar tampil, dan
 * rincian komponen hanya ada di DOM setelah barisnya diketuk.
 */
export async function ujiAspek(rute) {
  const { el, lepas } = await pasang(rute)
  const tab = (nama) => [...el.querySelectorAll('[role="tab"]')].find((t) => t.textContent.startsWith(nama))
  const angka = (t) => Number(t.textContent.replace(/\D+/g, ''))
  const baris = () => [...el.querySelectorAll('button[aria-controls^="rinci-"]')]

  const hasil = { tabSesuai: {} }
  // Kunci hasilnya tetap 'Final'; di panel mahasiswa tabnya bertuliskan "Sudah lengkap" sejak 9 Nov 2026.
  for (const [nama, label] of [['Semua', 'Semua'], ['Final', 'Sudah lengkap'], ['Berjalan', 'Berjalan'], ['Belum dibuka', 'Belum dibuka']]) {
    const t = tab(label)
    await klik(t)
    const tautan = [...el.querySelectorAll('a[href="/mahasiswa/transkrip"]')].map((a) => a.textContent)
    hasil.tabSesuai[nama] = {
      tertulis: angka(t),
      tampil: baris().length,
      terpilih: t.getAttribute('aria-selected') === 'true',
      tautan,
    }
  }

  await klik(tab('Semua'))
  const pertama = baris()[0]
  const idRinci = pertama?.getAttribute('aria-controls')
  hasil.rinciTertutupAwal = !el.querySelector('#' + idRinci)
  await klik(pertama)
  hasil.rinciTerbuka = !!el.querySelector('#' + idRinci) && pertama.getAttribute('aria-expanded') === 'true'
  await klik(pertama)
  hasil.rinciTertutupLagi = !el.querySelector('#' + idRinci)

  lepas()
  return hasil
}

/**
 * Dua penghemat gulir di ponsel: ubin ringkasan yang dilipat, dan lonceng
 * "Belum dinilai" yang menggantikan kartu di badan halaman.
 */
export async function ujiRingkasHp(rute) {
  const { el, lepas } = await pasang(rute)
  const hasil = {}

  const wadah = el.querySelector('#ubin-rinci')
  const pelipat = el.querySelector('button[aria-controls="ubin-rinci"]')
  hasil.ubinTerlipatAwal = !!wadah && wadah.className.split(' ').includes('hidden')
  /* Sejak nilai akhir dijadikan kartu besar tersendiri, ketiga ubin sisanya
     menumpuk di kolom kanan — bukan lagi melebur ke grid induknya. Yang
     dijaga tetap sama: di layar lebar ketiganya selalu tampil, tidak ikut
     terlipat bersama tombol Rincian milik ponsel. */
  hasil.tetapUtuhDiLayarLebar = !!wadah && wadah.className.split(' ').includes('sm:grid')
  await klik(pelipat)
  hasil.ubinTerbuka = !!wadah && wadah.className.split(' ').includes('grid') && pelipat.getAttribute('aria-expanded') === 'true'
  hasil.nilaiAkhirTetapDiLuar = !!el.querySelector('#ubin-rinci') && !el.querySelector('#ubin-rinci').textContent.includes('Nilai akhir')

  const lonceng = el.querySelector('button[aria-label$="komponen belum dinilai"]')
  hasil.adaLonceng = !!lonceng
  hasil.angkaLonceng = lonceng ? Number(lonceng.getAttribute('aria-label').match(/\d+/)[0]) : 0
  const panel = () => el.querySelector('[role="dialog"][aria-label="Komponen belum dinilai"]')
  hasil.panelTertutupAwal = !panel()
  await klik(lonceng)
  hasil.panelTerbuka = !!panel()
  hasil.itemDiPanel = panel() ? panel().querySelectorAll('li').length : 0
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  hasil.panelTutupDenganEscape = !panel()

  lepas()
  return hasil
}

/**
 * Road Map: semester berjalan terbuka lebih dulu, hanya satu yang terbuka
 * sekaligus, dan semester terkunci memperlihatkan kegiatannya tanpa angka.
 */
export async function ujiPeta(rute) {
  const { el, lepas } = await pasang(rute)
  const kepala = (n) => el.querySelector('button[aria-controls="semester-' + n + '"]')
  const isi = (n) => el.querySelector('#semester-' + n)
  const terbuka = () => [1, 2, 3].filter((n) => isi(n))

  const hasil = { awal: terbuka() }

  await klik(kepala(1))
  hasil.setelahSem1 = terbuka()
  hasil.sem1 = isi(1)?.textContent ?? ''

  await klik(kepala(3))
  hasil.setelahSem3 = terbuka()
  hasil.sem3 = isi(3)?.textContent ?? ''

  await klik(kepala(3))
  hasil.setelahTutup = terbuka()

  lepas()
  return hasil
}

/**
 * History: tab menyaring dengan benar, kalimat "disetujui" hanya dipakai untuk
 * yang final, dan angka yang ditunggu sama dengan angka di lonceng.
 */
export async function ujiRiwayat(rute) {
  const { el, lepas } = await pasang(rute)
  const tab = (n) => [...el.querySelectorAll('[role="tab"]')].find((t) => t.textContent.startsWith(n))
  const angka = (t) => Number(t.textContent.replace(/\D+/g, ''))
  const kartu = el.querySelector('[role="tablist"]').closest('section')
  const baris = () => [...kartu.querySelectorAll('ul > li')]

  const hasil = { jumlah: {} }
  // Kunci hasilnya tetap 'Final'; tabnya bertuliskan "Sudah lengkap" sejak 9 Nov 2026.
  const LABEL_TAB = { Semua: 'Semua', Final: 'Sudah lengkap', Sementara: 'Sementara' }
  for (const nama of Object.keys(LABEL_TAB)) hasil.jumlah[nama] = angka(tab(LABEL_TAB[nama]))

  await klik(tab('Semua'))
  hasil.barisSemua = baris().length

  await klik(tab('Sudah lengkap'))
  hasil.barisFinal = baris().length
  hasil.finalSelaluDisetujui = baris().every((li) => /Ditetapkan oleh/.test(li.textContent))

  await klik(tab('Sementara'))
  hasil.barisSementara = baris().length
  hasil.sementaraTidakDisetujui = baris().every(
    (li) => /belum final/.test(li.textContent) && !/Ditetapkan oleh/.test(li.textContent),
  )

  // Pencarian, saringan, dan urutan bekerja bersama tab Semua.
  await klik(tab('Semua'))
  const kotakCari = el.querySelector('input[type="search"]')
  const pilihan = (label) => kotakPilihan(el).find((b) => b.textContent.trim().startsWith(label))
  const namaTugas = () => baris().map((li) => li.querySelector('span span')?.textContent)
  const urutanAwal = namaTugas()
  const dicari = urutanAwal[0] ?? ''
  await ketik(kotakCari, dicari)
  hasil.cariMenyaring = baris().length >= 1 && baris().length < hasil.barisSemua && namaTugas().every((n) => n === dicari)
  hasil.cariRinci = baris().length + ' baris untuk ' + dicari
  await ketik(kotakCari, 'tidak ada tugas seperti ini')
  const tombolHapus = [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Hapus saringan')
  hasil.kosongBisaDihapus = baris().length === 0 && Boolean(tombolHapus)
  await klik(tombolHapus)
  hasil.kosongBisaDihapus = hasil.kosongBisaDihapus && baris().length === hasil.barisSemua
  await pilih(pilihan('Semester'), '1')
  const barisSemester1 = baris().length
  await pilih(pilihan('Semester'), 'Semua')
  await pilih(pilihan('Sumber'), 'PDP')
  const barisPdp = baris().length
  await pilih(pilihan('Sumber'), 'Semua')
  hasil.saringMenyaring =
    barisSemester1 > 0 && barisSemester1 < hasil.barisSemua && barisPdp > 0 && barisPdp < hasil.barisSemua && baris().length === hasil.barisSemua
  await pilih(pilihan('Urutan'), 'Terlama')
  hasil.urutanBalik = namaTugas()[0] !== urutanAwal[0] || hasil.barisSemua < 2
  await pilih(pilihan('Urutan'), 'Terbaru')

  const lonceng = el.querySelector('button[aria-label$="komponen belum dinilai"]')
  hasil.lonceng = lonceng ? Number(lonceng.getAttribute('aria-label').match(/\d+/)[0]) : 0
  const m = el.textContent.match(/(\d+) komponen sudah dinilai dan (\d+) masih ditunggu/)
  hasil.kalimat = m ? { dinilai: Number(m[1]), ditunggu: Number(m[2]) } : null
  hasil.adaKoreksi = /Pengajuan koreksi saya/.test(el.textContent)

  lepas()
  return hasil
}

/**
 * Lonceng panel Kemahasiswaan, dari ujung ke ujung.
 *
 * Bukan sekadar "panelnya terbuka": tautan salah satu barisnya diambil, lalu
 * halaman Input Nilai dibuka dengan alamat itu — dan diperiksa apakah
 * sasarannya benar-benar terisi sendiri. Itu janji fiturnya.
 */
export async function ujiLoncengAdmin() {
  const { el, lepas } = await pasang('/admin')
  const hasil = {}

  const lonceng = el.querySelector('button[aria-label$="hal menunggu ditangani"]')
  hasil.adaLonceng = !!lonceng
  hasil.angka = lonceng ? Number(lonceng.getAttribute('aria-label').match(/^\d+/)[0]) : 0
  /* Admin biasa: panel Pemberitahuan bertab, terbuka di tab Perlu dikerjakan selama tidak ada pembaruan baru. */
  const panel = () => el.querySelector('[role="dialog"][aria-label="Pemberitahuan"]')
  hasil.panelTertutupAwal = !panel()

  await klik(lonceng)
  hasil.panelTerbuka = !!panel()
  const tautan = panel() ? [...panel().querySelectorAll('a')] : []
  hasil.jumlahBaris = tautan.length
  /* Tidak lagi semuanya ke halaman input: baris "Perlu ditinjau" menuju Data
     Mahasiswa dan Angkatan. Yang dijaga: tiap baris menuju SUATU halaman panel
     ini, tidak ada yang menggantung. */
  hasil.semuaPunyaTujuan = tautan.every((a) => a.getAttribute('href').startsWith('/admin/'))
  hasil.adaKoreksi = /Pengajuan koreksi/.test(panel()?.textContent ?? '')
  hasil.adaBelumDinilai = /Belum dinilai/.test(panel()?.textContent ?? '')
  /* Dua baris yang dipindahkan dari kartu "Requires Review". */
  hasil.adaPerluDitinjau = /Perlu ditinjau/.test(panel()?.textContent ?? '')
  hasil.adaAmbang = /belum berhak atas sertifikat/.test(panel()?.textContent ?? '')
  hasil.adaSiapDikunci = /siap disahkan/.test(panel()?.textContent ?? '')

  /* Tiga jenis tautan yang berbeda perlakuan:
     - koreksi  → membuka tab Pengajuan koreksi
     - tunggal  → kelompok yang tinggal satu mahasiswa, NIM-nya ikut dibawa
     - kelompok → sasaran input biasa */
  const semua = tautan.map((a) => a.getAttribute('href'))
  const keInput = semua.filter((h) => h.startsWith('/admin/nilai?'))
  hasil.tautanKoreksi = keInput.find((h) => h.includes('tab=koreksi')) ?? null
  hasil.tautanTunggal = keInput.find((h) => h.includes('cari=') && !h.includes('tab=koreksi')) ?? null
  hasil.tautanKelompok = keInput.find((h) => h.includes('semester=') && !h.includes('cari=') && !h.includes('tab=koreksi')) ?? null

  lepas()
  return hasil
}

/**
 * Tab Pembaruan di lonceng admin biasa (fase 4 rapat 24 Okt 2026): tindakan Super Admin dari Log Aktivitas dengan
 * penanda baca per akun. Tanpa server, barisnya dari NOTIFIKASI_LOKAL dan penandanya di memori; yang diuji di sini
 * layarnya: angka lencana, tab yang terbuka, isi baris, tandai semua, pembaruan yang masuk sesudahnya, dan super
 * admin yang tidak menerimanya.
 */
export async function ujiPembaruanAdmin() {
  const hasil = {}
  const dari = { aktor: 'Super Admin', aktorPeran: 'SUPER_ADMIN', aktorEmail: 'super.admin@umn.ac.id' }
  NOTIFIKASI_LOKAL.splice(
    0,
    NOTIFIKASI_LOKAL.length,
    { ...dari, nomor: 9101, id: 'A-9101', waktu: '2026-10-28 08:15', aksi: 'UBAH_PERIODE', target: 'periode Ganjil 2026/2027', rincian: { alasan: 'Semester ganjil dimulai sesuai kalender akademik.' } },
    { ...dari, nomor: 9102, id: 'A-9102', waktu: '2026-10-28 09:00', aksi: 'KUNCI_ANGKATAN', target: 'angkatan 2023', rincian: null },
    { ...dari, nomor: 9103, id: 'A-9103', waktu: '2026-10-28 09:30', aksi: 'SETUJUI_SERTIFIKAT', target: 'mahasiswa 00000012345', rincian: { catatan: 'Semua syarat terpenuhi.' } },
  )
  const tunggu = () => act(async () => { await new Promise((r) => setTimeout(r, 10)) })
  // Klik yang memicu permintaan: jawabannya ditunggu di dalam act yang sama, supaya React tidak memperingatkan.
  const klikTunggu = (node) =>
    act(async () => {
      node?.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }))
      await new Promise((r) => setTimeout(r, 10))
    })
  const POLA_LONCENG = /hal menunggu ditangani|pembaruan belum dibaca|Pemberitahuan, tidak ada yang baru/

  const { el, lepas } = await pasang('/admin')
  await tunggu()
  const lonceng = () => [...el.querySelectorAll('button')].find((b) => POLA_LONCENG.test(b.getAttribute('aria-label') ?? ''))
  const label = () => lonceng()?.getAttribute('aria-label') ?? ''
  hasil.labelAwal = label()
  const kerja = Number(label().match(/(\d+) hal menunggu/)?.[1] ?? 0)
  const harap = kerja + 3
  hasil.lencana = lonceng()?.textContent.trim() ?? ''
  hasil.lencanaBenar = hasil.lencana === (harap > 99 ? '99+' : String(harap))

  await klik(lonceng())
  const panel = () => el.querySelector('[role="dialog"][aria-label="Pemberitahuan"]')
  const teks = () => panel()?.textContent ?? ''
  const belumDibaca = () => (teks().match(/belum dibaca/g) ?? []).length
  hasil.bukaDiPembaruan = /^Pembaruan/.test(panel()?.querySelector('[role="tab"][aria-selected="true"]')?.textContent ?? '')
  hasil.jumlahBaris = panel()?.querySelectorAll('li').length ?? 0
  hasil.terbaruDiAtas = /Setujui akses cetak sertifikat/.test(panel()?.querySelector('li')?.textContent ?? '')
  hasil.adaLabel = ['Setujui akses cetak sertifikat', 'Sahkan nilai angkatan', 'Ubah periode akademik'].every((x) => teks().includes(x))
  hasil.adaSasaran = teks().includes('angkatan 2023') && teks().includes('periode Ganjil 2026/2027')
  hasil.adaAlasan = teks().includes('Alasan: Semester ganjil dimulai') && teks().includes('Catatan: Semua syarat terpenuhi.')
  hasil.adaPelakuWaktu = teks().includes('Super Admin · 2026-10-28 09:30 WIB')
  hasil.belumDibacaAwal = belumDibaca()
  // Sejak 31 Okt 2026 tindakan Super Admin tidak ada di Log Aktivitas admin, jadi panel ini tidak menautkan ke sana.
  hasil.tanpaTautanLog = !panel()?.querySelector('a[href="/admin/log"]')

  const tombolTandai = () => [...(panel()?.querySelectorAll('button') ?? [])].find((b) => /Tandai semua sudah dibaca/.test(b.textContent))
  hasil.adaTombolTandai = Boolean(tombolTandai())
  await klikTunggu(tombolTandai())
  hasil.belumDibacaSesudah = belumDibaca()
  hasil.tombolTandaiHilang = !tombolTandai()
  hasil.labelSesudah = label()
  hasil.barisTetapAda = (panel()?.querySelectorAll('li').length ?? 0) === 3

  // Pembaruan yang masuk sesudah ditandai; dibaca ulang lewat Segarkan, jalur yang sama dengan tombolnya.
  NOTIFIKASI_LOKAL.push({ ...dari, nomor: 9104, id: 'A-9104', waktu: '2026-10-28 10:00', aksi: 'UBAH_BOBOT', target: 'kurikulum versi 7', rincian: { alasan: 'Bobot resmi dari unit pengelola.' } })
  await act(async () => {
    await segarkanData()
    await new Promise((r) => setTimeout(r, 10))
  })
  hasil.satuBaru = belumDibaca() === 1 && /Ubah bobot/.test(panel()?.querySelector('li')?.textContent ?? '')
  hasil.labelBaru = label()

  const tabKerja = [...(panel()?.querySelectorAll('[role="tab"]') ?? [])].find((b) => /Perlu dikerjakan/.test(b.textContent))
  await klik(tabKerja)
  hasil.tabKerjaBerisi = /Belum dinilai|Pengajuan koreksi|Perlu ditinjau/.test(teks()) && !teks().includes('Dari Super Admin')
  lepas()

  // Super admin: lonceng lama tanpa tab, dan pembaruan tidak dibaca sama sekali.
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.setItem('sk5c.session', JSON.stringify({ role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }))
  const s = await pasang('/admin')
  await tunggu()
  const loncengSuper = [...s.el.querySelectorAll('button')].find((b) => POLA_LONCENG.test(b.getAttribute('aria-label') ?? ''))
  hasil.labelSuper = loncengSuper?.getAttribute('aria-label') ?? null
  await klik(loncengSuper)
  hasil.superTanpaTab =
    Boolean(s.el.querySelector('[role="dialog"][aria-label="Pekerjaan yang menunggu"]')) && !s.el.querySelector('[role="dialog"] [role="tablist"]')
  s.lepas()
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  NOTIFIKASI_LOKAL.length = 0
  return hasil
}

/** Membuka halaman Input Nilai pada satu alamat, lalu melaporkan isinya. */
export async function ujiSasaranInput(alamat) {
  const { el, lepas } = await pasang(alamat)
  const teks = el.textContent
  // Semester dan sumber kini tombol pilihan (radio); angkatan dan penyaring dropdown PilihanTurun.
  const pilihan = [
    ...kotakPilihan(el).map((x) => x.dataset.nilai),
    ...[...el.querySelectorAll('input[type="radio"]:checked')].map((x) => x.value),
  ]
  const hasil = {
    teks,
    pilihan,
    semesterTerpilih: pilihan.find((v) => /^Semester \d$/.test(v)) ?? null,
    kotakCari: [...el.querySelectorAll('input')].map((x) => x.value).find((v) => /^\d{6,}$/.test(v)) ?? null,
    gerbangMasihTertutup: /Pilih semester terlebih dahulu/.test(teks),
  }
  lepas()
  return hasil
}

/**
 * Menyetujui satu pengajuan koreksi dengan benar-benar menekan tombolnya.
 *
 * Tombol ini pernah rusak diam-diam: penyimpanan berjalan serentak dan
 * mengembalikan boolean, tetapi pemanggilnya masih memakai .catch() seperti
 * pada Promise, sehingga sekali ditekan halaman melempar TypeError. Tidak ada
 * uji yang menangkapnya karena tidak ada yang pernah menekan tombolnya.
 */
/* Pengajuan koreksi dua lapis (rapat 24 Okt 2026): admin Kemahasiswaan meneruskan dengan nilai usulan dan nilainya
   belum berubah; Super Admin lalu menyetujui dari halaman Persetujuan dan nilai itu langsung masuk sebagai batch
   bercara 'koreksi'. */
export async function ujiKeputusanKoreksi(alamat) {
  const lama = window.localStorage.getItem('sk5c.session')
  const sesi = (isi) => window.localStorage.setItem('sk5c.session', JSON.stringify(isi))
  const tombol = (akar, teks) => [...(akar?.querySelectorAll('button') ?? [])].filter((b) => b.textContent.trim() === teks)
  const pesanGalat = (akar) => akar?.querySelector('[role="alert"]')?.textContent ?? ''
  const nilaiKini = (k) => getStudentByNim(k.nim)?.nilai?.[k.aspekId]?.komponen?.[k.komponenId]?.nilai ?? null
  const hasil = { galat: null }

  /* Galat saat menekan tidak boleh ditelan diam-diam — itu justru yang diuji. */
  const asalOnError = window.onerror
  window.onerror = (pesan) => {
    hasil.galat = String(pesan)
    return true
  }

  const SUPER = { role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }
  let superTerbuka = null

  try {
    /* Super Admin sudah membuka tab yang sama sebelum admin meneruskan; kartunya dipantau sampai lapis kedua. */
    sesi(SUPER)
    superTerbuka = await pasang(alamat)

    /* Lapis pertama. Alamat lengkap dari lonceng, bukan sekadar ?tab=koreksi: area kerja halaman ini memang
       tertutup sampai semester dipilih. */
    sesi({ role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' })
    let { el, lepas } = await pasang(alamat)
    const teruskan = tombol(el, 'Teruskan ke Super Admin')
    hasil.adaTombolTeruskan = teruskan.length > 0
    hasil.adminTanpaTombolTerapkan = tombol(el, 'Setujui dan terapkan nilai').length === 0

    const kartuAdmin = teruskan[0]?.closest('li')
    const isian = kartuAdmin?.querySelector('input[id^="nilai-"]')
    const k = PENGAJUAN_KOREKSI.find((x) => 'nilai-' + x.id === isian?.id)
    if (!k) {
      lepas()
      return hasil
    }
    const nilaiAwal = nilaiKini(k)
    const usulan = nilaiAwal === 88 ? 87 : 88

    await ketik(isian, '')
    await klik(teruskan[0])
    hasil.tanpaNilaiDitahan = /0 sampai 100/.test(pesanGalat(kartuAdmin)) && k.status === 'menunggu_admin'

    await ketik(isian, String(usulan))
    await klik(teruskan[0])
    hasil.diteruskan = k.status === 'menunggu_superadmin'
    hasil.lapis1Tercatat = k.nilaiUsulan === usulan && k.lapis1?.oleh === 'Admin'
    hasil.nilaiBelumBerubah = nilaiKini(k) === nilaiAwal
    const kartuSesudah = [...el.querySelectorAll('li')].find((li) => li.textContent.includes(k.alasan))
    hasil.tombolAdminHilang =
      tombol(kartuSesudah, 'Teruskan ke Super Admin').length === 0 &&
      /Menunggu keputusan Super Admin/.test(kartuSesudah?.textContent ?? '')
    hasil.adminTakBisaLapisDua =
      (await putuskanKoreksi(k.id, 'disetujui', { aktor: 'X', nilaiBaru: usulan, superAdmin: false })) === false
    lepas()

    const kartuTerbuka = [...superTerbuka.el.querySelectorAll('li')].find((li) => li.textContent.includes(k.alasan))
    hasil.kartuTerbukaIkutTerisi = kartuTerbuka?.querySelector('#nilai-' + k.id)?.value === String(usulan)
    superTerbuka.lepas()
    superTerbuka = null

    // Lapis kedua, dari halaman Persetujuan super admin.
    sesi(SUPER)
    ;({ el, lepas } = await pasang('/super/persetujuan'))
    const kartuSuper = () => [...el.querySelectorAll('li')].find((li) => li.textContent.includes(k.alasan))
    hasil.usulanTerisi = kartuSuper()?.querySelector('#nilai-' + k.id)?.value === String(usulan)

    await klik(tombol(kartuSuper(), 'Tolak')[0])
    hasil.tolakPendekDitahan = /minimal 10 karakter/.test(pesanGalat(kartuSuper())) && k.status === 'menunggu_superadmin'

    await klik(tombol(kartuSuper(), 'Setujui dan terapkan nilai')[0])
    hasil.disetujui = k.status === 'disetujui' && k.keputusan?.oleh === 'Super Admin'
    hasil.batchKoreksi = BATCH_SESI.find((b) => b.id === k.batchId)?.cara === 'koreksi'
    hasil.nilaiBerubah = nilaiKini(k) === usulan
    hasil.hilangDariDaftar = !kartuSuper()
    lepas()

    ;({ el, lepas } = await pasang(alamat))
    const barisBatch = [...el.querySelectorAll('li')].find((li) => li.querySelector('.font-mono')?.textContent === k.batchId)
    hasil.riwayatBatchMenyebutKoreksi = /pengajuan koreksi/.test(barisBatch?.textContent ?? '')
    lepas()
  } catch (e) {
    hasil.galat = e.message
  } finally {
    superTerbuka?.lepas()
    window.onerror = asalOnError
    if (lama) window.localStorage.setItem('sk5c.session', lama)
  }
  return hasil
}

/* Dropdown sejak 24 Nov 2026 adalah PilihanTurun, bukan <select> (lihat src/components/PilihanTurun.jsx): kotaknya
   tombol aria-haspopup="listbox" dengan nilai mentah di data-nilai, dan pilihannya ([role="option"], juga dengan
   data-nilai) baru ada di DOM selama daftar terbuka. Pembantu di bawah memakainya seperti pengguna: tekan kotak, lalu
   tekan pilihan. */
const kotakPilihan = (akar) => [...(akar?.querySelectorAll('button[aria-haspopup="listbox"]') ?? [])]

/** Buka daftar sebuah kotak, catat pilihannya ({ value, textContent }), lalu tutup lagi. */
const bacaPilihan = async (kotak) => {
  if (!kotak) return []
  await act(async () => kotak.click())
  const daftar = kotak.ownerDocument.getElementById(kotak.getAttribute('aria-controls'))
  const isi = [...(daftar?.querySelectorAll('[role="option"]') ?? [])].map((o) => ({
    value: o.dataset.nilai,
    textContent: o.textContent.trim(),
  }))
  await act(async () => kotak.click())
  return isi
}

/** Kotak-kotak yang labelnya (aria-labelledby pertama) diawali teks tertentu, misalnya "Jenis syarat". */
const kotakBerlabel = (akar, awalan) =>
  kotakPilihan(akar).filter((b) =>
    b.ownerDocument.getElementById((b.getAttribute('aria-labelledby') ?? '').split(' ')[0])?.textContent.trim().startsWith(awalan),
  )

/** Kotak pertama di akar yang daftarnya memuat pilihan cocok(pilihan) bernilai benar. */
const kotakDengan = async (akar, cocok) => {
  for (const kotak of kotakPilihan(akar)) if ((await bacaPilihan(kotak)).some(cocok)) return kotak
  return null
}

/** Isi daftar dropdown pertama di sebuah halaman yang memuat pilihan cocok(pilihan), berurutan (teks tertulis). */
export async function bacaDaftarHalaman(alamat, cocok) {
  const { el, lepas } = await pasang(alamat)
  const isi = (await bacaPilihan(await kotakDengan(el, cocok))).map((o) => o.textContent)
  lepas()
  return isi
}

/** Memilih sebuah nilai: kotak PilihanTurun ditekan lalu pilihannya ditekan; <select> lama lewat peristiwa change. */
const pilih = async (el, nilai) => {
  if (el?.getAttribute?.('aria-haspopup') === 'listbox') {
    await act(async () => el.click())
    const daftar = el.ownerDocument.getElementById(el.getAttribute('aria-controls'))
    const opsi = [...(daftar?.querySelectorAll('[role="option"]') ?? [])].find((o) => o.dataset.nilai === String(nilai))
    if (opsi) await act(async () => opsi.click())
    else await act(async () => el.click())
    return
  }
  const asli = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
  await act(async () => {
    asli.call(el, nilai)
    el.dispatchEvent(new window.Event('change', { bubbles: true }))
  })
}

/** Mengetik ke sebuah <input> lewat peristiwa yang sama dengan pengguna. */
const ketik = async (el, nilai) => {
  // Setter bawaan sesuai jenis elemennya (input atau textarea), supaya React membaca nilai yang diketik.
  const proto = el instanceof window.HTMLTextAreaElement ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype
  const asli = Object.getOwnPropertyDescriptor(proto, 'value').set
  await act(async () => {
    asli.call(el, nilai)
    el.dispatchEvent(new window.Event('input', { bubbles: true }))
  })
}

/**
 * Halaman Input Nilai: memilih program studi harus menarik fakultasnya, dan
 * kolom Tanda hanya boleh hidup untuk baris yang benar-benar diisi.
 */
export async function ujiSasaranDanTanda(alamat, prodi, fakultasHarapan) {
  const { el, lepas } = await pasang(alamat)
  const hasil = {}

  /* Sejak 20 Nov 2026 Fakultas dan Program studi di halaman ini dropdown buatan sendiri (PilihanTurun), bukan
     <select>: di Firefox daftar <select> tidak bisa diberi animasi dan arah bukanya tidak bisa diatur. Dipilih
     seperti pengguna: tekan kotaknya, lalu tekan pilihannya. data-nilai berisi nilai mentah pilihan saat ini. */
  const kotakDi = (teks) =>
    [...el.querySelectorAll('button[aria-haspopup="listbox"]')].find((b) => b.textContent.trim().startsWith(teks))
  const pilihDi = async (teks, nilai) => {
    await act(async () => kotakDi(teks).click())
    const opsi = [...el.querySelectorAll('[role="option"]')].find((o) => o.textContent.trim() === nilai)
    await act(async () => opsi.click())
  }

  const kotakProdi = kotakDi('Program studi')
  const kotakFakultas = kotakDi('Fakultas')
  hasil.adaKeduaKotak = !!kotakProdi && !!kotakFakultas
  hasil.fakultasAwal = kotakFakultas?.dataset.nilai

  await pilihDi('Program studi', prodi)
  hasil.fakultasSesudah = kotakDi('Fakultas')?.dataset.nilai
  hasil.fakultasIkut = hasil.fakultasSesudah === fakultasHarapan

  /* Identitas mahasiswa: nama saja tidak cukup untuk tahu prodi dan fakultasnya. */
  hasil.barisMenyebutProdi = new RegExp(prodi).test(el.textContent)

  const tombolTanda = () =>
    [...el.querySelectorAll('button')].filter((x) =>
      (x.getAttribute('aria-label') ?? '').startsWith('Tandai status untuk'),
    )
  hasil.adaKolomTanda = tombolTanda().length > 0
  hasil.tandaMatiSebelumDiisi = tombolTanda().every((x) => x.disabled)

  /* Pilihan status global sudah dibuang — status hanya ditentukan per baris. */
  hasil.tanpaPilihanGlobal = !/Status untuk nilai yang Anda simpan nanti|Ikuti aturan sistem/.test(
    el.textContent,
  )

  /* Isi satu sel nilai, lalu tanda pada baris ITU saja yang boleh menyala. */
  const kotakNilai = [...el.querySelectorAll('input[type="number"]')]
  if (kotakNilai.length) {
    await ketik(kotakNilai[0], '88')
    const sesudah = tombolTanda()
    hasil.tandaHidupSetelahDiisi = sesudah[0] && !sesudah[0].disabled
    hasil.tandaLainTetapMati = sesudah.slice(1).every((x) => x.disabled)

    /* Menunya baru muncul setelah pensilnya ditekan, dan isinya tepat dua. */
    hasil.menuTertutupAwal = !/tahan walau sudah lengkap/.test(el.textContent)
    await klik(sesudah[0])
    const menu = sesudah[0].closest('td')
    const pilihan = [...menu.querySelectorAll('button')]
      .map((b) => b.textContent)
      .filter((t) => /Sementara|Final/.test(t))
    hasil.jumlahPilihan = pilihan.length
    hasil.tanpaIkutiPilihan = !/Ikuti pilihan di atas/.test(menu.textContent)

    /* Menu harus MELAYANG, bukan menumpuk di dalam sel: kalau ia kembali
       mengalir di dalam tabel, tinggi barisnya ikut bertambah dan tepi tabel
       yang bisa digulir akan memotongnya. */
    const lapisan = [...menu.querySelectorAll('div')].find((d) => d.style.position === 'fixed')
    hasil.menuMelayang = !!lapisan
    hasil.menuBerkaca = !!lapisan && lapisan.className.split(' ').includes('kaca')
    hasil.menuBeranimasi = !!lapisan && lapisan.className.split(' ').includes('animate-kaca')
    hasil.selRataTengah = menu.className.includes('align-middle')

    const tombolFinal = [...menu.querySelectorAll('button')].find((b) =>
      b.textContent.startsWith('Final'),
    )
    await klik(tombolFinal)
    hasil.terpilihFinal = /Final/.test(tombolTanda()[0].textContent)
    hasil.menuTertutupSesudah = !/kunci, nilai berhenti berubah/.test(el.textContent)
  }

  lepas()
  return hasil
}

/**
 * Penyunting foto profil: dibuka dari foto yang sudah tersimpan, perbesarannya
 * bisa diubah, lalu hasilnya dipakai.
 *
 * Di jsdom tidak ada canvas, jadi potongFoto mengembalikan gambar asalnya —
 * yang diuji di sini alur dan kendalinya, bukan hasil pemotongannya.
 */
export async function ujiPenyuntingFoto(rute) {
  const { el, lepas } = await pasang(rute)
  const hasil = {}

  /* Dicari lewat aria-label, bukan teks yang terlihat: labelnya boleh berubah
     ("Atur posisi" → "Edit") tanpa membuat uji ini palsu gagal. */
  const tombolAtur = el.querySelector('button[aria-label="Edit foto profil"]')
  hasil.adaTombolAtur = !!tombolAtur
  const penyunting = () => el.querySelector('[aria-label="Atur foto"]')
  hasil.tertutupAwal = !penyunting()

  await klik(tombolAtur)
  const buka = penyunting()
  hasil.terbuka = !!buka
  hasil.adaAreaGeser = !!buka?.querySelector('[role="application"]')
  hasil.adaPenggeser = !!buka?.querySelector('input[type="range"]')
  hasil.persenAwal = /100% dari ukuran pas/.test(buka?.textContent ?? '')

  const penggeser = buka?.querySelector('input[type="range"]')
  if (penggeser) {
    const asli = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    await act(async () => {
      asli.call(penggeser, '2')
      penggeser.dispatchEvent(new window.Event('change', { bubbles: true }))
    })
    hasil.persenBerubah = /200% dari ukuran pas/.test(penyunting()?.textContent ?? '')
  }

  const pakai = [...(penyunting()?.querySelectorAll('button') ?? [])].find((b) =>
    b.textContent.includes('Pakai foto ini'),
  )
  await klik(pakai)
  hasil.tertutupSesudah = !penyunting()
  hasil.adaPratinjau = /Siap disimpan/.test(el.textContent)

  lepas()
  return hasil
}

// Penampil foto profil: dibuka dari fotonya atau tombol Lihat, ditutup dengan Esc atau tombol X.
export async function ujiLihatFoto(rute) {
  const { el, lepas } = await pasang(rute)
  const hasil = {}

  const pemicu = [...el.querySelectorAll('button[aria-label="Lihat foto profil"]')]
  hasil.duaPemicu = pemicu.length === 2
  const penampil = () => document.body.querySelector('[role="dialog"][aria-label="Foto profil"]')
  hasil.tertutupAwal = !penampil()

  /* Fokus dipasang dulu: klik buatan di jsdom tidak memindahkan fokus ke tombolnya. */
  pemicu[1]?.focus()
  await klik(pemicu[1])
  const buka = penampil()
  hasil.terbuka = !!buka
  hasil.diBody = buka?.parentElement === document.body
  hasil.fotoTersimpan = buka?.querySelector('img')?.getAttribute('src') === 'data:image/webp;base64,UJIFOTO'
  hasil.fokusDiTutup = document.activeElement?.getAttribute('aria-label') === 'Tutup foto profil'

  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  hasil.tertutupEsc = !penampil()
  hasil.fokusKembali = document.activeElement === pemicu[1]

  await klik(pemicu[0])
  hasil.terbukaDariFoto = !!penampil()
  await klik(penampil()?.querySelector('button[aria-label="Tutup foto profil"]'))
  hasil.tertutupTombol = !penampil()

  lepas()
  return hasil
}

/**
 * Menyegarkan data dari halaman Data Mahasiswa.
 *
 * Halaman ini dulu punya tombol "Segarkan data" sendiri di samping tombol
 * Segarkan di bilah status; keduanya menjalankan segarkanData() yang sama,
 * jadi yang di halaman dibuang. Yang dijaga sekarang: tinggal SATU tombol
 * segarkan, dan menekannya benar-benar memuat ulang (waktu segar di store
 * baru terisi sesudah ditekan), bukan hiasan.
 */
export async function ujiSegarkanData() {
  const { el, lepas } = await pasang('/admin/mahasiswa')
  const { terakhirSegar } = await import('../src/lib/store')
  const hasil = {}

  const tombol = el.querySelector('button[aria-label="Segarkan data sekarang"]')
  hasil.adaTombol = !!tombol
  hasil.satuTombol = [...el.querySelectorAll('button')].filter((b) => /Segarkan/.test(b.textContent)).length === 1
  const sebelum = terakhirSegar()

  await klik(tombol)
  const sesudah = terakhirSegar()
  hasil.termuatUlang = !!sesudah && sesudah !== sebelum

  /* Daftar mahasiswanya harus tetap utuh sesudah disegarkan — memuat ulang
     tidak boleh mengosongkan tabel. */
  hasil.daftarTetapAda = /mahasiswa · rata-rata/.test(el.textContent)

  lepas()
  return hasil
}

/**
 * Laci panel Kemahasiswaan: peta lengkap yang tersembunyi di balik garis tiga.
 *
 * Yang dijaga: garis tiganya tidak disembunyikan pada layar lebar (dulu
 * md:hidden, hanya muncul di ponsel), panelnya bernada gelap, dan tiga halaman
 * yang tidak ada di bilah atas tetap bisa ditemukan dari sini.
 */
export async function ujiLaciAdmin() {
  const { el, lepas } = await pasang('/admin')
  const hasil = {}

  const tombol = el.querySelector('button[aria-label="Buka menu navigasi"]')
  hasil.adaTombol = !!tombol
  // Di layar lebar menu samping yang tampil; garis tiga hanya untuk layar sempit (lihat AdminLayout.jsx).
  hasil.menuSampingDiLayarLebar =
    !!el.querySelector('aside nav[aria-label="Menu Admin"]') && !!tombol && tombol.className.split(' ').includes('lg:hidden')

  await klik(tombol)
  const panel = el.querySelector('[role="dialog"][aria-label="Menu navigasi"]')
  hasil.terbuka = !!panel
  hasil.panelTerang = !!panel && !/bg-brand-deep|kartu-aurora/.test(panel.className)

  const teks = panel?.textContent ?? ''
  hasil.adaJudulKelompok = /Kerja harian/.test(teks) && /Rujukan/.test(teks)

  const tujuan = panel ? [...panel.querySelectorAll('a')].map((a) => a.getAttribute('href')) : []
  hasil.adaHalamanTersembunyi = ['/admin/kurikulum', '/admin/program-studi', '/admin/log', '/admin/sertifikat'].every((h) =>
    tujuan.includes(h),
  )
  hasil.adaPenandaAktif = !!panel?.querySelector('[aria-current="page"]')

  lepas()
  return hasil
}

/**
 * Penanda "Terakhir diperbarui" di panel Kemahasiswaan.
 *
 * Yang dijaga bukan sekadar teksnya muncul, melainkan bahwa ia MENGIKUTI data:
 * begitu ada perubahan, jam yang tertulis ikut bergeser. Penanda yang diam
 * saat datanya berubah justru berbahaya — ia meyakinkan pembacanya bahwa yang
 * di layar sudah mutakhir padahal belum.
 */
export async function ujiStatusData() {
  const { el, lepas } = await pasang('/admin')
  const hasil = {}

  const baris = () => {
    const t = el.textContent
    const m = t.match(/Terakhir diperbarui [^·]+/)
    return m ? m[0].trim() : null
  }

  hasil.adaPenanda = !!baris()
  hasil.adaZona = /WIB/.test(el.textContent)
  hasil.adaRelatif = /baru saja|menit lalu|jam lalu/.test(el.textContent)
  hasil.adaTombolSegarkan = !!el.querySelector('button[aria-label="Segarkan data sekarang"]')

  /* Ubah data lewat jalur yang sebenarnya — menyimpan satu nilai — lalu
     pastikan penandanya bergeser. Jangan bergantung pada adanya pengajuan
     koreksi yang menunggu: uji sebelumnya mungkin sudah memutuskan semuanya. */
  const { terakhirDiperbarui, simpanBatch } = await import('../src/lib/store')
  const { getAspekSemester, getKomponen } = await import('../src/lib/curriculum')

  const sebelum = terakhirDiperbarui().getTime()
  await act(async () => {
    await new Promise((r) => setTimeout(r, 5))
  })

  const mhs = STUDENTS.find((m) => m.semesterAktif >= 1)
  const aspek = getAspekSemester(1)[0]
  const komponen = getKomponen(aspek.id)[0]
  await act(async () => {
    simpanBatch({
      sumber: komponen.sumber,
      semester: 1,
      angkatanId: mhs.angkatanId,
      aktor: 'Uji',
      cara: 'manual',
      entri: [{ nim: mhs.nim, komponenId: komponen.id, nilai: 81 }],
    })
  })

  hasil.bergeserSaatDataBerubah = terakhirDiperbarui().getTime() > sebelum

  lepas()
  return hasil
}

/**
 * Dua bagian Ringkasan yang dilipat di ponsel.
 *
 * Yang dijaga: keduanya terlipat saat dibuka di layar kecil, membentang setelah
 * ditekan, DAN tetap membawa kelas sm: — tanpa itu, melipatnya akan ikut
 * terbawa ke layar lebar dan justru menambah satu ketukan di sana.
 */
export async function ujiLipatOverview() {
  const { el, lepas } = await pasang('/admin')
  const hasil = {}

  /* ---------------------------- angka utama ------------------------------ */
  /* Kartu pertama selalu terlihat; dua sisanya dilipat di baliknya, persis
     pola kartu "Nilai akhir" di panel mahasiswa. */
  const kakiAngka = el.querySelector('button[aria-controls="angka-lain"]')
  const wadahAngka = () => el.querySelector('#angka-lain')

  hasil.angka = {
    adaKaki: !!kakiAngka,
    kakiKhususPonsel: !!kakiAngka && kakiAngka.className.split(' ').includes('sm:hidden'),
    ringkasTertulis: !!kakiAngka && /rata-rata/.test(kakiAngka.textContent),
    kartuPertamaTetapTampil: /Mahasiswa terpantau/.test(el.textContent),
    terlipatAwal: !!wadahAngka() && wadahAngka().className.split(' ').includes('hidden'),
    tetapUtuhDiLayarLebar: !!wadahAngka() && wadahAngka().className.includes('sm:contents'),
  }
  await klik(kakiAngka)
  hasil.angka.terbukaSetelahDitekan = wadahAngka()?.className.split(' ').includes('grid') ?? false

  /* Kartu "Halaman lain" beserta lipatannya di ponsel sudah dilepas: semua halaman ada di menu samping
     (laci di ponsel), jadi yang diuji tinggal lipatan angka di atas. */

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Ketahanan pencarian kamus.

   Yang dijaga di sini satu hal: kunci terjemahan tidak boleh putus hanya
   karena kalimatnya ditata ulang. Kalimat panjang di JSX ditulis memanjang
   beberapa baris dengan indentasi, dan satu kali penataan oleh penyunting kode
   mengubah spasinya tanpa mengubah satu huruf pun di layar. Sebelum ada
   perapian ini, kalimat seperti itu diam-diam kembali ke bahasa Indonesia
   padahal terjemahannya ada.
   -------------------------------------------------------------------------- */
export async function ujiKamus() {
  const { terjemah } = await import('../src/lib/bahasa')
  const { EN } = await import('../src/lib/teks')

  const satuBaris = 'Nilai akhir'
  /* Persis bentuk yang dihasilkan JSX ketika kalimatnya ditata ulang menjadi
     beberapa baris berindentasi. */
  const banyakBaris = `
            Nilai
            akhir
          `

  return {
    menerjemahkan: terjemah('en', satuBaris) === 'Final score',
    tahanTataUlang: terjemah('en', banyakBaris) === 'Final score',
    indonesiaUtuh: terjemah('id', satuBaris) === satuBaris,
    penandaTerisi:
      terjemah('en', 'Semester {n} dari {total}', { n: 2, total: 3 }) === 'Semester 2 of 3',
    /* Nilai kosong berarti BELUM diterjemahkan, bukan "terjemahannya kosong".
       Perintah bahasa:sync menulis kunci baru dengan nilai kosong. */
    kosongJatuhKeIndonesia: terjemah('en', 'Kalimat karangan yang tidak ada di kamus') ===
      'Kalimat karangan yang tidak ada di kamus',
    kamusTidakKosong: Object.keys(EN).length > 400,
  }
}

/* --------------------------------------------------------------------------
   Isi kurikulum dan pesan server dalam bahasa Inggris (fase 5 rapat 24 Okt 2026).
   Isi bawaan dari kamus, isian dari layar dari kolom *En basis data (menang atas
   kamus), dan pesan yang dirakit server dari POLA_EN, termasuk gabungannya.
   -------------------------------------------------------------------------- */
export async function ujiIsiInggris() {
  const { terjemah } = await import('../src/lib/bahasa')
  const { KOMPONEN_BAWAAN } = await import('../src/lib/curriculum')
  const en = (s, nilai) => terjemah('en', s, nilai)
  const hasil = {
    tugasBawaan: en('Tugas 1: Refleksi Diri') === 'Task 1: Self-reflection',
    deskripsiBawaan: en(getAspekList()[0].deskripsi).startsWith('Applies the principles of integrity'),
    indonesiaTetap: terjemah('id', 'Tugas 1: Refleksi Diri') === 'Tugas 1: Refleksi Diri',
    nilaiSisipan: /Midterm: Personal reflection/.test(en('komponen {komponen} pada {kode} belum dinilai', { komponen: 'UTS: Refleksi Pribadi', kode: 'A.2' })),
    pesanStatis: en('Akun tidak ditemukan.') === 'Account not found.',
    pesanDirakit: en('Kode C.3. sudah dipakai aspek lain.') === 'Code C.3. is already used by another aspect.',
    pesanBertingkat: en('Sertifikat belum bisa diminta: komponen UTS: Refleksi Pribadi pada A.2 belum dinilai.') ===
      'The certificate cannot be requested yet: component Midterm: Personal reflection in A.2 has not been scored.',
    pesanGabungan: en('Alasan wajib diisi, minimal 10 karakter. Kode C.3. sudah dipakai aspek lain.') ===
      'A reason is required, at least 10 characters. Code C.3. is already used by another aspect.',
    pesanBerdaftar: en('Baris 123 ditolak: Nilai kosong; NIM kosong') === 'Row 123 rejected: Score is empty; NIM is empty',
    labelIsian: en('Nama fakultas wajib diisi.') === 'Faculty name is required.',
    ringkasanPermintaan: en('Simpan 3 nilai MK Semester 1 (manual)') === 'Save 3 MK scores for Semester 1 (manual)',
    periodeSisipan: en('Periode {periode}', { periode: 'Ganjil 2026/2027' }) === 'Period Odd 2026/2027',
    periodeLangsung: en('Genap 2025/2026') === 'Even 2025/2026',
    rincianAkun: /still has 5 scores, 1 correction requests and 2 submissions\./.test(
      en('Akun ini tidak bisa dihapus karena masih punya 5 nilai, 1 pengajuan koreksi, dan 2 pengumpulan. Biarkan aksesnya tetap dicabut supaya datanya utuh.'),
    ),
  }

  // Templat Excel dosen mengikuti bahasa aktif; kolomnya tetap dikenali lewat kode tugas saat diunggah.
  const { cocokkanKolom, judulKolom } = await import('../src/lib/unggahDosen')
  const tugas = KOMPONEN_BAWAAN.find((k) => k.label === 'Tugas 1: Refleksi Diri')
  const judulEn = judulKolom(tugas, en)
  hasil.judulTemplatInggris = judulEn === tugas.id + ' · Task 1: Self-reflection'
  hasil.judulIndonesiaTetap = judulKolom(tugas) === tugas.id + ' · Tugas 1: Refleksi Diri'
  hasil.judulInggrisDikenali = cocokkanKolom(judulEn, [tugas])?.komponen.id === tugas.id

  // Isian dari layar: nama baru dengan kolom Inggris, dan nama bawaan yang padanannya diganti super admin.
  const pertama = KOMPONEN_BAWAAN.find((k) => k.label === 'Tugas 1: Refleksi Diri')
  isiKurikulum({
    versi: 1,
    komponen: [
      ...KOMPONEN_BAWAAN.filter((k) => k.id !== pertama.id),
      { ...pertama, labelEn: 'Task One, reworded' },
      { ...pertama, id: 'A2-PDP-B1', label: 'Tugas buatan layar', labelEn: 'Task made on screen' },
      { ...pertama, id: 'A2-PDP-B2', label: 'Tugas tanpa padanan', labelEn: null },
    ],
    aspek: { A1: { nama: 'Nama aspek baru', namaEn: 'New aspect name', deskripsi: 'Deskripsi baru', deskripsiEn: 'New description', mk: 'Matkul baru', mkEn: 'New course' } },
  })
  hasil.kolomMenangAtasKamus = en('Tugas 1: Refleksi Diri') === 'Task One, reworded'
  hasil.komponenDariLayar = en('Tugas buatan layar') === 'Task made on screen'
  hasil.tanpaPadananTetapTampil = en('Tugas tanpa padanan') === 'Tugas tanpa padanan'
  hasil.aspekDariLayar =
    en('Nama aspek baru') === 'New aspect name' && en('Deskripsi baru') === 'New description' && en('Matkul baru') === 'New course'
  isiKurikulum({})
  hasil.kembaliKeKamus = en('Tugas 1: Refleksi Diri') === 'Task 1: Self-reflection' && en('Tugas buatan layar') === 'Tugas buatan layar'
  return hasil
}

/* Nama fakultas, prodi, dan angkatan mengikuti bahasa aktif, tetapi nilai yang dikirim tetap nama aslinya: saringan,
   tautan, dan konfirmasi pengesahan membandingkannya dengan data. Lihat README.md › Kamus dan terjemahan. */
export async function ujiNamaMaster() {
  const { terjemah, padananKamus } = await import('../src/lib/bahasa')
  const { filterStudents } = await import('../src/lib/data')
  const en = (s, nilai) => terjemah('en', s, nilai)
  const namaBawaan = MASTER_AWAL.fakultas.flatMap((f) => [f.name, ...f.programs.map((p) => p.nama)])
  const jumlahSi = STUDENTS.filter((s) => s.program === 'Sistem Informasi').length
  const hasil = {
    semuaBawaanPunyaPadanan: namaBawaan.length > 0 && namaBawaan.every((n) => padananKamus(n) && padananKamus(n) !== n),
    fakultas: en('Teknik & Informatika') === 'Engineering & Informatics',
    fakultasDiKalimat: en('Fakultas {nama}', { nama: 'Seni & Desain' }) === 'Faculty of Art & Design',
    prodi: en('Sistem Informasi') === 'Information Systems',
    prodiDiKalimat: en('{prodi}, angkatan {daftar}.', { prodi: 'Sistem Informasi', daftar: '2025 Genap, 2024' }) === 'Information Systems, cohort 2025 Even, 2024.',
    angkatanGenap: en('2025 Genap') === '2025 Even',
    angkatanGanjil: en('2026') === '2026',
    pesanServer: en('Angkatan 2025 Genap sudah dikunci, jadi tidak bisa diubah.') === 'Cohort 2025 Even is already ratified, so it cannot be changed.',
    indonesiaTetap: terjemah('id', '2025 Genap') === '2025 Genap' && terjemah('id', 'Sistem Informasi') === 'Sistem Informasi',
    contohKolom: padananKamus('2025 Genap') === '2025 Even' && padananKamus('Jurnalistik') === 'Journalism' && padananKamus('Nama Baru Sekali') === undefined,
    cariNamaInggris: jumlahSi > 0 && filterStudents({ query: 'information systems' }, en).length === jumlahSi,
    cariNamaIndonesia: jumlahSi > 0 && filterStudents({ query: 'sistem informasi' }, en).length === jumlahSi,
  }

  // Isian dari layar: nama baru dengan kolom Inggris, dan nama bawaan yang padanannya diganti super admin.
  const denganIsianLayar = {
    angkatan: [...MASTER_AWAL.angkatan, { id: '2030B', angkatan: 2030, label: '2030 Khusus', labelEn: '2030 Special', intake: { tahun: '2030/2031', semester: 'Genap' }, status: 'aktif' }],
    fakultas: [
      ...MASTER_AWAL.fakultas.map((f) => (f.name === 'Bisnis' ? { ...f, namaEn: 'School of Business' } : f)),
      { name: 'Hukum', namaEn: 'Law', programs: [{ nama: 'Ilmu Hukum', namaEn: 'Legal Studies', jenjang: 'S1' }, { nama: 'Kenotariatan', namaEn: null, jenjang: 'S1' }] },
    ],
  }
  isiMaster(denganIsianLayar)
  hasil.kolomLayar = en('Hukum') === 'Law' && en('Ilmu Hukum') === 'Legal Studies' && en('2030 Khusus') === '2030 Special'
  hasil.kolomMenangAtasKamus = en('Bisnis') === 'School of Business' && padananKamus('Bisnis') === 'Business'
  hasil.tanpaPadananTetapTampil = en('Kenotariatan') === 'Kenotariatan'
  // Kurikulum dan data master dipasang terpisah: memasang yang satu tidak boleh menghapus yang lain.
  isiKurikulum({})
  hasil.kurikulumTidakMenghapusNama = en('Ilmu Hukum') === 'Legal Studies'

  const sesi = window.localStorage.getItem('sk5c.session')
  const bahasa = window.localStorage.getItem('sk5c.bahasa.pilihan')
  window.localStorage.setItem('sk5c.session', JSON.stringify({ role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' }))
  window.localStorage.setItem('sk5c.bahasa.pilihan', 'en')
  // Pilih lalu beri satu putaran, supaya saringan yang ditunda ikut terbarui.
  const pilihLalu = async (kotak, nilai) => {
    await pilih(kotak, nilai)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
  }

  // Saringan Data Mahasiswa: tertulis Inggris, nilainya tetap nama asli, dan angkatan dari basis data bisa dipilih.
  let { el, lepas } = await pasang('/admin/mahasiswa')
  const utama = el.querySelector('main')
  const kotakProdi = await kotakDengan(utama, (o) => o.value === 'Sistem Informasi')
  const kotakFakultas = await kotakDengan(utama, (o) => o.value === 'Teknik & Informatika')
  const kotakAngkatan = await kotakDengan(utama, (o) => o.value === '2030 Khusus')
  const tulisan = async (kotak, nilai) => (await bacaPilihan(kotak)).find((o) => o.value === nilai)?.textContent
  hasil.pilihanTertulisInggris =
    (await tulisan(kotakProdi, 'Sistem Informasi')) === 'Information Systems' &&
    (await tulisan(kotakFakultas, 'Teknik & Informatika')) === 'Engineering & Informatics' &&
    (await tulisan(kotakAngkatan, '2030 Khusus')) === '2030 Special'
  await pilihLalu(kotakAngkatan, '2030 Khusus')
  hasil.angkatanBasisDataBisaDipilih = kotakAngkatan?.dataset.nilai === '2030 Khusus'
  await pilihLalu(kotakAngkatan, 'Semua')
  await pilihLalu(kotakProdi, 'Sistem Informasi')
  const kolomProdi = () => [...el.querySelectorAll('main tbody tr')].map((tr) => tr.children[2]?.textContent)
  hasil.saringMemakaiNamaAsli = kolomProdi().length > 0 && kolomProdi().every((x) => x === 'Information Systems')
  await pilihLalu(kotakProdi, 'Semua')
  // Diurutkan menurut yang tertulis di layar, bukan menurut nama Indonesianya.
  await klik([...el.querySelectorAll('main thead button')].find((b) => /Study programme/.test(b.textContent)))
  const menurun = (daftar) => [...new Set(daftar)].sort((a, b) => b.localeCompare(a))[0]
  const teratasTertulis = menurun(STUDENTS.map((s) => en(s.program)))
  // Prasyarat: kalau nama teratas kedua bahasa sama, uji ini tidak membuktikan apa-apa.
  hasil.urutMenurutNamaTertulis = teratasTertulis !== en(menurun(STUDENTS.map((s) => s.program))) && kolomProdi()[0] === teratasTertulis
  lepas()

  // Konfirmasi pengesahan: yang diminta diketik label di layar, yang dikirim label asli (angkatan 2025B dimundurkan
  // setahun supaya boleh disahkan). Mode lokal menolak konfirmasi selain label asli, sama seperti server.
  isiMaster({
    angkatan: MASTER_AWAL.angkatan.map((a) => (a.id === '2025B' ? { ...a, intake: { tahun: '2024/2025', semester: 'Ganjil' } } : a)),
    fakultas: MASTER_AWAL.fakultas,
  })
  ;({ el, lepas } = await pasang('/admin/angkatan?angkatan=2025B'))
  const labelKetik = [...el.querySelectorAll('form label')].find((l) => l.querySelector('span')?.textContent === 'Type 2025 Even to confirm')
  const isian = labelKetik?.querySelector('input')
  const tombol = labelKetik?.closest('form').querySelector('button[type="submit"]')
  hasil.konfirmasiTertulisInggris = Boolean(labelKetik)
  if (labelKetik) {
    await ketik(isian, '2024')
    hasil.konfirmasiSalahDitolak = tombol.disabled
    await ketik(isian, '2025 Genap')
    hasil.labelAsliDiterima = !tombol.disabled
    await ketik(isian, '2025 Even')
    hasil.labelTertulisDiterima = !tombol.disabled
    await act(async () => {
      tombol.click()
      await new Promise((r) => setTimeout(r, 0))
    })
    hasil.pengesahanLolos = /Cohort 2025 Even scores are ratified/.test(el.textContent) && !el.querySelector('[role=alert]')
  }
  lepas()
  for (const s of STUDENTS) if (s.angkatanId === '2025B') s.statusAngkatan = 'aktif'

  if (sesi) window.localStorage.setItem('sk5c.session', sesi)
  else window.localStorage.removeItem('sk5c.session')
  if (bahasa) window.localStorage.setItem('sk5c.bahasa.pilihan', bahasa)
  else window.localStorage.removeItem('sk5c.bahasa.pilihan')
  isiMaster(MASTER_AWAL)
  hasil.kembaliKeKamus = en('Bisnis') === 'Business' && en('Hukum') === 'Hukum'
  return hasil
}

/* Import Excel super admin (poin 9 rapat 24 Okt 2026): lembar Excel masuk alur analisa yang sama dengan CSV. */
export async function ujiImportExcel() {
  const { analisaBerkas, lembarKeTeks } = await import('../src/lib/ingest')
  const { bacaBarisBerkas } = await import('../src/lib/csv')
  const nim = ['00000000000', '0000000041']
  // NIM tersimpan sebagai angka kehilangan nol di depannya; sel kosong dari Excel berupa null.
  const teks = lembarKeTeks([['NIM', 'Nama Mahasiswa', 'Tugas 1'], [103940, 'A, B', 85.5], ['00000103941', 'C', null]], nim)
  const komponenList = getKomponen('A1')
  const mentah = analisaBerkas(teks, { komponenList })
  const baku = analisaBerkas(lembarKeTeks([['nim', 'komponen', 'nilai'], ['00000103940', 'A1-MK-T1', 90]], nim), { komponenList })
  const galat = async (nama, ukuran = 10) => {
    try {
      await bacaBarisBerkas({ name: nama, size: ukuran, text: async () => 'nim,komponen,nilai' })
      return null
    } catch (e) {
      return e.message
    }
  }
  return {
    nolKembali: mentah.format === 'mentah' && mentah.baris[0]?.NIM === '00000103940',
    komaDalamNamaAman: mentah.baris[0]?.['Nama Mahasiswa'] === 'A, B',
    angkaUtuh: mentah.baris[0]?.['Tugas 1'] === '85.5',
    selKosong: mentah.baris[1]?.['Tugas 1'] === '',
    formatBakuDikenali: baku.format === 'baku',
    tolakXls: /Excel lama/.test((await galat('rekap.xls')) ?? ''),
    tolakJenisLain: /\.xlsx atau \.csv/.test((await galat('rekap.pdf')) ?? ''),
    tolakBesar: /5 MB/.test((await galat('rekap.xlsx', 6 * 1024 * 1024)) ?? ''),
    csvTetapDiterima: (await galat('rekap.csv')) === null,
  }
}

/** Teks satu rute saat bahasa Inggris dipilih; pilihan bahasa dikembalikan sesudahnya. */
export async function teksInggris(rute, bahasa = 'en') {
  const lama = window.localStorage.getItem('sk5c.bahasa.pilihan')
  window.localStorage.setItem('sk5c.bahasa.pilihan', bahasa)
  const { el, lepas } = await pasang(rute)
  await act(async () => { await new Promise((r) => setTimeout(r, 20)) })
  const teks = el.textContent
  lepas()
  if (lama) window.localStorage.setItem('sk5c.bahasa.pilihan', lama)
  else window.localStorage.removeItem('sk5c.bahasa.pilihan')
  return teks
}

/* --------------------------------------------------------------------------
   Status aspek harus TEKS, bukan pil berwarna.

   Aturan lama menyatakan warna status selalu ditemani ikon dan tulisan, dan
   aturan itu memang dipatuhi. Yang luput: ketika hampir setiap baris punya
   lencana berwarna, warnanya berhenti menandai apa pun dan justru menutupi
   angka nilainya. Uji ini menjaga keputusan itu tidak pelan-pelan kembali.

   Sekalian dijaga: grafik tidak ikut tercetak. Transkrip yang dicetak adalah
   dokumen resmi berisi angka, bukan laporan analitik.
   -------------------------------------------------------------------------- */
const KATA_STATUS = ['Final', 'Sudah lengkap', 'Sementara', 'Belum dinilai', 'Menunggu nilai', 'Belum dibuka']

/* Kelas yang menandakan sebuah unsur memakai warna status. */
const BERWARNA = /--good|--warning|--critical|--serious/

/* Grafik dikeluarkan dari pemeriksaan. Gembok di dalam AspectBars adalah
   keterangan legenda, bukan status satu baris nilai — dan grafiknya sendiri
   sudah tidak ikut tercetak. Tanpa pengecualian ini, ujinya menuduh tempat
   yang salah. */
function bagianGrafik(el) {
  return [...el.querySelectorAll('section')].filter((n) =>
    /Profil enam cluster|Nilai per aspek CPMK/.test(n.textContent),
  )
}

function penandaStatus(el) {
  const grafik = bagianGrafik(el)
  return [...el.querySelectorAll('span')].filter(
    (n) =>
      KATA_STATUS.includes(n.textContent.trim()) && !grafik.some((g) => g.contains(n)),
  )
}

/* Grafik ringkas di kartu nilai akhir.

   Diuji per persona karena bentuk datanya berbeda tajam, dan ketiganya harus
   benar: DEMO-1 baru punya satu semester bernilai, DEMO-2 punya dua yang
   nilainya sama persis, DEMO-3 punya tiga yang menanjak.

   Tiga hal yang paling perlu dijaga di sini, karena ketiganya rusak tanpa
   terlihat rusak:
     - semester terkunci tidak pernah ikut digambar (R2);
     - jendela sumbu Y tidak pernah lebih sempit daripada batasnya, karena
       sumbu sempit adalah cara termudah membuat selisih satu angka tampak
       seperti lompatan besar;
     - kurvanya tidak pernah melampaui rentang datanya sendiri. Kurva mulus
       biasa akan menyentuh 83 di antara 82 dan 82, dan angka itu tidak pernah
       ada. Di sinilah lampauan itu diperiksa langsung dari koordinat jalurnya,
       bukan dipercayai begitu saja. */

/* Setiap bilangan genap-indeks di atribut d adalah x, ganjil-indeks adalah y --
   berlaku untuk M, L, maupun C, karena ketiganya hanya berisi pasangan
   koordinat. */
function koordinatY(d) {
  const angka = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
  return angka.filter((_, i) => i % 2 === 1)
}

/* Jaminan anti-lampauan, diuji langsung pada fungsinya.

   Ini tidak bisa diuji lewat halaman: ketiga persona demo nilainya kebetulan
   menanjak terus, dan pada deret menanjak spline biasa pun tidak melampaui.
   Yang membedakan Fritsch-Carlson dari Catmull-Rom justru deret yang berbalik
   arah -- 86, 85, 86 atau 65, 65, 62 -- jadi deret itulah yang dipakai di sini.

   Kurva bezier kubik selalu termuat di dalam cangkang cembung keempat titik
   kendalinya, jadi memeriksa ordinat keempatnya sudah cukup membuktikan
   seluruh kurvanya tidak pernah keluar dari rentang data. */
export function ujiKurva() {
  const bangun = (nilai) => nilai.map((y, i) => ({ x: i * 40, y }))

  const periksa = (nilai) => {
    const d = jalurMulus(bangun(nilai))
    const angka = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
    const y = angka.filter((_, i) => i % 2 === 1)
    return {
      d,
      y,
      /* Tiap titik kendali harus berada di dalam rentang dua titik data yang
         mengapitnya. Dilonggarkan 0,01 untuk sisa pembulatan dua desimal. */
      aman: y.every((v) => v >= Math.min(...nilai) - 0.01 && v <= Math.max(...nilai) + 0.01),
      ruas: (d.match(/[CL]/g) ?? []).length,
    }
  }

  const puncak = periksa([86, 85, 86])
  const lembah = periksa([65, 65, 62])
  const tajam = periksa([40, 95, 42])
  const naik = periksa([80, 81, 82])
  const dua = periksa([85, 85])

  return {
    /* Deret yang berbalik arah: inilah yang dilanggar spline biasa. */
    puncakAman: puncak.aman,
    lembahAman: lembah.aman,
    /* Lonjakan ekstrem, tempat pembatas kemiringannya paling bekerja keras. */
    tajamAman: tajam.aman,
    naikAman: naik.aman,
    /* Di titik balik kemiringannya dipaksa nol, jadi kurvanya MENDATAR di sana
       alih-alih menyeberang. Buktinya: titik kendali di kedua sisi lembah 85
       harus persis setinggi 85 juga. Urutan ordinat pada dua ruas bezier
       adalah [awal, kendali1, kendali2, ujung, kendali1, kendali2, ujung],
       jadi yang mengapit ujung ruas pertama ada di indeks 2 dan 4. */
    balikMendatar: puncak.y[2] === 85 && puncak.y[4] === 85,
    ruasBenar: puncak.ruas === 2 && dua.ruas === 1,
    /* Dua titik ditarik lurus, tidak perlu bezier. */
    duaTitikLurus: dua.d.includes('L') && !dua.d.includes('C'),
    /* Nilai yang tidak berubah harus tergambar benar-benar datar. Dulu ini
       terjaga lewat persona DEMO-2, sampai nilainya diubah supaya trennya
       menanjak; sejak itu tidak ada satu pun persona yang datar, jadi
       jaminannya dipindahkan ke sini. */
    tetapTergambarDatar: dua.y.length > 0 && dua.y.every((v) => v === 85),
    /* Kurang dari dua titik bukan garis apa pun. */
    satuTitikKosong: jalurMulus([{ x: 0, y: 5 }]) === '' && jalurMulus([]) === '',
  }
}

// Yang paling dijaga: tinggi tiap batang sebanding nilainya dari nol, diukur dari piksel.
const TINGGI_BATANG = 220

function bacaGrafik(bingkai) {
  const batang = [...bingkai.querySelectorAll('span')].filter((n) => n.className.includes('rounded-t-[4px]'))
  const pemicu = bingkai.querySelector('button[aria-haspopup="listbox"]')
  const daftar = bingkai.querySelector('[role="listbox"]')
  return {
    batang: batang.map((b) => ({
      tinggi: parseFloat(b.style.height),
      latar: b.style.background,
      kelas: b.className,
      label: b.previousElementSibling?.textContent ?? '',
      adaTitle: b.hasAttribute('title'),
      labelKelas: b.previousElementSibling?.className ?? '',
    })),
    pemicu,
    teksPemicu: pemicu?.textContent ?? '',
    terbuka: pemicu?.getAttribute('aria-expanded') === 'true',
    daftar,
    opsi: daftar ? [...daftar.querySelectorAll('[role="option"]')] : [],
    labelSumbu: [...bingkai.querySelectorAll('span.tabular-nums')].map((n) => n.textContent),
    ambang: [...bingkai.querySelectorAll('span')].filter((n) => n.className.includes('border-dashed')),
    kalimatBatang: [...bingkai.querySelectorAll('[role="listitem"]')].map((n) => n.getAttribute('aria-label')),
    teks: bingkai.textContent,
  }
}

const tekan = (node, key) =>
  act(async () => {
    node.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  })
// Menunggu animasi tutup dan pengaman waktunya (180ms) selesai.
const tungguTutup = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 220))
  })

export async function ujiPerkembangan() {
  const { el, lepas } = await pasang('/admin')

  const bingkai = [...el.querySelectorAll('section')].find((n) =>
    /Perkembangan nilai per semester/.test(n.textContent),
  )
  if (!bingkai) {
    lepas()
    return { ada: false }
  }

  const awal = bacaGrafik(bingkai)

  const kolom = () => [...bingkai.querySelectorAll('[role="listitem"]')]
  const tip = () => bingkai.querySelector('.animate-tip')
  const jedaTip = () =>
    act(async () => {
      await new Promise((r) => setTimeout(r, 220))
    })

  await tunjuk(kolom()[1], 'pointerover')
  const tipDua = tip()
  const isiTipDua = tipDua?.textContent ?? ''
  const batangDuaMenyala = [...kolom()[1].querySelectorAll('span')]
    .find((n) => n.className.includes('rounded-t-[4px]'))
    ?.className.includes('brightness-110')
  const tipTersembunyiDariSR = tipDua?.getAttribute('aria-hidden') === 'true'
  // Tetikus pindah dari kolom ke tooltip sebelum jedanya habis: tooltip tidak boleh lenyap.
  await tunjuk(kolom()[1], 'pointerout')
  await tunjuk(tipDua, 'pointerover')
  await jedaTip()
  const tetapSaatDiTip = !!tip()
  await tunjuk(tipDua, 'pointerout')
  await jedaTip()
  const hilangSetelahLepas = !tip()

  await act(async () => {
    kolom()[0].focus()
  })
  const isiTipSatu = tip()?.textContent ?? ''
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  const escapeMenyembunyikan = !tip() && document.activeElement === kolom()[0]
  await act(async () => {
    kolom()[0].blur()
  })

  await klik(awal.pemicu, 1)
  const buka = bacaGrafik(bingkai)
  const opsiTerpilih = buka.opsi.find((o) => o.getAttribute('aria-selected') === 'true')
  const fokusAwal = document.activeElement === opsiTerpilih && opsiTerpilih.textContent.startsWith('Semester 3')
  // Dibaca sekarang: elemennya hidup, dan di akhir uji panelnya sudah ditutup lagi.
  const bukaKlik =
    buka.terbuka &&
    buka.opsi.length === 3 &&
    buka.pemicu.getAttribute('aria-controls') === buka.daftar?.id &&
    buka.daftar.className.includes('animate-kaca')

  await tekan(document.activeElement, 'ArrowUp')
  const fokusNaik = document.activeElement?.textContent.startsWith('Semester 2')
  await tekan(document.activeElement, 'Enter')
  const sesudahEnter = bacaGrafik(bingkai)
  const fokusKembali = document.activeElement === sesudahEnter.pemicu
  const sedangSurut = sesudahEnter.daftar?.className.includes('animate-surut') ?? false
  await tungguTutup()
  const dua = bacaGrafik(bingkai)

  await tekan(dua.pemicu, 'ArrowDown')
  const bukaPapan = bacaGrafik(bingkai)
  const fokusDiTerpilih = document.activeElement?.getAttribute('aria-selected') === 'true'
  await tekan(document.activeElement, 'Home')
  await tekan(document.activeElement, ' ')
  await tungguTutup()
  const satu = bacaGrafik(bingkai)

  await tekan(satu.pemicu, 'ArrowDown')
  await tekan(document.activeElement, 'End')
  await tekan(document.activeElement, 'Escape')
  await tungguTutup()
  const sesudahEscape = bacaGrafik(bingkai)
  const escapeKembali = document.activeElement === sesudahEscape.pemicu

  await klik(sesudahEscape.pemicu, 1)
  await act(async () => {
    document.body.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  })
  await tungguTutup()
  const sesudahLuar = bacaGrafik(bingkai)

  await klik(sesudahLuar.pemicu, 1)
  await klik(bacaGrafik(bingkai).opsi.find((o) => o.textContent.startsWith('Semester 3')), 1)
  await tungguTutup()
  const tiga = bacaGrafik(bingkai)

  const tombolTabel = [...bingkai.querySelectorAll('button')].find((n) => /Tabel/.test(n.textContent))
  await klik(tombolTabel)
  const barisTabel = [...bingkai.querySelectorAll('tbody tr')].map((tr) =>
    [...tr.querySelectorAll('td')].map((td) => td.textContent),
  )
  const kepalaTabel = [...bingkai.querySelectorAll('thead th')].map((n) => n.textContent).join('|')
  await klik(tombolTabel)

  const semua = [...awal.batang, ...dua.batang, ...satu.batang]
  const hasil = {
    ada: true,
    tertutupAwal: awal.teksPemicu === 'Semester 3' && !awal.terbuka && !awal.daftar,
    bukaKlik,
    keteranganOpsi: buka.opsi.map((o) => o.textContent.replace(/^Semester \d/, '')).join('|'),
    fokusKeTerpilih: fokusAwal,
    fokusNaik,
    enterMemilih: sesudahEnter.teksPemicu === 'Semester 2' && !sesudahEnter.terbuka && fokusKembali,
    tutupBeranimasi: sedangSurut && !dua.daftar,
    // Satu batang per semester yang ditampilkan, tidak pernah batang nol untuk semester lain (R2).
    jumlahBatang: [awal.batang.length, dua.batang.length, satu.batang.length, tiga.batang.length].join(','),
    panahBawahMembuka: bukaPapan.terbuka && fokusDiTerpilih,
    homeSpasiMemilih: satu.teksPemicu === 'Semester 1' && /290 mahasiswa/.test(satu.teks) && /belum ada pembanding/.test(satu.teks),
    escapeBatal: sesudahEscape.teksPemicu === 'Semester 1' && !sesudahEscape.daftar && escapeKembali,
    klikLuarMenutup: !sesudahLuar.terbuka && !sesudahLuar.daftar,
    klikOpsi: tiga.teksPemicu === 'Semester 3' && tiga.batang.length === 3,
    penjelasanDua: /219 mahasiswa/.test(dua.teks) && /Naik 3 sejak Semester 1/.test(dua.teks),
    dariNol: semua.every((b) => Math.abs((b.tinggi / TINGGI_BATANG) * 100 - Number(b.label)) < 0.6),
    angkaBatang: awal.batang.map((b) => b.label).join(','),
    rampOrdinal: semua.every((b) => /var\(--semester-\d/.test(b.latar)),
    ujungBulat: semua.every(
      (b) => b.kelas.includes('rounded-t-[4px]') && !b.kelas.split(' ').some((k) => /^rounded(-full|-md|-lg|-xl)?$/.test(k)),
    ),
    angkaWarnaTeks: semua.every((b) => b.labelKelas.includes('text-ink')),
    sumbuNilai: awal.labelSumbu.join(','),
    // Ambang 70 dari tinggi 220: 154px dari garis dasar.
    ambangPutus: awal.ambang.length === 1 && Math.abs(parseFloat(awal.ambang[0].style.bottom) - 154) < 0.01,
    kalimatBatang: awal.kalimatBatang,
    tipMuncul: /Semester 2/.test(isiTipDua) && /80rata-rata/.test(isiTipDua),
    tipPerubahan: /Naik 3 dari Semester 1/.test(isiTipDua),
    tipAmbang: /\d+ dari 148 mahasiswa di atas rata-rata minimal 70/.test(isiTipDua),
    batangDuaMenyala,
    tipTersembunyiDariSR,
    tetapSaatDiTip,
    hilangSetelahLepas,
    tipFokus: /Semester 1/.test(isiTipSatu) && /77rata-rata/.test(isiTipSatu) && !/Naik|Turun|Sama dengan/.test(isiTipSatu),
    escapeMenyembunyikan,
    tanpaTitleBawaan: awal.batang.every((x) => !x.adaTitle),
    penjelasan3: /Naik 5 sejak Semester 1/.test(awal.teks) && /148 mahasiswa/.test(awal.teks) && /angkatan 2024 dan 2025/.test(awal.teks),
    ambangNaik: /84% → 85% → 91%/.test(awal.teks),
    kepalaTabel,
    // Baris per angkatan ditambah satu baris gabungan yang sama dengan batangnya.
    barisTabel: barisTabel.map((r) => r[0]).join(','),
    gabunganSamaDenganBatang:
      barisTabel.at(-1)?.slice(2, 5).join(',') === awal.batang.map((b) => b.label).join(',') &&
      barisTabel.at(-1)?.[1] === '148',
  }

  lepas()
  return hasil
}

// Penanda menu mahasiswa. Luncurannya butuh tata letak sungguhan, jadi yang diuji di sini hanya logikanya.
export async function ujiPenandaMenu() {
  const { el, lepas } = await pasang('/mahasiswa')
  // jsdom tidak mengenal navigasi; tanpa ini klik tautan mencetak galat "not implemented".
  el.addEventListener('click', (e) => e.preventDefault(), true)

  const nav = el.querySelector('aside nav')
  const butir = () => [...nav.querySelectorAll('a[href^="/mahasiswa"]')]
  const bertanda = () => butir().filter((a) => a.classList.contains('menu-aktif')).map((a) => a.getAttribute('href'))
  const sekarang = () => butir().find((a) => a.getAttribute('aria-current') === 'page')?.getAttribute('href')
  const cari = (href) => butir().find((a) => a.getAttribute('href') === href)

  const hasil = {
    jumlahButir: butir().length,
    awalDiHalamanAktif: bertanda().join() === '/mahasiswa',
    semuaBisaDisorot: butir().every((a) => a.classList.contains('menu-sorot')),
    // Sorotan digambar tiap butir sendiri; tidak boleh ada lagi lapisan sorotan yang meluncur.
    tanpaSorotanMeluncur: !nav.querySelector('span[aria-hidden="true"].absolute'),
    isiBeranimasi: !!el.querySelector('main .animate-halaman'),
  }

  await act(async () => {
    cari('/mahasiswa/sertifikat').dispatchEvent(
      new window.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
    )
  })
  hasil.pengubahDiam = bertanda().join() === '/mahasiswa'

  await klik(cari('/mahasiswa/riwayat'), 1)
  hasil.pindahSeketika = bertanda().join() === '/mahasiswa/riwayat'
  hasil.ariaTetapJujur = sekarang() === '/mahasiswa'

  lepas()
  return hasil
}

export async function ujiTrenSemester(sem) {
  /* Persona tiap semester dipilih lewat sesinya; halaman tidak lagi membaca ?sem=. */
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'student', email: 'x@student.umn.ac.id', name: 'X', initials: 'X', studentId: PERSONA_SEMESTER[sem] }),
  )
  const { el, lepas } = await pasang('/mahasiswa')

  const judul = el.textContent
  const daftarKolom = el.querySelector('[role="list"][aria-label="Perkembangan nilai"]')
  const grafik = daftarKolom ? daftarKolom.parentElement : null
  const wadah = grafik ? grafik.parentElement.parentElement : null
  const svg = grafik ? grafik.querySelector('svg') : null

  /* Titiknya span HTML mutlak di dalam bidang, bukan <circle>. Dua seri dibedakan dari warnanya (--tren-*) dan
     bentuknya: titik isi untuk nilai tiap semester, cincin untuk rata-rata gabungan (rapat 24 Okt 2026). */
  const semuaTitik = grafik
    ? [...grafik.querySelectorAll('span[style*="left"]')].filter((n) => /rounded-full/.test(n.className))
    : []
  const seriTitik = (warna) => semuaTitik.filter((n) => (n.style.background || n.style.borderColor).includes(warna))
  const titikSemester = seriTitik('tren-semester')
  const titikKumulatif = seriTitik('tren-gabungan')

  const jalur = svg ? [...svg.querySelectorAll('path')] : []
  const d = jalur.map((n) => n.getAttribute('d') ?? '').join(' ')
  const yTop = (n) => parseFloat(String(n.getAttribute('style')).match(/top:\s*([\d.]+)%/)?.[1])

  /* Tiap kurva tidak boleh keluar dari rentang ordinat titik seri-nya sendiri. */
  const takMelampauiSeri = (warna, titik) => {
    const ys = titik.map(yTop).filter(Number.isFinite)
    const milik = jalur.filter((n) => n.getAttribute('stroke').includes(warna))
    return ys.length > 0 && milik.every((n) =>
      koordinatY(n.getAttribute('d') ?? '').every((v) => v >= Math.min(...ys) - 0.01 && v <= Math.max(...ys) + 0.01),
    )
  }

  /* Garis bantu horizontal: <line> tanpa strokeDasharray dan tidak tegak. */
  const garisTegak = () => (svg ? [...svg.querySelectorAll('line')].filter((n) => n.getAttribute('x1') === n.getAttribute('x2')) : [])
  const bantu = svg
    ? [...svg.querySelectorAll('line')].filter((n) => !n.getAttribute('stroke-dasharray') && n.getAttribute('x1') !== n.getAttribute('x2'))
    : []

  const lajurSumbu = grafik ? grafik.previousElementSibling : null
  const sumbu = lajurSumbu
    ? [...lajurSumbu.querySelectorAll('span')].map((n) => Number(n.textContent)).filter((n) => Number.isFinite(n))
    : []

  const barisLabel = grafik ? grafik.parentElement.nextElementSibling : null
  const labelSemester = barisLabel ? [...barisLabel.querySelectorAll(':scope > span')] : []

  const kolom = daftarKolom ? [...daftarKolom.querySelectorAll('[role="listitem"]')] : []
  const tip = () => (wadah ? wadah.querySelector('.animate-tip') : null)
  // Angka besar di kartu nilai akhir: pembanding untuk titik kumulatif terakhir.
  const angkaBesar = Number([...el.querySelectorAll('p')].find((n) => /text-\[56px\]/.test(n.className))?.textContent)

  const hasil = {
    adaTren: /Perkembangan nilai/.test(judul) && Boolean(daftarKolom),
    adaSebaran: /Sebaran nilai aspek/.test(judul),
    legenda: /Nilai tiap semester/.test(wadah?.textContent ?? '') && /Rata-rata/.test(wadah?.textContent ?? ''),
    bentukBeda:
      titikKumulatif.length > 0 &&
      titikKumulatif.every((n) => n.className.includes('bg-surface')) &&
      titikSemester.every((n) => !n.className.includes('bg-surface')),
    // Rapat 24 Okt 2026: bukan "kumulatif", karena akumulasi berarti penjumlahan dan angkanya rata-rata.
    tanpaSebutanLama: !/Rata-rata gabungan|kumulatif/i.test(wadah?.textContent ?? ''),
    angkaDiTitik: grafik ? [...grafik.querySelectorAll('span.font-extrabold.tabular-nums')].map((n) => n.textContent) : [],
    jumlahTitikSemester: titikSemester.length,
    jumlahTitikKumulatif: titikKumulatif.length,
    jumlahJalur: jalur.length,
    jumlahRuas: (d.match(/[CL]/g) ?? []).length,
    garisTakTeregang: jalur.every((n) => n.getAttribute('vector-effect') === 'non-scaling-stroke'),
    takTerisi: jalur.every((n) => n.getAttribute('fill') === 'none'),
    takMelampaui: takMelampauiSeri('tren-semester', titikSemester) && takMelampauiSeri('tren-gabungan', titikKumulatif),
    garisBantu: bantu.length,
    labelSecocokGaris: bantu.length > 0 && sumbu.length === bantu.length,
    ringkasTetap: /Nilai semester tetap sejak Semester/.test(judul),
    ringkasNaik: /Nilai semester naik \d+ poin sejak Semester/.test(judul),
    labelSemuaSemester:
      labelSemester.length === 3 && ['Semester 1', 'Semester 2', 'Semester 3'].every((s) => labelSemester.some((n) => n.textContent === s)),
    // Semester terkunci bergembok, tidak diredupkan (redup menjatuhkan kontrasnya).
    gembokTerkunci: labelSemester.filter((n) => n.querySelector('svg')).length,
    tanpaRedup: labelSemester.every((n) => !/opacity-|text-ink-3/.test(n.className)),
    sumbuTertulis: sumbu.length > 0,
    lebarJendela: sumbu.length >= 2 ? Math.max(...sumbu) - Math.min(...sumbu) : null,
    sumbuBulat: sumbu.every((v) => Number.isInteger(v)),
    // Hanya semester bernilai yang bisa dipilih.
    jumlahKolom: kolom.length,
    tanpaTipAwal: !tip() && garisTegak().length === 0,
  }

  // Tautan "Cara hitung" dihapus 15 Nov 2026 (permintaan pemilik produk): kartu nilai akhir hanya angka, grade, dan grafik.
  hasil.tanpaCaraHitung =
    ![...el.querySelectorAll('button, a')].some((b) => b.textContent.trim() === 'Cara hitung') && !el.querySelector('#cara-hitung')

  if (kolom.length) {
    const terakhir = kolom[kolom.length - 1]
    hasil.kalimatKolom = terakhir.getAttribute('aria-label')

    await act(async () => {
      terakhir.focus()
    })
    const isi = tip()?.textContent ?? ''
    hasil.isiTip = isi
    hasil.garisTegak = garisTegak().length
    // Titik terpilih membesar tanpa berganti bentuk, supaya isi dan cincin tetap membedakan kedua seri.
    hasil.titikTerpilihBesar = semuaTitik.filter((n) => /h-\[11px\]|h-5/.test(n.className)).length
    hasil.labelTerpilihTebal = labelSemester.some((n) => n.className.includes('font-bold'))
    // Rata-rata gabungan di semester terakhir harus sama persis dengan angka besar.
    const m = isi.match(/Rata-rata Anda:(\d+)/)
    hasil.kumulatifSamaAngkaBesar = m ? Number(m[1]) === angkaBesar : false
    hasil.tipTersembunyiDariSR = tip()?.getAttribute('aria-hidden') === 'true'

    await act(async () => {
      document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    hasil.escapeMenyembunyikan = !tip() && document.activeElement === terakhir
    await act(async () => {
      terakhir.blur()
    })

    await tunjuk(kolom[0], 'pointerover')
    hasil.tunjukMenampilkan = /Semester:1/.test(tip()?.textContent ?? '')
    await tunjuk(kolom[0], 'pointerout')
    await act(async () => {
      await new Promise((r) => setTimeout(r, 220))
    })
    hasil.lepasMenyembunyikan = !tip()
  }

  lepas()
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  return hasil
}

export async function ujiStatusPolos(rute) {
  const { el, lepas } = await pasang(rute)
  const penanda = penandaStatus(el)

  const hasil = {
    adaPenanda: penanda.length > 0,
    /* Tidak satu pun boleh memakai warna status... */
    tanpaWarna: penanda.every((n) => !BERWARNA.test(n.className)),
    /* ...maupun mewarisi warnanya dari pembungkus terdekat. */
    pembungkusTanpaWarna: penanda.every(
      (n) => !BERWARNA.test(n.parentElement?.className ?? ''),
    ),
    /* Tanpa ikon: "hanya teks saja". */
    tanpaIkon: penanda.every((n) => !n.querySelector('svg')),
    /* Kata statusnya tetap terbaca — menghapus warna tidak boleh ikut
       menghapus keterangannya. */
    tetapTerbaca: /Final|Sudah lengkap/.test(el.textContent) || /Sementara/.test(el.textContent),
  }

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Penanda skema draft: teks merah berkurung, TANPA pil.

   Kebalikan dari status. Status muncul di hampir setiap baris sehingga
   warnanya berhenti menandai apa pun; penanda ini jarang, dan yang jarang
   boleh berwarna. Yang dijaga: warnanya dipakai pada TULISANNYA, bukan sebagai
   isian pil, dan warnanya merah — bukan kuning yang hanya 1,83:1 di atas kartu
   putih.

   Kini semua komponen resmi, jadi gayanya diuji dengan menjadikan satu
   komponen draft untuk sementara (komponenDraft).
   -------------------------------------------------------------------------- */
export async function ujiTandaDraft(rute, komponenDraft = null) {
  const komponen = komponenDraft ? getKomponenById(komponenDraft) : null
  const statusAsli = komponen?.status
  if (komponen) komponen.status = 'draft'
  resetTranskripCache()

  try {
    const { el, lepas } = await pasang(rute)

    const tanda = [...el.querySelectorAll('span')].filter((n) =>
      /^\((Draft|Skema belum final)\)$/.test(n.textContent.trim()),
    )

    const hasil = {
      ada: tanda.length > 0,
      berkurung: tanda.every((n) => n.textContent.trim().startsWith('(')),
      merah: tanda.every((n) => n.className.includes('--critical')),
      /* Tidak boleh ada isian pil: kelas latar berwarna apa pun. */
      tanpaPil: tanda.every((n) => !/bg-\[|bg-brand-soft|bg-surface-2/.test(n.className)),
      /* Kuning yang gagal ambang tidak boleh kembali. */
      tanpaKuningTakTerbaca: !/text-\[var\(--warning\)\]/.test(el.innerHTML),
    }

    lepas()
    return hasil
  } finally {
    if (komponen) komponen.status = statusAsli
    resetTranskripCache()
  }
}

// Tombol cetak sertifikat: mati selama ada satu syarat pun yang belum terpenuhi.
export async function ujiSertifikat(studentId) {
  const lama = window.localStorage.getItem('sk5c.session')
  if (studentId) {
    window.localStorage.setItem('sk5c.session', JSON.stringify({ role: 'student', email: 'x@student.umn.ac.id', name: 'X', initials: 'X', studentId }))
  }
  const { el, lepas } = await pasang('/mahasiswa/sertifikat')
  const tombol = [...el.querySelectorAll('button')].find((b) => /Cetak \/ Simpan PDF/.test(b.textContent))
  let dicetak = 0
  const cetakAsli = window.print
  window.print = () => { dicetak++ }
  if (tombol) await klik(tombol, 1)
  window.print = cetakAsli
  // Lembar cetak dipasang langsung di <body> (LembarCetak), sama dengan di panel admin, supaya tidak tergeser tata letak
  // halaman saat dicetak tanpa margin kertas.
  const lembar = [...document.body.children].find((n) => n.classList.contains('lembar-sertifikat')) ?? null
  const hasil = {
    adaTombol: Boolean(tombol),
    lembarDiBody: Boolean(lembar) && !el.contains(lembar),
    mati: Boolean(tombol?.disabled),
    dicetak,
    // Disaring ke bagian syarat; menu sidebar juga daftar ul > li.
    jumlahSyarat: [...el.querySelectorAll('section')].find((n) => /Kelayakan akademik/.test(n.textContent))?.querySelectorAll('li').length ?? 0,
    belum: (el.textContent.match(/Belum terpenuhi/g) ?? []).length,
    adaLembar: Boolean(lembar),
    isiLembar: lembar?.textContent ?? '',
  }
  lepas()
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  return hasil
}

// Halaman Cetak Sertifikat di panel admin, dibuka lewat ?cari= seperti dari halaman detail mahasiswa.
export async function ujiSertifikatAdmin(studentId) {
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.setItem('sk5c.session', JSON.stringify({ role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' }))
  const m = getStudent(studentId)
  const { el, lepas } = await pasang('/admin/sertifikat?cari=' + encodeURIComponent(m.nim))
  const baris = [...el.querySelectorAll('tbody tr')]
  const tombol = el.querySelector('button[aria-label="Cetak sertifikat ' + m.name + '"]')
  const sel = tombol?.closest('tr')?.children[5]
  const kotakCari = el.querySelector('input[type="search"]')
  const lembarDiBody = () => [...document.body.children].find((n) => n.classList.contains('lembar-sertifikat'))
  const sebelumKlik = Boolean(document.querySelector('.lembar-sertifikat'))

  let dicetak = 0
  let isiSaatCetak = null
  const cetakAsli = window.print
  window.print = () => {
    dicetak++
    isiSaatCetak = lembarDiBody()?.textContent ?? null
  }
  if (tombol) await klik(tombol, 1)
  window.print = cetakAsli
  const bertahan = Boolean(lembarDiBody())
  await act(async () => {
    window.dispatchEvent(new window.Event('afterprint'))
  })

  const hasil = {
    cariTerisi: kotakCari?.value === m.nim,
    satuBaris: baris.length === 1,
    status: sel?.textContent ?? '',
    alasanTerkait: Boolean(tombol?.getAttribute('aria-describedby') && el.querySelector('#' + tombol.getAttribute('aria-describedby'))),
    adaTombol: Boolean(tombol),
    mati: Boolean(tombol?.disabled),
    sebelumKlik,
    dicetak,
    langsungDiBody: isiSaatCetak != null,
    isiLembar: isiSaatCetak ?? '',
    bertahanSampaiAfterprint: bertahan,
    dilepasSesudahAfterprint: !document.querySelector('.lembar-sertifikat'),
  }
  lepas()
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

/* --------------------------------------------------------------------------
   Desain sertifikat (menu Sertifikat Super Admin, 2 Des 2026). Mode lokal menyimpan desain di memori. Gambar unggahan
   tidak bisa diolah jsdom (tanpa kanvas), jadi yang diuji: aturan desain, teks, letak lewat papan ketik, isian yang
   tidak dicantumkan, pemeriksaan sebelum simpan, penyimpanan, cetak contoh, dan lembar cetak admin yang ikut desainnya.
   Desainnya dikembalikan ke isian bawaan sesudahnya.
   -------------------------------------------------------------------------- */
export async function ujiDesainSertifikat() {
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }),
  )
  const hasil = {}

  // Aturan murni: batas, pemeriksaan, isian kalimat, dan ukuran gambar dari kepala berkasnya.
  const rapi = rapikanDesain({
    tata: { nama: { x: 140, ukuran: 2, rata: 'atas', warna: 'merah' } },
    teks: { judul: { id: '  Piagam   Penghargaan ', en: '' } },
  })
  hasil.rapikanMembatasi =
    rapi.tata.nama.x === 100 &&
    rapi.tata.nama.ukuran === 6 &&
    rapi.tata.nama.rata === 'tengah' &&
    rapi.tata.nama.warna === '#000000' &&
    rapi.teks.judul.id === 'Piagam Penghargaan' &&
    rapi.tata.judul.x === 50
  hasil.periksaJudulKosong = /judul masih kosong/.test(periksaDesain(rapikanDesain({ teks: { judul: { id: '', en: '' } } })))
  hasil.judulKosongTersembunyiBoleh =
    periksaDesain(rapikanDesain({ teks: { judul: { id: '', en: '' } }, tata: { judul: { tampil: false } } })) === ''
  hasil.isianAsingDitolak =
    isianAsing('nilai {nilai} {gaji}').join() === 'gaji' &&
    /tidak dikenal/.test(periksaDesain(rapikanDesain({ teks: { kalimat: { id: 'nilai {gaji}', en: '' } } })))
  hasil.isiPola = isiPola('{nama} meraih {nilai} {x}', { nama: 'A', nilai: 90 }) === 'A meraih 90 {x}'
  // Jenis huruf: dua id lama tetap di depan, id yang tidak dikenal kembali ke bawaan, dan setiap huruf web memakai
  // variabel CSS next/font-nya (hurufSertifikat.js).
  const rapiHuruf = rapikanDesain({ tata: { nama: { huruf: 'great-vibes' }, judul: { huruf: 'comic-sans' } } })
  hasil.jenisHurufDirapikan =
    HURUF.length === 13 &&
    new Set(HURUF).size === HURUF.length &&
    HURUF[0] === 'sans' &&
    HURUF[1] === 'montserrat' &&
    HURUF.includes('serif') &&
    rapiHuruf.tata.nama.huruf === 'great-vibes' &&
    rapiHuruf.tata.judul.huruf === 'sans' &&
    JENIS_HURUF.every((h) => h.nama && (h.id === 'serif' || /^var\(--font-/.test(h.keluarga))) &&
    /--font-great-vibes/.test(gayaIsian('nama', { ...TATA_BAWAAN.nama, huruf: 'great-vibes' }).fontFamily) &&
    /^Georgia/.test(gayaIsian('nama', { ...TATA_BAWAAN.nama, huruf: 'serif' }).fontFamily)
  const png = new Uint8Array(32)
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0x0d, 0xb4, 0, 0, 0x09, 0xb0])
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, ...new Array(14).fill(0), 0xff, 0xc0, 0, 17, 8, 0x0d, 0xb4, 0x09, 0xb0, 3, ...new Array(12).fill(0)])
  hasil.ukuranGambar =
    JSON.stringify(bacaUkuranGambar(png)) === JSON.stringify({ jenis: 'image/png', lebar: 3508, tinggi: 2480 }) &&
    JSON.stringify(bacaUkuranGambar(jpg)) === JSON.stringify({ jenis: 'image/jpeg', lebar: 2480, tinggi: 3508 }) &&
    bacaUkuranGambar(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0, 0, 0, 0, 0, 0])) === null

  // Ukuran nama menyesuaikan panjangnya (pasIsian). jsdom tidak menata halaman, jadi lebar kotak dan teksnya dipalsukan:
  // lebar teks sebanding dengan ukuran hurufnya, kotaknya 300 px (0 = belum tertata).
  const pas = (pxPerPt, lebarKotak = 300) => {
    const akar = document.createElement('section')
    akar.innerHTML = '<div data-pas="20" style="font-size: 20pt"><span>Nama</span></div>'
    const kotak = akar.firstChild
    kotak.getBoundingClientRect = () => ({ width: lebarKotak })
    kotak.firstChild.getBoundingClientRect = () => ({ width: parseFloat(kotak.style.fontSize) * pxPerPt })
    pasIsian(akar)
    return { ukuran: parseFloat(kotak.style.fontSize), baris: kotak.style.whiteSpace }
  }
  const namaPendek = pas(10)
  const namaPanjang = pas(20)
  const namaTerlaluPanjang = pas(50)
  const belumTertata = pas(20, 0)
  hasil.ukuranNamaMenyesuaikan =
    namaPendek.ukuran === 20 &&
    namaPendek.baris === 'nowrap' &&
    namaPanjang.ukuran < 15 &&
    namaPanjang.ukuran * 20 <= 300 &&
    namaPanjang.ukuran * 20 > 290 &&
    namaPanjang.baris === 'nowrap' &&
    namaTerlaluPanjang.ukuran === 10 &&
    namaTerlaluPanjang.baris === '' &&
    belumTertata.ukuran === 20 &&
    belumTertata.baris === ''

  const { el, lepas } = await pasang('/super/sertifikat')
  const isian = (id) => el.querySelector('.lembar-pratinjau [data-isian="' + id + '"]')
  const tombolDaftar = (label) => [...el.querySelectorAll('ul button[aria-pressed]')].find((b) => b.textContent.trim().startsWith(label))
  const centang = (label) => [...el.querySelectorAll('ul li')].find((li) => li.textContent.includes(label))?.querySelector('input[type="checkbox"]')
  const isianTeks = () => [...el.querySelectorAll('label')].find((l) => /Teks \(Indonesia\)/.test(l.textContent))?.querySelector('input')
  const tombol = (re) => [...el.querySelectorAll('button')].find((b) => re.test(b.textContent))
  const bilahSimpan = () => /Ada perubahan desain yang belum disimpan/.test(el.textContent)

  hasil.awalBawaan =
    /Desain bawaan VIBE/.test(el.textContent) &&
    el.querySelectorAll('.lembar-pratinjau [data-isian]').length === 9 &&
    el.querySelectorAll('ul li input[type="checkbox"]:checked').length === 9 &&
    !bilahSimpan()
  hasil.pratinjauContoh =
    isian('nama')?.textContent === 'Nama Mahasiswa' &&
    isian('judul')?.textContent === 'Sertifikat' &&
    /nilai akhir 84 dan predikat A- \(Emerging Professional\)/.test(isian('kalimat')?.textContent ?? '') &&
    isian('nama')?.getAttribute('role') === 'button'
  // Satu nama contoh; pilihan nama pendek atau panjang sudah tidak ada, nama diberi ukuran terbesarnya untuk pasIsian.
  hasil.satuNamaContoh =
    isian('nama')?.dataset.pas === '22.5' &&
    isian('nama')?.firstElementChild?.tagName === 'SPAN' &&
    !/Nama panjang/.test(el.textContent)

  // Tombol mata: jendela pratinjau besar di <body>, fokus di kotak nama, saran nama dari daftar mahasiswa. Nama yang
  // diketik hanya mengubah lembar di jendela; Esc menutupnya dan fokus kembali ke tombol mata.
  const tombolMata = el.querySelector('button[aria-label="Lihat pratinjau dengan nama mahasiswa"]')
  await klik(tombolMata)
  const jendela = () => document.querySelector('body > [role="dialog"][aria-modal="true"]')
  const namaJendela = () => jendela()?.querySelector('.lembar-pratinjau [data-isian="nama"]')?.textContent
  const kotakNama = jendela()?.querySelector('input[list]')
  const saran = kotakNama ? [...document.getElementById(kotakNama.getAttribute('list'))?.querySelectorAll('option') ?? []] : []
  hasil.jendelaTerbuka =
    Boolean(jendela()) &&
    /Pratinjau sertifikat/.test(jendela()?.textContent ?? '') &&
    document.activeElement === kotakNama &&
    namaJendela() === 'Nama Mahasiswa' &&
    saran.length > 0 &&
    saran.every((o) => STUDENTS.some((s) => s.name === o.value))
  await ketik(kotakNama, 'Budi Santoso Wijaya')
  hasil.jendelaNamaDiketik =
    namaJendela() === 'Budi Santoso Wijaya' &&
    isian('nama')?.textContent === 'Nama Mahasiswa' &&
    /^NIM 00000000000 · /.test(jendela()?.querySelector('[data-isian="identitas"]')?.textContent ?? '') &&
    /SRT\/2023\/00000\//.test(jendela()?.querySelector('[data-isian="nomor"]')?.textContent ?? '')
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  })
  hasil.jendelaTertutup = !jendela() && document.activeElement === tombolMata
  await klik(tombolMata)
  hasil.jendelaIngatNama = namaJendela() === 'Budi Santoso Wijaya'
  await klik(jendela()?.querySelector('button[aria-label="Tutup pratinjau"]'))
  hasil.jendelaIngatNama = hasil.jendelaIngatNama && !jendela()

  await klik(tombolDaftar('Judul'))
  hasil.pilihJudul = tombolDaftar('Judul')?.getAttribute('aria-pressed') === 'true' && Boolean(isianTeks())
  await ketik(isianTeks(), 'Piagam Penghargaan')
  hasil.teksBerubah = isian('judul')?.textContent === 'Piagam Penghargaan' && bilahSimpan()

  // Daftar Jenis huruf: tiga belas huruf, setiap nama ditulis dengan hurufnya sendiri. Judul bawaan berhuruf kapital;
  // beralih ke huruf sambung mematikan Huruf kapital, dan pratinjau langsung memakai hurufnya.
  const kotakHuruf = kotakBerlabel(el, 'Jenis huruf')[0]
  await act(async () => kotakHuruf?.click())
  const opsiHuruf = [...(document.getElementById(kotakHuruf?.getAttribute('aria-controls') ?? '')?.querySelectorAll('[role="option"]') ?? [])]
  hasil.daftarHuruf =
    opsiHuruf.length === 13 &&
    opsiHuruf.find((o) => o.dataset.nilai === 'great-vibes')?.textContent.trim() === 'Great Vibes' &&
    /--font-great-vibes/.test(opsiHuruf.find((o) => o.dataset.nilai === 'great-vibes')?.querySelector('span')?.style.fontFamily ?? '') &&
    Boolean(el.querySelector('.huruf-palsu-variabel [role="listbox"]'))
  await act(async () => kotakHuruf?.click())
  const kapitalAwal = isian('judul')?.style.textTransform === 'uppercase'
  await pilih(kotakHuruf, 'great-vibes')
  const kotakKapital = [...el.querySelectorAll('label')].find((l) => l.textContent.trim() === 'Huruf kapital')?.querySelector('input')
  hasil.hurufSambung =
    kapitalAwal &&
    /--font-great-vibes/.test(isian('judul')?.style.fontFamily ?? '') &&
    isian('judul')?.style.textTransform === 'none' &&
    kotakKapital?.checked === false &&
    kotakHuruf?.dataset.nilai === 'great-vibes'

  const tekan = async (node, key, shiftKey = false) =>
    act(async () => {
      node?.dispatchEvent(new window.KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }))
    })
  const atasAwal = isian('nama')?.style.top
  await tekan(isian('nama'), 'ArrowDown')
  hasil.geserPanah = atasAwal === '41.9%' && isian('nama')?.style.top === '42.4%'
  await tekan(isian('nama'), 'ArrowRight', true)
  hasil.geserPanahBesar = isian('nama')?.style.left === '55%'

  await klik(centang('Nomor sertifikat'))
  hasil.nomorTidakDicantumkan = !isian('nomor') && /Tidak dicantumkan/.test(el.textContent)

  await ketik(isianTeks(), '')
  await klik(tombol(/Simpan desain/))
  hasil.judulKosongDitahan =
    /Teks judul masih kosong/.test(el.querySelector('[role="alert"]')?.textContent ?? '') && desainSertifikatBerlaku() == null

  await ketik(isianTeks(), 'Piagam Penghargaan')
  await klik(tombol(/Simpan desain/))
  const d = desainSertifikatBerlaku()
  hasil.tersimpan =
    d?.versi === 1 &&
    d.gambar === null &&
    d.teks.judul.id === 'Piagam Penghargaan' &&
    d.teks.judul.en === 'Certificate' &&
    d.tata.nomor.tampil === false &&
    d.tata.nama.y === 42.4 &&
    d.tata.nama.x === 55 &&
    d.tata.judul.huruf === 'great-vibes' &&
    d.tata.judul.kapital === false
  hasil.pesanTersimpan = /Desain sertifikat tersimpan/.test(el.querySelector('[role="status"]')?.textContent ?? '') && !bilahSimpan()

  // Cetak contoh: data contoh dengan desain yang sedang diubah, dipasang di <body> sampai afterprint.
  let isiCetak = null
  const cetakAsli = window.print
  window.print = () => {
    isiCetak = [...document.body.children].find((n) => n.classList.contains('lembar-sertifikat'))?.textContent ?? null
  }
  await klik(tombol(/Cetak contoh/))
  window.print = cetakAsli
  await act(async () => {
    window.dispatchEvent(new window.Event('afterprint'))
  })
  hasil.cetakContoh =
    /Piagam Penghargaan/.test(isiCetak ?? '') && /Nama Mahasiswa/.test(isiCetak ?? '') && !document.querySelector('body > .lembar-sertifikat')

  // Kotak centang induk Semua isian: setengah tercentang selagi Nomor sertifikat tidak dicantumkan; klik menghapus
  // semua centang, klik lagi mencentang semua. Perubahannya lalu dibatalkan.
  const induk = () => [...el.querySelectorAll('label')].find((l) => /^Semua isian/.test(l.textContent.trim()))
  const kotakInduk = () => induk()?.querySelector('input[type="checkbox"]')
  const tercentang = () => el.querySelectorAll('ul li input[type="checkbox"]:checked').length
  hasil.indukSebagian =
    kotakInduk()?.indeterminate === true && kotakInduk()?.checked === false && /8 dari 9 dicantumkan/.test(induk()?.textContent ?? '')
  await klik(kotakInduk())
  hasil.indukKosongkan =
    tercentang() === 0 &&
    el.querySelectorAll('.lembar-pratinjau [data-isian]').length === 0 &&
    kotakInduk()?.indeterminate === false &&
    kotakInduk()?.checked === false &&
    /0 dari 9 dicantumkan/.test(induk()?.textContent ?? '') &&
    bilahSimpan()
  await klik(kotakInduk())
  hasil.indukCentangSemua = tercentang() === 9 && kotakInduk()?.checked === true && kotakInduk()?.indeterminate === false
  await klik(tombol(/Batalkan perubahan/))
  hasil.indukDibatalkan = tercentang() === 8 && !bilahSimpan()
  lepas()

  // Lembar cetak admin memakai desain tersimpan: judul baru, nomor sertifikat tidak dicantumkan. Uji alur sertifikat
  // sudah membersihkan permintaannya, jadi satu permintaan Siap dicetak dipasang sementara untuk mahasiswa contoh.
  const m = getStudent('DEMO-LAYAK')
  const sementara = {
    id: 'S-UJI-DESAIN',
    nim: m.nim,
    nama: m.name,
    status: 'siap_dicetak',
    diajukan: '2026-12-02',
    penjelasan: null,
    lapis1: null,
    lapis2: null,
    ditolak: null,
    dicabut: null,
    cetak: { jumlah: 0, terakhir: null, oleh: null },
  }
  PERMINTAAN_SERTIFIKAT.unshift(sementara)
  const cetakAdmin = await ujiSertifikatAdmin('DEMO-LAYAK')
  PERMINTAAN_SERTIFIKAT.splice(PERMINTAAN_SERTIFIKAT.indexOf(sementara), 1)
  hasil.cetakAdminPakaiDesain =
    /Piagam Penghargaan/.test(cetakAdmin.isiLembar) &&
    new RegExp(m.name).test(cetakAdmin.isiLembar) &&
    !/Nomor:/.test(cetakAdmin.isiLembar) &&
    cetakAdmin.dicetak === 1
  const siap = await siapkanDesainCetak()
  hasil.siapCetakLokal = siap.desain === desainSertifikatBerlaku() && siap.gambar === null

  await simpanDesainSertifikat({ versi: desainSertifikatBerlaku()?.versi ?? 0, ...structuredClone(DESAIN_BAWAAN), gambar: null })
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

/* --------------------------------------------------------------------------
   Akses cetak sertifikat dua lapis (rapat 24 Okt 2026). Mahasiswa yang layak
   meminta, admin Kemahasiswaan meninjau di detail mahasiswa dan meneruskan
   dengan rekomendasi (keputusan 26 Okt 2026), Super Admin menolak atau
   membuka aksesnya. Sebelum Siap dicetak tidak boleh ada lembar sertifikat di layar.
   Uji cetak mahasiswa dan admin dijalankan di dalamnya, selagi aksesnya
   terbuka; sesudahnya permintaan dan simpanan lokal dikembalikan.
   -------------------------------------------------------------------------- */
export async function ujiAlurSertifikat() {
  const lama = window.localStorage.getItem('sk5c.session')
  const simpananLama = window.localStorage.getItem('sk5c.perubahan')
  const permintaanLama = PERMINTAAN_SERTIFIKAT.slice()
  const sesi = (isi) => window.localStorage.setItem('sk5c.session', JSON.stringify(isi))
  const MAHASISWA = { role: 'student', email: 'x@student.umn.ac.id', name: 'X', initials: 'X', studentId: 'DEMO-LAYAK' }
  const ADMIN = { role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' }
  const SUPER = { role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }
  const tombol = (akar, teks) => [...(akar?.querySelectorAll('button') ?? [])].find((b) => b.textContent.trim() === teks)
  const tautan = (akar, teks) => [...(akar?.querySelectorAll('a') ?? [])].find((a) => a.textContent.trim() === teks)
  const m = getStudent('DEMO-LAYAK')
  const milik = () => PERMINTAAN_SERTIFIKAT.find((p) => p.nim === m.nim) ?? null
  const jumlahMilik = () => PERMINTAAN_SERTIFIKAT.filter((p) => p.nim === m.nim).length
  const hasil = {}

  try {
    // 1. Layak, belum meminta: hanya tombol minta, belum ada lembar.
    sesi(MAHASISWA)
    let { el, lepas } = await pasang('/mahasiswa/sertifikat')
    hasil.awalBisaMinta = Boolean(tombol(el, 'Minta akses cetak')) && !tombol(el, 'Cetak / Simpan PDF')
    hasil.awalTanpaLembar = !document.querySelector('.lembar-sertifikat')
    const tanpaIsianPenjelasan = !el.querySelector('#penjelasan-peninjauan')
    await klik(tombol(el, 'Minta akses cetak'))
    hasil.mintaTercatat = milik()?.status === 'menunggu_admin'
    // Permintaan pertama tidak meminta penjelasan; itu hanya untuk peninjauan cetak (18 Nov 2026).
    hasil.permintaanPertamaTanpaPenjelasan = tanpaIsianPenjelasan && milik()?.penjelasan === null
    // Selama ditinjau kartu izin hanya memuat statusnya (permintaan pemilik produk, 9 Nov 2026): tanpa rincian,
    // langkah, catatan, atau tombol apa pun.
    const izin = el.querySelector('section[aria-labelledby="judul-izin"]')
    hasil.menungguDitinjau =
      /Sedang ditinjau/.test(izin?.textContent ?? '') &&
      !/Diajukan|Langkah berikutnya|Setelah akses disetujui/.test(izin?.textContent ?? '') &&
      !izin?.querySelector('button, ol, dl')
    hasil.tanpaLangkah = !el.querySelector('ol[aria-label="Langkah akses cetak"]')
    hasil.masihTanpaLembar = !document.querySelector('.lembar-sertifikat')
    lepas()
    try {
      await mintaSertifikat({ student: m })
      hasil.gandaDitahan = false
    } catch {
      hasil.gandaDitahan = jumlahMilik() === 1
    }

    /* 2. Lapis pertama: tautan Tinjau membuka detail mahasiswa dalam mode tinjau (keputusan 26 Okt 2026: admin tidak
       menolak sendiri). Halaman detail biasa tidak memasang keputusan. Admin meneruskan dengan rekomendasi tidak
       disarankan; tanpa alasan ditahan, dengan alasan tercatat, lalu kembali ke tab Menunggu Anda. */
    sesi(ADMIN)
    const alamatTinjau = '/admin/mahasiswa/' + m.id + '?tinjau=sertifikat'
    ;({ el, lepas } = await pasang('/admin/sertifikat?tab=permintaan&cari=' + m.nim))
    const tinjau = tautan(el, 'Tinjau')
    hasil.adminAdaTinjau = tinjau?.getAttribute('href') === alamatTinjau && el.querySelectorAll('tbody tr').length === 1
    lepas()
    ;({ el, lepas } = await pasang('/admin/mahasiswa/' + m.id))
    hasil.detailBiasaTanpaKeputusan = !tombol(el, 'Teruskan: disarankan') && !el.querySelector('#keputusan-sertifikat')
    lepas()
    ;({ el, lepas } = await pasang(alamatTinjau))
    const kartuKelayakan = el.querySelector('#keputusan-sertifikat')?.closest('section.card')
    hasil.tinjauTerbuka =
      /Anda sedang meninjau permintaan akses cetak sertifikat/.test(el.textContent) &&
      Boolean(el.querySelector('#keputusan-sertifikat')) &&
      /Kelayakan sertifikat/.test(kartuKelayakan?.textContent ?? '') &&
      Boolean(el.querySelector('a[href="#keputusan-sertifikat"]'))
    hasil.tinjauKembaliKeDaftar = tautan(el, 'Kembali ke Cetak Sertifikat')?.getAttribute('href') === '/admin/sertifikat?tab=permintaan'
    hasil.adminTanpaTolak = !tombol(el, 'Tolak') && Boolean(tombol(el, 'Teruskan: disarankan')) && Boolean(tombol(el, 'Teruskan: tidak disarankan'))
    await klik(tombol(el, 'Teruskan: tidak disarankan'))
    hasil.teruskanTanpaAlasanDitahan =
      /minimal 10 karakter/.test(el.querySelector('[role="alert"]')?.textContent ?? '') && milik()?.status === 'menunggu_admin'
    rekamNavigasi.length = 0
    await ketik(el.querySelector('input[id^="catatan-S-"]'), 'Nilai sikap semester 3 belum dicek prodi.')
    await klik(tombol(el, 'Teruskan: tidak disarankan'))
    hasil.diteruskanTidakDisarankan =
      milik()?.status === 'menunggu_superadmin' &&
      milik()?.lapis1?.saran === 'tidak_disarankan' &&
      milik()?.lapis1?.catatan === 'Nilai sikap semester 3 belum dicek prodi.'
    hasil.kembaliSesudahMemutuskan =
      rekamNavigasi.some((n) => n.cara === 'push' && n.ke === '/admin/sertifikat?tab=permintaan') && !el.querySelector('#keputusan-sertifikat')
    lepas()

    // 2b. Lapis kedua menolak dari halaman Persetujuan: rekomendasi dan alasan admin terbaca, menolak wajib beralasan.
    sesi(SUPER)
    ;({ el, lepas } = await pasang('/super/persetujuan'))
    const kartuSa = () => [...el.querySelectorAll('li')].find((li) => li.textContent.includes(m.nim) && tombol(li, 'Setujui akses cetak'))
    hasil.superMelihatRekomendasi =
      /Rekomendasi admin:\s*Tidak disarankan/.test(kartuSa()?.textContent ?? '') &&
      (kartuSa()?.textContent ?? '').includes('Nilai sikap semester 3 belum dicek prodi.')
    hasil.tautanKartuSa = [...(kartuSa()?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href')).join(' ')
    hasil.superAdaTautanNilai = hasil.tautanKartuSa.split(' ').includes(alamatTinjau + '&dari=persetujuan')
    await klik(tombol(kartuSa(), 'Tolak'))
    hasil.tolakTanpaAlasanDitahan =
      /minimal 10 karakter/.test(kartuSa()?.querySelector('[role="alert"]')?.textContent ?? '') && milik()?.status === 'menunggu_superadmin'
    await ketik(kartuSa()?.querySelector('input[id^="catatan-S-"]'), 'Nilai akhir belum dicek prodi.')
    await klik(tombol(kartuSa(), 'Tolak'))
    hasil.ditolak = milik()?.status === 'ditolak' && milik()?.ditolak?.catatan === 'Nilai akhir belum dicek prodi.'
    lepas()

    // 3. Mahasiswa membaca alasan Super Admin (bukan alasan rekomendasi admin), lalu mengajukan peninjauan cetak.
    sesi(MAHASISWA)
    ;({ el, lepas } = await pasang('/mahasiswa/sertifikat'))
    hasil.alasanTampil = el.textContent.includes('Nilai akhir belum dicek prodi.')
    hasil.rekomendasiTidakTampil = !el.textContent.includes('Nilai sikap semester 3 belum dicek prodi.')
    // Sejak 18 Nov 2026 kartu yang ditolak sama dengan yang dicabut: alasan dan tombol Ajukan peninjauan cetak saja, tanpa
    // siapa dan kapan ditolak (tetap tercatat di server; dulu tertulis "Super Admin, 18 Nov 2026"), "Yang perlu dilakukan",
    // Hubungi Kemahasiswaan, dan catatan di bawah kartu. Isian penjelasan belum tampil sebelum tombolnya diklik.
    const kartuDitolak = el.querySelector('section[aria-labelledby="judul-izin"]')
    const penolak = milik()?.ditolak?.oleh
    const tombolKartu = () =>
      [...(el.querySelector('section[aria-labelledby="judul-izin"]')?.querySelectorAll('button, a') ?? [])]
        .map((b) => b.textContent.trim())
        .join('|')
    const isian = () => el.querySelector('section[aria-labelledby="judul-izin"] textarea#penjelasan-peninjauan')
    hasil.penolakanRingkas =
      /Permintaan akses cetak ditolak/.test(kartuDitolak?.textContent ?? '') &&
      [...(kartuDitolak?.querySelectorAll('dt') ?? [])].map((d) => d.textContent.trim()).join('|') === 'Alasan' &&
      Boolean(penolak) &&
      !(kartuDitolak?.textContent ?? '').includes(penolak + ', ') &&
      !/Ditolak oleh|Yang perlu dilakukan|Hubungi Admin|Setelah akses disetujui/.test(kartuDitolak?.textContent ?? '') &&
      tombolKartu() === 'Ajukan peninjauan cetak' &&
      !isian()
    // Mengklik tombolnya memunculkan isian (langsung difokus) dengan Kirim pengajuan dan Batal, tanpa mengirim apa pun.
    const PENJELASAN_DITOLAK = 'Nilai akhir saya sudah dicek prodi kemarin.'
    await klik(tombol(el, 'Ajukan peninjauan cetak'))
    hasil.isianMunculSesudahKlik =
      Boolean(isian()) && document.activeElement === isian() && tombolKartu() === 'Kirim pengajuan|Batal' && jumlahMilik() === 1
    // Batal menutup isian dan mengembalikan fokus ke tombol; dibuka lagi, isiannya sudah kosong.
    await ketik(isian(), 'Coba dulu')
    await klik(tombol(el, 'Batal'))
    const sesudahBatal =
      !isian() &&
      tombolKartu() === 'Ajukan peninjauan cetak' &&
      document.activeElement?.textContent?.trim() === 'Ajukan peninjauan cetak' &&
      jumlahMilik() === 1
    await klik(tombol(el, 'Ajukan peninjauan cetak'))
    hasil.batalMenutupIsian = sesudahBatal && isian()?.value === ''
    // Penjelasan wajib: kosong atau kurang dari 10 karakter ditahan di layar dan tidak terkirim.
    await klik(tombol(el, 'Kirim pengajuan'))
    const ditahanKosong =
      /Penjelasan wajib diisi, minimal 10 karakter/.test(el.querySelector('[role="alert"]')?.textContent ?? '') && jumlahMilik() === 1
    await ketik(isian(), 'pendek')
    await klik(tombol(el, 'Kirim pengajuan'))
    hasil.peninjauanTanpaPenjelasanDitahan = ditahanKosong && jumlahMilik() === 1 && milik()?.status === 'ditolak'
    await ketik(isian(), PENJELASAN_DITOLAK)
    await klik(tombol(el, 'Kirim pengajuan'))
    hasil.mintaLagi = milik()?.status === 'menunggu_admin' && jumlahMilik() === 2
    hasil.penjelasanTersimpan = milik()?.penjelasan === PENJELASAN_DITOLAK
    lepas()

    /* 4. Lapis pertama meneruskan dengan rekomendasi disarankan; lapis kedua bukan haknya. Jendela lain sudah membuka
       halaman tinjau yang sama: keputusannya harus ikut hilang dan diganti keterangan bahwa tidak menunggu Anda. */
    sesi(ADMIN)
    const jendelaLain = await pasang(alamatTinjau)
    ;({ el, lepas } = await pasang(alamatTinjau))
    // Penjelasan peninjauan dari mahasiswa terbaca admin di atas panel keputusan (18 Nov 2026).
    hasil.adminMembacaPenjelasan =
      /Penjelasan mahasiswa \(pengajuan peninjauan cetak\)/.test(el.textContent) && el.textContent.includes(PENJELASAN_DITOLAK)
    await ketik(el.querySelector('input[id^="catatan-S-"]'), 'Semua aspek final dan nilai di atas ambang.')
    await klik(tombol(el, 'Teruskan: disarankan'))
    hasil.diteruskan =
      milik()?.status === 'menunggu_superadmin' && milik()?.lapis1?.oleh === 'Admin' && milik()?.lapis1?.saran === 'disarankan'
    hasil.adminTakBisaLapisDua =
      (await putuskanSertifikat(milik().id, 'disarankan', { aktor: 'X', catatan: 'Uji: meneruskan dua kali.', superAdmin: false })) === false
    hasil.panelJendelaLainHilang =
      !tombol(jendelaLain.el, 'Teruskan: disarankan') &&
      !jendelaLain.el.querySelector('#keputusan-sertifikat') &&
      /tidak sedang menunggu keputusan Anda/.test(jendelaLain.el.textContent)
    jendelaLain.lepas()
    lepas()

    sesi(MAHASISWA)
    ;({ el, lepas } = await pasang('/mahasiswa/sertifikat'))
    hasil.belumBisaCetak = /Sedang ditinjau/.test(el.textContent) && !tombol(el, 'Cetak / Simpan PDF') && !document.querySelector('.lembar-sertifikat')
    lepas()

    // 5. Lapis kedua dari halaman Persetujuan super admin, dengan rekomendasi admin yang terbaca.
    sesi(SUPER)
    ;({ el, lepas } = await pasang('/super/persetujuan'))
    const kartu = () => [...el.querySelectorAll('li')].find((li) => li.textContent.includes(m.nim) && tombol(li, 'Setujui akses cetak'))
    hasil.superMelihat = /Rekomendasi admin:\s*Disarankan/.test(kartu()?.textContent ?? '')
    hasil.superMembacaPenjelasan = (kartu()?.textContent ?? '').includes(PENJELASAN_DITOLAK)
    await klik(tombol(kartu(), 'Setujui akses cetak'))
    hasil.siap = milik()?.status === 'siap_dicetak' && milik()?.lapis2?.oleh === 'Super Admin'
    hasil.hilangDariDaftar = !kartu()
    lepas()

    // 6. Langkahnya selesai, lalu uji cetak selagi aksesnya terbuka.
    sesi(MAHASISWA)
    ;({ el, lepas } = await pasang('/mahasiswa/sertifikat'))
    const izinSiap = el.querySelector('section[aria-labelledby="judul-izin"]')
    hasil.langkahSelesai =
      /Siap dicetak/.test(izinSiap?.textContent ?? '') &&
      Boolean(tombol(el, 'Cetak / Simpan PDF')) &&
      !izinSiap.querySelector('ol, dl')
    // Lembar baru dipasang sesudah tombol Cetak ditekan dan tercatat, jadi Ctrl+P biasa tidak mencetak sertifikat.
    hasil.lembarBelumDipasang = !document.querySelector('.lembar-sertifikat')
    lepas()
    hasil.cetakMahasiswa = await ujiSertifikat('DEMO-LAYAK')
    hasil.cetakAdmin = await ujiSertifikatAdmin('DEMO-LAYAK')
    hasil.jumlahCetak = milik()?.cetak?.jumlah ?? 0

    // 7. Admin mencabut akses yang sudah Siap dicetak: tanpa alasan ditahan, dengan alasan tercatat atas namanya.
    sesi(ADMIN)
    ;({ el, lepas } = await pasang('/admin/sertifikat?cari=' + m.nim))
    const tombolCabut = el.querySelector('button[aria-label="Cabut akses cetak ' + m.name + '"]')
    hasil.adaTombolCabut = Boolean(tombolCabut)
    await klik(tombolCabut)
    const panelCabut = el.querySelector('#' + tombolCabut?.getAttribute('aria-controls'))
    hasil.panelCabutTerbuka = tombolCabut?.getAttribute('aria-expanded') === 'true' && Boolean(panelCabut)
    hasil.jumlahCetakDisebut = /Sudah dibuka untuk dicetak 2 kali/.test(panelCabut?.textContent ?? '')
    await klik(tombol(panelCabut, 'Cabut akses cetak'))
    hasil.cabutTanpaAlasanDitahan =
      /minimal 10 karakter/.test(panelCabut?.querySelector('[role="alert"]')?.textContent ?? '') && milik()?.status === 'siap_dicetak'
    await ketik(panelCabut?.querySelector('input'), 'Ada laporan sikap dari dosen wali.')
    await klik(tombol(panelCabut, 'Cabut akses cetak'))
    hasil.dicabut =
      milik()?.status === 'dicabut' &&
      milik()?.dicabut?.alasan === 'Ada laporan sikap dari dosen wali.' &&
      milik()?.dicabut?.oleh === 'Admin'
    hasil.barisMenyebutDicabut =
      /Dicabut/.test(el.querySelector('tbody')?.textContent ?? '') &&
      Boolean(el.querySelector('button[aria-label="Cetak sertifikat ' + m.name + '"]')?.disabled) &&
      !el.querySelector('button[aria-label="Cabut akses cetak ' + m.name + '"]')
    lepas()

    // 8. Mahasiswa membaca alasannya, tidak bisa mencetak, lalu boleh meminta lagi lewat dua lapis.
    sesi(MAHASISWA)
    ;({ el, lepas } = await pasang('/mahasiswa/sertifikat'))
    hasil.mahasiswaMelihatPencabutan =
      /Akses cetak dicabut/.test(el.textContent) &&
      el.textContent.includes('Ada laporan sikap dari dosen wali.') &&
      Boolean(tombol(el, 'Ajukan peninjauan cetak'))
    // Sejak 12 Nov 2026 kartunya hanya memuat alasan dan tombolnya (sejak 18 Nov 2026 Ajukan peninjauan cetak, yang baru
    // memunculkan isian penjelasan saat diklik): tanpa siapa yang mencabut (Admin), "Yang perlu dilakukan",
    // tautan Hubungi Admin, dan catatan di bawah kartu.
    const kartuDicabut = el.querySelector('section[aria-labelledby="judul-izin"]')
    hasil.pencabutanRingkas =
      [...(kartuDicabut?.querySelectorAll('dt') ?? [])].map((d) => d.textContent.trim()).join('|') === 'Alasan' &&
      !/Dicabut oleh|Yang perlu dilakukan|\bAdmin\b/.test(kartuDicabut?.textContent ?? '') &&
      [...(kartuDicabut?.querySelectorAll('button, a') ?? [])].map((b) => b.textContent.trim()).join('|') === 'Ajukan peninjauan cetak' &&
      !kartuDicabut?.querySelector('textarea')
    hasil.tanpaCatatanSesudahDicabut = Boolean(kartuDicabut) && !/Setelah akses (dipulihkan|disetujui)/.test(kartuDicabut.textContent)
    hasil.tanpaLembarSesudahDicabut = !document.querySelector('.lembar-sertifikat')
    try {
      await catatCetakSertifikat(milik().id)
      hasil.cetakSesudahDicabutDitolak = false
    } catch {
      hasil.cetakSesudahDicabutDitolak = milik()?.cetak?.jumlah === 2
    }
    // Sama dengan sesudah ditolak: tombolnya membuka isian, tanpa penjelasan ditahan, dengan penjelasan masuk lagi ke
    // lapis pertama.
    const PENJELASAN_DICABUT = 'Laporan sikap sudah diselesaikan bersama dosen wali.'
    await klik(tombol(el, 'Ajukan peninjauan cetak'))
    await klik(tombol(el, 'Kirim pengajuan'))
    const dicabutDitahan =
      jumlahMilik() === 2 &&
      milik()?.status === 'dicabut' &&
      /Penjelasan wajib diisi/.test(el.querySelector('[role="alert"]')?.textContent ?? '')
    await ketik(el.querySelector('#penjelasan-peninjauan'), PENJELASAN_DICABUT)
    await klik(tombol(el, 'Kirim pengajuan'))
    hasil.mintaLagiSesudahDicabut = milik()?.status === 'menunggu_admin' && jumlahMilik() === 3
    hasil.penjelasanSesudahDicabut = dicabutDitahan && milik()?.penjelasan === PENJELASAN_DICABUT
    lepas()
  } catch (e) {
    hasil.galat = e.message
  } finally {
    PERMINTAAN_SERTIFIKAT.splice(0, PERMINTAAN_SERTIFIKAT.length, ...permintaanLama)
    if (simpananLama == null) window.localStorage.removeItem('sk5c.perubahan')
    else window.localStorage.setItem('sk5c.perubahan', simpananLama)
    if (lama) window.localStorage.setItem('sk5c.session', lama)
    else window.localStorage.removeItem('sk5c.session')
  }
  return hasil
}

// Halaman Angkatan: kartu per angkatan, rincian yang perlu ditindaklanjuti, dan alur penguncian.
export async function ujiAngkatan() {
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.setItem('sk5c.session', JSON.stringify({ role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' }))
  const hasil = {}
  const kartu = (el) => [...el.querySelectorAll('main li > button[aria-pressed]')]
  const labelKartu = (b) => b.querySelector('span > span')?.textContent
  const kartuDari = (el, id) => kartu(el).find((b) => labelKartu(b) === COHORTS.find((c) => c.id === id).label)

  let { el, lepas } = await pasang('/admin/angkatan')
  hasil.kartuSesuaiBasisData =
    kartu(el).length === COHORTS.length && COHORTS.every((c, i) => labelKartu(kartu(el)[i]) === c.label)
  hasil.bawaanTerbaru = kartu(el)[0]?.getAttribute('aria-pressed') === 'true'
  hasil.terkunciTertulis = /Disahkan/.test(kartuDari(el, '2024')?.textContent ?? '')

  await klik(kartuDari(el, '2025'))
  const k2025 = kartuDari(el, '2025')
  const rincian = el.querySelector('section[aria-labelledby="judul-rincian-angkatan"]')
  hasil.pilihBerpindah = k2025?.getAttribute('aria-pressed') === 'true' && /^Angkatan 2025$/.test(el.querySelector('#judul-rincian-angkatan')?.textContent ?? '')
  hasil.belumBisaDikunci = /Belum bisa disahkan/.test(rincian?.textContent ?? '') && /baru di Semester 3 dari 3/.test(rincian?.textContent ?? '')
  const diKartu = Number((k2025?.textContent.match(/Perlu tindak lanjut(\d+)/) ?? [])[1])
  const diDaftar = Number((rincian?.textContent.match(/(\d+) dari \d+ mahasiswa/) ?? [])[1])
  hasil.jumlahCocok = diKartu > 0 && diKartu === diDaftar
  const tautan = [...(rincian?.querySelectorAll('table a') ?? [])].map((a) => a.getAttribute('href')).filter((h) => h.startsWith('/admin/nilai?'))
  hasil.tautanInputLengkap = tautan.length > 0 && tautan.every((h) => h.includes('angkatan=2025') && h.includes('cari='))
  lepas()

  // Angkatan 2025 dimundurkan setahun supaya programnya selesai dan boleh dikunci.
  isiMaster({
    angkatan: MASTER_AWAL.angkatan.map((a) => (a.id === '2025' ? { ...a, intake: { tahun: '2024/2025', semester: 'Ganjil' } } : a)),
  })
  ;({ el, lepas } = await pasang('/admin/angkatan?angkatan=2025'))
  // Admin biasa: angkatan yang sudah lewat Semester 3 tidak disahkan langsung, tetapi "Ajukan pengesahan" ke super admin.
  const tombolKunci = () =>
    [...el.querySelectorAll('button[type="submit"]')].find((b) => /Sahkan nilai angkatan|Ajukan pengesahan/.test(b.textContent))
  const isian = el.querySelector('form input')
  hasil.pratinjauTampil = /Bila disahkan sekarang, \d+ dari \d+ mahasiswa berhak atas sertifikat/.test(el.textContent)
  hasil.ajukanUntukAdminBiasa =
    /Ajukan pengesahan/.test(tombolKunci()?.textContent ?? '') && /dikirim ke Super Admin sebagai permintaan/.test(el.textContent)
  hasil.matiSebelumDiketik = Boolean(tombolKunci()?.disabled)
  await ketik(isian, '2024')
  hasil.matiBilaSalahKetik = Boolean(tombolKunci()?.disabled)
  await ketik(isian, '2025')
  hasil.hidupBilaCocok = Boolean(tombolKunci()) && !tombolKunci().disabled
  await act(async () => {
    tombolKunci().click()
    await new Promise((r) => setTimeout(r, 0))
  })
  hasil.terkunciSesudahnya =
    /Nilai angkatan 2025 sudah disahkan/.test(el.textContent) && COHORTS.find((c) => c.id === '2025')?.status === 'terkunci'
  hasil.tautanSertifikat = Boolean(el.querySelector('a[href="/admin/sertifikat?angkatan=2025"]'))
  lepas()
  for (const s of STUDENTS) if (s.angkatanId === '2025') s.statusAngkatan = 'aktif'
  isiMaster(MASTER_AWAL)

  ;({ el, lepas } = await pasang('/admin/sertifikat?angkatan=2024'))
  hasil.sertifikatTersaring = kotakPilihan(el).some((b) => b.dataset.nilai === '2024')
  lepas()

  // Admin biasa: angkatan yang disembunyikan server (angkatanTersembunyi di /api/data), di sini satu yang sudah lewat
  // (2024) dan satu Semester 1–3 yang dinonaktifkan (2026), hilang dari kartu, dan halaman menyebut jumlahnya.
  batasiAngkatan(['2024', '2026'])
  ;({ el, lepas } = await pasang('/admin/angkatan'))
  hasil.angkatanTersembunyiHilang =
    !kartu(el).some((b) => ['2024', '2026'].includes(labelKartu(b))) &&
    kartu(el).length === COHORTS.length &&
    /2 angkatan tidak ditampilkan karena aksesnya belum dibuka atau dinonaktifkan/.test(el.textContent)
  lepas()
  batasiAngkatan([])
  ;({ el, lepas } = await pasang('/admin/angkatan'))
  hasil.angkatanKembaliSemua =
    ['2024', '2026'].every((l) => kartu(el).some((b) => labelKartu(b) === l)) &&
    !/tidak ditampilkan karena aksesnya/.test(el.textContent)
  lepas()

  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

// Penyunting penilaian di Input Manual: teks aspek, komponen, bobot. Tidak menyimpan (mode lokal tidak punya server).
export async function ujiPenilaian() {
  const lama = window.localStorage.getItem('sk5c.session')
  const hasil = {}
  const sesi = (superAdmin) =>
    window.localStorage.setItem(
      'sk5c.session',
      JSON.stringify({ role: 'admin', superAdmin, email: superAdmin ? 'super.admin@umn.ac.id' : 'admin@umn.ac.id', name: 'Y', initials: 'SA' }),
    )
  const tombol = (el, pola) => [...el.querySelectorAll('button')].find((b) => pola.test(b.textContent))

  for (const superAdmin of [true, false]) {
    sesi(superAdmin)
    const { el, lepas } = await pasang('/admin/nilai?semester=1&sumber=MK&angkatan=2025')
    const buka = tombol(el, /Atur penilaian A\.1/)
    if (superAdmin) hasil.adaTombol = Boolean(buka)
    await klik(buka)
    if (superAdmin) {
      hasil.editorTerbuka = /Penilaian A\.1/.test(el.textContent) && /Tambah komponen/.test(el.textContent) && Boolean(el.querySelector('textarea'))
      hasil.belumAdaSimpan = !tombol(el, /Simpan penilaian|Ajukan ke Super Admin/)
    }
    await klik(tombol(el, /Tambah komponen/))
    if (superAdmin) hasil.barisBaruDiperiksa = /nama komponen wajib diisi/.test(el.textContent)
    const isian = [...el.querySelectorAll('input[aria-label="Nama komponen"]')]
    await ketik(isian[isian.length - 1], 'Tugas 3: Refleksi akhir')
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30))
    })
    if (superAdmin) {
      hasil.pratinjauBelumLengkap = /menjadi belum lengkap karena ada komponen baru/.test(el.textContent)
      hasil.simpanUntukSuperAdmin = Boolean(tombol(el, /Simpan penilaian/))
    } else {
      hasil.ajukanUntukAdminBiasa = Boolean(tombol(el, /Ajukan ke Super Admin/)) && !tombol(el, /Simpan penilaian/)
    }
    lepas()
  }

  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

// Super admin memakai panel admin yang sama; yang berbeda label perannya di profil dan menu akun.
export async function ujiSuperAdmin() {
  const lama = window.localStorage.getItem('sk5c.session')
  const hasil = {}
  const sesi = (superAdmin) =>
    window.localStorage.setItem(
      'sk5c.session',
      JSON.stringify(
        superAdmin
          ? { role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }
          : { role: 'admin', email: 'admin@umn.ac.id', name: 'Admin', initials: 'A' },
      ),
    )
  const lencana = (el) => el.querySelector('main header p span')?.textContent ?? ''

  sesi(true)
  let { el, lepas } = await pasang('/admin/profil')
  hasil.panelAdminTerbuka = !el.textContent.includes('Aplikasi gagal dimuat') && /Profil|Super Admin/.test(el.textContent)
  hasil.lencanaSuperAdmin = lencana(el) === 'Super Admin'
  await klik(el.querySelector('button[aria-label="Menu akun"]'))
  hasil.menuAkunSuperAdmin = [...el.querySelectorAll('p')].some((p) => p.textContent === 'Super Admin' && /rounded-md/.test(p.className))
  lepas()

  sesi(false)
  ;({ el, lepas } = await pasang('/admin/profil'))
  hasil.adminBiasaTetap = lencana(el) === 'Admin'
  lepas()

  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

// Panel Super Admin: hanya super admin yang masuk, menu sampingnya gelap, dan Log Aktivitas benar-benar menyaring.
export async function ujiPanelSuper() {
  const lama = window.localStorage.getItem('sk5c.session')
  const sesi = (superAdmin) =>
    window.localStorage.setItem(
      'sk5c.session',
      JSON.stringify(
        superAdmin
          ? { role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }
          : { role: 'admin', email: 'admin@umn.ac.id', name: 'Admin', initials: 'A' },
      ),
    )
  const hasil = {
    arahSuper: panelPengguna({ role: 'admin', superAdmin: true }) === '/super',
    arahAdminBiasa: panelPengguna({ role: 'admin' }) === '/admin',
  }

  sesi(false)
  let { el, lepas } = await pasang('/super')
  hasil.adminBiasaDitolak =
    !/Pusat Kendali/.test(el.textContent) && rekamNavigasi.some((n) => n.cara === 'replace' && n.ke === '/admin')
  lepas()

  sesi(true)
  ;({ el, lepas } = await pasang('/super'))
  const menu = [...el.querySelectorAll('aside nav a')]
  hasil.menuDelapan = menu.length === 8 && menu.every((a) => a.getAttribute('href').startsWith('/super'))
  hasil.urutanTugas = ['/super/persetujuan', '/super/penilaian', '/super/akses', '/super/sertifikat'].every(
    (h, i) => menu[i + 1]?.getAttribute('href') === h,
  )
  hasil.menuGelap = menu.every((a) => a.classList.contains('menu-sorot-gelap'))
  hasil.kendaliAktif = Boolean(menu[0]?.classList.contains('menu-aktif'))
  hasil.keKemahasiswaan = Boolean(el.querySelector('aside a[href="/admin"]'))
  hasil.isiKendali = /Pusat Kendali/.test(el.textContent) && /Rantai pengawasan/.test(el.textContent)
  hasil.tanpaServerJujur = /hanya tercatat saat website terhubung ke basis data/.test(el.textContent)
  // Menu samping dikelompokkan: tempat bertindak di atas, halaman yang hanya dibaca di bawah.
  const daftarMenu = [...el.querySelectorAll('aside nav ul')]
  hasil.menuBerkelompok =
    JSON.stringify(daftarMenu.map((ul) => document.getElementById(ul.getAttribute('aria-labelledby') ?? '')?.textContent)) ===
      JSON.stringify(['Utama', 'Pengawasan']) &&
    daftarMenu.map((ul) => ul.querySelectorAll('a').length).join() === '5,3'
  // Lonceng hanya muncul bila ada yang menunggu (README.md › Bahasa visual).
  hasil.tanpaLonceng = permintaanMenunggu().length > 0 || !el.querySelector('header a[href="/super/persetujuan"]')
  lepas()

  // Satu permintaan menunggu dan satu perubahan nilai hari ini, lalu dibuang lagi.
  const hariIni = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const jumlahMenunggu = permintaanMenunggu().length
  PERMINTAAN.push({ id: 'P-UJI', aksi: 'UBAH_BOBOT', status: 'menunggu', alasan: '', diajukanOleh: 'admin@umn.ac.id', diajukanPada: hariIni + ' 08:00' })
  AUDIT_LOG.push({ id: 'A-UJI', waktu: hariIni + ' 08:00', nim: 'UJI-1', aktor: 'uji' })
  ;({ el, lepas } = await pasang('/super'))
  hasil.loncengMenunggu =
    el.querySelector('header a[href="/super/persetujuan"]')?.getAttribute('aria-label') ===
    jumlahMenunggu + 1 + ' permintaan menunggu keputusan'
  hasil.grafikBulanan =
    el.querySelectorAll('main ol[aria-label] > li[tabindex="0"]').length === 6 &&
    /Nilai tersimpan per bulan/.test(el.textContent) &&
    /bukan jumlah pengajuan koreksi/.test(el.textContent)

  // Pemilih periode: daftar dari angkatan tertua sampai periode aktif; periode lain menyaring isi halaman.
  const keping = () => el.querySelector('main button[aria-haspopup="listbox"]')
  const aktifDulu = /Aktif/.test(keping()?.textContent ?? '')
  await klik(keping(), 1)
  const pilihan = [...el.querySelectorAll('[role="listbox"] [role="option"]')]
  const adaPilihan = pilihan.length > 1 && pilihan[0].getAttribute('aria-selected') === 'true'
  const nama = pilihan[1]?.textContent.match(/(Ganjil|Genap) \d{4}\/\d{4}/)?.[0]
  await klik(pilihan[1], 1)
  hasil.pilihPeriode =
    aktifDulu &&
    adaPilihan &&
    Boolean(nama) &&
    !el.querySelector('[role="listbox"]') &&
    keping()?.textContent.includes(nama) &&
    /Saat ini/.test(el.querySelector('#judul-keputusan')?.textContent ?? '') &&
    el.textContent.includes('Diputuskan di ' + nama)
  // Yang tetap keadaan sekarang ditandai; yang ikut periode menyebut nama periodenya.
  const kartuDengan = (teks) => [...el.querySelectorAll('main section.card')].find((k) => k.textContent.includes(teks))?.textContent ?? ''
  hasil.saatIniDitandai =
    /Saat ini/.test(kartuDengan('Angkatan disahkan')) &&
    /Saat ini/.test(kartuDengan('Aturan menunggu konfirmasi')) &&
    !/Saat ini/.test(kartuDengan('Diputuskan di')) &&
    kartuDengan('Nilai tersimpan di').includes(nama) &&
    !/Saat ini/.test(kartuDengan('Nilai tersimpan di'))
  lepas()
  PERMINTAAN.splice(PERMINTAAN.findIndex((p) => p.id === 'P-UJI'), 1)
  AUDIT_LOG.splice(AUDIT_LOG.findIndex((l) => l.id === 'A-UJI'), 1)

  // Tanpa server, perubahan nilai dibaca dari AUDIT_LOG yang sudah termuat.
  ;({ el, lepas } = await pasang('/super/log'))
  const tunggu = () => act(async () => { await new Promise((r) => setTimeout(r, 30)) })
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /Perubahan nilai/.test(b.textContent)))
  await tunggu()
  const baris = () => [...el.querySelectorAll('tbody tr')]
  const nimBaris = (tr) => tr.querySelector('td:nth-child(3) span')?.textContent ?? ''
  hasil.logNilaiTerisi = baris().length > 0
  const nim = nimBaris(baris()[0] ?? document.createElement('tr'))
  const isian = el.querySelector('input[type="search"]')
  await ketik(isian, nim)
  await act(async () => {
    isian.form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
  })
  await tunggu()
  hasil.saringNim = nim !== '' && baris().length > 0 && baris().every((tr) => nimBaris(tr) === nim)
  lepas()

  // Penilaian & Bobot: kartu aspek memilih editor; draf yang belum disimpan ditanyakan sebelum dibuang.
  const [aspek1, aspek2] = getAspekList().map((a) => a.kode.replace(/\.$/, ''))
  const konfirmasiLama = window.confirm
  ;({ el, lepas } = await pasang('/super/penilaian'))
  const kartuAspek = () => [...el.querySelectorAll('ul > li > button[aria-pressed]')]
  const editorUntuk = (kode) => el.textContent.includes('Penilaian ' + kode)
  hasil.kartuSemuaAspek = kartuAspek().length === getAspekList().length && editorUntuk(aspek1)
  hasil.simpanLangsung = /Simpan penilaian|langsung berlaku untuk semua angkatan/.test(el.textContent)
  await ketik(el.querySelector('form input.field'), 'Nama aspek uji')
  let ditanya = 0
  window.confirm = () => (ditanya++, false)
  await klik(kartuAspek()[1])
  const tetap = editorUntuk(aspek1) && ditanya === 1
  window.confirm = () => (ditanya++, true)
  await klik(kartuAspek()[1])
  hasil.drafDitanyakan = tetap && ditanya === 2 && editorUntuk(aspek2)
  window.confirm = konfirmasiLama
  // Kelola aspek: struktur aspek terpilih, pratinjau dampak sebelum mengarsipkan (alasan wajib), dan formulir tambah.
  const adaStruktur = el.textContent.includes('Struktur aspek ' + aspek2 + '.') && /Simpan struktur/.test(el.textContent)
  // Pindah cluster: area ikut berubah, dan sesudah alasan diisi tombol simpan aktif.
  const pilihCluster = await kotakDengan(el, (o) => o.value === 'CL4')
  await pilih(pilihCluster, 'CL4')
  await tunggu()
  const formStruktur = pilihCluster?.closest('form')
  const areaIkut = /Area Interpersonal Development/.test(formStruktur?.textContent ?? '')
  await ketik([...(formStruktur?.querySelectorAll('input') ?? [])].at(-1), 'Uji pindah cluster')
  await tunggu()
  const simpanStrukturAktif =
    pilihCluster?.dataset.nilai === 'CL4' && formStruktur?.querySelector('button[type="submit"]')?.disabled === false
  hasil.pindahCluster = areaIkut && simpanStrukturAktif
  await klik([...el.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Arsipkan aspek'))
  await tunggu()
  const pratinjauArsip = /Bila disimpan, nilai \d+ dari \d+ mahasiswa berubah/.test(el.textContent)
  const tombolArsip = [...el.querySelectorAll('button[type="submit"]')].find((b) => /Arsipkan aspek/.test(b.textContent))
  await klik([...el.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Tambah aspek'))
  await tunggu()
  hasil.kelolaAspek =
    adaStruktur &&
    pratinjauArsip &&
    tombolArsip?.disabled === true &&
    /Komponen pertama/.test(el.textContent) &&
    [...el.querySelectorAll('input')].some((i) => i.value === 'C.3.')
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => b.textContent === 'Bobot'))
  const kartuBobot = [...el.querySelectorAll('ul > li > button[aria-pressed="true"]')]
  hasil.bobotTertanam =
    /Cara membagi bobot otomatis/.test(el.textContent) &&
    !/Kurikulum CPMK/.test(el.textContent) &&
    kartuBobot.length === 1 &&
    kartuBobot[0].textContent.includes(aspek2)
  lepas()

  // Input & Import Nilai: aspek CPMK Semester 1 bisa ditambah, diedit, diubah, dan dihapus dari halaman itu.
  ;({ el, lepas } = await pasang('/admin/nilai?semester=1'))
  const kartuSemester = () => [...el.querySelectorAll('section.card')].find((c) => /Aspek CPMK Semester 1/.test(c.textContent))
  const tombolKartu = (teks) => [...(kartuSemester()?.querySelectorAll('button') ?? [])].filter((b) => b.textContent.trim() === teks)
  const kodeSemester1 = getAspekList().filter((a) => a.semester === 1).map((a) => a.kode)
  const barisLengkap =
    kodeSemester1.length > 0 &&
    kodeSemester1.every((kode) => kartuSemester()?.textContent.includes(kode)) &&
    ['Edit', 'Ubah', 'Hapus'].every((x) => tombolKartu(x).length === kodeSemester1.length)
  await klik(tombolKartu('Tambah aspek')[0])
  await tunggu()
  const pilihArea = await kotakDengan(kartuSemester(), (o) => o.value === 'B')
  // Semua pilihan di formulir tambah (dulu dibaca dari textContent <select>, yang memuat semua <option>).
  let pilihanFormulir = ''
  for (const kotak of kotakPilihan(kartuSemester()).filter((b) => b.closest('form'))) {
    pilihanFormulir += (await bacaPilihan(kotak)).map((o) => o.textContent).join(' ') + ' '
  }
  const tambahDiSemester =
    pilihArea?.dataset.nilai === 'A' &&
    [...kartuSemester().querySelectorAll('input')].some((i) => i.value === 'A.5.') &&
    pilihanFormulir.trim() !== '' &&
    !/Semester 2/.test(pilihanFormulir)
  await klik(tombolKartu('Hapus')[1])
  await tunggu()
  const hapusPratinjau =
    /Bila disimpan, nilai \d+ dari \d+ mahasiswa berubah/.test(kartuSemester().textContent) &&
    [...kartuSemester().querySelectorAll('button[type="submit"]')].some((b) => /Arsipkan aspek/.test(b.textContent) && b.disabled)
  await klik(tombolKartu('Edit')[0])
  await tunggu()
  hasil.aspekSemester =
    barisLengkap && tambahDiSemester && hapusPratinjau && kartuSemester().textContent.includes('Penilaian ' + kodeSemester1[0].replace(/\.$/, ''))
  lepas()

  // Akses Pengguna (tanpa server: daftar dari AKUN_LOKAL).
  const [d1, d2] = DOSEN
  AKUN_LOKAL.length = 0
  AKUN_LOKAL.push(
    { id: 11, email: d1.email, peran: 'dosen', aktif: true, nama: d1.nama, nip: d1.nip, prodi: d1.prodi },
    { id: 12, email: d2.email, peran: 'dosen', aktif: false, nama: d2.nama, nip: d2.nip, prodi: d2.prodi },
    { id: 21, email: 'admin@umn.ac.id', peran: 'admin', aktif: true },
    { id: 31, email: 'super.admin@umn.ac.id', peran: 'superadmin', aktif: true },
    { id: 41, email: 'mhs.satu@student.umn.ac.id', peran: 'mahasiswa', aktif: true, nama: 'Mahasiswa Satu', nim: '00000100001', prodi: 'Sistem Informasi', angkatan: '2025' },
    { id: 42, email: 'mhs.dua@student.umn.ac.id', peran: 'mahasiswa', aktif: true, nama: 'Mahasiswa Dua', nim: '00000100002', prodi: 'Informatika', angkatan: '2025 Genap' },
  )
  ;({ el, lepas } = await pasang('/super/akses'))
  await tunggu()
  const barisAkun = () => [...el.querySelectorAll('ul.divide-y > li')]
  const baris1 = () => barisAkun().find((li) => li.textContent.includes(d1.nama))
  hasil.aksesDaftarDosen =
    barisAkun().length === 2 && /Akses dicabut/.test(el.textContent) && /Punya akses/.test(el.textContent)
  // Tombol Hapus akun hanya ada di baris yang aksesnya sudah dicabut (d2), tidak di yang masih aktif (d1).
  const adaTombolHapus = (li) => [...(li?.querySelectorAll('button') ?? [])].some((b) => /Hapus akun/.test(b.textContent))
  const hapusHanyaUntukDicabut =
    !adaTombolHapus(baris1()) && adaTombolHapus(barisAkun().find((li) => li.textContent.includes(d2.nama)))
  await klik([...baris1().querySelectorAll('button')].find((b) => /Cabut akses/.test(b.textContent)))
  const formCabut = baris1().querySelector('form')
  const tombolCabut = formCabut?.querySelector('button[type="submit"]')
  const matiTanpaAlasan = tombolCabut?.disabled === true
  await ketik(formCabut.querySelector('input'), 'Tidak mengajar lagi semester ini')
  const hidupDenganAlasan = tombolCabut?.disabled === false
  await act(async () => {
    formCabut.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
  })
  await tunggu()
  hasil.cabutAkses =
    matiTanpaAlasan &&
    hidupDenganAlasan &&
    AKUN_LOKAL[0].aktif === false &&
    /Akses dicabut/.test(baris1()?.textContent ?? '') &&
    !baris1()?.querySelector('form') &&
    /Pulihkan akses/.test(baris1()?.textContent ?? '')
  // Sesudah dicabut, d1 bisa dihapus: butuh alasan, lalu barisnya hilang dan pesan berhasil muncul.
  await klik([...baris1().querySelectorAll('button')].find((b) => /Hapus akun/.test(b.textContent)))
  const formHapus = baris1().querySelector('form')
  const tombolHapus = formHapus?.querySelector('button[type="submit"]')
  const hapusMatiTanpaAlasan = tombolHapus?.disabled === true && /Hapus permanen/.test(tombolHapus?.textContent ?? '')
  await ketik(formHapus.querySelector('input'), 'Akun ganda karena salah input')
  await act(async () => {
    formHapus.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
  })
  await tunggu()
  hasil.hapusAkun =
    hapusHanyaUntukDicabut &&
    hapusMatiTanpaAlasan &&
    !AKUN_LOKAL.some((a) => a.id === 11) &&
    !baris1() &&
    /sudah dihapus dari basis data/.test(el.querySelector('[role="status"]')?.textContent ?? '')
  // Ubah data (30 Nov 2026): isian dosen tanpa kolom alasan, simpan mati tanpa perubahan, dan hanya yang diubah yang tersimpan.
  const tombolDi = (li, teks) => [...(li?.querySelectorAll('button') ?? [])].find((b) => b.textContent.trim() === teks)
  const isianDi = (li, label) =>
    [...(li?.querySelectorAll('form label') ?? [])].find((x) => x.querySelector('.label')?.textContent.startsWith(label))?.querySelector('input')
  const simpanDi = (li) => tombolDi(li, 'Simpan perubahan')
  const kirimDi = async (li) => {
    await act(async () => {
      li.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
    })
    await tunggu()
  }
  const barisDosen2 = () => barisAkun().find((li) => li.textContent.includes('NIP ') && !li.textContent.includes(d1.nip))
  await klik(tombolDi(barisDosen2(), 'Ubah data'))
  const dosenLengkap =
    isianDi(barisDosen2(), 'Nama lengkap')?.value === d2.nama &&
    isianDi(barisDosen2(), 'NIP')?.value === d2.nip &&
    isianDi(barisDosen2(), 'Email')?.value === d2.email &&
    Boolean(isianDi(barisDosen2(), 'Jabatan')) &&
    !isianDi(barisDosen2(), 'NIM') &&
    !isianDi(barisDosen2(), 'Alasan') &&
    !/alasan/i.test(barisDosen2().querySelector('form').textContent)
  const simpanMatiAwal = simpanDi(barisDosen2())?.disabled === true
  await ketik(isianDi(barisDosen2(), 'Jabatan'), 'Dosen MK')
  const simpanHidup = simpanDi(barisDosen2())?.disabled === false
  await ketik(isianDi(barisDosen2(), 'NIP'), '')
  const simpanMatiKosong = simpanDi(barisDosen2())?.disabled === true
  await ketik(isianDi(barisDosen2(), 'NIP'), '99887766')
  await kirimDi(barisDosen2())
  const akunD2 = AKUN_LOKAL.find((a) => a.id === 12)
  hasil.ubahDataDosen =
    dosenLengkap &&
    simpanMatiAwal &&
    simpanHidup &&
    simpanMatiKosong &&
    akunD2.nip === '99887766' &&
    akunD2.jabatan === 'Dosen MK' &&
    akunD2.email === d2.email &&
    /NIP 99887766/.test(barisDosen2()?.textContent ?? '') &&
    !barisDosen2()?.querySelector('form') &&
    /Data .+ sudah diubah/.test(el.querySelector('[role="status"]')?.textContent ?? '')
  await klik(tombolDi(barisDosen2(), 'Ubah data'))
  await ketik(isianDi(barisDosen2(), 'NIP'), d2.nip)
  await kirimDi(barisDosen2())

  await ketik(el.querySelector('input[type="search"]'), d2.nip)
  hasil.cariAkun = barisAkun().length === 1 && barisAkun()[0].textContent.includes(d2.nama)
  // Kelas yang diampu (13 Nov 2026): di panel Ubah kelas, prodi dosen langsung terpilih; memilih Kelas A lalu Tambah
  // kelas memasangnya (dan Kelas A tidak ditawarkan lagi), tombol lepas melepasnya. Menyimpannya butuh basis data.
  const barisD2 = () => barisAkun().find((li) => li.textContent.includes(d2.nama))
  await klik([...barisD2().querySelectorAll('button')].find((b) => /Ubah kelas/.test(b.textContent)))
  const formKelas = barisD2().querySelector('form')
  // Prodi dosen sudah terpilih (data-nilai); kotak kelas masih menampilkan teks "Pilih kelas".
  const kotakProdiForm = kotakPilihan(formKelas).find((b) => b.dataset.nilai === d2.prodi)
  const kotakKelasForm = kotakPilihan(formKelas).find((b) => /Pilih kelas/.test(b.textContent))
  const tombolTambahKelas = () => [...formKelas.querySelectorAll('button')].find((b) => /Tambah kelas/.test(b.textContent))
  const kelasDosenAwal =
    /Belum ada kelas terpilih/.test(formKelas.textContent) && Boolean(kotakProdiForm) && tombolTambahKelas()?.disabled === true
  await pilih(kotakKelasForm, 'A')
  await klik(tombolTambahKelas())
  const kelasTerpilih = () => [...formKelas.querySelectorAll('li')].find((li) => /Sistem Informasi Kelas A/.test(li.textContent))
  const kelasTerpasang = Boolean(kelasTerpilih()) && !(await bacaPilihan(kotakKelasForm)).some((o) => o.value === 'A')
  await klik(kelasTerpilih()?.querySelector('button'))
  hasil.pilihKelasDosen = kelasDosenAwal && kelasTerpasang && !kelasTerpilih() && /Belum ada kelas terpilih/.test(formKelas.textContent)
  await klik([...barisD2().querySelectorAll('button')].find((b) => /Ubah kelas/.test(b.textContent)))
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /^Admin/.test(b.textContent.trim())))
  await ketik(el.querySelector('input[type="search"]'), '')
  const barisSuper = barisAkun().find((li) => li.textContent.includes('super.admin@umn.ac.id'))
  hasil.superTidakBisaDicabut =
    barisAkun().length === 2 && Boolean(barisSuper) && !barisSuper.querySelector('button') && /Akun Anda/.test(barisSuper.textContent)
  // Ubah data admin: hanya email; email yang dipakai akun lain ditolak dengan pesannya.
  const barisAdminData = () => barisAkun().find((li) => li.querySelector('p')?.textContent === 'admin@umn.ac.id')
  await klik(tombolDi(barisAdminData(), 'Ubah data'))
  const adminHanyaEmail =
    Boolean(isianDi(barisAdminData(), 'Email')) &&
    !isianDi(barisAdminData(), 'Nama lengkap') &&
    !isianDi(barisAdminData(), 'Alasan') &&
    /tidak menyimpan nama/.test(barisAdminData().textContent)
  await ketik(isianDi(barisAdminData(), 'Email'), 'super.admin@umn.ac.id')
  await kirimDi(barisAdminData())
  const emailKembarDitolak =
    /sudah dipakai akun lain/.test(barisAdminData().querySelector('[role="alert"]')?.textContent ?? '') &&
    AKUN_LOKAL.find((a) => a.id === 21).email === 'admin@umn.ac.id'
  const pesanEmailBaru = /masuk dengan email baru/.test(barisAdminData().textContent)
  await klik(tombolDi(barisAdminData(), 'Batal'))
  hasil.ubahDataAdmin = adminHanyaEmail && emailKembarDitolak && pesanEmailBaru && !barisAdminData().querySelector('form')
  // Izin kelola data master: tombolnya hanya di baris admin biasa, butuh alasan, lalu lencananya muncul.
  const barisAdmin = () => barisAkun().find((li) => li.textContent.includes('admin@umn.ac.id') && !li.textContent.includes('super.admin'))
  await klik([...barisAdmin().querySelectorAll('button')].find((b) => /Beri izin lihat data master/.test(b.textContent)))
  const formIzin = barisAdmin().querySelector('form')
  const izinMatiTanpaAlasan = formIzin?.querySelector('button[type="submit"]')?.disabled === true
  await ketik(formIzin.querySelector('input'), 'Membantu menyiapkan angkatan 2027')
  await act(async () => {
    formIzin.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
  })
  await tunggu()
  hasil.beriIzinMaster =
    izinMatiTanpaAlasan &&
    AKUN_LOKAL.find((a) => a.id === 21)?.kelolaMaster === true &&
    /Izin lihat data master/.test(barisAdmin()?.textContent ?? '') &&
    /Cabut izin lihat data master/.test(barisAdmin()?.textContent ?? '') &&
    !/izin lihat data master/i.test(barisSuper.textContent)
  // Akses angkatan: tombolnya hanya di baris admin biasa. Panelnya memuat semua angkatan, centang = terlihat: angkatan
  // Semester 1–3 tercentang (bisa dinonaktifkan) dan yang sudah lewat kosong (bisa dibuka). Simpan mati sampai ada
  // perubahan dan alasan. Menyimpannya butuh basis data, jadi tidak dicoba di sini (diuji test:db).
  const tombolAngkatan = () => [...(barisAdmin()?.querySelectorAll('button') ?? [])].find((b) => /Akses angkatan/.test(b.textContent))
  const angkatanAdminAwal = /angkatan Semester 1–3 saja/.test(barisAdmin()?.textContent ?? '')
  await klik(tombolAngkatan())
  const formAngkatan = barisAdmin().querySelector('form')
  const centangAngkatan = [...(formAngkatan?.querySelectorAll('input[type="checkbox"]') ?? [])]
  const tercentangAwal = centangAngkatan.filter((c) => c.checked).length
  const simpanAngkatan = () =>
    [...(formAngkatan?.querySelectorAll('button[type="submit"]') ?? [])].find((b) => /Simpan akses angkatan/.test(b.textContent))
  const angkatanMatiAwal = simpanAngkatan()?.disabled === true
  // Kotak pertama = angkatan Semester 1–3 terbaru: menghilangkan centangnya berarti menonaktifkan.
  await klik(centangAngkatan[0])
  const angkatanMatiTanpaAlasan = simpanAngkatan()?.disabled === true
  await ketik(formAngkatan.querySelector('input:not([type="checkbox"])'), 'Admin ini tidak menangani angkatan baru')
  hasil.panelAksesAngkatan =
    angkatanAdminAwal &&
    !/Akses angkatan/.test(barisSuper.textContent) &&
    centangAngkatan.length === COHORTS.length &&
    tercentangAwal === COHORTS.filter((c) => !programSelesai(c.intake)).length &&
    /Hilangkan centang untuk menonaktifkan/.test(formAngkatan.textContent) &&
    /Centang untuk membuka/.test(formAngkatan.textContent) &&
    centangAngkatan[0].checked === false &&
    angkatanMatiAwal &&
    angkatanMatiTanpaAlasan &&
    simpanAngkatan()?.disabled === false
  await klik(tombolAngkatan())
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /Mahasiswa/.test(b.textContent)))
  const semuaMhs = barisAkun().length
  const rincianMhs = /NIM 00000100001[\s\S]*Sistem Informasi[\s\S]*Angkatan 2025/.test(
    barisAkun().find((li) => li.textContent.includes('Mahasiswa Satu'))?.textContent ?? '',
  )
  await ketik(el.querySelector('input[type="search"]'), '00000100002')
  const barisMhs = () => barisAkun().find((li) => li.textContent.includes('Mahasiswa Dua'))
  const cariMhs = barisAkun().length === 1 && Boolean(barisMhs())
  // Ubah data mahasiswa: NIM baru disertai petunjuk templat; prodi dan angkatan bisa diganti karena belum punya nilai.
  await klik(tombolDi(barisMhs(), 'Ubah data'))
  const mhsLengkap =
    isianDi(barisMhs(), 'NIM')?.value === '00000100002' &&
    !isianDi(barisMhs(), 'NIP') &&
    !isianDi(barisMhs(), 'Alasan') &&
    ['Program studi', 'Angkatan', 'Kelas'].every((x) => [...barisMhs().querySelectorAll('form .label')].some((l) => l.textContent === x)) &&
    simpanDi(barisMhs())?.disabled === true
  await ketik(isianDi(barisMhs(), 'NIM'), '00000100001')
  const petunjukNim = /berkas lama masih memuat NIM 00000100002/.test(barisMhs().textContent)
  await kirimDi(barisMhs())
  const nimKembarDitolak = /NIM 00000100001 sudah terdaftar/.test(barisMhs().querySelector('[role="alert"]')?.textContent ?? '')
  await ketik(isianDi(barisMhs(), 'NIM'), '00000100009')
  await ketik(isianDi(barisMhs(), 'Email'), 'MHS.BARU@student.umn.ac.id')
  await ketik(el.querySelector('input[type="search"]'), 'Mahasiswa Dua')
  await kirimDi(barisMhs())
  const akunMhs2 = AKUN_LOKAL.find((a) => a.id === 42)
  hasil.ubahDataMahasiswa =
    mhsLengkap &&
    petunjukNim &&
    nimKembarDitolak &&
    akunMhs2.nim === '00000100009' &&
    akunMhs2.email === 'mhs.baru@student.umn.ac.id' &&
    akunMhs2.nama === 'Mahasiswa Dua' &&
    /NIM 00000100009/.test(barisMhs()?.textContent ?? '') &&
    tombolDi(barisMhs(), 'Ubah data') === document.activeElement
  // Mahasiswa bernilai: prodi dan angkatannya hanya ditampilkan.
  const bernilai = STUDENTS.find((s) => Object.keys(s.nilai ?? {}).length > 0)
  Object.assign(akunMhs2, { nim: bernilai.nim, prodi: bernilai.program, angkatan: bernilai.angkatanLabel, angkatanId: bernilai.angkatanId })
  lepas()
  ;({ el, lepas } = await pasang('/super/akses'))
  await tunggu()
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /Mahasiswa/.test(b.textContent)))
  await klik(tombolDi(barisMhs(), 'Ubah data'))
  hasil.ubahDataBernilai =
    /sudah punya nilai, jadi prodi dan angkatannya tidak bisa diubah/.test(barisMhs().textContent) &&
    kotakPilihan(barisMhs().querySelector('form')).length === 1 &&
    isianDi(barisMhs(), 'NIM')?.value === bernilai.nim
  await klik(tombolDi(barisMhs(), 'Batal'))
  await klik([...barisMhs().querySelectorAll('button')].find((b) => /Cabut akses/.test(b.textContent)))
  const formMhs = barisMhs().querySelector('form')
  await ketik(formMhs.querySelector('input'), 'Cuti akademik satu semester')
  await act(async () => {
    formMhs.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
  })
  await tunggu()
  hasil.aksesMahasiswa =
    semuaMhs === 2 &&
    rincianMhs &&
    cariMhs &&
    AKUN_LOKAL.find((a) => a.id === 42)?.aktif === false &&
    /Akses dicabut/.test(barisMhs()?.textContent ?? '')
  lepas()
  AKUN_LOKAL.length = 0

  // Data Master (rapat 24 Okt 2026): admin tanpa izin melihat kartu minta akses baca, dan menunya tetap ada supaya
  // kartu itu bisa dicapai; admin berizin hanya melihat; super admin melihat ketiga bagian beserta tombolnya.
  const menuDataMaster = () => [...el.querySelectorAll('a')].some((a) => a.getAttribute('href') === '/admin/data-master')
  sesi(false)
  ;({ el, lepas } = await pasang('/admin/data-master'))
  hasil.dataMasterTanpaIzin =
    /Minta akses baca data master/.test(el.textContent) &&
    Boolean([...el.querySelectorAll('button')].find((b) => /Minta akses baca/.test(b.textContent))?.disabled) &&
    !/Tambah angkatan/.test(el.textContent) &&
    menuDataMaster()
  lepas()
  window.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'admin', kelolaMaster: true, email: 'admin@umn.ac.id', name: 'Admin', initials: 'A' }),
  )
  ;({ el, lepas } = await pasang('/admin/data-master'))
  const bacaSajaAwal =
    [...el.querySelectorAll('[role="tab"]')].length === 4 &&
    !/Tambah angkatan|Ubah label/.test(el.textContent) &&
    /Anda hanya bisa melihat data master/.test(el.textContent)
  // Tab Kelas (sejak 12 Nov 2026) juga hanya dilihat: kelasnya beserta jumlah anggotanya tampil, tanpa Tambah kelas,
  // tanpa Atur mahasiswa (13 Nov 2026), dan tanpa tombol Ubah.
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /^Kelas/.test(b.textContent)))
  hasil.dataMasterBacaSaja =
    bacaSajaAwal &&
    /Kelas A: \d+ mahasiswa · Kelas B: \d+ mahasiswa/.test(el.textContent) &&
    !/Tambah kelas|Atur mahasiswa/.test(el.textContent) &&
    ![...el.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Ubah')
  lepas()
  sesi(true)
  ;({ el, lepas } = await pasang('/admin/data-master'))
  const tabDataMaster = [...el.querySelectorAll('[role="tab"]')].map((b) => b.textContent)
  const adaMenuDataMaster = menuDataMaster()
  await klik([...el.querySelectorAll('button')].find((b) => /Tambah angkatan/.test(b.textContent)))
  const pratinjauAngkatan = /Akan dibuat: [0-9]{4} \(kode [0-9]{4}\)/.test(el.textContent)
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /Fakultas & Prodi/.test(b.textContent)))
  const bagianProdi = /Tambah fakultas/.test(el.textContent) && /Tambah program studi/.test(el.textContent)
  // Tab Kelas (sejak 12 Nov 2026): contoh Kelas A dan B di setiap prodi (KELAS_CONTOH di data.js) beserta jumlah
  // anggotanya, lalu formulir tambah.
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /^Kelas/.test(b.textContent)))
  const jumlahProdi = MASTER_AWAL.fakultas.flatMap((f) => f.programs).length
  const barisKelasContoh = [...el.querySelectorAll('li')].filter((li) =>
    /Kelas A: \d+ mahasiswa · Kelas B: \d+ mahasiswa/.test(li.textContent),
  ).length
  await klik([...el.querySelectorAll('button')].find((b) => /Tambah kelas/.test(b.textContent)))
  const bagianKelas = barisKelasContoh === jumlahProdi && /Nama kelas/.test(el.textContent) && /tanpa kata "Kelas"/.test(el.textContent)
  // Atur mahasiswa (13 Nov 2026): panelnya hanya memuat mahasiswa prodi itu; simpan mati sampai ada yang dicentang dan
  // alasannya cukup. Menyimpannya butuh basis data, jadi tidak dicoba di sini (diuji test:db).
  const barisSI = () => [...el.querySelectorAll('li')].find((li) => li.querySelector('p')?.textContent === 'Sistem Informasi')
  await klik([...barisSI().querySelectorAll('button')].find((b) => /Atur mahasiswa/.test(b.textContent)))
  const panelAnggota = barisSI().querySelector('form')
  const mhsSI = STUDENTS.filter((s) => s.program === 'Sistem Informasi')
  // Daftar mahasiswanya saja (ul di dalam fieldset panel): `ul input` dari formulir ikut menangkap kotak "Pilih semua",
  // karena ul baris prodi di luar formulir juga cocok sebagai leluhurnya.
  const daftarAnggota = () => panelAnggota?.querySelector('fieldset ul')
  const centangAnggota = () => [...(daftarAnggota()?.querySelectorAll('input[type="checkbox"]') ?? [])]
  const simpanAnggota = () => [...(panelAnggota?.querySelectorAll('button[type="submit"]') ?? [])].find((b) => /Simpan pembagian kelas/.test(b.textContent))
  const hanyaProdiItu = mhsSI.length > 0 && centangAnggota().length === mhsSI.length && !/Informatika/.test(daftarAnggota()?.textContent ?? 'Informatika')
  const anggotaMatiAwal = simpanAnggota()?.disabled === true
  await klik(centangAnggota()[0])
  const anggotaMatiTanpaAlasan = simpanAnggota()?.disabled === true && /1 mahasiswa dipilih/.test(panelAnggota.textContent)
  await ketik([...panelAnggota.querySelectorAll('input')].find((i) => !i.type || i.type === 'text'), 'Pembagian kelas semester ganjil')
  const anggotaHidup = simpanAnggota()?.disabled === false
  // Pilih semua yang tampil, lalu pilihan kosong lagi begitu saringannya diganti.
  await klik([...panelAnggota.querySelectorAll('label')].find((l) => /Pilih semua yang tampil/.test(l.textContent))?.querySelector('input'))
  const semuaTerpilih = new RegExp(mhsSI.length + ' mahasiswa dipilih').test(panelAnggota.textContent)
  await ketik(panelAnggota.querySelector('input[type="search"]'), mhsSI[0].nim)
  const saringMengosongkan = centangAnggota().length === 1 && /0 mahasiswa dipilih/.test(panelAnggota.textContent)
  hasil.panelAnggotaKelas = hanyaProdiItu && anggotaMatiAwal && anggotaMatiTanpaAlasan && anggotaHidup && semuaTerpilih && saringMengosongkan
  await klik([...el.querySelectorAll('[role="tab"]')].find((b) => /^Mahasiswa/.test(b.textContent)))
  hasil.dataMasterSuper =
    tabDataMaster.length === 4 &&
    adaMenuDataMaster &&
    pratinjauAngkatan &&
    bagianProdi &&
    bagianKelas &&
    Boolean(el.querySelector('input[type="search"]')) &&
    /NIM mahasiswa diubah dari Akses Pengguna/.test(el.textContent)
  // Tab Mahasiswa: formulir tambah punya pilihan Kelas yang mengikuti prodinya (Tanpa kelas, lalu kelas prodi itu).
  await klik([...el.querySelectorAll('button')].find((b) => /Tambah mahasiswa/.test(b.textContent)))
  const formMhsBaru = [...el.querySelectorAll('form')].find((f) => /Sandi awal/.test(f.textContent))
  const kotakKelasMhs = await kotakDengan(formMhsBaru, (o) => o.textContent === 'Tanpa kelas')
  const kelasAwalKosong = (await bacaPilihan(kotakKelasMhs)).length === 1
  const pilihProdiMhs = await kotakDengan(formMhsBaru, (o) => o.value === 'Sistem Informasi')
  await pilih(pilihProdiMhs, 'Sistem Informasi')
  hasil.kelasIkutProdi =
    kelasAwalKosong && (await bacaPilihan(kotakKelasMhs)).map((o) => o.textContent).join() === 'Tanpa kelas,Kelas A,Kelas B'
  lepas()

  // Pintu API yang belum dibuat (404) dikenali, supaya halaman bisa menjelaskannya.
  const lokalLama = globalThis.__SK5C_LOKAL__
  const fetchLama = globalThis.fetch
  globalThis.__SK5C_LOKAL__ = false
  globalThis.fetch = async () => new Response('<!doctype html>', { status: 404 })
  let statusGalat = null
  try {
    await muatAkses()
  } catch (e) {
    statusGalat = e.status
  } finally {
    globalThis.fetch = fetchLama
    globalThis.__SK5C_LOKAL__ = lokalLama
  }
  hasil.apiBelumAdaDikenali = statusGalat === 404

  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

// Halaman Kurikulum CPMK: bobot satu aspek diatur manual, pratinjau dampak, alasan untuk data terkunci, simpan.
export async function ujiKurikulum() {
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.setItem('sk5c.session', JSON.stringify({ role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' }))
  const hasil = {}
  const idA1 = getKomponen('A1').map((k) => k.id)
  const isianPorsi = (el) => [...el.querySelectorAll('input[aria-label^="Porsi baru"]')]
  // Admin biasa: bila nilai mahasiswa yang sudah lewat Semester 3 ikut berubah, tombolnya "Ajukan ke Super Admin".
  const tombolSimpan = (el) =>
    [...el.querySelectorAll('button[type="submit"]')].find((b) => /Simpan bobot|Ajukan ke Super Admin/.test(b.textContent))

  const { el, lepas } = await pasang('/admin/kurikulum')
  hasil.sepuluhAspek = el.querySelectorAll('main li > button[aria-pressed]').length === 10
  hasil.bawaanOtomatis = /Belum ada perubahan/.test(el.textContent) && isianPorsi(el).length === 0 && /20%/.test(el.textContent)

  await klik(el.querySelectorAll('input[name="cara-A1"]')[1])
  const isian = isianPorsi(el)
  hasil.manualDiisiPorsiBerlaku = isian.length === idA1.length && isian.every((x) => x.value === '20')

  await ketik(isian[0], '40')
  hasil.jumlahSalahDitandai = /Perlu diperbaiki/.test(el.textContent) && /sekarang 120%/.test(el.textContent) && !tombolSimpan(el)

  for (const x of isian.slice(1)) await ketik(x, '15')
  await act(async () => { await new Promise((r) => setTimeout(r, 30)) })
  hasil.dampakTampil = /Bila disimpan, nilai \d+ dari \d+ mahasiswa berubah/.test(el.textContent)
  // Data contoh punya angkatan 2024 yang terkunci (dan sudah lewat Semester 3), jadi alasan wajib.
  hasil.alasanWajib = /Alasan perubahan \(wajib\)/.test(el.textContent) && Boolean(tombolSimpan(el)?.disabled)
  hasil.ajukanUntukAdminBiasa =
    /Ajukan ke Super Admin/.test(tombolSimpan(el)?.textContent ?? '') && /dikirim ke Super Admin sebagai permintaan/.test(el.textContent)
  await ketik(el.querySelector('form input'), 'Penyesuaian bobot A.1 untuk uji')
  hasil.hidupSesudahAlasan = Boolean(tombolSimpan(el)) && !tombolSimpan(el).disabled

  await act(async () => {
    tombolSimpan(el).click()
    await new Promise((r) => setTimeout(r, 0))
  })
  hasil.tersimpan = /Bobot tersimpan/.test(el.textContent) && Math.abs(bobotKomponen('A1')[idA1[0]] - 40) < 1e-9
  hasil.kartuManual = /A\.1\.\s*Manual/.test(el.querySelector('main li > button[aria-pressed]')?.textContent ?? '')
  lepas()

  // Kurikulum dan CONFIG dikembalikan ke bawaan kode supaya uji berikutnya tidak terpengaruh.
  isiKurikulum({})
  resetTranskripCache()
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  else window.localStorage.removeItem('sk5c.session')
  return hasil
}

export async function ujiCetakTranskrip() {
  const { el, lepas } = await pasang('/mahasiswa/transkrip')

  const lembar = el.querySelector('.lembar-cetak')
  const layar = lembar?.nextElementSibling
  const kepala = lembar ? [...lembar.querySelectorAll('thead th')].map((n) => n.textContent).join('|') : ''
  const baris = lembar ? [...lembar.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent)) : []
  // Kotak Keterangan: judul lalu satu baris per predikat (contoh pengguna 17 Nov 2026).
  const kotakKeterangan = lembar
    ? [...lembar.querySelectorAll('div')].find((d) => d.firstElementChild?.textContent === 'Keterangan')
    : null
  const isiKeterangan = kotakKeterangan ? [...kotakKeterangan.querySelectorAll('p')].map((p) => p.textContent) : []
  const teks = lembar?.textContent ?? ''

  const hasil = {
    grafikAda: bagianGrafik(el).length === 2,
    // Di layar lembar tersembunyi; di kertas hanya lembar ini yang muncul.
    lembarHanyaDiKertas: Boolean(lembar && /(^| )hidden( |$)/.test(lembar.className) && lembar.className.includes('print:block')),
    layarTakTercetak: Boolean(layar && layar.className.includes('print:hidden')),
    judul: /Transkrip Sementara/.test(teks),
    kepala,
    jumlahBaris: baris.length,
    // Aspek yang belum dibuka tertulis "...", tidak pernah 0 (R2).
    belumBukanNol: baris.filter((r) => r[4] === '...' && r[5] === '...').length === 3 && baris.every((r) => r[4] !== '0'),
    // Predikat 17 Nov 2026: 79 berhuruf B+ (75–<80).
    ringkasan: /Aspek dinilai:7 \/ 10/.test(teks) && /Nilai akhir:79 \(sementara\)/.test(teks) && /Predikat:B\+/.test(teks),
    // Kotak Keterangan persis contoh pengguna 17 Nov 2026, termasuk baris "..." untuk nilai yang belum ada (R2).
    keterangan:
      isiKeterangan.join('\n') ===
      [
        'Keterangan',
        'A : Professional & Competent (85-100)',
        'A- : Emerging Professional (80-<85)',
        'B+ : Developing Professional Skills (75-<80)',
        'B : Developing Professional Skills (70-<75)',
        'B- : Basic Professional Awareness (65-<70)',
        'C+ : Basic Professional Awareness (60-<65)',
        'C : Basic Professional Awareness (55-<60)',
        'D : Belum Memenuhi (0-<55)',
        '... : Belum Dinilai / Belum Dibuka',
      ].join('\n'),
    tandaTangan: /Head of Department/.test(teks) && /Tangerang, /.test(teks),
    alamat: /Jl\. Boulevard Gading Serpong/.test(teks),
    // Hanya logo; tidak ada grafik di kertas.
    tanpaGrafik: lembar ? lembar.querySelectorAll('svg').length === 1 : false,
    ajukanTakTercetak: [...el.querySelectorAll('section')].some(
      (n) => /Ada nilai yang menurutmu keliru/.test(n.textContent) && n.closest('.print\\:hidden'),
    ),
  }

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Lapis terjemahan mesin.

   Yang diuji BUKAN mutu terjemahannya — itu urusan perambannya — melainkan
   tiga janji yang dibuat lapis ini:

     - Peramban tanpa penerjemah bawaan tidak boleh rusak, cuma diam.
     - Kamus buatan manusia tidak boleh pernah ditimpa mesin.
     - Kalimat yang kehilangan penanda {n} harus DIBUANG, bukan ditampilkan.
       Kalimat Inggris yang kehilangan angkanya lebih buruk daripada kalimat
       Indonesia yang utuh.
   -------------------------------------------------------------------------- */
export async function ujiOtomatis() {
  const { terjemah } = await import('../src/lib/bahasa')
  const { mintaTerjemahan, hasilOtomatis } = await import('../src/lib/terjemahOtomatis')

  const hasil = {}

  /* 1. Tanpa antarmuka penerjemah, tidak boleh ada yang meledak. */
  const asing = 'Kalimat yang sengaja tidak ada di kamus mana pun'
  hasil.diamTanpaApi = terjemah('en', asing) === asing

  /* 2. Penerjemah tiruan: membalik kalimat menjadi huruf besar, dan sengaja
     MEMBUANG penanda supaya penjaganya ikut teruji. */
  const dipanggil = []
  globalThis.Translator = {
    availability: async () => 'available',
    create: async () => ({
      translate: async (teks) => {
        dipanggil.push(teks)
        return teks.toUpperCase().replace(/\{\w+\}/g, '')
      },
    }),
  }

  const tanpaPenanda = 'Kalimat uji tanpa penanda apa pun'
  mintaTerjemahan(tanpaPenanda)
  const berpenanda = 'Kalimat uji dengan {n} penanda'
  mintaTerjemahan(berpenanda)
  await act(async () => {
    await new Promise((r) => setTimeout(r, 60))
  })

  hasil.mesinDipanggil = dipanggil.length === 2
  hasil.hasilMasuk = hasilOtomatis(tanpaPenanda) === tanpaPenanda.toUpperCase()
  hasil.dipakaiTerjemah = terjemah('en', tanpaPenanda) === tanpaPenanda.toUpperCase()
  /* Penanda hilang -> hasilnya dibuang, kalimatnya tetap Indonesia. */
  hasil.penandaHilangDibuang = hasilOtomatis(berpenanda) === undefined
  hasil.jatuhKeIndonesia = terjemah('en', berpenanda, { n: 3 }) === 'Kalimat uji dengan 3 penanda'

  /* 3. Kamus manusia tetap menang walau mesinnya hidup. */
  hasil.kamusMenang = terjemah('en', 'Nilai akhir') === 'Final score'

  delete globalThis.Translator
  return hasil
}

/* --------------------------------------------------------------------------
   Pemilih bahasa dan layanan bantuan di ketiga panel.

   Dua keputusan yang dijaga di sini, dan keduanya mudah sekali hilang saat
   kerangka panel disentuh lagi nanti:

   - Pemilih bahasa ada di SEMUA panel. Kalau hanya dipasang di satu kerangka,
     dua panel lain akan terkunci di Indonesia tanpa ada yang menyadarinya.
   - Tombol bantuan ada di panel mahasiswa dan dosen, TIDAK di panel
     Kemahasiswaan. Merekalah yang menjawab pertanyaan itu, jadi tombol yang
     menautkan mereka ke diri sendiri tidak menuju ke mana pun.
   -------------------------------------------------------------------------- */
/**
 * Halaman masuk: kata sandi tampil selama mata ditunjuk tetikus atau ditahan jari, lalu tersembunyi lagi.
 * Klik tetikus (detail 1) tidak menyalakannya; klik tanpa tetikus (Enter/Spasi, detail 0) menyalakan dan
 * mematikannya. jsdom belum punya PointerEvent, jadi dipakai MouseEvent yang ditempeli pointerType.
 */
export async function ujiMataSandi() {
  const lama = window.localStorage.getItem('sk5c.session')
  window.localStorage.removeItem('sk5c.session')
  const { el, lepas } = await pasang('/masuk')
  const sandi = el.querySelector('#password')
  const mata = el.querySelector('button[aria-controls="password"]')
  const penunjuk = async (jenis, pointerType) => {
    await act(async () => {
      const ev = new window.MouseEvent(jenis, { bubbles: true, cancelable: true, relatedTarget: null })
      ev.pointerId = 1
      ev.pointerType = pointerType
      mata.dispatchEvent(ev)
    })
  }
  const hasil = {
    adaMata:
      Boolean(mata) &&
      !/Tampilkan|Sembunyikan/.test(mata.textContent) &&
      ['Lihat kata sandi', 'Show password'].includes(mata.getAttribute('aria-label')) &&
      Boolean(mata.querySelector('svg')),
  }
  await penunjuk('pointerover', 'mouse')
  const tampilDitunjuk = sandi.type === 'text'
  await penunjuk('pointerout', 'mouse')
  hasil.tunjukTetikus = tampilDitunjuk && sandi.type === 'password'

  await penunjuk('pointerdown', 'touch')
  const tampilDitahan = sandi.type === 'text'
  await penunjuk('pointerup', 'touch')
  hasil.tahanSentuh = tampilDitahan && sandi.type === 'password'

  await klik(mata, 1)
  const klikTetikusDiabaikan = sandi.type === 'password'
  await klik(mata, 0)
  const nyala = sandi.type === 'text' && mata.getAttribute('aria-pressed') === 'true'
  await klik(mata, 0)
  hasil.papanKetik = klikTetikusDiabaikan && nyala && sandi.type === 'password' && mata.getAttribute('aria-pressed') === 'false'

  lepas()
  if (lama) window.localStorage.setItem('sk5c.session', lama)
  return hasil
}

/**
 * Bahasa bawaan: halaman masuk Inggris selama pengguna belum pernah memilih, panel tetap Indonesia.
 * Hanya pilihan dari pemilih yang disimpan (kunci 'sk5c.bahasa.pilihan'); kunci lama 'sk5c.bahasa'
 * ikut menyimpan bawaan yang tidak pernah dipilih, jadi harus dibuang dan tidak boleh dipakai.
 */
export async function ujiBahasaMasuk() {
  const PILIHAN = 'sk5c.bahasa.pilihan'
  const sesi = window.localStorage.getItem('sk5c.session')
  const hasil = {}
  const tombol = (el, kode) =>
    [...el.querySelectorAll('[role="group"][aria-label] button')].find((b) => b.textContent.trim() === kode)
  const masuk = async () => {
    window.localStorage.removeItem('sk5c.session')
    return pasang('/masuk')
  }

  window.localStorage.removeItem(PILIHAN)
  window.localStorage.setItem('sk5c.bahasa', 'id')
  let h = await masuk()
  hasil.masukInggris =
    h.el.querySelector('h2')?.textContent === 'Sign in' &&
    tombol(h.el, 'EN')?.getAttribute('aria-pressed') === 'true' &&
    document.documentElement.lang === 'en'
  hasil.adaPemilih = Boolean(tombol(h.el, 'ID') && tombol(h.el, 'EN'))
  hasil.kunciLamaDibuang = window.localStorage.getItem('sk5c.bahasa') === null
  hasil.bawaanTidakDisimpan = window.localStorage.getItem(PILIHAN) === null

  await klik(tombol(h.el, 'EN'))
  hasil.enAktifTetapDisimpan = window.localStorage.getItem(PILIHAN) === 'en'
  window.localStorage.removeItem(PILIHAN)
  h.lepas()

  if (sesi) window.localStorage.setItem('sk5c.session', sesi)
  h = await pasang('/mahasiswa')
  hasil.panelIndonesia =
    tombol(h.el, 'ID')?.getAttribute('aria-pressed') === 'true' && document.documentElement.lang === 'id'
  h.lepas()

  h = await masuk()
  await klik(tombol(h.el, 'ID'))
  hasil.pilihIndonesia =
    h.el.querySelector('h2')?.textContent === 'Masuk' && window.localStorage.getItem(PILIHAN) === 'id'
  h.lepas()
  h = await masuk()
  hasil.pilihanDiingat = h.el.querySelector('h2')?.textContent === 'Masuk'
  h.lepas()

  window.localStorage.removeItem(PILIHAN)
  if (sesi) window.localStorage.setItem('sk5c.session', sesi)
  return hasil
}

export async function ujiPanelLain(rute) {
  /* Pilihan bahasa bertahan di penyimpanan. Tanpa dibersihkan, panel kedua
     sudah berbahasa Inggris sejak dibuka dan menekan EN tidak mengubah apa
     pun — uji ini akan gagal karena keadaan sisa, bukan karena ada yang rusak. */
  try {
    localStorage.removeItem('sk5c.bahasa.pilihan')
  } catch {
    /* diabaikan */
  }

  const { el, lepas } = await pasang(rute)
  const hasil = {
    adaPemilihBahasa: Boolean(el.querySelector('[role="group"][aria-label]')),
    adaTombolBantuan: Boolean(el.querySelector('button[aria-controls="panel-layanan"]')),
  }

  /* Menekan EN harus benar-benar mengganti isi halaman, bukan hanya bilahnya. */
  const en = [...el.querySelectorAll('[role="group"][aria-label] button')].find(
    (b) => b.textContent.trim() === 'EN',
  )
  const sebelum = el.textContent
  await klik(en, 0)
  hasil.isiIkutBerganti = el.textContent !== sebelum

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Layanan tambahan yang mengambang.

   Yang dijaga di sini bukan rupanya, melainkan janji-janji kecil yang mudah
   sekali hilang tanpa ketahuan: tombolnya benar-benar mengambang (bukan ikut
   tergulir), tidak ikut tercetak, tautannya menunjuk ke kontak yang benar, dan
   tautan keluar tidak membocorkan window.opener.
   -------------------------------------------------------------------------- */
export async function ujiLayanan(rute = '/mahasiswa') {
  const { el, lepas } = await pasang(rute)
  const hasil = {}

  const tombol = el.querySelector('button[aria-controls="panel-layanan"]')
  const panel = () => el.querySelector('#panel-layanan')
  const wadah = tombol?.parentElement

  hasil.adaTombol = Boolean(tombol)
  hasil.mengambang = Boolean(wadah && wadah.className.split(' ').includes('fixed'))
  hasil.takIkutTercetak = Boolean(wadah && wadah.className.includes('print:hidden'))
  /* Harus di bawah laci navigasi yang z-50, kalau tidak ia akan mengambang di
     atas lapisan gelapnya saat laci dibuka. */
  hasil.diBawahLaci = Boolean(wadah && wadah.className.split(' ').includes('z-40'))
  hasil.tertutupAwal = panel() === null
  hasil.menyebutKeadaan = tombol?.getAttribute('aria-expanded') === 'false'

  await klik(tombol)
  hasil.terbuka = panel() !== null
  hasil.keadaanIkutBerubah = tombol?.getAttribute('aria-expanded') === 'true'

  const tautan = [...(panel()?.querySelectorAll('a') ?? [])]
  hasil.tigaSaluran = tautan.length === 3
  const href = tautan.map((a) => a.getAttribute('href') ?? '')
  hasil.adaWhatsapp = href.some((h) => h.startsWith('https://wa.me/'))
  hasil.adaTelepon = href.some((h) => h.startsWith('tel:'))
  hasil.adaSurel = href.some((h) => h.startsWith('mailto:'))
  /* Nomor tel: tidak boleh memuat spasi, sebagian peramban menolaknya. */
  hasil.telSah = href.filter((h) => h.startsWith('tel:')).every((h) => !/\s/.test(h))

  const keluar = tautan.filter((a) => a.getAttribute('target') === '_blank')
  hasil.tautanKeluarAman =
    keluar.length > 0 && keluar.every((a) => (a.getAttribute('rel') ?? '').includes('noopener'))

  /* Jam layanan dihapus dari panel ini dan dari footer pada 12 Okt 2026 (commit 1d3976b); uji lamanya masih mencari
     "08.00". Yang dijaga sekarang: tiap saluran menyebut nomor, alamat surel, atau keterangannya. */
  hasil.tiapSaluranBerketerangan =
    tautan.length > 0 && tautan.every((a) => ([...a.querySelectorAll('span.block')][1]?.textContent ?? '').trim().length > 0)
  hasil.berkaca = Boolean(panel() && panel().className.split(' ').includes('kaca'))
  hasil.berurutanMasuk = [...(panel()?.querySelectorAll('.layanan-item') ?? [])].some(
    (li) => li.style.animationDelay && li.style.animationDelay !== '0ms',
  )

  /* Asisten VIBE (27 Nov 2026): pilihan pertama, berupa tombol (bukan tautan, jadi tiga saluran di atas tetap tiga).
     Uji berjalan di mode lokal tanpa server, jadi percakapannya harus menyebut bahwa ia tidak aktif, tanpa memanggil
     /api/asisten. */
  const tombolAsisten = panel()?.querySelector('li.layanan-item button')
  // Nama dan keterangannya dua span; textContent tombol menempelkan keduanya tanpa spasi.
  hasil.asistenKeterangan = tombolAsisten ? [...tombolAsisten.querySelectorAll('span.block')].map((s) => s.textContent.trim()).join(' | ') : null
  if (tombolAsisten) {
    await klik(tombolAsisten)
    const isian = el.querySelector('#tanya-asisten')
    hasil.asistenTerbuka = Boolean(isian) && panel()?.getAttribute('aria-label') === 'Asisten VIBE'
    hasil.asistenPekat = Boolean(panel()?.classList.contains('asisten-panel'))
    hasil.asistenLokalMati = Boolean(isian?.disabled) && /butuh sambungan ke server/.test(panel()?.textContent ?? '')
    hasil.asistenContoh = panel()?.querySelectorAll('[role="log"] ul button').length ?? 0
    // Tombol pertama di kepala percakapan: kembali ke pilihan bantuan.
    await klik(panel()?.querySelector('button'))
    hasil.asistenKembali = panel()?.querySelectorAll('a').length === 3 && !el.querySelector('#tanya-asisten')
  }

  /* Escape menutup, dan fokus kembali ke tombolnya. */
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  hasil.escMenutup = panel() === null

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Tur panel mahasiswa (mahasiswa/bagian/TurMahasiswa.jsx, kerangka/TurSorot.jsx).

   jsdom tidak menata letak: getClientRects() selalu kosong, jadi di uji lain tur tidak pernah mulai sendiri
   (halamanSiap() menunggu <main> tergambar). Di sini tata letaknya ditiru: kelas tampil-sembunyi Tailwind dibaca
   menurut lebar layar, dan setiap unsur yang tampil diberi kotak 200 × 48 px. Gerak dikurangi lewat
   prefers-reduced-motion supaya lubang langsung tiba. Luncuran, letak kartu, dan rupanya diperiksa di peramban.
   -------------------------------------------------------------------------- */
const LAYAR_TAILWIND = [['sm', 640], ['md', 768], ['lg', 1024], ['xl', 1280]]
const TAMPILAN_TAILWIND = ['block', 'inline-block', 'inline', 'flex', 'inline-flex', 'grid', 'inline-grid', 'table', 'contents']

/** Memasang tiruan tata letak selebar `lebar` px; mengembalikan fungsi pemulihnya. */
function tiruTataLetak(lebar) {
  const proto = window.Element.prototype
  const asli = {
    rects: proto.getClientRects,
    kotak: proto.getBoundingClientRect,
    lebar: Object.getOwnPropertyDescriptor(window, 'innerWidth'),
    media: window.matchMedia,
  }
  const tampakSendiri = (n) => {
    if (n.hasAttribute('hidden')) return false
    const k = n.classList
    let tampak = !k.contains('hidden')
    for (const [awalan, mulai] of LAYAR_TAILWIND) {
      if (lebar < mulai) break
      if (k.contains(awalan + ':hidden')) tampak = false
      else if (TAMPILAN_TAILWIND.some((d) => k.contains(awalan + ':' + d))) tampak = true
    }
    return tampak
  }
  const tampak = (el) => {
    // Mulai 1024px kedua tombol menu di bilah atas disembunyikan CSS (index.css) selama menu samping tampil.
    if (lebar >= 1024 && el.closest('.kepala-merek button')) return false
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) if (!tampakSendiri(n)) return false
    return true
  }
  proto.getBoundingClientRect = function () {
    const r = tampak(this) ? { left: 24, top: 80, width: 200, height: 48 } : { left: 0, top: 0, width: 0, height: 0 }
    return { ...r, x: r.left, y: r.top, right: r.left + r.width, bottom: r.top + r.height }
  }
  proto.getClientRects = function () {
    return tampak(this) ? [this.getBoundingClientRect()] : []
  }
  Object.defineProperty(window, 'innerWidth', { value: lebar, configurable: true, writable: true })
  window.matchMedia = (q) => ({ ...asli.media(q), matches: q.includes('prefers-reduced-motion: reduce') })
  return () => {
    proto.getClientRects = asli.rects
    proto.getBoundingClientRect = asli.kotak
    if (asli.lebar) Object.defineProperty(window, 'innerWidth', asli.lebar)
    else delete window.innerWidth
    window.matchMedia = asli.media
  }
}

/* Pembantu uji tur, dipakai ujiTurMahasiswa dan ujiTurDosen. */
const tungguTur = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)) })
const tombolBerteks = (akar, pola) => [...(akar?.querySelectorAll('button') ?? [])].find((b) => pola.test(b.textContent))
const catatanTur = () => {
  try {
    return JSON.parse(localStorage.getItem('sk5c.tur') ?? 'null')
  } catch {
    return 'rusak'
  }
}
const lupakanTur = () => {
  try {
    localStorage.removeItem('sk5c.tur')
  } catch {
    /* diabaikan */
  }
}
/* Menekan → sampai langkah terakhir; tiap langkah dicatat judul, nomor, tombol Kembali, dan tombol utamanya. */
const jelajahiTur = async (kartu) => {
  const daftar = []
  for (let i = 0; i < 20 && kartu(); i++) {
    const k = kartu()
    const [, n, dari] = k.textContent.match(/Langkah (\d+) dari (\d+)/) ?? []
    daftar.push({
      judul: k.querySelector('h2')?.textContent ?? null,
      n: Number(n),
      dari: Number(dari),
      kembali: Boolean(tombolBerteks(k, /Kembali/)),
      utama: k.querySelector('.btn-primary')?.textContent ?? '',
      butir: k.querySelectorAll('li').length,
      tampil: k.dataset.tampil,
    })
    if (/Mulai menjelajah/.test(daftar[daftar.length - 1].utama)) break
    await tekan(document.activeElement ?? document.body, 'ArrowRight')
    await tungguTur(120)
  }
  return daftar
}

export async function ujiTurMahasiswa() {
  const hasil = {}
  const tunggu = tungguTur
  const tercatat = catatanTur
  const lupakan = lupakanTur
  const jelajahi = jelajahiTur

  /* ------------------------- layar lebar, menu samping tampil ------------------------- */
  lupakan()
  let pulihkan = tiruTataLetak(1280)
  try {
    let { el, lepas } = await pasang('/mahasiswa')
    const tur = () => el.querySelector('.tur-sorot')
    const kartu = () => tur()?.querySelector('[role="dialog"]') ?? null
    const judul = () => kartu()?.querySelector('h2')?.textContent ?? null

    hasil.tidakLangsung = !tur()
    await tunggu(900)
    const k = kartu()
    hasil.munculSendiri = Boolean(k)
    hasil.sambutan = judul()
    hasil.dialogModal =
      k?.getAttribute('aria-modal') === 'true' &&
      document.getElementById(k.getAttribute('aria-labelledby') ?? '')?.textContent === judul() &&
      Boolean(document.getElementById(k.getAttribute('aria-describedby') ?? '')?.textContent)
    hasil.takTercetak = Boolean(tur()?.className.split(' ').includes('print:hidden'))
    await tunggu(120)
    hasil.kartuTampil = k?.dataset.tampil === 'ya'
    hasil.fokusDiMulai = Boolean(k) && document.activeElement === tombolBerteks(k, /Mulai tur/)
    hasil.adaLewati = Boolean(tombolBerteks(k, /Lewati tur/))
    hasil.adaLonceng = Boolean(el.querySelector('[data-tur="lonceng"]'))

    await klik(tombolBerteks(kartu(), /Mulai tur/))
    await tunggu(120)
    const pertama = judul()
    await tekan(document.activeElement ?? document.body, 'ArrowRight')
    await tunggu(120)
    const kedua = judul()
    await tekan(document.activeElement ?? document.body, 'ArrowLeft')
    await tunggu(120)
    hasil.panahKiriKembali = Boolean(pertama) && kedua !== pertama && judul() === pertama

    hasil.urutan = await jelajahi(kartu)
    await klik(tombolBerteks(kartu(), /Mulai menjelajah/))
    await tunggu(60)
    hasil.selesaiMenutup = !tur()
    hasil.tercatatSelesai = tercatat()

    lepas()
    ;({ el, lepas } = await pasang('/mahasiswa'))
    await tunggu(900)
    hasil.sekaliSaja = !tur()

    // Diulang dari tombol bantuan: panel bantuan menutup, tur langsung mulai karena sudah di Beranda.
    await klik(el.querySelector('button[aria-controls="panel-layanan"]'))
    const tombolTur = tombolBerteks(el.querySelector('#panel-layanan'), /Tur panel/)
    hasil.adaTombolTur = Boolean(tombolTur)
    await klik(tombolTur)
    await tunggu(120)
    hasil.ulangDariBantuan = judul()
    hasil.panelBantuanTertutup = !el.querySelector('#panel-layanan')
    await tekan(document.activeElement ?? document.body, 'Escape')
    await tunggu(60)
    hasil.escMenutup = !tur()

    // Diulang dari menu akun: butir Tur panel berikon tanda tanya menutup menunya dan memulai tur dari sambutan.
    const tombolAkun = el.querySelector('button[aria-label="Menu akun"]')
    await klik(tombolAkun)
    const turAkun = tombolBerteks(tombolAkun.parentElement, /Tur panel/)
    hasil.adaTurDiMenuAkun = Boolean(turAkun)
    await klik(turAkun)
    await tunggu(120)
    hasil.ulangDariMenuAkun = judul()
    hasil.menuAkunTertutup = !tombolBerteks(tombolAkun.parentElement, /Keluar/)
    await tekan(document.activeElement ?? document.body, 'Escape')
    await tunggu(300)
    hasil.fokusKembaliKeMenuAkun = !tur() && document.activeElement === tombolAkun
    lepas()

    // Dari halaman lain: Beranda dibuka dulu, tur tidak mulai di halaman itu.
    ;({ el, lepas } = await pasang('/mahasiswa/transkrip'))
    await klik(el.querySelector('button[aria-controls="panel-layanan"]'))
    await klik(tombolBerteks(el.querySelector('#panel-layanan'), /Tur panel/))
    await tunggu(500)
    hasil.ulangPindahKeBeranda = rekamNavigasi.some((n) => n.cara === 'push' && n.ke === '/mahasiswa')
    hasil.takMulaiDiHalamanLain = !tur()
    lepas()
  } finally {
    pulihkan()
  }

  /* ------------------------------ HP: menu lewat tombol garis tiga ------------------------------ */
  lupakan()
  pulihkan = tiruTataLetak(390)
  try {
    const { el, lepas } = await pasang('/mahasiswa')
    const kartu = () => el.querySelector('.tur-sorot [role="dialog"]')
    await tunggu(900)
    hasil.hpMuncul = Boolean(kartu())
    await klik(tombolBerteks(kartu(), /Mulai tur/))
    await tunggu(120)
    hasil.hpUrutan = await jelajahi(kartu)
    await tekan(document.activeElement ?? document.body, 'Escape')
    await tunggu(60)
    hasil.hpEscMenutup = !kartu()
    hasil.hpTercatatLewati = tercatat()
    lepas()
  } finally {
    pulihkan()
    lupakan()
  }
  return hasil
}

/* Tur panel dosen (dosen/bagian/TurDosen.jsx): mesin dan pemicunya sama dengan tur mahasiswa, jadi yang diuji di sini
   langkah-langkah dosen, kunci akunnya (NIP), dan kedua jalan untuk mengulangnya. Dijalankan dengan sesi dosen. */
export async function ujiTurDosen() {
  const hasil = {}
  const tur = () => document.querySelector('.tur-sorot')
  const kartu = () => tur()?.querySelector('[role="dialog"]') ?? null
  const judul = () => kartu()?.querySelector('h2')?.textContent ?? null

  /* ------------------------- layar lebar, menu samping tampil ------------------------- */
  lupakanTur()
  let pulihkan = tiruTataLetak(1280)
  try {
    let { el, lepas } = await pasang('/dosen')
    hasil.tidakLangsung = !tur()
    await tungguTur(900)
    hasil.munculSendiri = Boolean(kartu())
    hasil.sambutan = judul()
    hasil.adaNilaiMahasiswa = Boolean(el.querySelector('[data-tur="nilai-mahasiswa"]'))
    await klik(tombolBerteks(kartu(), /Mulai tur/))
    await tungguTur(120)
    hasil.urutan = await jelajahiTur(kartu)
    await klik(tombolBerteks(kartu(), /Mulai menjelajah/))
    await tungguTur(60)
    hasil.selesaiMenutup = !tur()
    hasil.tercatatSelesai = catatanTur()
    lepas()

    ;({ el, lepas } = await pasang('/dosen'))
    await tungguTur(900)
    hasil.sekaliSaja = !tur()

    // Diulang dari menu akun.
    const tombolAkun = el.querySelector('button[aria-label="Menu akun"]')
    await klik(tombolAkun)
    const turAkun = tombolBerteks(tombolAkun.parentElement, /Tur panel/)
    hasil.adaTurDiMenuAkun = Boolean(turAkun)
    await klik(turAkun)
    await tungguTur(120)
    hasil.ulangDariMenuAkun = judul()
    await tekan(document.activeElement ?? document.body, 'Escape')
    await tungguTur(300)
    hasil.escMenutup = !tur()
    hasil.fokusKembaliKeMenuAkun = document.activeElement === tombolAkun

    // Diulang dari tombol bantuan.
    await klik(el.querySelector('button[aria-controls="panel-layanan"]'))
    const tombolTur = tombolBerteks(el.querySelector('#panel-layanan'), /Tur panel/)
    hasil.adaTombolTur = Boolean(tombolTur)
    await klik(tombolTur)
    await tungguTur(120)
    hasil.ulangDariBantuan = judul()
    hasil.panelBantuanTertutup = !el.querySelector('#panel-layanan')
    await tekan(document.activeElement ?? document.body, 'Escape')
    await tungguTur(60)
    lepas()

    // Dari Unggah Nilai: Beranda dibuka dulu, tur tidak mulai di halaman itu.
    rekamNavigasi.length = 0
    ;({ el, lepas } = await pasang('/dosen/nilai'))
    await klik(el.querySelector('button[aria-controls="panel-layanan"]'))
    await klik(tombolBerteks(el.querySelector('#panel-layanan'), /Tur panel/))
    await tungguTur(500)
    hasil.ulangPindahKeBeranda = rekamNavigasi.some((n) => n.cara === 'push' && n.ke === '/dosen')
    hasil.takMulaiDiHalamanLain = !tur()
    lepas()
  } finally {
    pulihkan()
  }

  /* ------------------------------ HP: menu lewat tombol garis tiga ------------------------------ */
  lupakanTur()
  pulihkan = tiruTataLetak(390)
  try {
    const { lepas } = await pasang('/dosen')
    await tungguTur(900)
    hasil.hpMuncul = Boolean(kartu())
    await klik(tombolBerteks(kartu(), /Mulai tur/))
    await tungguTur(120)
    hasil.hpUrutan = await jelajahiTur(kartu)
    await tekan(document.activeElement ?? document.body, 'Escape')
    await tungguTur(60)
    hasil.hpEscMenutup = !kartu()
    hasil.hpTercatatLewati = catatanTur()
    lepas()
  } finally {
    pulihkan()
    lupakanTur()
  }
  return hasil
}

/* --------------------------------------------------------------------------
   Menyeret lensa pemilih bahasa (GlassSegmented dari @zakisheriff/liquid-glass).

   Yang diuji di sini perilakunya, bukan rupanya: lensa boleh ditahan lalu
   diseret, seretan yang tidak sampai separuh jalan kembali ke tempat semula,
   seretan tidak boleh terhitung dua kali oleh klik yang menyusul, dan yang
   ditambahkan TombolBahasa di atas pustaka (aria-pressed, nama bahasa,
   "bahasa yang sama tetap diingat") tetap ada. Rupa kacanya diperiksa di peramban.
   -------------------------------------------------------------------------- */
export async function ujiSeretBahasa() {
  try {
    localStorage.removeItem('sk5c.bahasa.pilihan')
  } catch {
    /* diabaikan */
  }

  const { el, lepas } = await pasang('/mahasiswa')
  const hasil = {}

  const grup = el.querySelector('[role="group"][aria-label]')
  const lintasan = grup?.querySelector(':scope > .lg-track')
  const lensa = lintasan?.querySelector(':scope > .lg-track__lens')
  const tombol = () => [...lintasan.querySelectorAll(':scope > [data-lg-item]')]
  const inggris = () => /Final score/.test(el.textContent)

  /* jsdom tidak menata letak, jadi semua ukurannya nol. Lintasannya dipalsukan berada di x = 100 selebar 74 px (dua
     segmen 37 px), supaya perhitungan "jari dilepas di segmen mana" milik pustaka benar-benar dijalankan. */
  for (const [nama, nilai] of [['clientWidth', 74], ['offsetWidth', 74], ['clientHeight', 32], ['offsetHeight', 32]]) {
    Object.defineProperty(lintasan, nama, { configurable: true, get: () => nilai })
  }
  lintasan.getBoundingClientRect = () => ({
    left: 100, right: 174, top: 0, bottom: 32, width: 74, height: 32, x: 100, y: 0,
  })
  const KIRI = 118 // di dalam segmen ID
  const KANAN = 155 // di dalam segmen EN

  /* Pustaka hanya melayani penunjuk utama, dan menyelesaikan gesturnya di window. Jeda pendek sesudahnya memberi
     giliran pada setTimeout di TombolBahasa yang mencatat "bahasa yang sama ditekan lagi". */
  const tunjukUtama = async (node, jenis, clientX) => {
    await act(async () => {
      const ev = new window.MouseEvent(jenis, { bubbles: true, cancelable: true, clientX, clientY: 16, button: 0 })
      ev.pointerId = 1
      ev.isPrimary = true
      node?.dispatchEvent(ev)
      await new Promise((r) => setTimeout(r, 5))
    })
  }
  /* Satu ketukan utuh di sebuah tombol: turun dan naik di titik yang sama. */
  const ketuk = async (i, x) => {
    await tunjukUtama(tombol()[i], 'pointerdown', x)
    await tunjukUtama(tombol()[i], 'pointerup', x)
  }

  hasil.adaLensa = Boolean(lensa)
  hasil.lensaKaca = Boolean(lensa && lensa.classList.contains('lg-glass'))
  hasil.mulaiDiKiri = tombol()[0]?.getAttribute('aria-pressed') === 'true' && tombol()[1]?.getAttribute('aria-pressed') === 'false'
  hasil.tanpaPeranTab = !grup.querySelector('[role="tablist"], [role="tab"], [aria-selected]')
  hasil.namaBahasa = tombol()[0]?.getAttribute('aria-label') === 'Bahasa Indonesia' && tombol()[1]?.getAttribute('aria-label') === 'English'

  /* ---- 1. KETUKAN BIASA, lalu klik susulan dari peramban. ---- */
  await ketuk(1, KANAN)
  hasil.klikBiasaMengganti = inggris() && tombol()[1].getAttribute('aria-pressed') === 'true'
  await klik(tombol()[1], 1)
  hasil.klikSusulanDiabaikan = inggris()

  /* ---- 2. Ketukan biasa kembali ke segmen kiri. ---- */
  await ketuk(0, KIRI)
  hasil.klikBiasaBisaKembali = !inggris()

  /* ---- 3. Bahasa yang sedang tampil ditekan lagi: pustaka tidak melapor, tetapi pilihannya tetap dicatat. ---- */
  localStorage.removeItem('sk5c.bahasa.pilihan')
  await ketuk(0, KIRI)
  hasil.tekanSamaDiingat = localStorage.getItem('sk5c.bahasa.pilihan') === 'id' && !inggris()

  /* ---- 4. PAPAN KETIK. Klik ber-detail 0 datang dari Enter atau Spasi; panah kiri dan kanan memindahkan pilihan. ---- */
  await klik(tombol()[1], 0)
  hasil.papanKetikJalan = inggris()
  await act(async () => {
    tombol()[1].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
  })
  hasil.panahJalan = !inggris() && tombol()[0].getAttribute('aria-pressed') === 'true'

  /* ---- 5. SERET penuh ke kanan lalu lepas. ---- */
  await tunjukUtama(tombol()[0], 'pointerdown', KIRI)
  hasil.lensaTerangkat = lintasan.hasAttribute('data-lifted')
  await tunjukUtama(tombol()[0], 'pointermove', KIRI + 40)
  hasil.belumBergantiSaatDiseret = !inggris()
  await tunjukUtama(tombol()[0], 'pointerup', KIRI + 40)
  hasil.seretMengganti = inggris()

  /* ---- 6. Klik susulan sesudah seretan (detail 1, dari peramban) tidak boleh membalikkannya. ---- */
  await klik(tombol()[0], 1)
  hasil.seretTakDibalikKlik = inggris()

  /* ---- 7. Seret pendek dari EN: belum melewati separuh, tetap di EN. ---- */
  await tunjukUtama(tombol()[1], 'pointerdown', KANAN)
  await tunjukUtama(tombol()[1], 'pointermove', KANAN - 10)
  await tunjukUtama(tombol()[1], 'pointerup', KANAN - 10)
  hasil.seretPendekKembali = inggris()

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Pemilih bahasa.

   Yang diuji bukan isi kamusnya, melainkan MEKANISMENYA: bahwa halaman benar
   benar berganti bahasa saat tombolnya ditekan, bahwa pilihannya tersimpan,
   dan bahwa render pertama panel selalu Indonesia — sebab render pertama di peramban
   harus sama persis dengan HTML dari server, kalau tidak React menolak
   hidrasinya.
   -------------------------------------------------------------------------- */
export async function ujiBahasa() {
  try {
    localStorage.removeItem('sk5c.bahasa.pilihan')
  } catch {
    /* diabaikan */
  }

  const { el, lepas } = await pasang('/mahasiswa')
  const hasil = {}

  const tombol = (kode) =>
    [...el.querySelectorAll('[role="group"][aria-label] button')].find(
      (b) => b.textContent.trim() === kode,
    )

  const teks = () => el.textContent

  hasil.adaPemilih = Boolean(tombol('ID') && tombol('EN'))
  hasil.mulaiIndonesia = tombol('ID')?.getAttribute('aria-pressed') === 'true'
  hasil.isiIndonesia = /Nilai akhir/.test(teks()) && !/Final score/.test(teks())

  await klik(tombol('EN'))
  hasil.inggrisAktif = tombol('EN')?.getAttribute('aria-pressed') === 'true'
  hasil.isiInggris = /Final score/.test(teks()) && /Aspects graded/.test(teks())
  hasil.judulIkutBerganti = /Assessment aspects/.test(teks())
  hasil.menuIkutBerganti = /Road Map/.test(teks())
  hasil.tersimpan = (() => {
    try {
      return localStorage.getItem('sk5c.bahasa.pilihan') === 'en'
    } catch {
      return false
    }
  })()
  hasil.langDiperbarui = document.documentElement.lang === 'en'

  /* Penanda {dalamKurung} harus terisi, bukan tampil mentah. */
  hasil.penandaTerisi = !/\{(?:n|total|final|keadaan|periode)\}/.test(teks())

  await klik(tombol('ID'))
  hasil.kembaliIndonesia = /Nilai akhir/.test(teks()) && !/Final score/.test(teks())

  lepas()
  return hasil
}

/* --------------------------------------------------------------------------
   Unggahan nilai dosen (rapat 24 Okt 2026).

   Yang dijaga: rekap dibaca dengan benar (kolom dikenali dari kode tugas, NIM
   yang kehilangan nol depannya di Excel tetap cocok), berkas yang salah ditolak
   SEBELUM ada yang tersimpan, nilai yang disimpan langsung masuk transkrip
   sebagai satu unggahan yang bisa dibatalkan, dan unggahan ulang tanpa
   perubahan tidak menulis apa pun. Diperiksa terhadap data mahasiswa yang
   sebenarnya, bukan tulisan di layar. Hak aksesnya diuji npm run test:db.
   -------------------------------------------------------------------------- */
const nilaiDi = (nim, k) => getStudentByNim(nim)?.nilai?.[k.aspekId]?.komponen?.[k.id]?.nilai ?? null
const bukanFinal = (k) => (s) => s.penguncian?.[k.aspekId]?.status !== 'final'

export async function ujiAlurDosen() {
  const { rollbackBatch, unggahNilaiDosen, unggahanDosen } = await import('../src/lib/store')
  const { bacaRekap, isiTemplat, ringkasKelas, sebabPersetujuan } = await import('../src/lib/unggahDosen')
  const { EN } = await import('../src/lib/teks')

  const d = DOSEN[0]
  const komponen = komponenDosen(d)
  const kelas = mahasiswaKelas(d)
  const opsi = { mahasiswa: kelas, komponenKelas: komponen }
  const [k1, k2] = komponen
  const hasil = {
    kelasTersaring:
      kelas.length > 0 && kelas.length < STUDENTS.length && kelas.every((s) => s.program === d.prodi && s.semesterAktif >= d.semester),
    adaDuaTugas: komponen.length >= 2,
  }

  /* 0. Kelas yang diampu (13 Nov 2026): dengan kelas terpilih, kelasnya hanya anggota kelas itu, juga dari prodi lain;
     mahasiswa prodinya yang belum dimasukkan ke kelas itu tidak ikut. Kelas mahasiswa contoh dikembalikan sesudahnya. */
  {
    const [anggota, bukanAnggota] = STUDENTS.filter((s) => s.program === d.prodi)
    const lain = STUDENTS.find((s) => s.program !== d.prodi)
    const kelasLama = [anggota, bukanAnggota, lain].map((s) => [s, s.kelas])
    anggota.kelas = 'A'
    bukanAnggota.kelas = null
    lain.kelas = 'A'
    const dKelas = {
      ...d,
      angkatan: [...new Set([anggota.angkatanId, bukanAnggota.angkatanId, lain.angkatanId])],
      kelas: [{ prodi: d.prodi, nama: 'A' }, { prodi: lain.program, nama: 'A' }],
    }
    const pilihan = mahasiswaKelas(dKelas).map((s) => s.nim)
    hasil.kelasPilihan = pilihan.includes(anggota.nim) && pilihan.includes(lain.nim) && !pilihan.includes(bukanAnggota.nim)
    for (const [s, k] of kelasLama) s.kelas = k
  }

  /* 1. Templat yang diunggah kembali apa adanya tidak mengubah apa pun. */
  const { judul, isi } = isiTemplat(opsi)
  const utuh = bacaRekap([judul, ...isi], opsi)
  hasil.templatDikenali = utuh.kolom.length === komponen.length && utuh.kolom.every((c) => c.cara === 'kode')
  hasil.templatTanpaPerubahan = !utuh.galat.length && utuh.perubahan.length === 0 && utuh.sama > 0

  /* 2. Rekap dosen sendiri: kolom No diabaikan, NIM berupa angka, nama tugas lengkap, koma desimal. */
  const [a, b] = kelas.filter((s) => bukanFinal(k1)(s) && bukanFinal(k2)(s))
  const lamaA = nilaiDi(a.nim, k1)
  const lamaB = nilaiDi(b.nim, k2)
  const baruA = lamaA === 91 ? 92 : 91
  const baruB = lamaB === 77.5 ? 78.5 : 77.5
  const baris = [
    ['No', 'NIM', 'Nama Mahasiswa', k1.id + ' · ' + k1.label, k2.id],
    [1, Number(a.nim), a.name, baruA, null],
    [2, b.nim, b.name, '', String(baruB).replace('.', ',')],
  ]
  const rekap = bacaRekap(baris, opsi)
  hasil.rekapTerbaca = !rekap.galat.length && rekap.perubahan.length === 2 && rekap.mahasiswa === 2
  hasil.nimTanpaNolCocok = rekap.perubahan.some((p) => p.nim === a.nim && p.komponen.id === k1.id && p.baru === baruA)
  hasil.komaDesimal = rekap.perubahan.some((p) => p.nim === b.nim && p.komponen.id === k2.id && p.baru === baruB)
  hasil.belumTersimpanSaatDibaca = nilaiDi(a.nim, k1) === lamaA && nilaiDi(b.nim, k2) === lamaB

  /* 3. Disimpan: langsung masuk transkrip sebagai satu unggahan. */
  const entri = rekap.perubahan.map((p) => ({ nim: p.nim, komponenId: p.komponen.id, nilai: p.baru }))
  const sebelum = unggahanDosen().length
  const simpan = await unggahNilaiDosen({ dosen: d, entri })
  hasil.langsungTersimpan = nilaiDi(a.nim, k1) === baruA && nilaiDi(b.nim, k2) === baruB
  const riwayat = unggahanDosen()
  hasil.tercatatSebagaiUnggahan =
    riwayat.length === sebelum + 1 && riwayat[0].id === simpan.id && riwayat[0].jumlah === 2 && riwayat[0].status === 'tersimpan'

  /* 4. Berkas yang sama diunggah lagi: tidak ada yang berubah, tidak ada unggahan baru. */
  const ulang = bacaRekap(baris, opsi)
  hasil.unggahUlangTanpaPerubahan = !ulang.galat.length && ulang.perubahan.length === 0 && ulang.sama === 2
  const lagi = await unggahNilaiDosen({ dosen: d, entri })
  hasil.simpanUlangTidakMenulis = lagi.id === null && unggahanDosen().length === sebelum + 1

  /* 5. Berkas yang salah ditolak seluruhnya, dengan pesan yang ada di kamus. */
  const tolak = (isiBaris, judulBaris = ['NIM', 'Nama', k1.id], o = opsi) => bacaRekap([judulBaris, ...isiBaris], o)
  const kasus = {
    tolakNimAsing: tolak([['999999999', 'X', 80]]),
    tolakDiLuarRentang: tolak([[a.nim, a.name, 120]]),
    tolakBukanAngka: tolak([[a.nim, a.name, 'delapan puluh']]),
    tolakNimGanda: tolak([[a.nim, a.name, 80], [a.nim, a.name, 81]]),
    tolakKolomAsing: tolak([[a.nim, 80]], ['NIM', 'Tugas Rahasia']),
    tolakTanpaKolomNim: tolak([[a.name, 80]], ['Nama', k1.id]),
    tolakKolomGanda: tolak([[a.nim, 80, 81]], ['NIM', k1.id, k1.id + ' · ' + k1.label]),
    // Tempelan yang bergeser (temuan 25 Oktober): angka di kolom tanpa judul, dari sel judul yang kosong (xlsx)
    // atau baris judul yang lebih pendek (csv).
    tolakAngkaTanpaJudul: tolak([[a.nim, a.name, 80, 90, 70]], ['NIM', 'Nama', k1.id, null, '']),
    tolakAngkaLewatJudul: tolak([[a.nim, a.name, 80, 90]]),
  }
  // Selama ada galat, layar mengunci tombol simpan (diuji ujiLayarUnggah) dan server memeriksa ulang.
  for (const [nama, r] of Object.entries(kasus)) hasil[nama] = r.galat.length >= 1
  hasil.pesanGalatDiKamus = Object.values(kasus).every((r) => r.galat.every((g) => Boolean(EN[g.teks])))
  hasil.kolomTanpaJudulDisebut =
    kasus.tolakAngkaTanpaJudul.galat.some((g) => g.isi?.kolom === 'D, E') &&
    kasus.tolakAngkaLewatJudul.galat.some((g) => g.isi?.kolom === 'D')
  hasil.teksTanpaJudulDibiarkan = !tolak([[a.nim, a.name, 80, 'sudah dicek']]).galat.length

  /* 5a. Aspek yang belum dibuka disebut sekali per baris, bukan sekali untuk tiap tugasnya. */
  const aspek3 = getAspekList().find((x) => x.semester === 3 && getKomponen(x.id).filter((k) => k.sumber === d.sumber).length >= 2)
  const muda = STUDENTS.find((s) => s.program === d.prodi && s.semesterAktif < 3)
  if (aspek3 && muda) {
    const [t1, t2] = getKomponen(aspek3.id).filter((k) => k.sumber === d.sumber)
    const belum = bacaRekap([['NIM', t1.id, t2.id], [muda.nim, 80, 81]], {
      mahasiswa: [muda],
      komponenKelas: komponenDosen({ ...d, semester: 3 }),
    })
    hasil.aspekBelumDibukaSekali = belum.galat.length === 1 && /baru dibuka/.test(belum.galat[0].teks)
  }

  /* 5b. Aspek final, angkatan yang disahkan, dan program yang selesai tidak ditolak (keputusan pengguna 25 Oktober):
     nilainya diajukan ke Super Admin. */
  const finalA = { ...a, penguncian: { ...a.penguncian, [k1.aspekId]: { status: 'final' } } }
  const diajukan = tolak([[a.nim, a.name, baruA === 50 ? 51 : 50]], undefined, { mahasiswa: [finalA], komponenKelas: komponen })
  hasil.aspekFinalDiajukan = !diajukan.galat.length && diajukan.perluPersetujuan === 1 && diajukan.perubahan[0]?.persetujuan === 'final'
  hasil.sebabPersetujuan =
    sebabPersetujuan({ statusAngkatan: 'terkunci' }, k1.aspekId) === 'disahkan' &&
    sebabPersetujuan(finalA, k1.aspekId) === 'final' &&
    sebabPersetujuan(a, k1.aspekId) === null

  /* 5c. Angkatan yang diampu dipilih Super Admin: kelasnya angkatan itu saja, termasuk 2024 yang sudah disahkan.
     Unggahan campuran: angkatan berjalan langsung tersimpan, yang disahkan diajukan dengan alasan wajib. */
  const dCampur = { ...d, angkatan: [a.angkatanId, '2024'].sort() }
  const kelasCampur = mahasiswaKelas(dCampur)
  const disahkan = kelasCampur.find((s) => s.angkatanId === '2024' && bukanFinal(k1)(s))
  hasil.kelasDiampu =
    Boolean(disahkan) &&
    kelasCampur.every((s) => s.program === d.prodi && dCampur.angkatan.includes(s.angkatanId)) &&
    kelasCampur.some((s) => s.angkatanId === a.angkatanId)
  if (disahkan) {
    const lamaDisahkan = nilaiDi(disahkan.nim, k1)
    const baruDisahkan = lamaDisahkan === 64 ? 65 : 64
    const lamaA2 = nilaiDi(a.nim, k1)
    const baruA2 = lamaA2 === 63 ? 62 : 63
    const campur = bacaRekap(
      [['NIM', 'Nama', k1.id], [a.nim, a.name, baruA2], [disahkan.nim, disahkan.name, baruDisahkan]],
      { mahasiswa: kelasCampur, komponenKelas: komponen },
    )
    const entriCampur = campur.perubahan.map((p) => ({ nim: p.nim, komponenId: p.komponen.id, nilai: p.baru }))
    hasil.pratinjauCampur = !campur.galat.length && campur.perubahan.length === 2 && campur.perluPersetujuan === 1
    try {
      await unggahNilaiDosen({ dosen: dCampur, entri: entriCampur, alasan: 'pendek' })
      hasil.perbaikanTanpaAlasanDitahan = false
    } catch {
      hasil.perbaikanTanpaAlasanDitahan = nilaiDi(a.nim, k1) === lamaA2 && nilaiDi(disahkan.nim, k1) === lamaDisahkan
    }
    const sebelumPermintaan = PERMINTAAN.length
    const hasilCampur = await unggahNilaiDosen({ dosen: dCampur, entri: entriCampur, alasan: 'Nilai tugas dikoreksi sesudah banding.' })
    const diajukanLokal = PERMINTAAN.find((p) => p.id === hasilCampur.permintaan?.id)
    hasil.campuran =
      hasilCampur.jumlah === 1 &&
      nilaiDi(a.nim, k1) === baruA2 &&
      nilaiDi(disahkan.nim, k1) === lamaDisahkan &&
      PERMINTAAN.length === sebelumPermintaan + 1 &&
      diajukanLokal?.aksi === 'PERBAIKAN_NILAI_DOSEN' &&
      diajukanLokal.status === 'menunggu' &&
      diajukanLokal.ringkasan.baris.some((x) => x.includes(disahkan.nim) && x.includes('→ ' + baruDisahkan))
    // Permintaan lokal tidak ikut dibersihkan pakaiDataContoh(); dilepas di sini supaya uji lain tidak menghitungnya.
    PERMINTAAN.splice(PERMINTAAN.indexOf(diajukanLokal), 1)
    await rollbackBatch(hasilCampur.id)
  }

  /* 6. Rekap berskala 0-10 diperingatkan, tidak ditolak. */
  const skala = tolak([[a.nim, a.name, 8.5], [b.nim, b.name, 9]])
  hasil.peringatkanSkala10 = !skala.galat.length && skala.peringatan.length === 1 && Boolean(EN[skala.peringatan[0].teks])

  /* 7. Ringkasan Beranda dosen dihitung dari nilai yang tersimpan. */
  const ringkas = ringkasKelas(opsi)
  hasil.ringkasanKelas =
    ringkas.total === kelas.length * komponen.length &&
    ringkas.terisi === ringkas.perTugas.reduce((n, x) => n + x.terisi, 0) &&
    ringkas.perMahasiswa.find((m) => m.mahasiswa.nim === a.nim)?.isi.find((x) => x.komponen.id === k1.id)?.nilai === baruA

  /* 8. Super Admin membatalkan unggahannya: nilai kembali, riwayat dosen menandainya. */
  await rollbackBatch(simpan.id)
  hasil.dibatalkanKembali = nilaiDi(a.nim, k1) === lamaA && nilaiDi(b.nim, k2) === lamaB
  hasil.riwayatMenandaiBatal = unggahanDosen().find((u) => u.id === simpan.id)?.status === 'dibatalkan'

  pakaiDataContoh()
  return hasil
}

/* Layar Unggah Nilai: berkas CSV dipilih lewat kotak berkas, galatnya tampil dan tombol simpan terkunci, pratinjau
   berkas yang benar tidak menyimpan apa pun sampai tombolnya ditekan. */
export async function ujiLayarUnggah() {
  /* Uji pemilih bahasa sebelumnya meninggalkan pilihan EN; tulisan yang dicari di sini berbahasa Indonesia. */
  try {
    localStorage.removeItem('sk5c.bahasa.pilihan')
  } catch {
    /* diabaikan */
  }
  const d = DOSEN[0]
  const [k1] = komponenDosen(d)
  const s = mahasiswaKelas(d).find(bukanFinal(k1))
  const lama = nilaiDi(s.nim, k1)
  const baru = lama === 66 ? 67 : 66

  const { el, lepas } = await pasang('/dosen/nilai')
  const masukan = el.querySelector('input[type="file"]')
  const hasil = { menerimaXlsxDanCsv: /\.xlsx/.test(masukan?.accept ?? '') && /\.csv/.test(masukan?.accept ?? '') }
  const tombolSimpan = () => [...el.querySelectorAll('button')].find((b) => /^Simpan \d+ nilai$/.test(b.textContent.trim()))
  const pilih = async (nama, isi) => {
    Object.defineProperty(masukan, 'files', { value: [new window.File([isi], nama, { type: 'text/csv' })], configurable: true })
    await act(async () => {
      masukan.dispatchEvent(new window.Event('change', { bubbles: true }))
    })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30))
    })
  }

  await pilih('salah.csv', 'NIM,Nama,' + k1.id + '\n999999999,X,80\n')
  hasil.galatTampil = /Belum bisa disimpan/.test(el.textContent) && /tidak terdaftar di kelas Anda/.test(el.textContent)
  hasil.simpanTerkunciSaatGalat = tombolSimpan()?.disabled === true

  await pilih('xls-lama.xls', 'bukan excel')
  hasil.xlsLamaDitolak = /Excel lama/.test(el.textContent)

  await pilih('benar.csv', 'NIM,Nama,' + k1.id + '\n' + s.nim + ',"' + s.name + '",' + baru + '\n')
  hasil.pratinjauTampil = /Periksa sebelum menyimpan/.test(el.textContent) && tombolSimpan()?.textContent.trim() === 'Simpan 1 nilai'
  hasil.belumTersimpanSebelumKlik = nilaiDi(s.nim, k1) === lama

  await klik(tombolSimpan())
  await act(async () => {
    await new Promise((r) => setTimeout(r, 30))
  })
  hasil.tersimpanSetelahKlik = nilaiDi(s.nim, k1) === baru
  hasil.pesanBerhasil = /1 nilai tersimpan dan sudah tampil di transkrip mahasiswa/.test(el.textContent)
  hasil.pratinjauDitutup = !/Periksa sebelum menyimpan/.test(el.textContent)
  hasil.riwayatBertambah = !/Belum ada unggahan/.test(el.textContent)
  lepas()

  /* Kelas kosong (temuan 25 Oktober): halaman menjelaskan sebabnya dan tidak menawarkan templat berisi 0 mahasiswa
     maupun kotak unggah. Kelas otomatis yang kosong, lalu angkatan pilihan yang belum berisi mahasiswa. */
  const sesiAsli = window.localStorage.getItem('sk5c.session')
  const layarKosong = async (ubah) => {
    window.localStorage.setItem('sk5c.session', JSON.stringify({ ...JSON.parse(sesiAsli), ...ubah }))
    const h = await pasang('/dosen/nilai')
    const teks = h.el.textContent
    const tanpaUnggah =
      !h.el.querySelector('input[type="file"]') && ![...h.el.querySelectorAll('button')].some((b) => /Unduh templat/.test(b.textContent))
    h.lepas()
    return { teks, tanpaUnggah }
  }
  const otomatis = await layarKosong({ prodi: 'Prodi Tanpa Mahasiswa' })
  hasil.kelasKosongOtomatis =
    /Belum ada mahasiswa di kelas Anda/.test(otomatis.teks) && /minta Super Admin memilihnya/.test(otomatis.teks) && otomatis.tanpaUnggah
  const pilihan = await layarKosong({ angkatan: ['1999'] })
  hasil.kelasKosongPilihan =
    /Belum ada mahasiswa di kelas Anda/.test(pilihan.teks) && /Angkatan yang Anda ampu \(1999\)/.test(pilihan.teks) && pilihan.tanpaUnggah
  window.localStorage.setItem('sk5c.session', sesiAsli)

  pakaiDataContoh()
  return hasil
}

/* Log Aktivitas (admin/LogAktivitas.jsx): rincian satu tindakan dibaca sebagai tabel sebelum/sesudah dengan nama isiannya, bukan
   JSON mentah, dan ringkasan barisnya menyebut apa yang berubah beserta alasannya. Rincian dipasang langsung dengan
   isi rincian seperti tulisan server, karena tanpa basis data tab aktivitas memang kosong. */
export async function ujiRincianLog() {
  const hasil = {}
  const pasangRincian = async (props) => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const root = createRoot(el)
    await act(async () => {
      root.render(
        <Penyedia>
          <Rincian {...props} />
        </Penyedia>,
      )
    })
    await act(async () => { await new Promise((r) => setTimeout(r, 30)) })
    return {
      el,
      teks: el.textContent,
      lepas: () => {
        root.unmount()
        el.remove()
      },
    }
  }

  // Nama data master di rincian ikut bahasa aktif; nama orang dan alasan apa adanya.
  const bahasaLama = window.localStorage.getItem('sk5c.bahasa.pilihan')
  window.localStorage.setItem('sk5c.bahasa.pilihan', 'en')
  let r = await pasangRincian({
    aksi: 'UBAH_PRODI',
    rincian: { sebelum: { nama: 'Sistem Informasi', fakultas: 'Bisnis' }, sesudah: { nama: 'Informatika', fakultas: 'Seni & Desain', namaEn: 'Informatics Studies' }, alasan: 'Penyesuaian nama resmi.' },
  })
  hasil.namaMasterInggris =
    /Information Systems/.test(r.teks) && /Informatics/.test(r.teks) && /Business/.test(r.teks) && /Art & Design/.test(r.teks) &&
    /Informatics Studies/.test(r.teks) && /Name \(English\)/.test(r.teks) && /Penyesuaian nama resmi\./.test(r.teks) && !/Sistem Informasi|Seni & Desain/.test(r.teks)
  r.lepas()
  r = await pasangRincian({
    aksi: 'TAMBAH_AKUN',
    rincian: { nama: 'Sistem Informasi', prodi: 'Sistem Informasi', angkatan: '2025 Genap' },
  })
  hasil.namaOrangApaAdanya = /NameSistem Informasi/.test(r.teks) && /Information Systems/.test(r.teks) && /2025 Even/.test(r.teks)
  r.lepas()
  if (bahasaLama) window.localStorage.setItem('sk5c.bahasa.pilihan', bahasaLama)
  else window.localStorage.removeItem('sk5c.bahasa.pilihan')

  r = await pasangRincian({
    aksi: 'UBAH_ANGKATAN',
    rincian: { id: '2027', sebelum: { label: '2027' }, sesudah: { label: 'Angkatan 2027' }, alasan: 'Menyamakan dengan SK rektor.' },
  })
  hasil.tabelPerubahan =
    /Perubahan/.test(r.teks) &&
    /Isian/.test(r.teks) &&
    /Sebelum/.test(r.teks) &&
    /Sesudah/.test(r.teks) &&
    /Label/.test(r.teks) &&
    /Angkatan 2027/.test(r.teks) &&
    /AlasanMenyamakan dengan SK rektor\./.test(r.teks) &&
    !/[{}"]/.test(r.teks)
  r.lepas()

  r = await pasangRincian({
    aksi: 'UBAH_AKSES',
    rincian: { email: 'uji@student.umn.ac.id', peran: 'mahasiswa', sebelum: true, sesudah: false, alasan: 'Cuti akademik satu semester' },
  })
  hasil.aksesTerbaca = /Aktif/.test(r.teks) && /Dicabut/.test(r.teks) && !/true|false/.test(r.teks) && /PeranMahasiswa/.test(r.teks)
  r.lepas()

  const k = getKomponen(getAspekList()[0].id)[0]
  r = await pasangRincian({
    aksi: 'SIMPAN_NILAI',
    rincian: {
      sumber: 'MK',
      semester: 1,
      angkatan: '2025',
      cara: 'manual',
      jumlahNilai: 1,
      jumlahMahasiswa: 1,
      contoh: [{ nim: '00000100001', nama: 'Mahasiswa Satu', komponen: k.id, nilaiLama: null, nilaiBaru: 88 }],
    },
  })
  hasil.contohNilai =
    /MK Humaniora/.test(r.teks) &&
    /input manual/.test(r.teks) &&
    r.el.querySelectorAll('table').length === 1 &&
    r.teks.includes(k.label + ' (' + k.id + ')') &&
    /Mahasiswa Satu/.test(r.teks) &&
    /88/.test(r.teks)
  r.lepas()

  // t tiruan: kalimat apa adanya dengan isiannya, seperti useTeks() berbahasa Indonesia.
  const t = (s, isi) => Object.entries(isi ?? {}).reduce((a, [kunci, v]) => a.replaceAll('{' + kunci + '}', String(v)), s)
  const rk = ringkasan(
    { aksi: 'UBAH_ANGKATAN', rincian: { sebelum: { label: 'A' }, sesudah: { label: 'B' }, alasan: 'Menyamakan dengan SK rektor.' } },
    t,
  )
  hasil.ringkasanBaris = rk[0] === 'Label: A → B' && rk.includes('Alasan: Menyamakan dengan SK rektor.')
  const rkNilai = ringkasan({ aksi: 'SIMPAN_NILAI', rincian: { jumlahNilai: 3, sumber: 'PDP', semester: 2, cara: 'import' } }, t)
  hasil.ringkasanNilai = rkNilai[0] === '3 nilai · PDP · Semester 2 · import berkas'
  return hasil
}

/**
 * Sakelar wewenang di Peran & Wewenang (src/lib/wewenang.js). Mode lokal tidak bisa menyimpannya (butuh basis data),
 * jadi keadaan tertutup dipasang langsung lewat pasangWewenang, persis yang dilakukan isiMaster dan muatDariServer
 * dengan jawaban server. Selama ditutup: matriks menulis "Ditutup sementara" dengan tombol Buka lagi, jumlah tindakan di
 * kartu perannya turun, dan tombolnya hilang dari panel peran itu. Sesudah dibuka lagi semuanya kembali.
 */
export async function ujiSakelarWewenang() {
  const lama = window.localStorage.getItem('sk5c.session')
  const sesi = (isi) => window.localStorage.setItem('sk5c.session', JSON.stringify(isi))
  const SUPER = { role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }
  const ADMIN = { role: 'admin', email: 'a@umn.ac.id', name: 'Y', initials: 'KH' }
  const MAHASISWA = { role: 'student', email: 'x@student.umn.ac.id', name: 'X', initials: 'X', studentId: 'DEMO-LAYAK' }
  const DOSEN = sesiLogin('simon.petrus@lecturer.umn.ac.id')
  const tombol = (akar, pola) => [...(akar?.querySelectorAll('button') ?? [])].filter((b) => pola.test(b.textContent.trim()))
  const jumlahBoleh = (el) => [...el.textContent.matchAll(/Boleh (\d+) dari \d+ tindakan/g)].map((m) => Number(m[1]))
  const lihat = async (akun, rute) => {
    sesi(akun)
    return pasang(rute)
  }
  const hasil = {}

  try {
    // 1. Bawaan terbuka. Formulirnya muncul di bawah tabel; mode lokal menolak menyimpan dengan pesannya.
    let h = await lihat(MAHASISWA, '/mahasiswa/sertifikat')
    const adaTombolMinta = tombol(h.el, /^Minta akses cetak/).length > 0
    h.lepas()
    h = await lihat(SUPER, '/super/wewenang')
    const awal = jumlahBoleh(h.el)
    hasil.bawaanTerbuka = tombol(h.el, /^Tutup sementara$/).length === 4 && !/Ditutup sementara/.test(h.el.textContent)
    await klik(tombol(h.el, /^Tutup sementara$/)[0])
    const form = h.el.querySelector('form#ubah-sakelar')
    const simpan = () => tombol(form, /^Tutup sekarang$/)[0]
    hasil.formulirMuncul =
      /Tutup sementara: Mengajukan koreksi nilai/.test(form?.textContent ?? '') &&
      /tidak bisa mengirim pengajuan koreksi baru/.test(form?.textContent ?? '') &&
      simpan()?.disabled === true
    await ketik(form.querySelector('input'), 'Masa koreksi semester ini sudah berakhir')
    hasil.simpanAktifSetelahAlasan = simpan()?.disabled === false
    await act(async () => {
      form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
    })
    await act(async () => { await new Promise((r) => setTimeout(r, 30)) })
    hasil.lokalDitolakDenganPesan = /hanya tersedia saat terhubung ke basis data/.test(form.querySelector('[role="alert"]')?.textContent ?? '')
    hasil.lokalTidakMengubah = !/Ditutup sementara/.test(h.el.textContent)
    h.lepas()

    // 2. Keempatnya ditutup, seperti jawaban server.
    pasangWewenang(Object.fromEntries(SAKELAR.map((s) => [s.id, false])))
    h = await lihat(SUPER, '/super/wewenang')
    const tutup = jumlahBoleh(h.el)
    hasil.matriksDitutup =
      (h.el.textContent.match(/Ditutup sementara/g) ?? []).length === 5 &&
      tombol(h.el, /^Buka lagi$/).length === 4 &&
      /ikut tertutup bersama "Mengunggah nilai kelasnya dari Excel"/.test(h.el.textContent)
    // Mahasiswa kehilangan dua tindakan, Dosen dan Kemahasiswaan masing-masing satu; Super Admin tidak berubah.
    hasil.jumlahTurun =
      awal.length === 4 && tutup[0] === awal[0] - 2 && tutup[1] === awal[1] - 1 && tutup[2] === awal[2] - 1 && tutup[3] === awal[3]
    h.lepas()

    h = await lihat(MAHASISWA, '/mahasiswa/transkrip')
    hasil.koreksiDitutup =
      !tombol(h.el, /Ajukan koreksi nilai/).length && /Pengajuan koreksi nilai sedang ditutup Super Admin/.test(h.el.textContent)
    h.lepas()
    h = await lihat(MAHASISWA, '/mahasiswa/sertifikat')
    hasil.sertifikatDitutup =
      adaTombolMinta &&
      !tombol(h.el, /^Minta akses cetak/).length &&
      /Permintaan akses cetak sedang ditutup Super Admin/.test(h.el.textContent) &&
      !/Minta akses cetak untuk mendapatkan sertifikatmu/.test(h.el.textContent)
    h.lepas()
    h = await lihat(DOSEN, '/dosen/nilai')
    hasil.unggahDitutup =
      !h.el.querySelector('input[type="file"]') &&
      !tombol(h.el, /Unduh templat/).length &&
      /Unggah nilai sedang ditutup sementara/.test(h.el.textContent) &&
      /Riwayat unggahan/.test(h.el.textContent)
    h.lepas()
    h = await lihat(ADMIN, '/admin/log')
    hasil.logAdminDitutup =
      !h.el.querySelector('a[href="/admin/log"]') &&
      /Log Aktivitas sedang ditutup sementara/.test(h.el.textContent) &&
      !/Jenis tindakan/.test(h.el.textContent)
    h.lepas()
    h = await lihat(SUPER, '/super/log')
    hasil.logSuperTetap = /Jenis tindakan/.test(h.el.textContent) && !/sedang ditutup/.test(h.el.textContent)
    h.lepas()

    // 3. Dibuka lagi: semuanya kembali seperti bawaan.
    pasangWewenang({})
    h = await lihat(MAHASISWA, '/mahasiswa/transkrip')
    const koreksiKembali = tombol(h.el, /Ajukan koreksi nilai/).length > 0
    h.lepas()
    h = await lihat(MAHASISWA, '/mahasiswa/sertifikat')
    const sertifikatKembali = tombol(h.el, /^Minta akses cetak/).length > 0
    h.lepas()
    h = await lihat(DOSEN, '/dosen/nilai')
    const unggahKembali = Boolean(h.el.querySelector('input[type="file"]'))
    h.lepas()
    h = await lihat(ADMIN, '/admin/log')
    const logKembali = Boolean(h.el.querySelector('a[href="/admin/log"]')) && /Jenis tindakan/.test(h.el.textContent)
    h.lepas()
    h = await lihat(SUPER, '/super/wewenang')
    const matriksKembali = jumlahBoleh(h.el).join() === awal.join() && tombol(h.el, /^Tutup sementara$/).length === 4
    h.lepas()
    hasil.dibukaKembali = koreksiKembali && sertifikatKembali && unggahKembali && logKembali && matriksKembali

    // 4. Catatan lognya terbaca Dibuka → Ditutup beserta alasannya, bukan true/false.
    const t = (s, isi) => Object.entries(isi ?? {}).reduce((a, [kunci, v]) => a.replaceAll('{' + kunci + '}', String(v)), s)
    const rk = ringkasan(
      {
        aksi: 'UBAH_WEWENANG',
        rincian: { sakelar: 'AJUKAN_KOREKSI', peran: 'Mahasiswa', tindakan: 'Mengajukan koreksi nilai', sebelum: true, sesudah: false, alasan: 'Masa koreksi berakhir.' },
      },
      t,
    )
    hasil.ringkasanLog = rk[0] === 'Dibuka → Ditutup' && rk.includes('Alasan: Masa koreksi berakhir.')
  } catch (e) {
    hasil.galat = e.message
  } finally {
    pasangWewenang({})
    if (lama == null) window.localStorage.removeItem('sk5c.session')
    else window.localStorage.setItem('sk5c.session', lama)
  }
  return hasil
}

/**
 * Matriks Peran & Wewenang yang bisa diedit (pilihan 6 Nov 2026): keterangan per sel dan kebijakan tertulis. Isinya
 * dipasang langsung ke MATRIKS_SA, persis jawaban /api/data milik Super Admin; mode lokal tidak bisa menyimpan, jadi
 * formulir harus menolak dengan pesannya. Tombol ubah baru muncul sesudah "Ubah matriks", kebijakan tertulis tampil di
 * kelompok sendiri bertanda "Tidak dijaga server", dan jumlah tindakan di kartu peran tidak ikut berubah.
 */
export async function ujiMatriksWewenang() {
  const lama = window.localStorage.getItem('sk5c.session')
  const matriksLama = { ...MATRIKS_SA }
  window.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }),
  )
  const tombol = (akar, pola) => [...(akar?.querySelectorAll('button') ?? [])].filter((b) => pola.test(b.textContent.trim()))
  const jumlahBoleh = (el) => [...el.textContent.matchAll(/Boleh (\d+) dari \d+ tindakan/g)].map((m) => Number(m[1]))
  const hasil = {}

  try {
    let h = await pasang('/super/wewenang')
    const awal = jumlahBoleh(h.el)
    hasil.tanpaTombolUbahSebelumMode = !tombol(h.el, /^Tambah keterangan$/).length && tombol(h.el, /^Ubah matriks$/).length === 1
    await klik(tombol(h.el, /^Ubah matriks$/)[0])
    hasil.modeUbah =
      // 28 baris bawaan sejak baris desain sertifikat ditambah (2 Des 2026), empat kolom peran.
      tombol(h.el, /^Tambah keterangan$/).length === 28 * 4 &&
      tombol(h.el, /^Tambah tindakan$/).length === 1 &&
      tombol(h.el, /^Selesai mengubah$/).length === 1
    // Formulir keterangan sel pertama: isi sel dari server sebagai konteks.
    await klik(tombol(h.el, /^Tambah keterangan$/)[0])
    const formKet = h.el.querySelector('form#ubah-matriks')
    hasil.formulirKeterangan =
      /Keterangan: Melihat capaian mahasiswa/.test(formKet?.textContent ?? '') &&
      /Isi sel dari aturan server: Ya, hanya miliknya/.test(formKet?.textContent ?? '') &&
      Boolean(formKet?.querySelector('textarea'))
    // Formulir tambah tindakan: empat pilihan peran, tombol menunggu nama dan alasan, mode lokal menolak menyimpan.
    await klik(tombol(h.el, /^Tambah tindakan$/)[0])
    const formTambah = h.el.querySelector('form#ubah-matriks')
    const tambahkan = () => tombol(formTambah, /Tambahkan ke matriks/)[0]
    hasil.formulirTambah = kotakPilihan(formTambah).length === 4 && tambahkan()?.disabled === true
    const isian = formTambah.querySelectorAll('input:not([type="hidden"])')
    await ketik(isian[0], 'Mengisi survei kepuasan layanan')
    await ketik(isian[isian.length - 1], 'Kebijakan baru dari rapat pimpinan')
    hasil.tambahAktif = tambahkan()?.disabled === false
    await act(async () => {
      formTambah.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
    })
    await act(async () => { await new Promise((r) => setTimeout(r, 30)) })
    hasil.lokalDitolak = /hanya tersedia saat terhubung ke basis data/.test(formTambah.querySelector('[role="alert"]')?.textContent ?? '')
    h.lepas()

    // Isi dari server: satu keterangan sel bawaan, satu kebijakan aktif dengan keterangan, satu yang diarsipkan.
    MATRIKS_SA.siap = true
    MATRIKS_SA.keterangan = { 'AJUKAN_KOREKSI|Mahasiswa': 'Berlaku sampai minggu ke-14.', 'T-1|Dosen': 'Hanya dosen wali.' }
    MATRIKS_SA.tambahan = [
      { id: 'T-1', tindakan: 'Mengisi survei kepuasan layanan', izin: { Mahasiswa: 'ya', Dosen: 'syarat', Kemahasiswaan: 'tidak', 'Super Admin': 'minta' }, aktif: true },
      { id: 'T-2', tindakan: 'Kebijakan lama yang diarsipkan', izin: { Mahasiswa: 'ya', Dosen: 'ya', Kemahasiswaan: 'ya', 'Super Admin': 'ya' }, aktif: false },
    ]
    h = await pasang('/super/wewenang')
    const teks = h.el.textContent.replace(/\s+/g, ' ')
    hasil.catatanTampil = /Catatan: Berlaku sampai minggu ke-14\./.test(teks) && /Catatan: Hanya dosen wali\./.test(teks)
    hasil.kelompokKebijakan =
      /Kebijakan tertulis/.test(teks) &&
      /Mengisi survei kepuasan layanan\s*Tidak dijaga server/.test(teks) &&
      /Ya dengan syarat|Ya\s*dengan syarat/.test(teks) &&
      !/Kebijakan lama yang diarsipkan/.test(teks)
    hasil.jumlahTetap = jumlahBoleh(h.el).join() === awal.join()
    await klik(tombol(h.el, /^Ubah matriks$/)[0])
    hasil.arsipDanTombolBaris =
      /Diarsipkan \(1\)/.test(h.el.textContent) && tombol(h.el, /^Ubah$/).length === 1 && tombol(h.el, /^Arsipkan$/).length === 1 &&
      tombol(h.el, /^Ubah keterangan$/).length === 2
    h.lepas()
  } catch (e) {
    hasil.galat = e.message
  } finally {
    Object.assign(MATRIKS_SA, matriksLama)
    if (lama == null) window.localStorage.removeItem('sk5c.session')
    else window.localStorage.setItem('sk5c.session', lama)
  }
  return hasil
}

/* Beberapa mahasiswa nyata untuk menguji identitas sesi. */
export function daftarUji() {
  const pilih = (f) => STUDENTS.find(f)
  return [
    pilih((m) => m.id === 'DEMO-2'),
    pilih((m) => m.program === 'Perhotelan'),
    pilih((m) => m.program === 'Jurnalistik'),
  ].filter(Boolean)
}

/* Satu mahasiswa dari tiap angkatan — untuk cabang tampilan yang bergantung
   pada posisi semester (baru mulai, di tengah, di akhir, sudah tamat). */
export function perAngkatan() {
  const hasil = []
  for (const m of STUDENTS) {
    if (!hasil.some((x) => x.angkatanId === m.angkatanId)) hasil.push(m)
  }
  return hasil
}

/* Syarat kelayakan cetak sertifikat di Aturan Sistem. Mode lokal mengganti CONFIG di memori, jadi alurnya bisa diuji
   dari layar sampai ke aturan kelayakan; pintu server-nya diuji di db-test. */
export async function ujiSyaratSertifikat() {
  const lama = window.localStorage.getItem('sk5c.session')
  const asli = {
    AMBANG_SERTIFIKAT: CONFIG.AMBANG_SERTIFIKAT,
    SYARAT_SERTIFIKAT: { ...CONFIG.SYARAT_SERTIFIKAT },
    SYARAT_TAMBAHAN: [...CONFIG.SYARAT_TAMBAHAN],
  }
  const SUPER = { role: 'admin', superAdmin: true, email: 'super.admin@umn.ac.id', name: 'Super Admin', initials: 'SA' }
  const m = getStudent('DEMO-LAYAK')
  const hasil = {}
  let lepasHalaman = null

  try {
    window.localStorage.setItem('sk5c.session', JSON.stringify(SUPER))
    let { el, lepas } = await pasang('/super/aturan')
    lepasHalaman = lepas
    const tombol = (teks) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === teks)
    const daftar = () => [...el.querySelectorAll('ul')].find((u) => /Seluruh aspek berstatus final/.test(u.textContent))
    const nilai = () => el.querySelector('#syarat-nilai-minimum')
    const alasan = () => el.querySelector('#syarat-alasan')
    const tunggu = () => act(async () => { await new Promise((r) => setTimeout(r, 10)) })
    const isi = async (node, teks) => {
      await ketik(node, teks)
      await tunggu()
    }

    hasil.daftarAwal =
      daftar()?.querySelectorAll('li').length === 5 &&
      (daftar().textContent.match(/Wajib/g) ?? []).length === 3 &&
      (daftar().textContent.match(/Aktif/g) ?? []).length === 2 &&
      !nilai()

    await klik(tombol('Ubah syarat'))
    await tunggu()
    hasil.formMuncul =
      nilai()?.value === String(asli.AMBANG_SERTIFIKAT) &&
      document.activeElement === nilai() &&
      el.querySelector('#syarat-semester')?.checked === true &&
      el.querySelector('#syarat-pengesahan')?.checked === true
    hasil.simpanMatiTanpaUbah = tombol('Simpan syarat')?.disabled === true

    await isi(nilai(), '101')
    hasil.angkaDitolak = /harus bilangan bulat 0 sampai 100/.test(el.textContent) && tombol('Simpan syarat').disabled

    await isi(nilai(), '100')
    hasil.dampakTampil =
      /Dampak bila disimpan/.test(el.textContent) && /tidak lagi berhak/.test(el.textContent) && tombol('Simpan syarat').disabled
    await isi(alasan(), 'pendek')
    const matiAlasanPendek = tombol('Simpan syarat').disabled
    await isi(alasan(), 'Uji menaikkan nilai minimum')
    hasil.alasanWajib = matiAlasanPendek && !tombol('Simpan syarat').disabled

    await klik(tombol('Batal'))
    await tunggu()
    hasil.batalTidakMengubah =
      !nilai() && CONFIG.AMBANG_SERTIFIKAT === asli.AMBANG_SERTIFIKAT && document.activeElement === tombol('Ubah syarat')

    await klik(tombol('Ubah syarat'))
    await tunggu()
    await isi(nilai(), '100')
    await isi(alasan(), 'Uji menaikkan nilai minimum')
    await klik(tombol('Simpan syarat'))
    await tunggu()
    hasil.nilaiTersimpan =
      CONFIG.AMBANG_SERTIFIKAT === 100 &&
      !kelayakanSertifikat(m).layak &&
      /Nilai akhir minimal 100/.test(daftar().textContent) &&
      /tersimpan dan langsung berlaku/.test(el.textContent) &&
      !nilai()

    await klik(tombol('Ubah syarat'))
    await tunggu()
    await isi(nilai(), String(asli.AMBANG_SERTIFIKAT))
    await klik(el.querySelector('#syarat-semester'))
    await klik(el.querySelector('#syarat-pengesahan'))
    await tunggu()
    await isi(alasan(), 'Uji mematikan dua syarat')
    await klik(tombol('Simpan syarat'))
    await tunggu()
    hasil.duaSyaratMati =
      CONFIG.SYARAT_SERTIFIKAT.semester === false &&
      CONFIG.SYARAT_SERTIFIKAT.terkunci === false &&
      kelayakanSertifikat(m).syarat.map((s) => s.id).join() === 'final,lengkap,ambang' &&
      kelayakanSertifikat({ ...m, statusAngkatan: 'aktif' }).layak &&
      (daftar().textContent.match(/Nonaktif/g) ?? []).length === 2
    lepas()
    lepasHalaman = null

    hasil.mahasiswaTigaSyarat = (await ujiSertifikat('DEMO-LAYAK')).jumlahSyarat === 3

    // Syarat tambahan: dua syarat bawaan dinyalakan lagi supaya yang diuji hanya syarat barunya.
    updateConfig({ SYARAT_SERTIFIKAT: { ...asli.SYARAT_SERTIFIKAT } })
    window.localStorage.setItem('sk5c.session', JSON.stringify(SUPER))
    ;({ el, lepas } = await pasang('/super/aturan'))
    lepasHalaman = lepas
    const dalamLabel = (awalan, pemilih) =>
      [...el.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(awalan))?.querySelector(pemilih)
    const namaSyarat = () => dalamLabel('Nama syarat', 'input')
    const pilihNilai = async (kotak, nilai) => {
      await pilih(kotak, nilai)
      await tunggu()
    }
    const NAMA = 'Mengikuti seminar uji'
    const manual = () => CONFIG.SYARAT_TAMBAHAN.find((s) => s.nama === NAMA)

    await klik(tombol('Tambah syarat'))
    await tunggu()
    hasil.tambahMuncul = Boolean(namaSyarat()) && document.activeElement === namaSyarat() && tombol('Simpan syarat').disabled
    await isi(namaSyarat(), 'abc')
    hasil.tambahNamaPendek = /Nama syarat harus 5 sampai 120 karakter/.test(el.textContent) && tombol('Simpan syarat').disabled
    await isi(namaSyarat(), NAMA)
    await isi(alasan(), 'Uji menambah syarat manual')
    hasil.tambahDampak =
      /Dampak bila disimpan/.test(el.textContent) && /1 tidak lagi berhak|\d+ tidak lagi berhak/.test(el.textContent) && !tombol('Simpan syarat').disabled
    await klik(tombol('Simpan syarat'))
    await tunggu()
    hasil.tambahTersimpan =
      Boolean(manual()?.id) &&
      !kelayakanSertifikat(m).layak &&
      kelayakanSertifikat(m).gagal.some((g) => g.label === NAMA) &&
      daftar().querySelectorAll(':scope > li').length === 6 &&
      daftar().textContent.includes(NAMA) &&
      /Ditandai Super Admin: 0 dari/.test(daftar().textContent)

    await klik(tombol('Atur mahasiswa'))
    await tunggu()
    await ketik(el.querySelector('input[type="search"]'), m.nim)
    await tunggu()
    const barisMhs = () => [...el.querySelectorAll('form li label')].find((l) => l.textContent.includes(m.nim))
    const simpanTanda = () => tombol('Simpan tanda')
    hasil.panelTandaMuncul = Boolean(barisMhs()) && barisMhs().querySelector('input').checked === false && simpanTanda().disabled
    await klik(barisMhs().querySelector('input'))
    await tunggu()
    const panelAlasan = () => dalamLabel('Alasan', 'input')
    await isi(panelAlasan(), 'Sudah hadir di seminar')
    hasil.panelMenghitungSelisih = /Akan ditandai: 1 mahasiswa\. Tanda dibatalkan: 0 mahasiswa\./.test(el.textContent) && !simpanTanda().disabled
    await klik(simpanTanda())
    await tunggu()
    hasil.tandaMembuatLayak =
      m.syaratTerpenuhi?.includes(manual().id) &&
      kelayakanSertifikat(m).layak &&
      /Ditandai Super Admin: 1 dari/.test(daftar().textContent) &&
      /Tanda "Mengikuti seminar uji" tersimpan: 1 ditandai, 0 dibatalkan/.test(el.textContent) &&
      document.activeElement === tombol('Atur mahasiswa')
    lepas()
    lepasHalaman = null
    hasil.mahasiswaMelihatSyaratBaru = (await ujiSertifikat('DEMO-LAYAK')).jumlahSyarat === 6
    window.localStorage.setItem('sk5c.session', JSON.stringify(SUPER))
    ;({ el, lepas } = await pasang('/super/aturan'))
    lepasHalaman = lepas

    // Syarat nilai aspek: otomatis, tanpa tombol Atur mahasiswa.
    const aspekA1 = kelayakanSertifikat(m).transkrip.aspekById.A1
    await klik(tombol('Ubah syarat'))
    await tunggu()
    await klik(tombol('Tambah syarat'))
    await tunggu()
    const jenisBaru = () => kotakBerlabel(el, 'Jenis syarat').at(-1)
    await pilihNilai(jenisBaru(), 'nilai')
    await pilihNilai(kotakBerlabel(el, 'Aspek')[0], 'A1')
    await isi(dalamLabel('Nilai minimal', 'input'), String(Math.min(100, aspekA1.nilai + 1)))
    await isi(alasan(), 'Uji menambah syarat nilai aspek')
    await klik(tombol('Simpan syarat'))
    await tunggu()
    const syaratNilai = CONFIG.SYARAT_TAMBAHAN.find((s) => s.jenis === 'nilai')
    hasil.syaratNilaiBerlaku =
      syaratNilai?.aspekId === 'A1' &&
      !kelayakanSertifikat(m).layak &&
      kelayakanSertifikat(m).gagal.some((g) => g.id === 'tambahan-' + syaratNilai.id) &&
      /Nilai aspek A\.1 minimal/.test(daftar().textContent) &&
      /Diperiksa otomatis dari nilai aspek/.test(daftar().textContent)

    // Dinonaktifkan: tidak menghalangi lagi, tandanya tetap.
    await klik(tombol('Ubah syarat'))
    await tunggu()
    const aktifSyarat = () => [...el.querySelectorAll('form label')].filter((l) => l.textContent.trim() === 'Aktif').map((l) => l.querySelector('input'))
    await klik(aktifSyarat()[1])
    await tunggu()
    await isi(alasan(), 'Uji menonaktifkan syarat nilai')
    await klik(tombol('Simpan syarat'))
    await tunggu()
    hasil.nonaktifTidakMenghalangi =
      CONFIG.SYARAT_TAMBAHAN.find((s) => s.jenis === 'nilai')?.aktif === false && kelayakanSertifikat(m).layak

    // Dihapus: tanda yang ikut hilang disebut sebelum disimpan.
    await klik(tombol('Ubah syarat'))
    await tunggu()
    for (const b of [...el.querySelectorAll('form button')].filter((x) => x.textContent.trim() === 'Hapus')) await klik(b)
    await tunggu()
    hasil.hapusMenyebutTanda = /1 tanda mahasiswa pada syarat yang dihapus ikut terhapus/.test(el.textContent)
    await isi(alasan(), 'Uji menghapus semua syarat tambahan')
    await klik(tombol('Simpan syarat'))
    await tunggu()
    hasil.hapusTersimpan = CONFIG.SYARAT_TAMBAHAN.length === 0 && daftar().querySelectorAll(':scope > li').length === 5

    // Dijadwalkan mulai semester berikutnya: belum menahan siapa pun sampai periodenya tiba.
    const JADWAL = 'Seminar semester depan'
    const berikut = periodeSetelah(PERIODE_AKTIF, 1)
    const terjadwal = () => CONFIG.SYARAT_TAMBAHAN.find((s) => s.nama === JADWAL)
    const pilihMulai = () => kotakBerlabel(el, 'Mulai berlaku')[0]
    await klik(tombol('Tambah syarat'))
    await tunggu()
    await isi(namaSyarat(), JADWAL)
    hasil.mulaiBawaanSekarang = pilihMulai()?.dataset.nilai === 'sekarang'
    await pilihNilai(pilihMulai(), 'berikutnya')
    await isi(alasan(), 'Uji menjadwalkan syarat baru')
    hasil.jadwalMenyebutDampak =
      el.textContent.includes('Mulai diperiksa saat periode akademik dipindah ke ' + labelPeriode(berikut)) &&
      /Saat mulai berlaku, \d+ mahasiswa yang sekarang berhak akan tertahan/.test(el.textContent) &&
      /0 menjadi berhak, 0 tidak lagi berhak/.test(el.textContent)
    await klik(tombol('Simpan syarat'))
    await tunggu()
    hasil.jadwalTersimpan =
      Boolean(terjadwal()?.mulai) &&
      samaPeriode(terjadwal().mulai, berikut) &&
      kelayakanSertifikat(m).layak &&
      kelayakanSertifikat(m).syarat.length === 5 &&
      daftar().textContent.includes('Mulai ' + labelPeriode(berikut))
    await klik(tombol('Pindah ke ' + labelPeriode(berikut)))
    await tunggu()
    hasil.pindahMenyebutSyarat =
      el.textContent.includes('Syarat sertifikat yang mulai berlaku: ' + JADWAL) &&
      /\d+ mahasiswa yang sekarang berhak akan tertahan sampai memenuhinya/.test(el.textContent)
    await klik(tombol('Batal'))
    await tunggu()
    pasangPeriode(berikut)
    hasil.jadwalTiba = !kelayakanSertifikat(m).layak && kelayakanSertifikat(m).syarat.length === 6
    pasangPeriode(null)
    hasil.jadwalMenungguLagi = kelayakanSertifikat(m).layak && kelayakanSertifikat(m).syarat.length === 5
    lepas()
    lepasHalaman = null

    updateConfig({ SYARAT_SERTIFIKAT: null, SYARAT_TAMBAHAN: [null] })
    hasil.isianRusakTetapKetat = kelayakanSertifikat(m).syarat.length === 5
  } catch (e) {
    hasil.galat = e?.stack ?? String(e)
  } finally {
    lepasHalaman?.()
    pasangPeriode(null)
    updateConfig(asli)
    delete m.syaratTerpenuhi
    if (lama) window.localStorage.setItem('sk5c.session', lama)
    else window.localStorage.removeItem('sk5c.session')
  }
  hasil.pulih = kelayakanSertifikat(m).syarat.length === 5 && CONFIG.AMBANG_SERTIFIKAT === asli.AMBANG_SERTIFIKAT
  return hasil
}

/* Pendaftaran mahasiswa di halaman masuk (30 Nov 2026): formulirnya dibuka dari kalimat Daftar; email student yang belum
   terdaftar hanya diberi peringatan. Server ditiru; pintu aslinya diuji di db-test. */
export async function ujiDaftar() {
  const sesi = window.localStorage.getItem('sk5c.session')
  const bahasa = window.localStorage.getItem('sk5c.bahasa.pilihan')
  const fetchLama = globalThis.fetch
  const bukaLama = PENDAFTARAN.buka
  const hasil = {}
  const kiriman = []
  let lepasHalaman = null
  let tahan = null
  const DAFTAR = 'Belum memiliki akun? Daftar'
  const BELUM = 'Akun ini belum terdaftar. Silakan daftar dulu.'
  const jawab = (isi, status = 200) => new Response(JSON.stringify(isi), { status, headers: { 'content-type': 'application/json' } })
  let jawabDaftar = () => jawab({ galat: 'NIM 00000012345 sudah terdaftar.' }, 409)
  const tunggu = () => act(async () => { await new Promise((r) => setTimeout(r, 30)) })

  try {
    window.localStorage.removeItem('sk5c.session')
    window.localStorage.setItem('sk5c.bahasa.pilihan', 'id')
    PENDAFTARAN.buka = true
    globalThis.fetch = window.fetch = async (alamat, opsi) => {
      const isi = JSON.parse(opsi?.body ?? '{}')
      kiriman.push([alamat, isi])
      await tahan
      if (alamat === '/api/daftar') return jawabDaftar(isi)
      if (/@student\.umn\.ac\.id$/i.test(isi.email?.trim() ?? '')) return jawab({ galat: BELUM }, 404)
      return jawab({ galat: 'Email atau kata sandi salah.' }, 401)
    }
    let { el, lepas } = await pasang('/masuk')
    lepasHalaman = lepas
    const judul = () => el.querySelector('h2')?.textContent
    const kirim = async () => {
      await act(async () => { el.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })) })
      await tunggu()
    }
    const isian = (label) => [...el.querySelectorAll('label[for]')].find((l) => l.textContent === label)?.parentElement.querySelector('input')
    const galat = () => el.querySelector('[role="alert"]')?.textContent ?? ''
    const tombol = (teks) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === teks)

    const tulisan = () => el.querySelector('h2')?.nextElementSibling?.textContent
    hasil.tulisanMasuk = judul() === 'Masuk' && tulisan() === 'Masuk menggunakan akun kampus'

    // Kalimat Daftar: segaya dengan Lupa kata sandi?, membuka formulir kosong tanpa bertanya ke server.
    const gaya = (e) => [...(e?.classList ?? [])].filter((k) => /^(text-|font-|hover:)/.test(k)).sort().join(' ')
    const lupa = [...el.querySelectorAll('a')].find((a) => a.textContent === 'Lupa kata sandi?')
    hasil.kalimatDaftar = tombol(DAFTAR)?.type === 'button' && /text-brand-ink/.test(gaya(lupa)) && gaya(tombol(DAFTAR)) === gaya(lupa)
    hasil.tanpaInggris = !/register/i.test(el.querySelector('.kaca-masuk').textContent)
    await klik(tombol(DAFTAR))
    await tunggu()
    hasil.daftarMembuka =
      judul() === 'Daftar akun mahasiswa' &&
      tulisan() === 'Lengkapi data berikut untuk membuat akun.' &&
      isian('Alamat email')?.value === '' &&
      document.activeElement === el.querySelector('h2') &&
      kiriman.length === 0
    await klik(tombol('Kembali ke halaman masuk'))
    await tunggu()
    hasil.daftarKembali = judul() === 'Masuk' && el.querySelector('#email').value === '' && Boolean(tombol(DAFTAR))

    await ketik(el.querySelector('#email'), 'budi@umn.ac.id')
    await kirim()
    hasil.lainTetapWajibSandi = judul() === 'Masuk' && /Email dan kata sandi wajib diisi/.test(galat()) && kiriman.length === 0
    await ketik(el.querySelector('#password'), 'apa-saja-123')
    let lepaskan
    tahan = new Promise((r) => { lepaskan = r })
    await kirim()
    hasil.daftarMenunggu = tombol(DAFTAR)?.disabled === true
    tahan = null
    lepaskan()
    await tunggu()
    hasil.lainTidakDitawari = judul() === 'Masuk' && /Email atau kata sandi salah/.test(galat()) && tombol(DAFTAR)?.disabled === false

    // Email student yang belum terdaftar: peringatan di bawah kata sandi, formulirnya tidak terbuka sendiri.
    await ketik(el.querySelector('#email'), ' Budi.Baru@student.umn.ac.id ')
    await kirim()
    const bersandi = judul() === 'Masuk' && galat() === BELUM
    await ketik(el.querySelector('#password'), '')
    await kirim()
    const kartu = [...el.querySelectorAll('.kaca-masuk #password, .kaca-masuk [role="alert"], .kaca-masuk button[type="submit"]')]
    hasil.peringatan =
      bersandi &&
      judul() === 'Masuk' &&
      galat() === BELUM &&
      kartu.map((x) => x.id || x.getAttribute('role') || x.type).join() === 'password,alert,submit' &&
      el.querySelector('#email').value.trim() === 'Budi.Baru@student.umn.ac.id'

    // Dari sana kalimat Daftar membuka formulirnya: emailnya terbawa, peringatannya tidak.
    await klik(tombol(DAFTAR))
    await tunggu()
    hasil.formMuncul =
      judul() === 'Daftar akun mahasiswa' &&
      document.activeElement === el.querySelector('h2') &&
      isian('Alamat email')?.value === 'budi.baru@student.umn.ac.id' &&
      galat() === '' &&
      !/belum terdaftar/.test(el.textContent) &&
      ['Nama lengkap', 'NIM', 'Kata sandi', 'Ulangi kata sandi'].every((x) => isian(x)?.value === '') &&
      kotakPilihan(el).length === 2
    hasil.keteranganEmail =
      /Hanya bisa memakai email student, yang berakhiran @student\.umn\.ac\.id\./.test(el.textContent) &&
      document.getElementById(isian('Alamat email').getAttribute('aria-describedby'))?.textContent.includes('email student')

    // Kembali: emailnya tetap terisi.
    await klik(tombol('Kembali ke halaman masuk'))
    await tunggu()
    hasil.kembali =
      judul() === 'Masuk' &&
      el.querySelector('#email').value === 'budi.baru@student.umn.ac.id' &&
      document.activeElement === el.querySelector('#email') &&
      galat() === ''
    await klik(tombol(DAFTAR))
    await tunggu()

    const kotak = (awalan) => kotakPilihan(el).find((b) => b.ownerDocument.getElementById(b.getAttribute('aria-labelledby').split(' ')[0])?.textContent === awalan)
    const angkatanTampil = (await bacaPilihan(kotak('Angkatan'))).map((o) => o.value)
    hasil.angkatanTersaring =
      angkatanTampil.length > 0 &&
      angkatanTampil.every((id) => COHORTS.find((c) => c.id === id)?.status !== 'terkunci') &&
      COHORTS.filter((c) => c.status === 'terkunci').every((c) => !angkatanTampil.includes(c.id))
    hasil.prodiLengkap = (await bacaPilihan(kotak('Program studi'))).some((o) => o.value === 'Sistem Informasi')

    const sebelum = kiriman.length
    const pesan = []
    const coba = async () => { await kirim(); pesan.push(galat()) }
    await coba()
    await ketik(isian('Nama lengkap'), 'Budi Baru')
    await coba()
    await ketik(isian('NIM'), '12345')
    await coba()
    await ketik(isian('NIM'), '00000012345')
    await coba()
    await pilih(kotak('Angkatan'), angkatanTampil[0])
    await coba()
    await pilih(kotak('Program studi'), 'Sistem Informasi')
    await coba()
    await ketik(isian('Kata sandi'), 'sandi-budi-1')
    await ketik(isian('Ulangi kata sandi'), 'sandi-budi-2')
    await coba()
    await ketik(isian('Alamat email'), 'budi@gmail.com')
    await ketik(isian('Ulangi kata sandi'), 'sandi-budi-1')
    await coba()
    await ketik(isian('Alamat email'), 'budi.baru@student.umn.ac.id')
    const harap = [/Nama lengkap wajib/, /NIM harus 11 angka/, /NIM harus 11 angka/, /Pilih angkatan/, /Pilih program studi/, /Kata sandi minimal 8/, /tidak sama/, /hanya bisa memakai email student/]
    hasil.pesanIsian = harap.every((p, i) => p.test(pesan[i] ?? '')) && kiriman.length === sebelum
    hasil.pesanRinci = pesan.join(' | ')

    await kirim()
    const terkirim = kiriman.at(-1)
    hasil.galatServer = /NIM 00000012345 sudah terdaftar/.test(galat()) && judul() === 'Daftar akun mahasiswa' && tombol('Daftar dan masuk')?.disabled === false
    hasil.isiKiriman =
      terkirim[0] === '/api/daftar' &&
      // `bahasa` (sejak 7 Des 2026): bahasa halaman, untuk bahasa email selamat datangnya.
      JSON.stringify(Object.keys(terkirim[1]).sort()) === JSON.stringify(['angkatanId', 'bahasa', 'email', 'nama', 'nim', 'prodi', 'sandi']) &&
      terkirim[1].bahasa === 'id' &&
      terkirim[1].nim === '00000012345' &&
      terkirim[1].prodi === 'Sistem Informasi'
    await klik(el.querySelector('input[type="checkbox"]'))
    hasil.tampilkanSandi = isian('Kata sandi').type === 'text' && isian('Ulangi kata sandi').type === 'text'

    jawabDaftar = (isi) =>
      jawab({ akun: { penggunaId: 9, peran: 'student', email: isi.email, mahasiswa: { id: '9', nim: isi.nim, nama: isi.nama, prodi: isi.prodi, angkatanId: isi.angkatanId, semesterAktif: 1 } } })
    rekamNavigasi.length = 0
    await kirim()
    hasil.langsungMasuk = rekamNavigasi.some((n) => n.cara === 'replace' && n.ke === '/mahasiswa')
    lepas()
    lepasHalaman = null

    // Pendaftaran ditutup: email student tanpa kata sandi tidak dikirim ke server.
    window.localStorage.removeItem('sk5c.session')
    PENDAFTARAN.buka = false
    kiriman.length = 0
    ;({ el, lepas } = await pasang('/masuk'))
    lepasHalaman = lepas
    await ketik(el.querySelector('#email'), 'budi.baru@student.umn.ac.id')
    await kirim()
    hasil.ditutup = judul() === 'Masuk' && tulisan() === 'Masuk menggunakan akun kampus' && /Email dan kata sandi wajib diisi/.test(galat()) && kiriman.length === 0
    hasil.daftarDitutup = !tombol(DAFTAR) && !/Daftar/.test(el.querySelector('.kaca-masuk').textContent)
    lepas()
    lepasHalaman = null

    // Bahasa Inggris, bawaan halaman masuk.
    window.localStorage.setItem('sk5c.bahasa.pilihan', 'en')
    PENDAFTARAN.buka = true
    ;({ el, lepas } = await pasang('/masuk'))
    lepasHalaman = lepas
    const masukInggris = judul() === 'Sign in' && tulisan() === 'Sign in using your campus account'
    await ketik(el.querySelector('#email'), 'budi.baru@student.umn.ac.id')
    await kirim()
    const peringatanInggris = judul() === 'Sign in' && galat() === 'Account not registered. Please register first.'
    await klik(tombol('Don’t have an account? Register'))
    await tunggu()
    const daftarInggris = tulisan() === 'Fill in the details below to create an account.'
    hasil.inggris = masukInggris && peringatanInggris && daftarInggris && judul() === 'Create a student account' && /Only a student email works/.test(el.textContent) && !/Nama lengkap|Kata sandi|Angkatan|belum terdaftar/.test(el.querySelector('.kaca-masuk').textContent)
  } catch (e) {
    hasil.galat = e?.stack ?? String(e)
  } finally {
    lepasHalaman?.()
    globalThis.fetch = window.fetch = fetchLama
    PENDAFTARAN.buka = bukaLama
    if (bahasa) window.localStorage.setItem('sk5c.bahasa.pilihan', bahasa)
    else window.localStorage.removeItem('sk5c.bahasa.pilihan')
    if (sesi) window.localStorage.setItem('sk5c.session', sesi)
    else window.localStorage.removeItem('sk5c.session')
  }
  return hasil
}
