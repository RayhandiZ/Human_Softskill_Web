/* Uji sambungan basis data: setiap pintu API dijalankan sungguhan terhadap MySQL.

   Membuat satu akun mahasiswa sementara (NIM berawalan UJI) dan menghapus seluruh jejaknya di
   akhir, berhasil maupun gagal. Butuh MySQL menyala dan `npm run db:seed` sudah pernah dijalankan
   (memakai akun admin@umn.ac.id, super.admin@umn.ac.id, dan simon.petrus@lecturer.umn.ac.id dengan
   sandi umn12345).
   Bagian kurikulum menambah satu indikator dan menimpa dua pengaturan sebentar, lalu mengembalikannya;
   penanda VERSI_KURIKULUM ikut naik dan tidak diturunkan lagi. Bagian bobot mengubah bobot A.1 lewat
   pintu API lalu mengembalikannya; kolom komponen A.1 dan catatan log yang dibuatnya dipulihkan di akhir.
   Bagian penguncian, persetujuan, dan data master membuat beberapa PermintaanAdmin (tanda final, bobot, akses baca
   data master); permintaan dan catatan log-nya ikut dihapus di akhir. Bagian unggahan dosen membuat satu usulan lama
   langsung di basis data untuk diuji keputusannya; usulan itu terhapus bersama mahasiswa uji.
   Bagian periode memindahkan periode akademik satu semester maju lalu kembali; baris Konfigurasi PERIODE_AKTIF
   dikembalikan persis seperti sebelumnya (atau dihapus bila dulu belum ada) dan catatan log-nya dihapus.
   Bagian akses mencabut lalu memulihkan akses akun mahasiswa sementara, lalu membuat tiga akun sementara tanpa
   data (admin, dosen, mahasiswa) lewat /api/akses/tambah dan menghapusnya lewat /api/akses/hapus; log-nya ikut
   dihapus, begitu juga akunnya bila uji berhenti sebelum sempat menghapus.
   Bagian data master memberi lalu mencabut izin lihat data master akun admin uji (nilai kolomnya dikembalikan
   seperti semula), lalu super admin membuat satu angkatan, satu fakultas, satu prodi, dan satu mahasiswa sementara
   lewat /api/master/*; semuanya beserta catatan log-nya dihapus di akhir.
   Bagian aspek CPMK menambah aspek sementara, mengubah strukturnya, dan mengarsipkan lalu memulihkan aspek B4 lewat
   /api/kurikulum/aspek; tabel Aspek dikembalikan persis seperti sebelum bagian itu, komponen aspek sementara dan
   catatan log-nya dihapus, dan penanda VERSI_KURIKULUM dinaikkan.
   Bagian koreksi menerapkan satu nilai lewat persetujuan dua lapis, sebagai batch bercara 'koreksi' milik mahasiswa
   uji. Bagian akses cetak sertifikat mengesahkan angkatan sementara ANG_C langsung di basis data dan memberi akun
   mahasiswa lengkapnya sandi supaya bisa masuk; permintaan sertifikat (termasuk yang dicabut) dan catatan log-nya
   (keputusan, pencabutan, pembukaan cetak) terhapus bersama mahasiswa dan angkatan sementara itu.
   Bagian kelas dosen membuat akun dosen sementara (uji.kelas.dosen.*) yang mengampu ANG_A, mengajukan perbaikan nilai
   NIM2 yang lalu disetujui dan dibatalkan lagi; permintaan, log, dan akunnya dihapus di akhir.
   Bagian kelas A/B memasukkan mahasiswa uji ke Kelas A dan B Sistem Informasi yang sudah ada (kolom kelasId-nya ikut
   hilang bersama mahasiswa uji), memberi dosen uji kelas yang diampu (DosenKelas ikut terhapus bersama dosennya), dan
   membuat satu akun mahasiswa sementara (uji.kelas.mhs.*) langsung di Kelas B; semua log-nya dihapus di akhir.
   Bagian pembaruan dari super admin membuat beberapa baris log (yang berkaitan dengan admin uji dan yang tidak; semuanya
   dihapus lewat id-nya) dan mengembalikan penanda baca akun admin uji (Pengguna.notifDibacaId) persis seperti semula.
   Angkatan uji ANG_A dan ANG_C sudah lewat Semester 3, jadi dibuka untuk admin uji (tabel AdminAngkatan) begitu dibuat,
   supaya bagian lama tetap menguji alurnya. Bagian akses angkatan admin lalu menutup dan membukanya lagi lewat
   /api/akses/angkatan, menonaktifkan sebentar ANG_B dan angkatan mahasiswa uji utama (keduanya masih Semester 1–3),
   dan memeriksa penyaringannya; baris AdminAngkatan admin uji dikembalikan persis seperti semula dan catatan log
   UBAH_AKSES_ANGKATAN yang dibuatnya dihapus.
   Sakelar wewenang (Peran & Wewenang) dibuka semuanya sejak persiapan, supaya bagian lama menguji pintunya seperti
   biasa; bagian sakelar wewenang lalu menutup dan membuka lagi keempatnya lewat /api/wewenang. Baris Konfigurasi
   WEWENANG.* dikembalikan persis seperti sebelum uji, dan catatan log UBAH_WEWENANG yang dibuatnya dihapus.
   Bagian matriks wewenang mengosongkan tabel KeteranganWewenang dan TindakanWewenang, lalu memberi keterangan dan
   menambah, mengubah, mengarsipkan, dan memulihkan kebijakan tertulis lewat /api/wewenang/matriks; kedua tabel
   dikembalikan persis seperti sebelum bagian itu dan catatan log-nya dihapus.
   Bagian pendaftaran dan laporan akun membuat akun uji.daftar.* lewat /api/daftar dan melaporkan sebagian lewat
   /api/lapor-akun; akun dan log-nya (DAFTAR_AKUN, LAPOR_AKUN) dihapus di akhir. Email yang "dikirim" hanya dicetak ke
   konsol dan ditangkap uji. Satu pendaftaran berjalan dalam mode produksi dengan SMTP_HOST 127.0.0.1:9, yang memang tidak
   ada, supaya kegagalan kirimnya teruji; tidak ada email yang benar-benar terkirim. Angkatan mahasiswa uji dinonaktifkan
   sebentar untuk admin uji, lalu baris AdminAngkatan-nya dikembalikan persis seperti semula. */

import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { db } from '../src/server/db.js'
import * as masuk from '../app/api/masuk/route.js'
import * as keluar from '../app/api/keluar/route.js'
import * as sesi from '../app/api/sesi/route.js'
import * as data from '../app/api/data/route.js'
import * as nilai from '../app/api/nilai/route.js'
import * as rollback from '../app/api/nilai/rollback/route.js'
import * as penguncian from '../app/api/penguncian/route.js'
import * as koreksi from '../app/api/koreksi/route.js'
import * as keputusanKoreksi from '../app/api/koreksi/keputusan/route.js'
import * as sertifikat from '../app/api/sertifikat/route.js'
import * as keputusanSertifikat from '../app/api/sertifikat/keputusan/route.js'
import * as cabutSertifikat from '../app/api/sertifikat/cabut/route.js'
import * as cetakSertifikat from '../app/api/sertifikat/cetak/route.js'
import * as syaratSertifikat from '../app/api/sertifikat/syarat/route.js'
import * as tandaSyarat from '../app/api/sertifikat/syarat/tanda/route.js'
import * as nilaiDosen from '../app/api/nilai/dosen/route.js'
import * as keputusanUsulan from '../app/api/usulan/keputusan/route.js'
import * as profil from '../app/api/profil/route.js'
import * as angkatanPratinjau from '../app/api/angkatan/pratinjau/route.js'
import * as angkatanKunci from '../app/api/angkatan/kunci/route.js'
import * as log from '../app/api/log/route.js'
import * as angkatanRingkasan from '../app/api/angkatan/route.js'
import * as bobot from '../app/api/kurikulum/bobot/route.js'
import * as keputusanPermintaan from '../app/api/persetujuan/keputusan/route.js'
import * as batalPermintaan from '../app/api/persetujuan/batal/route.js'
import * as penilaian from '../app/api/kurikulum/penilaian/route.js'
import * as periode from '../app/api/periode/route.js'
import * as akses from '../app/api/akses/route.js'
import * as ubahAkses from '../app/api/akses/ubah/route.js'
import * as tambahAkses from '../app/api/akses/tambah/route.js'
import * as hapusAkses from '../app/api/akses/hapus/route.js'
import * as izinAkses from '../app/api/akses/izin/route.js'
import * as kelasAkses from '../app/api/akses/kelas/route.js'
import * as dataAkses from '../app/api/akses/data/route.js'
import * as daftarSendiri from '../app/api/daftar/route.js'
import * as laporAkunRoute from '../app/api/lapor-akun/route.js'
import * as angkatanAkses from '../app/api/akses/angkatan/route.js'
import * as masterAngkatan from '../app/api/master/angkatan/route.js'
import * as masterProdi from '../app/api/master/prodi/route.js'
import * as masterKelas from '../app/api/master/kelas/route.js'
import * as masterMahasiswa from '../app/api/master/mahasiswa/route.js'
import * as masterAkses from '../app/api/master/akses/route.js'
import * as aspekRoute from '../app/api/kurikulum/aspek/route.js'
import * as notifikasi from '../app/api/notifikasi/route.js'
import * as notifikasiDibaca from '../app/api/notifikasi/dibaca/route.js'
import * as wewenangRoute from '../app/api/wewenang/route.js'
import * as matriksRoute from '../app/api/wewenang/matriks/route.js'
import { AWALAN_WEWENANG, SAKELAR, sakelar } from '../src/lib/wewenang.js'
import { ambilWewenang } from '../src/server/wewenang.js'
import { idAspekBaru } from '../src/lib/aspek.js'
import { hitungTranskrip } from '../src/lib/scoring.js'
import { padananData } from '../src/lib/kamusData.js'
import {
  KOMPONEN,
  KOMPONEN_BAWAAN,
  KUNCI_VERSI_KURIKULUM,
  KURIKULUM_TERPASANG,
  getAspek,
  getAspekList,
  getIndikator,
  getKomponen,
  isiKurikulum,
} from '../src/lib/curriculum.js'
import { susunanBobot } from '../src/lib/bobot.js'
import { susunanPenilaian } from '../src/lib/penilaian.js'
import { bobotKomponen } from '../src/lib/scoring.js'
import { CONFIG } from '../src/lib/config.js'
import { susunanSyarat } from '../src/lib/syaratSertifikat.js'
import { KUNCI_PERIODE, PERIODE_AKTIF, labelPeriode, periodeSetelah, programSelesai, samaPeriode } from '../src/lib/data.js'
import { ambilKurikulum, ambilPeriode } from '../src/server/kurikulum.js'
import { ambilMaster } from '../src/server/master.js'
import { tangani } from '../src/server/api.js'
import { cookieSesi } from '../src/server/sesi.js'
import { HARI_BERLAKU, TAUTAN_MATI, buatTokenLapor } from '../src/server/laporAkun.js'

const PINTU = {
  '/api/masuk': masuk,
  '/api/keluar': keluar,
  '/api/sesi': sesi,
  '/api/data': data,
  '/api/nilai': nilai,
  '/api/nilai/rollback': rollback,
  '/api/penguncian': penguncian,
  '/api/koreksi': koreksi,
  '/api/koreksi/keputusan': keputusanKoreksi,
  '/api/sertifikat': sertifikat,
  '/api/sertifikat/keputusan': keputusanSertifikat,
  '/api/sertifikat/cabut': cabutSertifikat,
  '/api/sertifikat/cetak': cetakSertifikat,
  '/api/sertifikat/syarat': syaratSertifikat,
  '/api/sertifikat/syarat/tanda': tandaSyarat,
  '/api/nilai/dosen': nilaiDosen,
  '/api/usulan/keputusan': keputusanUsulan,
  '/api/profil': profil,
  '/api/angkatan/pratinjau': angkatanPratinjau,
  '/api/angkatan/kunci': angkatanKunci,
  '/api/log': log,
  '/api/angkatan': angkatanRingkasan,
  '/api/kurikulum/bobot': bobot,
  '/api/persetujuan/keputusan': keputusanPermintaan,
  '/api/persetujuan/batal': batalPermintaan,
  '/api/kurikulum/penilaian': penilaian,
  '/api/periode': periode,
  '/api/akses': akses,
  '/api/akses/ubah': ubahAkses,
  '/api/akses/tambah': tambahAkses,
  '/api/akses/hapus': hapusAkses,
  '/api/akses/izin': izinAkses,
  '/api/akses/kelas': kelasAkses,
  '/api/akses/data': dataAkses,
  '/api/daftar': daftarSendiri,
  '/api/lapor-akun': laporAkunRoute,
  '/api/akses/angkatan': angkatanAkses,
  '/api/master/angkatan': masterAngkatan,
  '/api/master/prodi': masterProdi,
  '/api/master/kelas': masterKelas,
  '/api/master/mahasiswa': masterMahasiswa,
  '/api/master/akses': masterAkses,
  '/api/kurikulum/aspek': aspekRoute,
  '/api/notifikasi': notifikasi,
  '/api/notifikasi/dibaca': notifikasiDibaca,
  '/api/wewenang': wewenangRoute,
  '/api/wewenang/matriks': matriksRoute,
}

/* Akun Kemahasiswaan untuk uji. Bawaannya akun dari npm run db:seed; basis data yang akunnya sudah diganti
   bisa memakai yang lain, misalnya: UJI_ADMIN_EMAIL=admin1@umn.ac.id npm run test:db (sandi tetap umn12345). */
const EMAIL_ADMIN = process.env.UJI_ADMIN_EMAIL || 'admin@umn.ac.id'

let gagal = 0
const cek = (nama, ok, rinci = '') => {
  if (!ok) gagal++
  console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || rinci === '' ? '' : '  → ' + rinci))
}
const garis = (t) => console.log('\n' + '─'.repeat(74) + '\n' + t + '\n' + '─'.repeat(74))

/** Satu "peramban" dengan cookie-nya sendiri. */
function peramban() {
  let cookie = ''
  return async (alamat, { metode = 'GET', isi } = {}) => {
    const r = await PINTU[alamat][metode](
      new Request('http://localhost' + alamat, {
        method: metode,
        headers: { cookie, 'content-type': 'application/json' },
        body: metode === 'GET' ? undefined : JSON.stringify(isi ?? {}),
      }),
    )
    const pasang = r.headers.get('set-cookie')
    if (pasang) cookie = pasang.split(';')[0].endsWith('=') ? '' : pasang.split(';')[0]
    return { status: r.status, isi: await r.json().catch(() => ({})) }
  }
}

const NIM = 'UJI' + Date.now().toString().slice(-7)
const EMAIL = 'uji.' + NIM.toLowerCase() + '@student.umn.ac.id'
let mahasiswaId = null

/* Bagian "kunci angkatan" memakai dua angkatan sementara dan satu mahasiswa sementara tambahan, supaya
   angkatan asli di basis data tidak ikut terkunci. Semuanya dihapus di bersihkan(). */
const SUF = Date.now().toString().slice(-6)
const NIM2 = NIM + 'K'
const EMAIL2 = 'uji.' + NIM2.toLowerCase() + '@student.umn.ac.id'
const ANG_A = 'UJIA' + SUF
const ANG_B = 'UJIB' + SUF
const ANG_C = 'UJIC' + SUF
const NIM3 = NIM + 'L'
const EMAIL3 = 'uji.' + NIM3.toLowerCase() + '@student.umn.ac.id'
/* Bagian "kurikulum" memakai satu indikator sementara dan menimpa dua baris Konfigurasi. */
const IND_UJI = 'UJI-IND-' + SUF
const KONFIGURASI_UJI = ['AMBANG_SERTIFIKAT', 'TOTAL_SEMESTER_PROGRAM']
/** Baris Konfigurasi sebelum disentuh uji ({ kunci: baris | null }); undefined = belum disentuh. */
let konfigurasiAsli
/* Bagian "bobot": baris komponen A.1 sebelum disentuh uji, dan id log UBAH_BOBOT yang dibuat uji. */
let komponenA1Asli
const logBobotUji = []
/* Bagian "persetujuan": id PermintaanAdmin yang dibuat uji; log-nya bertarget 'permintaan P-..' (lihat targetLog). */
const permintaanUji = []
/* Bagian "penilaian": baris komponen dan Aspek C2 sebelum disentuh uji, komponen buatan uji, dan log-nya. */
let penilaianAsli
const komponenUji = []
const logPenilaianUji = []
/* Bagian "periode": baris Konfigurasi PERIODE_AKTIF sebelum disentuh uji (null = belum ada), dan log-nya. */
let periodeAsli
const logPeriodeUji = []
/* Bagian "syarat sertifikat": baris Konfigurasi sebelum disentuh uji (null = belum ada), dan log-nya. */
const KUNCI_SYARAT = ['AMBANG_SERTIFIKAT', 'SYARAT_SERTIFIKAT', 'SYARAT_TAMBAHAN']
let syaratAsli
const logSyaratUji = []
/* Bagian "ubah data akun": empat akun sementara, log, permintaan, dan usulan buatannya; semuanya dihapus lewat id. */
const DATA_UJI = { idAkun: [], idLog: [], idPermintaan: [], idUsulan: [] }
const syaratUji = [] // id syarat tambahan buatan uji; tandanya dihapus bersama bagian ini
/* Bagian "hapus akun": tiga akun sementara tanpa data. NIM wajib angka, jadi berawalan 99999, bukan UJI. */
const HAPUS_UJI = {
  admin: { email: 'uji.hapus.admin.' + SUF + '@umn.ac.id' },
  dosen: { email: 'uji.hapus.dosen.' + SUF + '@lecturer.umn.ac.id', nip: 'UJIHAPUS' + SUF },
  mahasiswa: { email: 'uji.hapus.mhs.' + SUF + '@student.umn.ac.id', nim: '99999' + SUF },
}
/* Bagian "kelas dosen": satu akun dosen sementara yang mengampu ANG_A (angkatan selesai dan disahkan). */
const DOSEN_KELAS = { email: 'uji.kelas.dosen.' + SUF + '@lecturer.umn.ac.id', nip: 'UJIKELAS' + SUF, sandi: 'uji-kelas-' + SUF }
/* Bagian "kelas A/B": satu akun mahasiswa sementara yang langsung dimasukkan ke Kelas B saat dibuat (NIM wajib angka). */
const MHS_KELAS = { email: 'uji.kelas.mhs.' + SUF + '@student.umn.ac.id', nim: '99997' + SUF }
/* Bagian "data master": nama fakultas/prodi dan akun mahasiswa sementara (NIM wajib angka), id angkatan yang
   dibuat uji, id log yang dibuatnya, dan izin admin uji sebelum disentuh (undefined = belum disentuh). */
const FAK_UJI = 'Fakultas Uji ' + SUF
const FAK_UJI_B = FAK_UJI + ' B'
const PRODI_UJI = 'Prodi Uji ' + SUF
const PRODI_UJI_B = PRODI_UJI + ' B'
const EMAIL_DM = 'uji.master.' + SUF + '@student.umn.ac.id'
const NIM_DM = '99998' + SUF
const angkatanUji = []
const logDataMasterUji = []
let izinAdminAsli
/* Bagian "aspek CPMK": seluruh baris Aspek sebelum disentuh (undefined = belum disentuh), ID aspek sementara (komponennya
   dihapus di akhir), dan id log yang dibuat bagian itu. */
let aspekAsliUji
const aspekUji = []
const logAspekUji = []
/* Bagian "pembaruan dari super admin": penanda baca akun admin uji sebelum disentuh (undefined = belum disentuh), dan
   id baris log yang dibuat bagian itu. Sebagian bersasaran akun admin uji atau permintaan, yang juga dipakai log asli,
   jadi dihapus lewat id-nya, bukan lewat targetLog. */
let notifAdminAsli
const logNotifUji = []
/* Bagian "akses angkatan": baris AdminAngkatan akun admin uji sebelum disentuh (undefined = belum disentuh), dan id log
   terakhir sebelum bagian itu; log UBAH_AKSES_ANGKATAN akun admin uji sesudahnya dibuat uji dan dihapus di akhir. */
let aksesAngkatanAsli
let logAksesAngkatanSejak
/* Sakelar wewenang: baris Konfigurasi WEWENANG.* sebelum uji (undefined = belum disentuh), dan id log terakhir sebelum
   bagian sakelar; log UBAH_WEWENANG sesudahnya dibuat uji dan dihapus di akhir. */
let wewenangAsli
let logWewenangSejak
/* Matriks wewenang: isi kedua tabelnya sebelum bagian matriks (undefined = belum disentuh), dan id log terakhir sebelum
   bagian itu; log keterangan dan kebijakan tertulis sesudahnya dibuat uji dan dihapus di akhir. */
let matriksAsli
let logMatriksSejak
const AKSI_MATRIKS_UJI = [
  'UBAH_KETERANGAN_WEWENANG',
  'TAMBAH_TINDAKAN_WEWENANG',
  'UBAH_TINDAKAN_WEWENANG',
  'ARSIPKAN_TINDAKAN_WEWENANG',
  'PULIHKAN_TINDAKAN_WEWENANG',
]
/** Target baris LogAktivitas yang dibuat uji ini; ditambah id batch begitu diketahui. */
const targetLog = [
  'fakultas ' + FAK_UJI,
  'fakultas ' + FAK_UJI_B,
  'prodi ' + PRODI_UJI,
  'prodi ' + PRODI_UJI_B,
  'akun ' + EMAIL_DM,
  'angkatan ' + ANG_A,
  'angkatan ' + ANG_B,
  'mahasiswa ' + NIM,
  'mahasiswa ' + NIM2,
  'akun ' + EMAIL,
  ...Object.values(HAPUS_UJI).map((a) => 'akun ' + a.email),
  'akun ' + DOSEN_KELAS.email,
  'akun ' + MHS_KELAS.email,
]

async function bersihkanMahasiswa(email) {
  const p = await db.pengguna.findUnique({ where: { email }, include: { mahasiswa: true } })
  const m = p?.mahasiswa
  if (m) {
    const batch = (await db.auditLog.findMany({ where: { mahasiswaId: m.id }, select: { batchId: true } }))
      .map((a) => a.batchId)
      .filter(Boolean)
    const usulanId = (await db.usulanEntri.findMany({ where: { nim: m.nim }, select: { usulanId: true } })).map((e) => e.usulanId)
    // Setiap batch kini punya catatan Log Aktivitas (SIMPAN_NILAI, BATALKAN_BATCH, dan yang data terkunci).
    await db.logAktivitas.deleteMany({ where: { target: { in: [...new Set(batch)].map((id) => 'batch ' + id) } } })
    await db.nilai.deleteMany({ where: { mahasiswaId: m.id } })
    await db.auditLog.deleteMany({ where: { mahasiswaId: m.id } })
    await db.batch.deleteMany({ where: { id: { in: [...new Set(batch)] } } })
    await db.penguncian.deleteMany({ where: { mahasiswaId: m.id } })
    await db.pengajuanKoreksi.deleteMany({ where: { mahasiswaId: m.id } })
    await db.permintaanSertifikat.deleteMany({ where: { mahasiswaId: m.id } })
    await db.usulan.deleteMany({ where: { id: { in: [...new Set(usulanId)] } } })
    await db.mahasiswa.delete({ where: { id: m.id } })
  }
  if (p) {
    await db.profil.deleteMany({ where: { penggunaId: p.id } })
    await db.pengguna.delete({ where: { id: p.id } })
  }
}

/** Menaikkan penanda versi kurikulum supaya pemuat membaca ulang. Versi tidak pernah diturunkan. */
async function naikkanVersi() {
  const v = await db.konfigurasi.findUnique({ where: { kunci: KUNCI_VERSI_KURIKULUM } })
  if (v) await db.konfigurasi.update({ where: { kunci: KUNCI_VERSI_KURIKULUM }, data: { nilai: (Number(v.nilai) || 0) + 1 } })
}

async function pulihkanKurikulum() {
  let berubah = (await db.indikator.deleteMany({ where: { id: IND_UJI } })).count > 0
  if (konfigurasiAsli) {
    for (const kunci of KONFIGURASI_UJI) {
      const baris = konfigurasiAsli[kunci]
      if (baris) await db.konfigurasi.upsert({ where: { kunci }, update: { nilai: baris.nilai }, create: baris })
      else await db.konfigurasi.deleteMany({ where: { kunci } })
    }
    konfigurasiAsli = undefined
    berubah = true
  }
  if (berubah) await naikkanVersi()
}

/** Bobot dan jejak pengubah komponen A.1 dikembalikan persis seperti sebelum uji, lalu versi dinaikkan. */
async function pulihkanBobot() {
  if (komponenA1Asli) {
    for (const k of komponenA1Asli) {
      await db.komponen.update({
        where: { id: k.id },
        data: { bobot: k.bobot, diubahOleh: k.diubahOleh, diubahPada: k.diubahPada },
      })
    }
    komponenA1Asli = undefined
    await naikkanVersi()
  }
  if (logBobotUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logBobotUji } } })
}

/** Komponen C2 dikembalikan persis seperti sebelum uji, komponen buatan uji dihapus, teks aspek C2 dipulihkan. */
async function pulihkanPenilaian() {
  if (penilaianAsli) {
    if (komponenUji.length) await db.komponen.deleteMany({ where: { id: { in: komponenUji } } })
    for (const k of penilaianAsli.komponen) {
      const { id, ...data } = k
      await db.komponen.update({ where: { id }, data })
    }
    if (penilaianAsli.aspek) {
      const { id, ...data } = penilaianAsli.aspek
      await db.aspek.update({ where: { id }, data })
    } else {
      await db.aspek.deleteMany({ where: { id: 'C2' } })
    }
    penilaianAsli = undefined
    await naikkanVersi()
  }
  if (logPenilaianUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logPenilaianUji } } })
}

/** Baris Konfigurasi PERIODE_AKTIF dikembalikan persis seperti sebelum uji (atau dihapus bila dulu tidak ada). */
async function pulihkanPeriode() {
  if (periodeAsli !== undefined) {
    if (periodeAsli) await db.konfigurasi.upsert({ where: { kunci: KUNCI_PERIODE }, update: { nilai: periodeAsli.nilai }, create: periodeAsli })
    else await db.konfigurasi.deleteMany({ where: { kunci: KUNCI_PERIODE } })
    periodeAsli = undefined
  }
  if (logPeriodeUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logPeriodeUji } } })
}

/* Bagian "pendaftaran mahasiswa": akun uji.daftar.* dan log-nya, satu angkatan sementara, permintaan, dan usulan buatannya. */
const DAFTAR_UJI = { angkatan: 'UJID' + SUF, idPermintaan: [], idUsulan: [] }
/* Email yang "dikirim" selama bagian pendaftaran dan laporan akun. Tanpa SMTP_HOST, next dev mencetaknya di konsol server
   (src/server/email.js); uji menangkapnya supaya isinya bisa diperiksa, termasuk tautan laporannya. Galat pengiriman email
   (berawalan "Pendaftaran:" atau "Laporan akun:") juga ditangkap. Konsol dipulihkan di akhir bagian itu dan di akhir uji. */
const kotakSurat = []
const galatKonsol = []
const konsolAsli = { info: console.info, error: console.error }
function tangkapEmail() {
  console.info = (...a) => {
    const m = a.map(String).join(' ').match(/\[email belum dikirim[^\]]*\]\nKepada: (.*)\nSubjek: (.*)\n\n([\s\S]*)$/)
    if (m) kotakSurat.push({ ke: m[1], subjek: m[2], teks: m[3].trim() })
    else konsolAsli.info(...a)
  }
  console.error = (...a) => {
    const s = a.map((x) => (x instanceof Error ? x.message : String(x))).join(' ')
    if (/^(Pendaftaran|Laporan akun):/.test(s)) galatKonsol.push(s)
    else konsolAsli.error(...a)
  }
}
const lepasEmail = () => Object.assign(console, konsolAsli)
/** Menunggu sampai `cari()` bernilai (paling lama `ms`), untuk hal yang terjadi tanpa ditunggu server, seperti kirim email. */
async function tungguSampai(cari, ms = 15000) {
  const akhir = Date.now() + ms
  while (!cari() && Date.now() < akhir) await new Promise((r) => setTimeout(r, 100))
  return cari()
}
async function bersihkanPendaftaran() {
  await db.permintaanAdmin.deleteMany({ where: { id: { in: DAFTAR_UJI.idPermintaan } } })
  await db.usulan.deleteMany({ where: { id: { in: DAFTAR_UJI.idUsulan } } })
  await db.logAktivitas.deleteMany({ where: { target: { startsWith: 'akun uji.daftar.' } } })
  const akun = await db.pengguna.findMany({ where: { email: { startsWith: 'uji.daftar.' } }, select: { id: true } })
  const id = akun.map((a) => a.id)
  await db.mahasiswa.deleteMany({ where: { penggunaId: { in: id } } })
  await db.profil.deleteMany({ where: { penggunaId: { in: id } } })
  await db.pengguna.deleteMany({ where: { id: { in: id } } })
  await db.angkatan.deleteMany({ where: { id: DAFTAR_UJI.angkatan } })
}

async function bersihkanDataAkun() {
  await db.permintaanAdmin.deleteMany({ where: { id: { in: DATA_UJI.idPermintaan } } })
  await db.usulan.deleteMany({ where: { id: { in: DATA_UJI.idUsulan } } })
  const log = await db.logAktivitas.findMany({ where: { aksi: { in: ['TAMBAH_AKUN', 'UBAH_AKUN', 'UBAH_IZIN'] } }, select: { id: true, target: true } })
  const milikUji = log.filter((l) => /^akun uji\.data\./.test(l.target)).map((l) => l.id)
  await db.logAktivitas.deleteMany({ where: { id: { in: [...milikUji, ...DATA_UJI.idLog] } } })
  for (const id of DATA_UJI.idAkun) {
    const m = await db.mahasiswa.findUnique({ where: { penggunaId: id } })
    if (m) {
      await db.nilai.deleteMany({ where: { mahasiswaId: m.id } })
      await db.auditLog.deleteMany({ where: { mahasiswaId: m.id } })
      await db.mahasiswa.delete({ where: { id: m.id } })
    }
    await db.dosen.deleteMany({ where: { penggunaId: id } })
    await db.profil.deleteMany({ where: { penggunaId: id } })
    await db.pengguna.deleteMany({ where: { id } })
  }
}

/** Syarat sertifikat dikembalikan persis seperti sebelum uji, lalu versi dinaikkan supaya pemuat membacanya ulang. */
async function pulihkanSyarat() {
  if (logSyaratUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logSyaratUji } } })
  if (syaratUji.length) await db.syaratMahasiswa.deleteMany({ where: { syaratId: { in: syaratUji } } })
  if (syaratAsli === undefined) return
  for (const kunci of KUNCI_SYARAT) {
    const baris = syaratAsli[kunci]
    if (baris) await db.konfigurasi.upsert({ where: { kunci }, update: { nilai: baris.nilai }, create: baris })
    else await db.konfigurasi.deleteMany({ where: { kunci } })
  }
  syaratAsli = undefined
  await naikkanVersi()
}

/** Izin admin uji dikembalikan, lalu mahasiswa, angkatan, prodi, fakultas, dan log buatan bagian data master dihapus. */
async function pulihkanDataMaster() {
  if (izinAdminAsli !== undefined) {
    await db.pengguna.updateMany({ where: { email: EMAIL_ADMIN }, data: { kelolaMaster: izinAdminAsli } })
    izinAdminAsli = undefined
  }
  await bersihkanMahasiswa(EMAIL_DM)
  if (angkatanUji.length) await db.angkatan.deleteMany({ where: { id: { in: angkatanUji }, mahasiswa: { none: {} } } })
  await db.programStudi.deleteMany({ where: { nama: { in: [PRODI_UJI, PRODI_UJI_B] }, mahasiswa: { none: {} }, dosen: { none: {} } } })
  await db.fakultas.deleteMany({ where: { nama: { in: [FAK_UJI, FAK_UJI_B] }, prodi: { none: {} } } })
  if (logDataMasterUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logDataMasterUji } } })
}

/**
 * Tabel Aspek dikembalikan persis seperti sebelum bagian aspek CPMK (baris baru dihapus, baris lama ditulis ulang),
 * komponen aspek sementara dan log-nya dihapus, lalu versi dinaikkan. Dijalankan sebelum pulihkanPenilaian(), yang
 * mengembalikan teks C2 ke keadaan sebelum bagian penilaian.
 */
async function pulihkanAspekUji() {
  if (aspekAsliUji !== undefined) {
    const asli = new Map(aspekAsliUji.map((a) => [a.id, a]))
    for (const a of await db.aspek.findMany()) {
      if (!asli.has(a.id)) await db.aspek.delete({ where: { id: a.id } })
      else {
        const { id, ...data } = asli.get(a.id)
        await db.aspek.update({ where: { id }, data })
      }
    }
    aspekAsliUji = undefined
    await naikkanVersi()
  }
  if (aspekUji.length) await db.komponen.deleteMany({ where: { aspekId: { in: aspekUji } } })
  if (logAspekUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logAspekUji } } })
}

async function pulihkanNotifikasi() {
  if (logNotifUji.length) await db.logAktivitas.deleteMany({ where: { id: { in: logNotifUji } } })
  if (notifAdminAsli === undefined) return
  await db.pengguna.update({ where: { email: EMAIL_ADMIN }, data: { notifDibacaId: notifAdminAsli } })
}

/**
 * Membuka angkatan uji yang sudah lewat Semester 3 untuk admin uji, langsung di basis data, supaya bagian lama tetap
 * menguji alurnya sebagai admin biasa; aturan aksesnya sendiri diuji di bagian AKSES ANGKATAN ADMIN. Baris aslinya
 * disimpan dulu untuk dipulihkan.
 */
async function bukaAngkatanUji(ids) {
  const akun = await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })
  const sa = await db.pengguna.findUnique({ where: { email: 'super.admin@umn.ac.id' } })
  if (!akun) return
  if (aksesAngkatanAsli === undefined) aksesAngkatanAsli = await db.adminAngkatan.findMany({ where: { penggunaId: akun.id } })
  await db.adminAngkatan.createMany({
    data: ids.map((angkatanId) => ({ penggunaId: akun.id, angkatanId, terlihat: true, olehId: sa?.id ?? akun.id })),
    skipDuplicates: true,
  })
}

async function pulihkanAksesAngkatan() {
  if (aksesAngkatanAsli !== undefined) {
    const akun = await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })
    if (akun) {
      await db.adminAngkatan.deleteMany({ where: { penggunaId: akun.id } })
      if (aksesAngkatanAsli.length) await db.adminAngkatan.createMany({ data: aksesAngkatanAsli })
    }
  }
  if (logAksesAngkatanSejak !== undefined) {
    await db.logAktivitas.deleteMany({
      where: { aksi: 'UBAH_AKSES_ANGKATAN', target: 'akun ' + EMAIL_ADMIN, id: { gt: logAksesAngkatanSejak } },
    })
  }
}

/** Baris Konfigurasi WEWENANG.* dikembalikan persis seperti sebelum uji, lalu log UBAH_WEWENANG buatan uji dihapus. */
async function pulihkanWewenang() {
  if (wewenangAsli !== undefined) {
    await db.konfigurasi.deleteMany({ where: { kunci: { startsWith: AWALAN_WEWENANG } } })
    if (wewenangAsli.length) await db.konfigurasi.createMany({ data: wewenangAsli })
    wewenangAsli = undefined
  }
  if (logWewenangSejak !== undefined) {
    await db.logAktivitas.deleteMany({ where: { aksi: 'UBAH_WEWENANG', id: { gt: logWewenangSejak } } })
  }
}

/** Kedua tabel matriks dikembalikan persis seperti sebelum bagian matriks, lalu log keterangan dan kebijakannya dihapus. */
async function pulihkanMatriks() {
  if (matriksAsli !== undefined) {
    await db.keteranganWewenang.deleteMany()
    await db.tindakanWewenang.deleteMany()
    if (matriksAsli.tindakan.length) await db.tindakanWewenang.createMany({ data: matriksAsli.tindakan })
    if (matriksAsli.keterangan.length) await db.keteranganWewenang.createMany({ data: matriksAsli.keterangan })
    matriksAsli = undefined
  }
  if (logMatriksSejak !== undefined) {
    await db.logAktivitas.deleteMany({ where: { aksi: { in: AKSI_MATRIKS_UJI }, id: { gt: logMatriksSejak } } })
  }
}

async function bersihkan() {
  await bersihkanPendaftaran()
  await bersihkanDataAkun()
  await pulihkanSyarat()
  await pulihkanMatriks()
  await pulihkanWewenang()
  await pulihkanAksesAngkatan()
  await pulihkanNotifikasi()
  await pulihkanAspekUji()
  await pulihkanDataMaster()
  await pulihkanPeriode()
  await pulihkanPenilaian()
  await pulihkanBobot()
  await pulihkanKurikulum()
  if (permintaanUji.length) await db.permintaanAdmin.deleteMany({ where: { id: { in: permintaanUji } } })
  await bersihkanMahasiswa(EMAIL)
  await bersihkanMahasiswa(EMAIL2)
  await bersihkanMahasiswa(EMAIL3)
  await bersihkanMahasiswa(MHS_KELAS.email)
  // Akun bagian hapus akun yang belum sempat terhapus (uji berhenti di tengah), dan dosen bagian kelas dosen. Baris
  // DosenAngkatan-nya ikut terhapus bersama baris Dosen (onDelete Cascade).
  for (const { email } of [...Object.values(HAPUS_UJI), DOSEN_KELAS]) {
    const p = await db.pengguna.findUnique({ where: { email } })
    if (p) await db.dosen.deleteMany({ where: { penggunaId: p.id } })
    await bersihkanMahasiswa(email)
  }
  await db.logAktivitas.deleteMany({ where: { target: { in: targetLog } } })
  await db.angkatan.deleteMany({ where: { id: { in: [ANG_A, ANG_B, ANG_C] } } })
}

try {
  /* ----------------------------- persiapan ----------------------------- */
  garis('PERSIAPAN: akun mahasiswa sementara ' + NIM + ' (Sistem Informasi, semester 2)')
  const prodi = await db.programStudi.findUnique({ where: { nama: 'Sistem Informasi' } })
  const angkatan = (await db.angkatan.findMany()).find((a) => a.periodeSemester === 'GENAP' && a.periodeTahun === '2025/2026')
  if (!prodi || !angkatan) throw new Error('Butuh prodi Sistem Informasi dan angkatan Genap 2025/2026 di basis data.')
  const akunUji = await db.pengguna.create({
    data: {
      email: EMAIL,
      passwordHash: await bcrypt.hash('umn12345', 10),
      peran: 'MAHASISWA',
      mahasiswa: { create: { nim: NIM, nama: 'Mahasiswa Uji', prodiId: prodi.id, angkatanId: angkatan.id } },
    },
    include: { mahasiswa: true },
  })
  mahasiswaId = akunUji.mahasiswa.id
  console.log('angkatan', angkatan.id, '· prodi', prodi.nama)
  // Sakelar wewenang dibuka semuanya selama uji, supaya pintu yang bisa ditutup Super Admin teruji seperti biasa;
  // keadaan aslinya dikembalikan di akhir (pulihkanWewenang).
  wewenangAsli = await db.konfigurasi.findMany({ where: { kunci: { startsWith: AWALAN_WEWENANG } } })
  await db.konfigurasi.deleteMany({ where: { kunci: { startsWith: AWALAN_WEWENANG } } })
  if (wewenangAsli.length) console.log('sakelar wewenang dibuka sementara:', wewenangAsli.map((b) => b.kunci).join(', '))

  const admin = peramban()
  const mhs = peramban()
  const dosen = peramban()
  const tamu = peramban()
  // Super admin: mengubah data mahasiswa yang sudah lewat Semester 3 tanpa antre (admin biasa harus meminta izin).
  const sa = peramban()

  /* ------------------------------ sesi ------------------------------ */
  garis('1. MASUK, SESI, DAN WEWENANG')
  cek('tanpa cookie: /api/data ditolak 401', (await tamu('/api/data')).status === 401)
  cek('sandi salah ditolak', (await tamu('/api/masuk', { metode: 'POST', isi: { email: EMAIL, password: 'salah' } })).status === 401)
  cek('admin masuk', (await admin('/api/masuk', { metode: 'POST', isi: { email: EMAIL_ADMIN, password: 'umn12345' } })).status === 200)
  const masukSA = await sa('/api/masuk', { metode: 'POST', isi: { email: 'super.admin@umn.ac.id', password: 'umn12345' } })
  cek('super admin masuk', masukSA.status === 200)
  cek('mahasiswa uji masuk', (await mhs('/api/masuk', { metode: 'POST', isi: { email: EMAIL, password: 'umn12345' } })).status === 200)
  cek('dosen masuk', (await dosen('/api/masuk', { metode: 'POST', isi: { email: 'simon.petrus@lecturer.umn.ac.id', password: 'umn12345' } })).status === 200)
  const s = await mhs('/api/sesi')
  cek('/api/sesi mengembalikan akun dari basis data', s.status === 200 && s.isi.akun?.mahasiswa?.nim === NIM, JSON.stringify(s.isi))
  cek('mahasiswa tidak boleh menyimpan nilai (403)', (await mhs('/api/nilai', { metode: 'POST', isi: {} })).status === 403)
  cek('dosen tidak boleh memutuskan usulan (403)', (await dosen('/api/usulan/keputusan', { metode: 'POST', isi: {} })).status === 403)
  // Rapat 24 Okt 2026: admin hanya membaca nilai; menyimpan, membatalkan batch, dan memutuskan usulan lama milik super admin.
  cek('admin tidak boleh menyimpan nilai (403)', (await admin('/api/nilai', { metode: 'POST', isi: {} })).status === 403)
  cek('admin tidak boleh membatalkan batch (403)', (await admin('/api/nilai/rollback', { metode: 'POST', isi: {} })).status === 403)
  cek('admin tidak boleh memutuskan usulan lama (403)', (await admin('/api/usulan/keputusan', { metode: 'POST', isi: {} })).status === 403)
  cek('dosen tidak boleh memakai pintu simpan admin (403)', (await dosen('/api/nilai', { metode: 'POST', isi: {} })).status === 403)
  cek('admin tidak boleh memakai pintu unggahan dosen (403)', (await admin('/api/nilai/dosen', { metode: 'POST', isi: {} })).status === 403)

  /* ------------------------------ data per peran ------------------------------ */
  garis('2. DATA PER PERAN')
  const dAdmin = (await admin('/api/data')).isi
  cek('admin melihat mahasiswa uji', dAdmin.mahasiswa.some((m) => m.nim === NIM))
  const dMhs = (await mhs('/api/data')).isi
  cek('mahasiswa hanya melihat dirinya', dMhs.mahasiswa.length === 1 && dMhs.mahasiswa[0].nim === NIM)
  cek('semester berjalan diturunkan dari angkatan', dMhs.mahasiswa[0].semesterAktif === 2, String(dMhs.mahasiswa[0].semesterAktif))
  const dDosen = (await dosen('/api/data')).isi
  cek('dosen melihat mahasiswa kelasnya', dDosen.mahasiswa.some((m) => m.nim === NIM))
  cek('dosen tidak menerima email mahasiswa', dDosen.mahasiswa.every((m) => m.email === ''))

  /* ------------------------------ simpan & rollback ------------------------------ */
  garis('3. SIMPAN NILAI, BATCH, AUDIT, ROLLBACK')
  // Oleh super admin: sejak rapat 24 Okt 2026 admin hanya membaca nilai (lihat bagian 1).
  const kirimNilai = (n) =>
    sa('/api/nilai', {
      metode: 'POST',
      isi: { sumber: 'MK', semester: 1, angkatanId: angkatan.id, cara: 'manual', entri: [{ nim: NIM, komponenId: 'A1-MK-T1', nilai: n }] },
    })
  const sel = () => db.nilai.findUnique({ where: { mahasiswaId_komponenId: { mahasiswaId, komponenId: 'A1-MK-T1' } } })

  const b1 = await kirimNilai(80)
  cek('batch pertama tersimpan', b1.status === 200 && b1.isi.jumlah === 1 && b1.isi.jejak?.[0]?.nilaiBaru === 80, JSON.stringify(b1.isi))
  cek('nilai 80 ada di tabel Nilai', (await sel())?.nilai === 80)
  const b2 = await kirimNilai(90)
  cek('batch kedua menimpa menjadi 90', (await sel())?.nilai === 90)
  cek('audit mencatat nilai lama 80', b2.isi.jejak?.[0]?.nilaiLama === 80)
  const ditolak = await sa('/api/nilai', {
    metode: 'POST',
    isi: { sumber: 'MK', semester: 3, angkatanId: angkatan.id, cara: 'manual', entri: [{ nim: NIM, komponenId: 'B3-MK-T1', nilai: 70 }] },
  })
  cek('R1: aspek semester 3 ditolak untuk mahasiswa semester 2', ditolak.status === 400, JSON.stringify(ditolak.isi))
  const semSalah = await sa('/api/nilai', {
    metode: 'POST',
    isi: { sumber: 'MK', semester: 2, angkatanId: angkatan.id, cara: 'manual', entri: [{ nim: NIM, komponenId: 'A1-MK-T1', nilai: 70 }] },
  })
  cek('komponen semester 1 ditolak bila batch berlabel semester 2', semSalah.status === 400, JSON.stringify(semSalah.isi))
  const semLuar = await sa('/api/nilai', {
    metode: 'POST',
    isi: { sumber: 'MK', semester: 99, angkatanId: angkatan.id, cara: 'manual', entri: [{ nim: NIM, komponenId: 'A1-MK-T1', nilai: 70 }] },
  })
  cek('semester di luar program ditolak', semLuar.status === 400, JSON.stringify(semLuar.isi))

  await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: b1.isi.id } })
  cek('rollback batch lama tidak menghapus nilai batch sesudahnya', (await sel())?.nilai === 90)
  cek('rollback kedua kalinya ditolak', (await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: b1.isi.id } })).isi.ok === false)
  await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: b2.isi.id } })
  cek('rollback batch terakhir mengosongkan sel', (await sel()) === null)
  const dBatch = (await admin('/api/data')).isi.batch
  cek('admin tetap membaca riwayat batch: keduanya dibatalkan', [b1.isi.id, b2.isi.id].every((id) => dBatch.find((b) => b.id === id)?.status === 'dibatalkan'))
  // Setiap batch tercatat di Log Aktivitas walau tidak menyentuh data terkunci, begitu juga pembatalannya: AuditLog
  // tidak mendapat baris baru saat batch dibatalkan, jadi tanpa catatan ini tidak ada jejak siapa yang membatalkan.
  const logSimpanB1 = await db.logAktivitas.findFirst({ where: { aksi: 'SIMPAN_NILAI', target: 'batch ' + b1.isi.id } })
  cek(
    'simpan nilai tercatat SIMPAN_NILAI beserta sumber, cara, jumlah, dan contohnya',
    logSimpanB1?.rincian?.sumber === 'MK' &&
      logSimpanB1.rincian.cara === 'manual' &&
      logSimpanB1.rincian.jumlahNilai === 1 &&
      logSimpanB1.rincian.contoh?.[0]?.nim === NIM &&
      logSimpanB1.rincian.contoh[0].nilaiBaru === 80,
    JSON.stringify(logSimpanB1?.rincian ?? null),
  )
  const logBatalB1 = await db.logAktivitas.findFirst({ where: { aksi: 'BATALKAN_BATCH', target: 'batch ' + b1.isi.id } })
  cek(
    'pembatalan batch tercatat BATALKAN_BATCH beserta pembuat dan waktu batch-nya',
    logBatalB1?.rincian?.jumlahNilai === 1 && logBatalB1.rincian.dibuatOleh === 'Super Admin' && Boolean(logBatalB1.rincian.dibuatPada),
    JSON.stringify(logBatalB1?.rincian ?? null),
  )
  cek(
    'pembatalan yang ditolak (batch sudah dibatalkan) tidak tercatat lagi',
    (await db.logAktivitas.count({ where: { aksi: 'BATALKAN_BATCH', target: 'batch ' + b1.isi.id } })) === 1,
  )

  /* ------------------------------ penguncian ------------------------------ */
  garis('4. PENGUNCIAN ASPEK')
  await kirimNilai(85)
  const kunciTolak = await admin('/api/penguncian', { metode: 'POST', isi: { daftar: [{ nim: NIM, aspekId: 'A1' }], status: 'final' } })
  cek('aspek yang komponennya belum lengkap tidak bisa final, bahkan sebagai permintaan', kunciTolak.status === 400, JSON.stringify(kunciTolak.isi))
  // Tanda dari admin biasa SELALU menjadi permintaan, walau mahasiswanya belum lewat Semester 3.
  cek(
    'tanda dari admin tanpa alasan ditolak (400)',
    (await admin('/api/penguncian', { metode: 'POST', isi: { daftar: [{ nim: NIM, aspekId: 'A1' }], status: 'sementara' } })).status === 400,
  )
  const tahanAdmin = await admin('/api/penguncian', {
    metode: 'POST',
    isi: { daftar: [{ nim: NIM, aspekId: 'A1' }], status: 'sementara', alasan: 'Uji: tahan sementara menunggu nilai susulan.' },
  })
  if (tahanAdmin.isi?.permintaan?.id) {
    permintaanUji.push(Number(tahanAdmin.isi.permintaan.id.slice(2)))
    targetLog.push('permintaan ' + tahanAdmin.isi.permintaan.id)
  }
  cek(
    'tanda dari admin menjadi permintaan, belum tersimpan',
    tahanAdmin.status === 200 && tahanAdmin.isi.menunggu === true && (await db.penguncian.count({ where: { mahasiswaId } })) === 0,
    JSON.stringify(tahanAdmin.isi),
  )
  const tahan = await sa('/api/penguncian', { metode: 'POST', isi: { daftar: [{ nim: NIM, aspekId: 'A1' }], status: 'sementara' } })
  cek('tahan sementara oleh super admin langsung tersimpan', tahan.status === 200 && (await db.penguncian.count({ where: { mahasiswaId } })) === 1)
  const mUji = (await mhs('/api/data')).isi.mahasiswa[0]
  cek('mahasiswa melihat penandaan dan penilainya', mUji.penguncian.A1?.status === 'sementara' && mUji.nilai.A1?.komponen['A1-MK-T1']?.penilai === 'Super Admin', JSON.stringify(mUji.penguncian))
  await sa('/api/penguncian', { metode: 'POST', isi: { daftar: [{ nim: NIM, aspekId: 'A1' }], status: null } })
  cek('penandaan bisa dilepas', (await db.penguncian.count({ where: { mahasiswaId } })) === 0)

  /* ------------------------------ koreksi ------------------------------ */
  garis('5. PENGAJUAN KOREKSI DUA LAPIS')
  // Rapat 24 Okt 2026: admin biasa meneruskan dengan nilai usulan, super admin menyetujui dan nilainya langsung masuk.
  const ajukanKoreksi = (alasan, nilaiDiharapkan) =>
    mhs('/api/koreksi', { metode: 'POST', isi: { komponenId: 'A1-MK-T1', alasan, nilaiDiharapkan } })
  const k = await ajukanKoreksi('Uji: nilai tugas belum lengkap.', 92)
  cek('mahasiswa mengajukan koreksi', k.status === 200 && /^K-\d+$/.test(k.isi.id), JSON.stringify(k.isi))
  cek('alasan kosong ditolak', (await ajukanKoreksi(' ')).status === 400)
  cek('pengajuan kedua untuk komponen yang sama selagi berjalan ditolak (409)', (await ajukanKoreksi('Uji: pengajuan ganda.')).status === 409)
  const logAjukan = await db.logAktivitas.findMany({ where: { aksi: 'AJUKAN_KOREKSI', target: 'mahasiswa ' + NIM } })
  cek(
    'pengajuan tercatat atas nama mahasiswa beserta nilai saat diajukan dan harapannya; yang ditolak tidak tercatat',
    logAjukan.length === 1 &&
      logAjukan[0].aktorId === akunUji.id &&
      logAjukan[0].rincian?.pengajuan === k.isi.id &&
      logAjukan[0].rincian.nilaiSaatIni === 85 &&
      logAjukan[0].rincian.nilaiDiharapkan === 92 &&
      logAjukan[0].rincian.alasan === 'Uji: nilai tugas belum lengkap.',
    JSON.stringify(logAjukan.map((l) => l.rincian)),
  )
  const koreksiUji = async (p, id = k.isi.id) => (await p('/api/data')).isi.koreksi.find((x) => x.id === id)
  const putuskanK = (p, isi) => p('/api/koreksi/keputusan', { metode: 'POST', isi: { id: k.isi.id, ...isi } })
  cek('admin melihat pengajuannya menunggu lapis pertama', (await koreksiUji(admin))?.status === 'menunggu_admin')
  cek('super admin belum bisa memutuskan lapis pertama', (await putuskanK(sa, { keputusan: 'disetujui', nilaiBaru: 92 })).isi.ok === false)
  cek('menolak dengan alasan kurang dari 10 karakter ditolak (400)', (await putuskanK(admin, { keputusan: 'ditolak', catatan: 'pendek' })).status === 400)
  cek('nilai usulan di luar 0–100 ditolak (400)', (await putuskanK(admin, { keputusan: 'disetujui', nilaiBaru: 120 })).status === 400)
  const teruskan = await putuskanK(admin, { keputusan: 'disetujui', catatan: 'Uji: bukti tugas lengkap.', nilaiBaru: 91 })
  cek('admin meneruskan ke super admin', teruskan.isi.ok === true, JSON.stringify(teruskan.isi))
  const kLapis1 = await koreksiUji(admin)
  cek(
    'menunggu super admin, dengan nilai usulan dan nama admin',
    kLapis1?.status === 'menunggu_superadmin' && kLapis1.nilaiUsulan === 91 && kLapis1.lapis1?.oleh === 'Admin',
    JSON.stringify(kLapis1),
  )
  cek('nilai mahasiswa belum berubah sesudah diteruskan', (await sel())?.nilai === 85)
  cek('admin tidak bisa memutuskan lapis kedua', (await putuskanK(admin, { keputusan: 'disetujui', nilaiBaru: 91 })).isi.ok === false)
  const setujui = await putuskanK(sa, { keputusan: 'disetujui', catatan: 'Uji: diterapkan.' })
  cek('super admin menyetujui', setujui.isi.ok === true, JSON.stringify(setujui.isi))
  const kMhs = await koreksiUji(mhs)
  cek(
    'mahasiswa melihat keputusan, catatan, dan nilai barunya',
    kMhs?.status === 'disetujui' && kMhs.nilaiUsulan === 91 && kMhs.keputusan?.catatan === 'Uji: diterapkan.',
    JSON.stringify(kMhs),
  )
  cek('nilai usulan langsung masuk tabel Nilai', (await sel())?.nilai === 91)
  const batchKoreksi = kMhs?.batchId ? await db.batch.findUnique({ where: { id: kMhs.batchId } }) : null
  const idSuper = (await db.pengguna.findUnique({ where: { email: 'super.admin@umn.ac.id' } })).id
  cek('nilainya tersimpan sebagai batch bercara koreksi milik super admin', batchKoreksi?.cara === 'koreksi' && batchKoreksi.aktorId === idSuper, JSON.stringify(batchKoreksi))
  const logKoreksi = await db.logAktivitas.findMany({ where: { target: 'mahasiswa ' + NIM, aksi: { in: ['TERUSKAN_KOREKSI', 'SETUJUI_KOREKSI'] } } })
  cek(
    'kedua lapis tercatat di log, lapis kedua dengan nilai lama dan baru',
    logKoreksi.some((l) => l.aksi === 'TERUSKAN_KOREKSI' && l.rincian?.nilaiUsulan === 91) &&
      logKoreksi.some((l) => l.aksi === 'SETUJUI_KOREKSI' && l.rincian?.nilaiLama === 85 && l.rincian?.nilaiBaru === 91),
    JSON.stringify(logKoreksi.map((l) => [l.aksi, l.rincian])),
  )
  cek('tidak bisa diputuskan dua kali', (await putuskanK(sa, { keputusan: 'ditolak', catatan: 'Uji: diputuskan dua kali.' })).isi.ok === false)
  const k2 = await ajukanKoreksi('Uji: pengajuan sesudah yang pertama selesai.')
  cek('sesudah diputuskan mahasiswa boleh mengajukan lagi', k2.status === 200, JSON.stringify(k2.isi))
  const tolakK = await admin('/api/koreksi/keputusan', { metode: 'POST', isi: { id: k2.isi.id, keputusan: 'ditolak', catatan: 'Uji: nilai sudah sesuai.' } })
  const k2Mhs = await koreksiUji(mhs, k2.isi.id)
  cek(
    'admin menolak di lapis pertama, mahasiswa membaca alasannya',
    tolakK.isi.ok === true && k2Mhs?.status === 'ditolak' && k2Mhs.keputusan?.catatan === 'Uji: nilai sudah sesuai.' && (await sel())?.nilai === 91,
    JSON.stringify(k2Mhs),
  )

  /* ------------------------------ unggahan dosen ------------------------------ */
  garis('6. UNGGAHAN NILAI DOSEN')
  // Rapat 24 Okt 2026: dosen mengunggah rekap Excel kelasnya dan nilainya langsung tersimpan, tanpa usulan.
  const selUas = () => db.nilai.findUnique({ where: { mahasiswaId_komponenId: { mahasiswaId, komponenId: 'A1-MK-UAS' } } })
  const unggah = (entri) => dosen('/api/nilai/dosen', { metode: 'POST', isi: { entri } })
  const dosenId = (await db.pengguna.findUnique({ where: { email: 'simon.petrus@lecturer.umn.ac.id' } })).id
  const u1 = await unggah([{ nim: NIM, komponenId: 'A1-MK-UAS', nilai: 88 }])
  const uas = await selUas()
  cek('unggahan dosen langsung tersimpan sebagai batch', u1.status === 200 && /^B-/.test(u1.isi.id ?? '') && u1.isi.jumlah === 1, JSON.stringify(u1.isi))
  cek('nilainya tercatat atas nama dosen', uas?.nilai === 88 && uas.penilaiId === dosenId)
  const batchU1 = u1.isi.id ? await db.batch.findUnique({ where: { id: u1.isi.id } }) : null
  cek(
    'batch bercara unggah-dosen, sumber dan semester dari kelas dosen',
    batchU1?.cara === 'unggah-dosen' && batchU1.sumber === 'MK' && batchU1.semester === 1,
    JSON.stringify(batchU1),
  )
  const ulang = await unggah([{ nim: NIM, komponenId: 'A1-MK-UAS', nilai: 88 }])
  cek('unggah ulang nilai yang sama tidak membuat batch baru', ulang.status === 200 && ulang.isi.id === null && ulang.isi.sama === 1, JSON.stringify(ulang.isi))
  cek('komponen di luar kelasnya ditolak', (await unggah([{ nim: NIM, komponenId: 'A4-MK-UTS', nilai: 70 }])).status === 400)
  const luarRentang = await unggah([{ nim: NIM, komponenId: 'A1-MK-UAS', nilai: 120 }])
  cek('nilai di luar 0–100 ditolak beserta NIM dan komponennya', luarRentang.status === 400 && /NIM .*A1-MK-UAS/.test(luarRentang.isi.galat ?? ''), JSON.stringify(luarRentang.isi))
  cek(
    'dua nilai untuk sel yang sama ditolak',
    (await unggah([{ nim: NIM, komponenId: 'A1-MK-UAS', nilai: 70 }, { nim: NIM, komponenId: 'A1-MK-UAS', nilai: 71 }])).status === 400,
  )
  cek('penolakan tidak mengubah nilai', (await selUas())?.nilai === 88)
  const uDosen = (await dosen('/api/data')).isi.unggahan.find((x) => x.id === u1.isi.id)
  cek('dosen melihat unggahannya di riwayat', uDosen?.status === 'tersimpan' && uDosen.jumlah === 1, JSON.stringify(uDosen))
  const rbDosen = await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: u1.isi.id } })
  cek('super admin membatalkan unggahan dosen', rbDosen.isi.ok === true && (await selUas()) === null, JSON.stringify(rbDosen.isi))
  cek('dosen melihat unggahannya dibatalkan', (await dosen('/api/data')).isi.unggahan.find((x) => x.id === u1.isi.id)?.status === 'dibatalkan')

  // Usulan lama (dari sebelum unggahan langsung) tetap bisa diputuskan, kini hanya oleh super admin.
  const dosenRow = await db.dosen.findUnique({ where: { penggunaId: dosenId } })
  const uLama = await db.usulan.create({
    data: { dosenId: dosenRow.id, cara: 'manual', entri: { create: [{ nim: NIM, komponenId: 'A2-MK-UTS', nilai: 75 }] } },
  })
  targetLog.push('usulan U-' + uLama.id)
  const putusLama = (pelaku, isi) => pelaku('/api/usulan/keputusan', { metode: 'POST', isi: { id: 'U-' + uLama.id, ...isi } })
  cek('admin tidak memutuskan usulan lama (403)', (await putusLama(admin, { keputusan: 'ditolak', catatan: 'Uji.' })).status === 403)
  cek('tolak tanpa alasan tidak diterima', (await putusLama(sa, { keputusan: 'ditolak' })).status === 400)
  cek('super admin menolak usulan lama dengan alasan', (await putusLama(sa, { keputusan: 'ditolak', catatan: 'Uji ditolak.' })).isi.ok === true)
  cek('penolakan tidak menulis nilai', (await db.nilai.count({ where: { mahasiswaId, komponenId: 'A2-MK-UTS' } })) === 0)
  const logTolakUsulan = await db.logAktivitas.findFirst({ where: { aksi: 'TOLAK_USULAN', target: 'usulan U-' + uLama.id } })
  cek(
    'penolakan usulan tercatat beserta dosen, jumlah nilai, dan alasannya',
    logTolakUsulan?.aktorId === idSuper &&
      logTolakUsulan.rincian?.dosen === dosenRow.nama &&
      logTolakUsulan.rincian.jumlahNilai === 1 &&
      logTolakUsulan.rincian.alasan === 'Uji ditolak.',
    JSON.stringify(logTolakUsulan?.rincian ?? null),
  )
  const logUnggah = await db.logAktivitas.findFirst({ where: { aksi: 'SIMPAN_NILAI', target: 'batch ' + u1.isi.id } })
  cek(
    'unggahan dosen tercatat SIMPAN_NILAI atas nama dosen, bercara unggah-dosen',
    logUnggah?.aktorId === dosenId && logUnggah.rincian?.cara === 'unggah-dosen' && logUnggah.rincian.jumlahNilai === 1,
    JSON.stringify(logUnggah?.rincian ?? null),
  )
  const logBatalUnggah = await db.logAktivitas.findFirst({ where: { aksi: 'BATALKAN_BATCH', target: 'batch ' + u1.isi.id } })
  cek(
    'pembatalan unggahan tercatat atas nama super admin, dengan dosen sebagai pembuat batch',
    logBatalUnggah?.aktorId === idSuper && logBatalUnggah.rincian?.dibuatOleh === dosenRow.nama,
    JSON.stringify(logBatalUnggah?.rincian ?? null),
  )

  /* ------------------------------ profil ------------------------------ */
  garis('7. PROFIL')
  cek('telepon tidak sah ditolak', (await mhs('/api/profil', { metode: 'PUT', isi: { telepon: 'abc' } })).status === 400)
  await mhs('/api/profil', { metode: 'PUT', isi: { telepon: '021 5422 0808', ponsel: '', alamat: 'Gading Serpong', foto: null, fotoSumber: null } })
  const pr = (await mhs('/api/data')).isi.profil
  cek('profil tersimpan di basis data', pr?.telepon === '021 5422 0808' && pr.alamat === 'Gading Serpong', JSON.stringify(pr))
  // Yang dicatat hanya nama isian yang berubah; nomor dan alamat (data pribadi) tidak masuk log.
  const logProfil = () => db.logAktivitas.findMany({ where: { aksi: 'UBAH_PROFIL', target: 'akun ' + EMAIL }, orderBy: { id: 'asc' } })
  const lp = await logProfil()
  cek(
    'perubahan profil tercatat dengan nama isiannya saja, tanpa isi data pribadi',
    lp.length === 1 &&
      lp[0].aktorId === akunUji.id &&
      JSON.stringify(lp[0].rincian?.diubah) === JSON.stringify(['nomor telepon', 'alamat']) &&
      !/5422|Gading/.test(JSON.stringify(lp[0].rincian)),
    JSON.stringify(lp.map((l) => l.rincian)),
  )
  await mhs('/api/profil', { metode: 'PUT', isi: { telepon: '021 5422 0808', ponsel: '', alamat: 'Gading Serpong', foto: null, fotoSumber: null } })
  cek('menyimpan profil tanpa perubahan apa pun tidak dicatat', (await logProfil()).length === 1)
  const panjang = 'a'.repeat(400)
  const simpanPanjang = await mhs('/api/profil', { metode: 'PUT', isi: { alamat: panjang } })
  cek('alamat 400 karakter tersimpan', simpanPanjang.status === 200, JSON.stringify(simpanPanjang.isi))
  cek('alamat panjang terbaca utuh', (await mhs('/api/data')).isi.profil?.alamat?.length === 400)

  /* ------------------------- kunci angkatan & data terkunci ------------------------- */
  garis('8. KUNCI ANGKATAN DAN PERUBAHAN DATA TERKUNCI')
  // A masuk Ganjil 2024/2025: semester kalendernya sudah lewat 3, jadi boleh dikunci.
  // B masuk Ganjil 2025/2026: masih di semester 3, belum boleh.
  await db.angkatan.createMany({
    data: [
      { id: ANG_A, tahun: 2024, label: 'Uji A ' + SUF, periodeTahun: '2024/2025', periodeSemester: 'GANJIL' },
      { id: ANG_B, tahun: 2025, label: 'Uji B ' + SUF, periodeTahun: '2025/2026', periodeSemester: 'GANJIL' },
    ],
  })
  // A sudah lewat Semester 3, jadi tersembunyi dari admin biasa sampai dibuka (bagian 23 menguji aturan itu).
  await bukaAngkatanUji([ANG_A])
  const akunUji2 = await db.pengguna.create({
    data: {
      email: EMAIL2,
      passwordHash: 'tidak-dipakai',
      peran: 'MAHASISWA',
      mahasiswa: { create: { nim: NIM2, nama: 'Mahasiswa Uji Terkunci', prodiId: prodi.id, angkatanId: ANG_A } },
    },
    include: { mahasiswa: true },
  })
  const mahasiswaId2 = akunUji2.mahasiswa.id
  const adminId = (await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })).id
  const saId = (await db.pengguna.findUnique({ where: { email: 'super.admin@umn.ac.id' } })).id
  // ANG_A sudah lewat Semester 3: perubahan datanya oleh admin biasa menjadi permintaan (bagian 15). Aturan
  // penguncian dan data terkunci di bawah diuji lewat super admin, yang tidak pernah tertahan.
  const nilaiMhs2 = () => db.nilai.count({ where: { mahasiswaId: mahasiswaId2 } })
  const logAda = (aksi, target) => db.logAktivitas.findFirst({ where: { aksi, target } })

  // --- pratinjau dan kunci ---
  const pratA = await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_A } })
  cek(
    'pratinjau: ringkasan benar, nilai bolong tidak menghalangi',
    pratA.status === 200 && pratA.isi.total === 1 && pratA.isi.tidakBerhak === 1 && pratA.isi.komponenKosong === 1 && pratA.isi.bolehDikunci === true,
    JSON.stringify(pratA.isi),
  )
  cek('mahasiswa tidak boleh pratinjau (403)', (await mhs('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_A } })).status === 403)
  cek('dosen tidak boleh mengunci (403)', (await dosen('/api/angkatan/kunci', { metode: 'POST', isi: { angkatanId: ANG_A } })).status === 403)
  const pratB = await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_B } })
  cek('angkatan yang masih semester 3 belum boleh dikunci', pratB.status === 200 && pratB.isi.bolehDikunci === false, JSON.stringify(pratB.isi))
  cek(
    'kunci ditolak bila semester 3 belum berakhir',
    (await admin('/api/angkatan/kunci', { metode: 'POST', isi: { angkatanId: ANG_B, konfirmasi: 'Uji B ' + SUF } })).status === 400,
  )
  cek(
    'kunci ditolak bila konfirmasi ketik salah',
    (await admin('/api/angkatan/kunci', { metode: 'POST', isi: { angkatanId: ANG_A, konfirmasi: 'salah' } })).status === 400,
  )
  cek('angkatan tidak dikenal 404', (await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: 'TIDAK-ADA' } })).status === 404)

  const kunciA = await sa('/api/angkatan/kunci', { metode: 'POST', isi: { angkatanId: ANG_A, konfirmasi: 'Uji A ' + SUF } })
  const barisA = await db.angkatan.findUnique({ where: { id: ANG_A } })
  cek(
    'angkatan terkunci beserta pencatat dan waktunya',
    kunciA.status === 200 && kunciA.isi.ok === true && barisA.status === 'TERKUNCI' && barisA.dikunciOleh === saId && barisA.dikunciPada != null,
    JSON.stringify(kunciA.isi),
  )
  cek('penguncian angkatan tercatat di log', Boolean(await logAda('KUNCI_ANGKATAN', 'angkatan ' + ANG_A)))
  cek('mengunci dua kali ditolak (ok false)', (await sa('/api/angkatan/kunci', { metode: 'POST', isi: { angkatanId: ANG_A, konfirmasi: 'Uji A ' + SUF } })).isi.ok === false)
  const dataAdmin = (await admin('/api/data')).isi
  cek('data admin menunjukkan status angkatan terkunci', dataAdmin.mahasiswa.find((m) => m.nim === NIM2)?.statusAngkatan === 'terkunci')

  // --- (super) admin mengubah / melengkapi data terkunci, wajib beralasan ---
  const isiTerkunci = (komponenId, nilaiBaru, alasan) =>
    sa('/api/nilai', {
      metode: 'POST',
      isi: { sumber: 'MK', semester: 1, angkatanId: ANG_A, cara: 'manual', entri: [{ nim: NIM2, komponenId, nilai: nilaiBaru }], alasan },
    })
  const tanpaAlasan = await isiTerkunci('A1-MK-T1', 80)
  cek('angkatan terkunci: isi sel bolong tanpa alasan ditolak', tanpaAlasan.status === 400 && /alasan/i.test(tanpaAlasan.isi.galat ?? ''), JSON.stringify(tanpaAlasan.isi))
  cek('alasan terlalu pendek ditolak', (await isiTerkunci('A1-MK-T1', 80, 'singkat')).status === 400)
  cek('penolakan tidak menulis nilai', (await nilaiMhs2()) === 0)
  const denganAlasan = await isiTerkunci('A1-MK-T1', 80, 'Melengkapi nilai susulan sesudah semester 3.')
  cek('dengan alasan diterima (admin boleh mengisi sel bolong sesudah semester 3)', denganAlasan.status === 200 && (await nilaiMhs2()) === 1, JSON.stringify(denganAlasan.isi))
  targetLog.push('batch ' + denganAlasan.isi.id)
  const logUbah = await logAda('UBAH_DATA_TERKUNCI', 'batch ' + denganAlasan.isi.id)
  cek('perubahan data terkunci tercatat beserta alasannya', logUbah?.rincian?.alasan === 'Melengkapi nilai susulan sesudah semester 3.', JSON.stringify(logUbah?.rincian))

  cek('rollback data terkunci tanpa alasan ditolak', (await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: denganAlasan.isi.id } })).status === 400 && (await nilaiMhs2()) === 1)
  const rbTerkunci = await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: denganAlasan.isi.id, alasan: 'Salah memasukkan nilai, dibatalkan.' } })
  cek('rollback dengan alasan berhasil dan tercatat', rbTerkunci.isi.ok === true && (await nilaiMhs2()) === 0 && Boolean(await logAda('ROLLBACK_DATA_TERKUNCI', 'batch ' + denganAlasan.isi.id)), JSON.stringify(rbTerkunci.isi))

  // --- dosen tanpa angkatan terpilih: kelasnya angkatan yang sedang di semesternya, jadi yang sudah selesai bukan kelasnya ---
  const usulTerkunci = await dosen('/api/nilai/dosen', { metode: 'POST', isi: { entri: [{ nim: NIM2, komponenId: 'A1-MK-UAS', nilai: 70 }] } })
  cek(
    'dosen tanpa angkatan terpilih tidak bisa mengunggah untuk angkatan yang sudah selesai (bukan kelasnya)',
    usulTerkunci.status === 400 && /tidak terdaftar di kelas Anda/.test(usulTerkunci.isi.galat ?? ''),
    JSON.stringify(usulTerkunci.isi),
  )
  const dataDosenA = (await dosen('/api/data')).isi
  cek('dosen tanpa angkatan terpilih tidak melihat angkatan yang sudah selesai, tetap melihat yang berjalan', !dataDosenA.mahasiswa.some((m) => m.nim === NIM2) && dataDosenA.mahasiswa.some((m) => m.nim === NIM))
  cek('penolakan dosen tidak menulis nilai', (await nilaiMhs2()) === 0)

  // --- aspek final MANUAL pada angkatan yang belum terkunci: unggahan dosen diajukan ke super admin (25 Okt 2026) ---
  await db.penguncian.create({ data: { mahasiswaId, aspekId: 'A2', status: 'FINAL', olehId: adminId } })
  const unggahA2 = (alasan) => dosen('/api/nilai/dosen', { metode: 'POST', isi: { entri: [{ nim: NIM, komponenId: 'A2-MK-UTS', nilai: 77 }], alasan } })
  const nilaiA2 = () => db.nilai.count({ where: { mahasiswaId, komponenId: 'A2-MK-UTS' } })
  const dosenFinal = await unggahA2()
  cek('aspek final manual: unggahan dosen tanpa alasan ditahan (400)', dosenFinal.status === 400 && (await nilaiA2()) === 0, JSON.stringify(dosenFinal.isi))
  const dosenFinal2 = await unggahA2('Uji: nilai UTS dikoreksi sesudah peninjauan.')
  if (dosenFinal2.isi.permintaan?.id) {
    permintaanUji.push(Number(dosenFinal2.isi.permintaan.id.slice(2)))
    targetLog.push('permintaan ' + dosenFinal2.isi.permintaan.id)
  }
  cek(
    'aspek final manual: unggahan dosen menjadi permintaan ke super admin, nilainya belum berubah',
    dosenFinal2.status === 200 && dosenFinal2.isi.permintaan?.aksi === 'PERBAIKAN_NILAI_DOSEN' && dosenFinal2.isi.jumlah === 0 && (await nilaiA2()) === 0,
    JSON.stringify(dosenFinal2.isi),
  )
  const tolakA2 = await sa('/api/persetujuan/keputusan', {
    metode: 'POST',
    isi: { id: dosenFinal2.isi.permintaan?.id, keputusan: 'ditolak', catatan: 'Uji: nilai UTS diubah lewat Input Nilai.' },
  })
  cek('super admin menolak permintaan dosen: tidak ada yang berubah', tolakA2.isi.ok === true && (await nilaiA2()) === 0, JSON.stringify(tolakA2.isi))
  const ubahA2 = (alasan) =>
    sa('/api/nilai', {
      metode: 'POST',
      isi: { sumber: 'MK', semester: 1, angkatanId: angkatan.id, cara: 'manual', entri: [{ nim: NIM, komponenId: 'A2-MK-UTS', nilai: 77 }], alasan },
    })
  cek('aspek final manual: ubah tanpa alasan ditolak', (await ubahA2()).status === 400)
  const a2 = await ubahA2('Koreksi nilai UTS atas permintaan dosen.')
  cek('aspek final manual: dengan alasan diterima', a2.status === 200, JSON.stringify(a2.isi))
  targetLog.push('batch ' + a2.isi.id)
  cek('aspek tanpa tanda final manual tidak butuh alasan', (await kirimNilai(86)).status === 200)

  // --- penguncian aspek tercatat ---
  const logPenguncian = await db.logAktivitas.count({ where: { aksi: 'UBAH_PENGUNCIAN', target: 'mahasiswa ' + NIM } })
  cek('perubahan tanda penguncian aspek tercatat di log', logPenguncian >= 2, String(logPenguncian))

  /* ------------------------------ log aktivitas ------------------------------ */
  garis('9. LOG AKTIVITAS (BACA, FILTER, PAGINASI)')
  // Cara kerja log diuji sebagai super admin, yang membaca semuanya. Sejak 31 Okt 2026 admin biasa tidak membaca tindakan
  // Super Admin, padahal sebagian besar data uji di atas dibuat super admin; tampilan admin diuji di akhir bagian ini.
  const bacaLog = (isi) => sa('/api/log', { metode: 'POST', isi })
  const bacaLogAdmin = (isi) => admin('/api/log', { metode: 'POST', isi })
  const tanggalWib = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(d)
  const hariIni = tanggalWib(new Date())
  const besok = tanggalWib(new Date(Date.now() + 24 * 60 * 60 * 1000))

  // --- wewenang ---
  cek('tanpa sesi: log ditolak 401', (await tamu('/api/log', { metode: 'POST', isi: {} })).status === 401)
  cek('mahasiswa tidak boleh membaca log (403)', (await mhs('/api/log', { metode: 'POST', isi: {} })).status === 403)
  cek('dosen tidak boleh membaca log (403)', (await dosen('/api/log', { metode: 'POST', isi: {} })).status === 403)

  // --- masukan yang salah ditolak ---
  cek('jenis log tidak dikenal ditolak', (await bacaLog({ jenis: 'lain' })).status === 400)
  cek('aksi tidak dikenal ditolak', (await bacaLog({ jenis: 'aktivitas', aksi: 'HAPUS_SEMUA' })).status === 400)
  cek('tanggal berbentuk salah ditolak', (await bacaLog({ dari: '09-10-2026' })).status === 400)
  cek('tanggal yang tidak ada di kalender ditolak', (await bacaLog({ dari: '2026-02-31' })).status === 400)
  cek('tanggal awal sesudah tanggal akhir ditolak', (await bacaLog({ dari: '2026-10-10', sampai: '2026-10-01' })).status === 400)
  cek('halaman bukan bilangan bulat ditolak', (await bacaLog({ halaman: 'dua' })).status === 400)

  // --- perubahan nilai (AuditLog) ---
  const totalDb = await db.auditLog.count({ where: { mahasiswaId } })
  const semua = await bacaLog({ jenis: 'nilai', nim: NIM, ukuran: 100 })
  cek('jenis nilai: total sama dengan isi tabel AuditLog', semua.status === 200 && semua.isi.total === totalDb && semua.isi.baris.length === totalDb, JSON.stringify([totalDb, semua.isi.total]))
  cek('baris nilai memuat nama, aspek, nilai lama dan baru', semua.isi.baris.every((b) => b.nim === NIM && b.nama === 'Mahasiswa Uji' && b.aspek && b.komponen && 'nilaiLama' in b && 'nilaiBaru' in b))
  cek('urutan dari yang terbaru', semua.isi.baris.every((b, i, a) => i === 0 || a[i - 1].waktu >= b.waktu))
  cek('NIM tidak dikenal memberi hasil kosong, bukan semua', (await bacaLog({ jenis: 'nilai', nim: 'TIDAKADA' })).isi.total === 0)

  const jejakB1 = semua.isi.baris.find((b) => b.batchId === b1.isi.id)
  cek('jejak batch yang dibatalkan tetap tampil dan bertanda dibatalkan', jejakB1?.dibatalkan === true, JSON.stringify(jejakB1))
  cek('jejak batch yang masih berlaku tidak bertanda dibatalkan', semua.isi.baris.some((b) => b.dibatalkan === false))
  cek(
    'baris nilai menyebut nama komponen, kode aspek, cara masuk, dan siapa serta kapan batch-nya dibatalkan',
    Boolean(jejakB1?.komponenLabel) &&
      Boolean(jejakB1.aspekKode) &&
      jejakB1.cara === 'manual' &&
      jejakB1.pembatalan?.oleh === 'Super Admin' &&
      Boolean(jejakB1.pembatalan.waktu),
    JSON.stringify(jejakB1),
  )
  cek(
    'baris nilai membawa peran dan email pelakunya',
    semua.isi.baris.every((b) => b.aktorPeran && b.aktorEmail) && jejakB1?.aktorEmail === 'super.admin@umn.ac.id',
  )
  const jejakTerkunci = (await bacaLog({ jenis: 'nilai', nim: NIM2, ukuran: 100 })).isi.baris.find((b) => b.batchId === denganAlasan.isi.id)
  cek(
    'baris nilai data terkunci membawa alasannya dan alasan pembatalannya',
    jejakTerkunci?.alasan === 'Melengkapi nilai susulan sesudah semester 3.' &&
      jejakTerkunci.pembatalan?.alasan === 'Salah memasukkan nilai, dibatalkan.',
    JSON.stringify(jejakTerkunci),
  )

  // --- paginasi ---
  const hal1 = await bacaLog({ jenis: 'nilai', nim: NIM, ukuran: 2, halaman: 1 })
  const hal2 = await bacaLog({ jenis: 'nilai', nim: NIM, ukuran: 2, halaman: 2 })
  cek('paginasi: ukuran 2 memberi 2 baris dan jumlah halaman benar', hal1.isi.baris.length === 2 && hal1.isi.jumlahHalaman === Math.ceil(totalDb / 2), JSON.stringify([hal1.isi.baris.length, hal1.isi.jumlahHalaman]))
  cek('paginasi: halaman 2 berisi baris lain dan total tetap', hal2.isi.total === totalDb && hal2.isi.baris.every((b) => !hal1.isi.baris.some((x) => x.id === b.id)))
  const lewat = await bacaLog({ jenis: 'nilai', nim: NIM, ukuran: 2, halaman: 999 })
  cek('halaman di luar jangkauan kosong tanpa galat', lewat.status === 200 && lewat.isi.baris.length === 0 && lewat.isi.total === totalDb)
  cek('ukuran halaman dibatasi 100', (await bacaLog({ jenis: 'nilai', nim: NIM, ukuran: 5000 })).isi.ukuran === 100)

  // --- filter pelaku dan tanggal ---
  const totalAdmin = await db.auditLog.count({ where: { mahasiswaId, aktorId: adminId } })
  const olehAdmin = await bacaLog({ jenis: 'nilai', nim: NIM, aktorId: adminId, ukuran: 100 })
  cek('filter pelaku: hanya perubahan oleh admin', olehAdmin.isi.total === totalAdmin && olehAdmin.isi.total < totalDb && olehAdmin.isi.baris.every((b) => b.aktor === 'Admin'), JSON.stringify([totalAdmin, totalDb]))
  cek(
    'pilihan pelaku super admin = semua pelaku perubahan nilai',
    semua.isi.pilihanAktor.map((a) => a.id).sort((a, b) => a - b).join() ===
      (await db.auditLog.groupBy({ by: ['aktorId'] })).map((g) => g.aktorId).sort((a, b) => a - b).join(),
  )
  cek('filter tanggal hari ini (WIB) menemukan perubahan yang baru dibuat', (await bacaLog({ jenis: 'nilai', nim: NIM, dari: hariIni, sampai: hariIni })).isi.total === totalDb)
  cek('filter tanggal besok kosong', (await bacaLog({ jenis: 'nilai', nim: NIM, dari: besok })).isi.total === 0)
  cek('filter tanggal lampau kosong', (await bacaLog({ jenis: 'nilai', nim: NIM, dari: '2000-01-01', sampai: '2000-01-02' })).isi.total === 0)

  // --- semua tindakan (LogAktivitas) ---
  // Disaring per aksi: sejak setiap batch nilai ikut tercatat, catatan hari ini bisa melewati satu halaman 100 baris.
  const akt = await bacaLog({ jenis: 'aktivitas', aksi: 'KUNCI_ANGKATAN', dari: hariIni, ukuran: 100 })
  const barisKunci = akt.isi.baris.find((b) => b.aksi === 'KUNCI_ANGKATAN' && b.target === 'angkatan ' + ANG_A)
  cek('aktivitas: penguncian angkatan terbaca beserta pelakunya', akt.status === 200 && barisKunci?.aktor === 'Super Admin' && barisKunci.rincian?.label === 'Uji A ' + SUF, JSON.stringify(barisKunci))
  cek(
    'aktivitas: pelaku membawa peran dan email akunnya',
    barisKunci?.aktorPeran === 'SUPER_ADMIN' && barisKunci.aktorEmail === 'super.admin@umn.ac.id',
    JSON.stringify(barisKunci),
  )
  cek(
    'pilihan pelaku membedakan admin lewat email (nama semua admin sama)',
    akt.isi.pilihanAktor.some((a) => a.email === EMAIL_ADMIN && a.nama === 'Admin' && a.peran === 'ADMIN'),
    JSON.stringify(akt.isi.pilihanAktor),
  )
  const aktUbah = await bacaLog({ jenis: 'aktivitas', aksi: 'UBAH_DATA_TERKUNCI', dari: hariIni, ukuran: 100 })
  const barisUbah = aktUbah.isi.baris.find((b) => b.aksi === 'UBAH_DATA_TERKUNCI' && b.target === 'batch ' + denganAlasan.isi.id)
  cek('aktivitas: alasan perubahan data terkunci terbaca', barisUbah?.rincian?.alasan === 'Melengkapi nilai susulan sesudah semester 3.', JSON.stringify(barisUbah))
  const aktSimpan = await bacaLog({ jenis: 'aktivitas', aksi: 'SIMPAN_NILAI', dari: hariIni, ukuran: 100 })
  cek(
    'aktivitas: simpan nilai bisa disaring dan memuat batch uji',
    aktSimpan.isi.baris.length > 0 &&
      aktSimpan.isi.baris.every((b) => b.aksi === 'SIMPAN_NILAI') &&
      aktSimpan.isi.baris.some((b) => b.target === 'batch ' + b2.isi.id),
  )
  const hanyaKunci = await bacaLog({ jenis: 'aktivitas', aksi: 'KUNCI_ANGKATAN', ukuran: 100 })
  cek('filter aksi hanya mengembalikan aksi itu', hanyaKunci.isi.baris.length > 0 && hanyaKunci.isi.baris.every((b) => b.aksi === 'KUNCI_ANGKATAN'))
  cek('daftar pilihan aksi tersedia untuk layar', akt.isi.pilihanAksi?.includes('UBAH_PENGUNCIAN'))

  // --- yang dibaca admin biasa: tanpa tindakan Super Admin (31 Okt 2026) ---
  const idAkunSuper = (await db.pengguna.findMany({ where: { peran: 'SUPER_ADMIN' }, select: { id: true } })).map((p) => p.id)
  const nilaiAdmin = await bacaLogAdmin({ jenis: 'nilai', nim: NIM, ukuran: 100 })
  const totalBukanSuper = await db.auditLog.count({ where: { mahasiswaId, aktorId: { notIn: idAkunSuper } } })
  cek(
    'admin: perubahan nilai tanpa yang dilakukan Super Admin',
    nilaiAdmin.status === 200 &&
      totalDb > totalBukanSuper &&
      nilaiAdmin.isi.total === totalBukanSuper &&
      nilaiAdmin.isi.baris.every((b) => b.aktorPeran !== 'SUPER_ADMIN'),
    JSON.stringify([totalDb, totalBukanSuper, nilaiAdmin.isi.total]),
  )
  // Pilihan pelaku admin: siapa pun selain Super Admin yang pernah mengubah nilai mahasiswa yang terlihat olehnya
  // (angkatan yang tersembunyi baginya tidak ikut, lihat bagian 23).
  const tersembunyiLog = (await admin('/api/data')).isi.angkatanTersembunyi ?? []
  const mhsTersembunyiLog = (await db.mahasiswa.findMany({ where: { angkatanId: { in: tersembunyiLog } }, select: { id: true } })).map((m) => m.id)
  const pelakuTerlihat = (
    await db.auditLog.groupBy({ by: ['aktorId'], where: { mahasiswaId: { notIn: mhsTersembunyiLog }, aktorId: { notIn: idAkunSuper } } })
  )
    .map((g) => g.aktorId)
    .sort((a, b) => a - b)
  cek(
    'admin: pilihan pelaku perubahan nilai tanpa Super Admin dan tanpa angkatan yang tersembunyi',
    nilaiAdmin.isi.pilihanAktor.map((a) => a.id).sort((a, b) => a - b).join() === pelakuTerlihat.join(),
    JSON.stringify([nilaiAdmin.isi.pilihanAktor.map((a) => a.id), pelakuTerlihat]),
  )
  const aktAdmin = await bacaLogAdmin({ jenis: 'aktivitas', dari: hariIni, ukuran: 100 })
  cek(
    'admin: tab aktivitas tanpa tindakan Super Admin, termasuk di pilihan pelaku',
    aktAdmin.status === 200 &&
      aktAdmin.isi.baris.every((b) => b.aktorPeran !== 'SUPER_ADMIN') &&
      !aktAdmin.isi.pilihanAktor.some((a) => idAkunSuper.includes(a.id)),
  )
  cek(
    'admin: penguncian ANG_A oleh Super Admin tidak terbaca, padahal ada untuk Super Admin',
    Boolean(barisKunci) &&
      !(await bacaLogAdmin({ jenis: 'aktivitas', aksi: 'KUNCI_ANGKATAN', ukuran: 100 })).isi.baris.some(
        (b) => b.target === 'angkatan ' + ANG_A,
      ),
  )
  cek(
    'admin: memilih akun Super Admin sebagai pelaku lewat API memberi hasil kosong',
    (await bacaLogAdmin({ jenis: 'nilai', aktorId: idAkunSuper[0] })).isi.total === 0 &&
      (await bacaLogAdmin({ jenis: 'aktivitas', aktorId: idAkunSuper[0] })).isi.total === 0,
  )
  cek('membaca log tidak mengubah isi tabel', (await db.auditLog.count({ where: { mahasiswaId } })) === totalDb)

  /* ------------------------------ ringkasan angkatan ------------------------------ */
  garis('10. RINGKASAN ANGKATAN')
  const ringkasan = async () => (await admin('/api/angkatan')).isi.angkatan ?? []
  const dari = (daftar, id) => daftar.find((a) => a.angkatanId === id)

  cek('tanpa sesi: ringkasan angkatan ditolak 401', (await tamu('/api/angkatan')).status === 401)
  cek('mahasiswa tidak boleh melihat ringkasan (403)', (await mhs('/api/angkatan')).status === 403)
  cek('dosen tidak boleh melihat ringkasan (403)', (await dosen('/api/angkatan')).status === 403)

  // Angkatan C: lama (boleh dikunci) dan SELURUH komponennya terisi, jadi lengkap.
  await db.angkatan.create({ data: { id: ANG_C, tahun: 2024, label: 'Uji C ' + SUF, periodeTahun: '2024/2025', periodeSemester: 'GANJIL' } })
  await bukaAngkatanUji([ANG_C])
  const akunUji3 = await db.pengguna.create({
    data: {
      email: EMAIL3,
      passwordHash: 'tidak-dipakai',
      peran: 'MAHASISWA',
      mahasiswa: { create: { nim: NIM3, nama: 'Mahasiswa Uji Lengkap', prodiId: prodi.id, angkatanId: ANG_C } },
    },
    include: { mahasiswa: true },
  })
  await db.nilai.createMany({
    data: KOMPONEN.map((k) => ({ mahasiswaId: akunUji3.mahasiswa.id, komponenId: k.id, nilai: 80, penilaiId: adminId })),
  })

  const rg = await ringkasan()
  const gA = dari(rg, ANG_A)
  const gB = dari(rg, ANG_B)
  const gC = dari(rg, ANG_C)
  cek('ringkasan memuat semua angkatan uji', Boolean(gA && gB && gC), JSON.stringify(rg.map((a) => a.angkatanId)))
  cek('angkatan yang sudah ada di basis data ikut tampil', rg.some((a) => a.angkatanId === angkatan.id))
  cek('urutan: periode masuk terbaru lebih dulu', rg.findIndex((a) => a.angkatanId === ANG_B) < rg.findIndex((a) => a.angkatanId === ANG_A))

  cek(
    'angkatan terkunci: pencatat dan waktu kunci terbaca',
    gA?.status === 'terkunci' && gA.dikunciOleh === 'Super Admin' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(gA.dikunciPada ?? ''),
    JSON.stringify(gA),
  )
  cek('angkatan aktif: belum ada pencatat kunci', gB?.status === 'aktif' && gB.dikunciOleh === null && gB.dikunciPada === null)
  cek('angkatan masih semester 3: belum boleh dikunci beserta alasannya', gB?.bolehDikunci === false && /semester/i.test(gB.alasanTidakBoleh ?? ''), JSON.stringify(gB))
  cek('angkatan kosong: tanpa persentase dan tidak dianggap lengkap', gB?.jumlahMahasiswa === 0 && gB.kelengkapan.persen === null && gB.semuaLengkap === false)

  cek('jumlah mahasiswa benar', gA?.jumlahMahasiswa === 1 && gC?.jumlahMahasiswa === 1)
  const terisiA = await db.nilai.count({ where: { mahasiswaId: mahasiswaId2 } })
  cek(
    'angkatan dengan sel bolong: tidak lengkap, hitungan komponen sesuai tabel Nilai',
    gA?.semuaLengkap === false &&
      gA.kelengkapan.mahasiswaBolong === 1 &&
      gA.kelengkapan.komponenTerisi === terisiA &&
      gA.kelengkapan.persen === Math.round((terisiA / gA.kelengkapan.komponenTotal) * 1000) / 10,
    JSON.stringify(gA?.kelengkapan),
  )
  cek('angkatan bolong tidak ditandai siap kunci otomatis', gA?.siapKunciOtomatis === false)
  cek('persentase tidak pernah 100 selama masih ada yang bolong', gA?.kelengkapan.persen < 100)
  cek(
    'angkatan lengkap dan boleh dikunci: ditandai siap kunci otomatis',
    gC?.semuaLengkap === true && gC.kelengkapan.persen === 100 && gC.bolehDikunci === true && gC.siapKunciOtomatis === true,
    JSON.stringify(gC),
  )
  cek('ringkasan hanya membaca: angkatan lengkap tetap AKTIF', (await db.angkatan.findUnique({ where: { id: ANG_C } })).status === 'AKTIF')
  cek('dibaca ulang hasilnya sama', JSON.stringify(dari(await ringkasan(), ANG_C)) === JSON.stringify(gC))

  /* ------------------------------ akses cetak sertifikat ------------------------------ */
  garis('11. AKSES CETAK SERTIFIKAT DUA LAPIS')
  // Rapat 24 Okt 2026: mahasiswa yang memenuhi seluruh syarat meminta akses cetak, admin biasa meneruskannya dengan
  // rekomendasi dan alasan (keputusan 26 Okt 2026), super admin memutuskan lapis kedua. NIM3 (seluruh komponennya terisi di bagian 10) dibuat layak dengan mengesahkan
  // angkatannya langsung di basis data; mahasiswa uji (semester 2) tetap belum layak.
  await db.angkatan.update({ where: { id: ANG_C }, data: { status: 'TERKUNCI', dikunciOleh: saId, dikunciPada: new Date() } })
  await db.pengguna.update({ where: { id: akunUji3.id }, data: { passwordHash: await bcrypt.hash('umn12345', 10) } })
  targetLog.push('mahasiswa ' + NIM3)
  const mhs3 = peramban()
  cek('mahasiswa yang layak masuk', (await mhs3('/api/masuk', { metode: 'POST', isi: { email: EMAIL3, password: 'umn12345' } })).status === 200)

  // Peninjauan cetak (sesudah ditolak atau dicabut) wajib membawa penjelasan mahasiswa sejak 18 Nov 2026.
  const minta = (p, penjelasan) => p('/api/sertifikat', { metode: 'POST', isi: penjelasan === undefined ? {} : { penjelasan } })
  const putuskanS = (p, isi) => p('/api/sertifikat/keputusan', { metode: 'POST', isi })
  const permintaanNim3 = async (p) => (await p('/api/data')).isi.sertifikat?.find((x) => x.nim === NIM3) ?? null

  const belumLayak = await minta(mhs)
  cek('mahasiswa yang belum layak tidak bisa meminta (409)', belumLayak.status === 409 && /belum bisa diminta/.test(belumLayak.isi.galat ?? ''), JSON.stringify(belumLayak.isi))
  cek('admin tidak memakai pintu permintaan mahasiswa (403)', (await minta(admin)).status === 403)
  cek('dosen tidak boleh memutuskan akses cetak (403)', (await putuskanS(dosen, {})).status === 403)
  cek('mahasiswa tidak boleh memutuskan akses cetak (403)', (await putuskanS(mhs3, {})).status === 403)

  const s1 = await minta(mhs3)
  cek('mahasiswa yang layak meminta akses cetak', s1.status === 200 && /^S-\d+$/.test(s1.isi.id ?? ''), JSON.stringify(s1.isi))
  const barisS1 = s1.isi.id ? await db.permintaanSertifikat.findUnique({ where: { id: Number(s1.isi.id.slice(2)) } }) : null
  cek('permintaan pertama tidak wajib berpenjelasan (kolomnya kosong)', barisS1 !== null && barisS1.penjelasan === null)
  cek('permintaan kedua selagi berjalan ditolak (409)', (await minta(mhs3)).status === 409)
  const logMinta = await db.logAktivitas.findMany({ where: { aksi: 'MINTA_SERTIFIKAT', target: { in: ['mahasiswa ' + NIM3, 'mahasiswa ' + NIM] } } })
  cek(
    'permintaan akses cetak tercatat atas nama mahasiswa beserta nilai akhirnya; yang ditolak tidak tercatat',
    logMinta.length === 1 &&
      logMinta[0].aktorId === akunUji3.id &&
      logMinta[0].target === 'mahasiswa ' + NIM3 &&
      logMinta[0].rincian?.permintaan === s1.isi.id &&
      typeof logMinta[0].rincian.nilaiAkhir === 'number',
    JSON.stringify(logMinta.map((l) => [l.target, l.rincian])),
  )
  cek('admin melihat permintaannya menunggu lapis pertama', (await permintaanNim3(admin))?.status === 'menunggu_admin')
  cek('mahasiswa lain tidak menerima permintaan ini', (await mhs('/api/data')).isi.sertifikat.length === 0)
  cek('dosen tidak menerima data sertifikat', (await dosen('/api/data')).isi.sertifikat.length === 0)
  cek('super admin belum bisa memutuskan lapis pertama', (await putuskanS(sa, { id: s1.isi.id, keputusan: 'disetujui' })).isi.ok === false)
  // Keputusan 26 Okt 2026: admin tidak menyetujui atau menolak sendiri, selalu meneruskan dengan rekomendasi dan alasan.
  cek(
    'admin tidak bisa menolak sendiri (400)',
    (await putuskanS(admin, { id: s1.isi.id, keputusan: 'ditolak', catatan: 'Uji: admin mencoba menolak.' })).status === 400,
  )
  cek('admin tidak bisa menyetujui langsung (400)', (await putuskanS(admin, { id: s1.isi.id, keputusan: 'disetujui' })).status === 400)
  cek(
    'rekomendasi yang tidak dikenal ditolak (400)',
    (await putuskanS(admin, { id: s1.isi.id, keputusan: 'toString', catatan: 'Uji: rekomendasi yang aneh.' })).status === 400,
  )
  cek(
    'meneruskan dengan alasan kurang dari 10 karakter ditolak (400)',
    (await putuskanS(admin, { id: s1.isi.id, keputusan: 'tidak_disarankan', catatan: 'pendek' })).status === 400 &&
      (await permintaanNim3(admin))?.status === 'menunggu_admin',
  )
  const teruskanTidak = await putuskanS(admin, { id: s1.isi.id, keputusan: 'tidak_disarankan', catatan: 'Uji: nilai sikap belum diperiksa prodi.' })
  const sTidak = await permintaanNim3(sa)
  const barisTidak = await db.permintaanSertifikat.findUnique({ where: { id: Number(s1.isi.id.slice(2)) } })
  cek(
    'admin meneruskan dengan rekomendasi tidak disarankan; super admin membaca rekomendasi dan alasannya',
    teruskanTidak.isi.ok === true &&
      sTidak?.status === 'menunggu_superadmin' &&
      sTidak.lapis1?.oleh === 'Admin' &&
      sTidak.lapis1?.saran === 'tidak_disarankan' &&
      sTidak.lapis1?.catatan === 'Uji: nilai sikap belum diperiksa prodi.' &&
      barisTidak?.adminSaran === false &&
      barisTidak?.adminCatatan === 'Uji: nilai sikap belum diperiksa prodi.',
    JSON.stringify(sTidak),
  )
  const sMhsTidak = await permintaanNim3(mhs3)
  cek(
    'mahasiswa tidak menerima rekomendasi dan alasan admin',
    sMhsTidak?.status === 'menunggu_superadmin' && Boolean(sMhsTidak.lapis1) && !('saran' in sMhsTidak.lapis1) && !('catatan' in sMhsTidak.lapis1),
    JSON.stringify(sMhsTidak?.lapis1),
  )
  cek(
    'super admin tidak memakai rekomendasi admin (400)',
    (await putuskanS(sa, { id: s1.isi.id, keputusan: 'disarankan', catatan: 'Uji: super admin merekomendasikan.' })).status === 400,
  )
  cek(
    'super admin menolak dengan alasan kurang dari 10 karakter ditolak (400)',
    (await putuskanS(sa, { id: s1.isi.id, keputusan: 'ditolak', catatan: 'pendek' })).status === 400,
  )
  const tolakS = await putuskanS(sa, { id: s1.isi.id, keputusan: 'ditolak', catatan: 'Uji: nilai belum diperiksa prodi.' })
  const sDitolak = await permintaanNim3(mhs3)
  cek(
    'super admin menolak dengan alasan, mahasiswa membaca alasan dan penolaknya',
    tolakS.isi.ok === true && sDitolak?.status === 'ditolak' && sDitolak.ditolak?.catatan === 'Uji: nilai belum diperiksa prodi.' && sDitolak.ditolak?.oleh === 'Super Admin',
    JSON.stringify(sDitolak),
  )

  const tanpaPenjelasan = await minta(mhs3)
  cek(
    'peninjauan sesudah ditolak tanpa penjelasan ditolak (400) dan tidak membuat permintaan',
    tanpaPenjelasan.status === 400 &&
      /Penjelasan wajib diisi, minimal 10 karakter/.test(tanpaPenjelasan.isi.galat ?? '') &&
      (await permintaanNim3(mhs3))?.id === s1.isi.id,
    JSON.stringify(tanpaPenjelasan.isi),
  )
  cek('penjelasan kurang dari 10 karakter ditolak (400)', (await minta(mhs3, 'pendek')).status === 400)
  cek('penjelasan lebih dari 1000 karakter ditolak (400)', (await minta(mhs3, 'x'.repeat(1001))).status === 400)
  const PENJELASAN_UJI = 'Uji: nilai akhir sudah diperiksa prodi.'
  const s2 = await minta(mhs3, '  ' + PENJELASAN_UJI + '  ')
  cek('sesudah ditolak mahasiswa boleh meminta lagi', s2.status === 200 && s2.isi.id !== s1.isi.id, JSON.stringify(s2.isi))
  cek('yang dikirim ke layar permintaan terbaru', (await permintaanNim3(mhs3))?.id === s2.isi.id)
  cek(
    'penjelasan tersimpan tanpa spasi tepi dan terbaca mahasiswa, admin, dan super admin',
    (await permintaanNim3(mhs3))?.penjelasan === PENJELASAN_UJI &&
      (await permintaanNim3(admin))?.penjelasan === PENJELASAN_UJI &&
      (await permintaanNim3(sa))?.penjelasan === PENJELASAN_UJI,
  )
  const logPeninjauan = await db.logAktivitas.findFirst({ where: { aksi: 'MINTA_SERTIFIKAT', target: 'mahasiswa ' + NIM3 }, orderBy: { id: 'desc' } })
  cek(
    'penjelasan ikut tercatat di log permintaan',
    logPeninjauan?.rincian?.permintaan === s2.isi.id && logPeninjauan?.rincian?.penjelasan === PENJELASAN_UJI,
    JSON.stringify(logPeninjauan?.rincian),
  )

  // Kelayakan dihitung ulang saat memutuskan: satu nilai yang hilang menahan persetujuan.
  const satuNilai = await db.nilai.findFirst({ where: { mahasiswaId: akunUji3.mahasiswa.id } })
  await db.nilai.delete({ where: { id: satuNilai.id } })
  const tidakLayakLagi = await putuskanS(admin, { id: s2.isi.id, keputusan: 'disarankan', catatan: 'Uji: semua aspek final.' })
  cek(
    'rekomendasi disarankan ditahan bila syaratnya tidak lagi terpenuhi (409)',
    tidakLayakLagi.status === 409 && /tidak memenuhi syarat/.test(tidakLayakLagi.isi.galat ?? '') && (await permintaanNim3(admin))?.status === 'menunggu_admin',
    JSON.stringify(tidakLayakLagi.isi),
  )
  await db.nilai.create({
    data: { mahasiswaId: satuNilai.mahasiswaId, komponenId: satuNilai.komponenId, nilai: satuNilai.nilai, penilaiId: satuNilai.penilaiId, batchId: satuNilai.batchId },
  })

  const teruskanS = await putuskanS(admin, { id: s2.isi.id, keputusan: 'disarankan', catatan: 'Uji: semua aspek final.' })
  const sLapis1 = await permintaanNim3(sa)
  cek(
    'admin meneruskan ke super admin dengan rekomendasi disarankan',
    teruskanS.isi.ok === true && sLapis1?.status === 'menunggu_superadmin' && sLapis1.lapis1?.oleh === 'Admin' && sLapis1.lapis1?.saran === 'disarankan',
    JSON.stringify(sLapis1),
  )
  cek(
    'admin tidak bisa memutuskan lapis kedua',
    (await putuskanS(admin, { id: s2.isi.id, keputusan: 'disarankan', catatan: 'Uji: meneruskan dua kali.' })).isi.ok === false,
  )
  const siapS = await putuskanS(sa, { id: s2.isi.id, keputusan: 'disetujui' })
  const sSiap = await permintaanNim3(mhs3)
  cek(
    'super admin menyetujui: siap dicetak',
    siapS.isi.ok === true && sSiap?.status === 'siap_dicetak' && sSiap.lapis2?.oleh === 'Super Admin',
    JSON.stringify(sSiap),
  )
  cek(
    'tidak bisa diputuskan dua kali',
    (await putuskanS(sa, { id: s2.isi.id, keputusan: 'ditolak', catatan: 'Uji: diputuskan dua kali.' })).isi.ok === false,
  )
  cek('yang sudah siap dicetak tidak bisa diminta lagi (409)', (await minta(mhs3)).status === 409)
  const logS = await db.logAktivitas.findMany({ where: { target: 'mahasiswa ' + NIM3 }, orderBy: { id: 'asc' } })
  cek(
    'tiap keputusan tercatat di log beserta lapis dan rekomendasinya',
    logS
      .filter((l) => l.aksi === 'TERUSKAN_SERTIFIKAT')
      .map((l) => l.rincian?.lapis + ':' + l.rincian?.rekomendasi)
      .join() === '1:Tidak disarankan,1:Disarankan' &&
      logS.filter((l) => l.aksi === 'TOLAK_SERTIFIKAT').map((l) => l.rincian?.lapis).join() === '2' &&
      logS.filter((l) => l.aksi === 'SETUJUI_SERTIFIKAT').map((l) => l.rincian?.lapis).join() === '2',
    JSON.stringify(logS.map((l) => [l.aksi, l.rincian?.lapis, l.rincian?.rekomendasi])),
  )

  // Sesudah Siap dicetak: setiap pembukaan cetak tercatat, admin atau super admin bisa mencabut aksesnya langsung.
  const cetakS = (p, id = s2.isi.id) => p('/api/sertifikat/cetak', { metode: 'POST', isi: { id } })
  const cabutS = (p, alasan, id = s2.isi.id) => p('/api/sertifikat/cabut', { metode: 'POST', isi: { id, alasan } })
  cek('mahasiswa lain tidak bisa mencetak permintaan ini (404)', (await cetakS(mhs)).status === 404)
  cek('dosen tidak boleh membuka pintu cetak (403)', (await cetakS(dosen)).status === 403)
  const c1 = await cetakS(mhs3)
  const c2 = await cetakS(admin)
  const sCetak = await permintaanNim3(admin)
  cek(
    'setiap pembukaan cetak tercatat, oleh mahasiswa maupun admin',
    c1.isi.ok === true && c2.isi.jumlahCetak === 2 && sCetak?.cetak?.jumlah === 2 && sCetak.cetak.oleh === 'Admin' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(sCetak.cetak.terakhir ?? ''),
    JSON.stringify([c1.isi, c2.isi, sCetak?.cetak]),
  )
  cek('mahasiswa tidak boleh mencabut (403)', (await cabutS(mhs3, 'Uji: mencoba mencabut sendiri.')).status === 403)
  cek('mencabut dengan alasan kurang dari 10 karakter ditolak (400)', (await cabutS(admin, 'pendek')).status === 400)
  const cabut1 = await cabutS(admin, 'Uji: ada laporan sikap dari dosen wali.')
  const sDicabut = await permintaanNim3(mhs3)
  cek(
    'admin mencabut, mahasiswa membaca alasan dan pencabutnya',
    cabut1.isi.ok === true && sDicabut?.status === 'dicabut' && sDicabut.dicabut?.alasan === 'Uji: ada laporan sikap dari dosen wali.' && sDicabut.dicabut?.oleh === 'Admin',
    JSON.stringify(sDicabut),
  )
  cek('mencabut yang sudah dicabut tidak berlaku', (await cabutS(sa, 'Uji: mencabut lagi yang sudah dicabut.')).isi.ok === false)
  const cetakDicabut = await cetakS(mhs3)
  cek(
    'sesudah dicabut pencetakan ditolak (409), juga dari halaman yang dimuat sebelumnya',
    cetakDicabut.status === 409 && /dicabut/.test(cetakDicabut.isi.galat ?? ''),
    JSON.stringify(cetakDicabut.isi),
  )
  cek('pencetakan yang ditolak tidak dihitung', (await db.permintaanSertifikat.findUnique({ where: { id: Number(s2.isi.id.slice(2)) } }))?.jumlahCetak === 2)
  const logCabutSertifikat = await db.logAktivitas.findFirst({ where: { aksi: 'CABUT_SERTIFIKAT', target: 'mahasiswa ' + NIM3 } })
  cek(
    'pencabutan tercatat di log beserta alasan dan jumlah cetak saat itu',
    logCabutSertifikat?.rincian?.jumlahCetak === 2 && /laporan sikap/.test(logCabutSertifikat?.rincian?.alasan ?? ''),
    JSON.stringify(logCabutSertifikat?.rincian),
  )
  cek('kedua pembukaan cetak tercatat di log', (await db.logAktivitas.count({ where: { aksi: 'CETAK_SERTIFIKAT', target: 'mahasiswa ' + NIM3 } })) === 2)
  cek('peninjauan sesudah dicabut tanpa penjelasan ditolak (400)', (await minta(mhs3)).status === 400)
  const s3 = await minta(mhs3, 'Uji: laporan sikap sudah diselesaikan bersama dosen wali.')
  cek('sesudah dicabut mahasiswa boleh meminta lagi', s3.status === 200 && s3.isi.id !== s2.isi.id, JSON.stringify(s3.isi))
  await putuskanS(admin, { id: s3.isi.id, keputusan: 'disarankan', catatan: 'Uji: semua aspek final.' })
  await putuskanS(sa, { id: s3.isi.id, keputusan: 'disetujui' })
  const cabutSuper = await cabutS(sa, 'Uji: dicabut oleh super admin.', s3.isi.id)
  cek(
    'super admin juga bisa mencabut langsung',
    cabutSuper.isi.ok === true && (await permintaanNim3(sa))?.dicabut?.oleh === 'Super Admin',
    JSON.stringify(cabutSuper.isi),
  )

  /* ------------------------------ kurikulum ------------------------------ */
  garis('12. KURIKULUM DARI BASIS DATA')
  const kur = await ambilKurikulum()
  cek('basis data sudah di-seed: penanda versi ada', kur?.versi >= 1, JSON.stringify(kur?.versi ?? null))
  cek('setiap aspek punya minimal satu komponen aktif', getAspekList().every((a) => kur?.komponen.some((k) => k.aspekId === a.id)))
  cek(
    'bentuk tiap komponen sesuai yang dibaca kode',
    Boolean(
      kur?.komponen.every(
        (k) =>
          ['PDP', 'MK', 'ENGAGEMENT'].includes(k.sumber) &&
          ['kognitif', 'afektif'].includes(k.ranah) &&
          ['resmi', 'draft'].includes(k.status) &&
          (k.sumber !== 'MK' || Boolean(k.jenis)),
      ),
    ),
  )
  cek(
    'kurikulum yang terpasang di proses ini sama dengan isi basis data',
    JSON.stringify(KOMPONEN.map((k) => k.id)) === JSON.stringify(kur?.komponen.map((k) => k.id)),
  )

  // Indikator sementara dan dua timpaan pengaturan; begitu versi naik, pintu API berikutnya harus memakainya.
  const ambangAwal = CONFIG.AMBANG_SERTIFIKAT
  konfigurasiAsli = Object.fromEntries(
    await Promise.all(KONFIGURASI_UJI.map(async (kunci) => [kunci, await db.konfigurasi.findUnique({ where: { kunci } })])),
  )
  await db.indikator.create({
    data: { id: IND_UJI, aspekId: 'A1', label: 'Indikator uji ' + SUF, ranah: 'afektif', sumber: ['bukti uji'], urutan: 999 },
  })
  for (const [kunci, nilai] of [['AMBANG_SERTIFIKAT', 75], ['TOTAL_SEMESTER_PROGRAM', 9]]) {
    await db.konfigurasi.upsert({ where: { kunci }, update: { nilai }, create: { kunci, nilai } })
  }
  await naikkanVersi()
  await admin('/api/data')
  cek('pintu API memuat ulang kurikulum begitu versinya naik', getIndikator('A1').some((x) => x.id === IND_UJI && x.sumber[0] === 'bukti uji'))
  cek('pengaturan dari tabel Konfigurasi menimpa CONFIG', CONFIG.AMBANG_SERTIFIKAT === 75, String(CONFIG.AMBANG_SERTIFIKAT))
  cek('kunci di luar daftar yang boleh diubah diabaikan', CONFIG.TOTAL_SEMESTER_PROGRAM === 3, String(CONFIG.TOTAL_SEMESTER_PROGRAM))
  const master = await ambilMaster()
  cek(
    'data master untuk halaman membawa kurikulum yang sama',
    Boolean(master.kurikulum?.indikator.some((x) => x.id === IND_UJI)) && master.kurikulum.konfigurasi.AMBANG_SERTIFIKAT === 75,
  )

  await pulihkanKurikulum()
  await admin('/api/data')
  cek(
    'setelah dikembalikan: indikator uji hilang, ambang kembali seperti semula',
    !getIndikator('A1').some((x) => x.id === IND_UJI) && CONFIG.AMBANG_SERTIFIKAT === ambangAwal,
    String(CONFIG.AMBANG_SERTIFIKAT),
  )

  // Tanpa isi (basis data belum di-seed atau gagal dibaca), kurikulum dan CONFIG kembali ke bawaan kode.
  isiKurikulum({})
  cek(
    'tanpa isi dari basis data, bawaan kode yang dipakai',
    JSON.stringify(KOMPONEN) === JSON.stringify(KOMPONEN_BAWAAN) && CONFIG.AMBANG_SERTIFIKAT === 70,
  )
  isiKurikulum(kur)

  /* ------------------------------ bobot ------------------------------ */
  garis('13. BOBOT KURIKULUM')
  await admin('/api/data') // memasang kurikulum dan versinya dari basis data, seperti halaman
  komponenA1Asli = await db.komponen.findMany({
    where: { aspekId: 'A1' },
    select: { id: true, bobot: true, diubahOleh: true, diubahPada: true },
  })
  const idA1 = getKomponen('A1').map((k) => k.id)
  const susunanAwal = susunanBobot()
  const versiAwal = KURIKULUM_TERPASANG.versi
  // Porsi yang sengaja tidak rata: komponen pertama 40, sisanya 15.
  const a1Manual = Object.fromEntries(idA1.map((id, i) => [id, i === 0 ? 40 : 15]))
  // Lewat super admin: bobot menggeser nilai semua angkatan, termasuk yang sudah lewat Semester 3, dan
  // simpanan admin biasa untuk itu menunggu persetujuan (diuji di bagian 15).
  const kirimBobot = (aspekA1, isi = {}) =>
    sa('/api/kurikulum/bobot', {
      metode: 'POST',
      isi: {
        versi: KURIKULUM_TERPASANG.versi,
        pengaturan: susunanAwal.pengaturan,
        aspek: { ...susunanAwal.aspek, A1: aspekA1 },
        alasan: 'Uji otomatis perubahan bobot A.1',
        ...isi,
      },
    })
  const logBobot = (v) => db.logAktivitas.findFirst({ where: { aksi: 'UBAH_BOBOT', target: 'kurikulum versi ' + v } })

  cek('basis data sudah memegang kurikulum (versi ada)', versiAwal >= 1, String(versiAwal))
  cek(
    'dosen tidak boleh mengubah bobot (403)',
    (await dosen('/api/kurikulum/bobot', { metode: 'POST', isi: { aspek: {}, pengaturan: {} } })).status === 403,
  )
  cek('jumlah porsi bukan 100 ditolak', (await kirimBobot({ ...a1Manual, [idA1[0]]: 39 })).status === 400)
  cek('versi basi ditolak (409)', (await kirimBobot(a1Manual, { versi: versiAwal + 99 })).status === 409)

  const simpan1 = await kirimBobot(a1Manual)
  const log1 = simpan1.status === 200 ? await logBobot(simpan1.isi.versi) : null
  if (log1) logBobotUji.push(log1.id)
  cek('bobot manual A.1 tersimpan, versi naik', simpan1.status === 200 && simpan1.isi.versi === versiAwal + 1, JSON.stringify(simpan1.isi).slice(0, 300))
  const barisA1 = await db.komponen.findMany({ where: { aspekId: 'A1' } })
  cek(
    'kolom bobot dan jejak pengubah di tabel Komponen terisi',
    barisA1.every((k) => k.bobot === a1Manual[k.id] && k.diubahPada != null && k.diubahOleh != null),
  )
  cek(
    'jawaban membawa kurikulum baru',
    simpan1.isi.kurikulum?.komponen.filter((k) => k.aspekId === 'A1').every((k) => k.bobot === a1Manual[k.id]) === true,
  )
  cek(
    'log UBAH_BOBOT mencatat alasan, sebelum, dan sesudah',
    log1?.rincian?.alasan === 'Uji otomatis perubahan bobot A.1' &&
      log1.rincian.aspek?.[0]?.aspekId === 'A1' &&
      JSON.stringify(log1.rincian.aspek[0].sebelum) === JSON.stringify(susunanAwal.aspek.A1) &&
      log1.rincian.aspek[0].sesudah?.[idA1[0]] === 40 &&
      typeof log1.rincian.dampak?.berubah === 'number',
    JSON.stringify(log1?.rincian ?? null).slice(0, 300),
  )
  await admin('/api/data')
  cek('pintu API berikutnya menghitung dengan bobot baru', Math.abs(bobotKomponen('A1')[idA1[0]] - 40) < 1e-9, JSON.stringify(bobotKomponen('A1')))
  cek('halaman lama (versi sebelum simpan) ditolak (409)', (await kirimBobot(null, { versi: versiAwal })).status === 409)
  // Bobot ini disimpan super admin: terbaca di Log Aktivitas super admin, tidak di Log Aktivitas admin biasa.
  const aktBobot = await sa('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', aksi: 'UBAH_BOBOT' } })
  cek(
    'log bobot bisa disaring lewat /api/log',
    aktBobot.status === 200 && aktBobot.isi.baris?.some((b) => b.target === log1?.target),
    JSON.stringify(aktBobot.isi).slice(0, 200),
  )
  const aktBobotAdmin = await admin('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', aksi: 'UBAH_BOBOT' } })
  cek(
    'log bobot oleh super admin tidak terbaca admin biasa',
    aktBobotAdmin.status === 200 && !aktBobotAdmin.isi.baris?.some((b) => b.target === log1?.target),
  )

  const simpan2 = await kirimBobot(susunanAwal.aspek.A1)
  const log2 = simpan2.status === 200 ? await logBobot(simpan2.isi.versi) : null
  if (log2) logBobotUji.push(log2.id)
  await admin('/api/data')
  cek(
    'dikembalikan ke semula: bobot A.1 seperti sebelum uji',
    simpan2.status === 200 && JSON.stringify(susunanBobot().aspek.A1) === JSON.stringify(susunanAwal.aspek.A1),
    JSON.stringify(simpan2.isi).slice(0, 200),
  )

  /* ------------------------------ super admin ------------------------------ */
  garis('14. SUPER ADMIN')
  // Akun super.admin@umn.ac.id dibuat npm run db:seed (masuk di bagian 1); bagian ini hanya membaca.
  cek('super admin masuk, sesinya bertanda superAdmin', masukSA.status === 200 && masukSA.isi.akun?.superAdmin === true, JSON.stringify(masukSA.isi))
  cek('/api/sesi super admin membawa superAdmin: true', (await sa('/api/sesi')).isi.akun?.superAdmin === true)
  cek('/api/sesi admin biasa membawa superAdmin: false', (await admin('/api/sesi')).isi.akun?.superAdmin === false)
  cek('super admin bisa membuka pintu admin yang sudah ada', (await sa('/api/angkatan')).status === 200)
  const coba = async (email, peran) => {
    const id = (await db.pengguna.findUnique({ where: { email } })).id
    const cookie = (await cookieSesi(id)).split(';')[0]
    const r = new Request('http://localhost/uji', { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: '{}' })
    return (await tangani(r, peran, async () => ({ ok: true }))).status
  }
  cek("pintu ['superadmin']: super admin lolos", (await coba('super.admin@umn.ac.id', ['superadmin'])) === 200)
  cek("pintu ['superadmin']: admin biasa ditolak 403", (await coba(EMAIL_ADMIN, ['superadmin'])) === 403)
  cek("pintu ['superadmin']: dosen ditolak 403", (await coba('simon.petrus@lecturer.umn.ac.id', ['superadmin'])) === 403)
  cek("pintu ['superadmin']: mahasiswa ditolak 403", (await coba(EMAIL, ['superadmin'])) === 403)

  /* ------------------------------ persetujuan ------------------------------ */
  garis('15. PERSETUJUAN SUPER ADMIN')
  // NIM2 ada di ANG_A yang sudah lewat Semester 3: admin biasa mengajukan, super admin memutuskan.
  const nomorP = (r) => Number(String(r.isi?.permintaan?.id ?? '').slice(2))
  const ajukan = async (alamat, isi) => {
    const r = await admin(alamat, { metode: 'POST', isi })
    if (r.isi?.permintaan?.id) {
      permintaanUji.push(nomorP(r))
      targetLog.push('permintaan ' + r.isi.permintaan.id)
    }
    return r
  }
  // Contohnya tanda final/sementara, yang dari admin biasa SELALU diajukan sejak rapat 24 Okt 2026 (menyimpan dan
  // membatalkan batch nilai tidak lagi bisa diajukan: pintunya hanya untuk super admin, lihat bagian 1).
  const tandaMhs2 = () => db.penguncian.findFirst({ where: { mahasiswaId: mahasiswaId2, aspekId: 'A1' } })
  const isiA = (status, alasan) => ({ daftar: [{ nim: NIM2, aspekId: 'A1' }], status, alasan })
  cek('admin biasa tanpa alasan ditolak (400)', (await ajukan('/api/penguncian', isiA('sementara', ''))).status === 400)
  const p1 = await ajukan('/api/penguncian', isiA('sementara', 'Menahan A.1 sampai nilai sikap susulan masuk'))
  cek('admin biasa: dijawab menunggu persetujuan, tanda belum tersimpan', p1.status === 200 && p1.isi.menunggu === true && (await tandaMhs2()) === null, JSON.stringify(p1.isi))
  const daftarAdmin = (await admin('/api/data')).isi.permintaan ?? []
  cek('permintaan tampil di data admin sebagai miliknya', daftarAdmin.some((p) => p.id === p1.isi.permintaan?.id && p.milikSaya && p.status === 'menunggu'))
  cek('admin biasa tidak bisa memutuskan (403)', (await admin('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: p1.isi.permintaan?.id, keputusan: 'disetujui' } })).status === 403)
  const putus1 = await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: p1.isi.permintaan?.id, keputusan: 'disetujui' } })
  const p1Db = await db.permintaanAdmin.findUnique({ where: { id: nomorP(p1) } })
  const tanda1 = await tandaMhs2()
  cek(
    'super admin menyetujui: tanda tersimpan atas nama admin pengaju',
    putus1.isi.ok === true && p1Db?.status === 'DISETUJUI' && tanda1?.status === 'SEMENTARA' && tanda1.olehId === adminId,
    JSON.stringify(putus1.isi),
  )
  const p2 = await ajukan('/api/penguncian', isiA(null, 'Ternyata nilai sikap susulan tidak ada'))
  cek('melepas tanda juga menunggu', p2.isi.menunggu === true && (await tandaMhs2())?.status === 'SEMENTARA', JSON.stringify(p2.isi))
  cek('admin menarik permintaannya', (await admin('/api/persetujuan/batal', { metode: 'POST', isi: { id: p2.isi.permintaan?.id } })).isi.ok === true)
  const p3 = await ajukan('/api/penguncian', isiA(null, 'Ternyata nilai sikap susulan tidak ada'))
  cek('menolak tanpa catatan ditolak (400)', (await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: p3.isi.permintaan?.id, keputusan: 'ditolak' } })).status === 400)
  const tolak3 = await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: p3.isi.permintaan?.id, keputusan: 'ditolak', catatan: 'Tanda masih diperlukan' } })
  cek('ditolak: tanda tetap', tolak3.isi.status === 'ditolak' && (await tandaMhs2())?.status === 'SEMENTARA', JSON.stringify(tolak3.isi))
  cek(
    'pengajuan, keputusan, dan penarikan tercatat di log',
    Boolean(await logAda('AJUKAN_PERSETUJUAN', 'permintaan ' + p1.isi.permintaan?.id)) &&
      Boolean(await logAda('PUTUSKAN_PERSETUJUAN', 'permintaan ' + p1.isi.permintaan?.id)) &&
      Boolean(await logAda('TARIK_PERMINTAAN', 'permintaan ' + p2.isi.permintaan?.id)),
  )
  // Bobot dari admin biasa juga SELALU diajukan, walau tidak ada mahasiswa yang sudah lewat Semester 3 ikut berubah.
  const pBobot = await ajukan('/api/kurikulum/bobot', {
    versi: KURIKULUM_TERPASANG.versi,
    pengaturan: susunanAwal.pengaturan,
    aspek: { ...susunanAwal.aspek, A1: a1Manual },
    alasan: 'Uji: bobot A.1 dari admin selalu diajukan',
  })
  cek('perubahan bobot dari admin menjadi permintaan, bobot belum berubah', pBobot.isi.menunggu === true && JSON.stringify(susunanBobot().aspek.A1) === JSON.stringify(susunanAwal.aspek.A1), JSON.stringify(pBobot.isi))
  if (pBobot.isi.permintaan?.id) await admin('/api/persetujuan/batal', { metode: 'POST', isi: { id: pBobot.isi.permintaan.id } })
  const biasa = await kirimNilai(87)
  cek('super admin tidak pernah tertahan', biasa.status === 200 && !biasa.isi.menunggu, JSON.stringify(biasa.isi).slice(0, 120))

  /* ------------------------------ penilaian ------------------------------ */
  garis('16. PENILAIAN ASPEK (INPUT MANUAL)')
  // Aspek C2: komponen dan teksnya diubah lewat pintu API, lalu dipulihkan persis di akhir (pulihkanPenilaian).
  penilaianAsli = {
    komponen: await db.komponen.findMany({ where: { aspekId: 'C2' } }),
    aspek: await db.aspek.findUnique({ where: { id: 'C2' } }),
  }
  const logPenilaianTerakhir = async () => {
    const l = await db.logAktivitas.findFirst({
      where: { aksi: 'UBAH_PENILAIAN', target: { startsWith: 'aspek C2' } },
      orderBy: { id: 'desc' },
    })
    if (l && !logPenilaianUji.includes(l.id)) logPenilaianUji.push(l.id)
    return l
  }
  await admin('/api/data') // kurikulum dan versinya terpasang di proses ini, seperti halaman
  const kirimPenilaian = (peramban, ubah, alasan = 'Uji otomatis penilaian aspek C2') => {
    const s = structuredClone(susunanPenilaian('C2'))
    ubah(s)
    return peramban('/api/kurikulum/penilaian', {
      metode: 'POST',
      isi: { versi: KURIKULUM_TERPASANG.versi, aspekId: 'C2', ...s, alasan },
    })
  }
  const bobotRata = (s) => {
    const aktif = s.komponen.filter((k) => k.aktif)
    const rata = Math.round(10000 / aktif.length) / 100
    aktif.forEach((k, i) => {
      k.bobot = i === aktif.length - 1 ? Math.round((100 - rata * (aktif.length - 1)) * 100) / 100 : rata
    })
  }
  cek('dosen tidak boleh mengubah penilaian (403)', (await dosen('/api/kurikulum/penilaian', { metode: 'POST', isi: { aspekId: 'C2' } })).status === 403)
  const tambahUji = await kirimPenilaian(sa, (s) => {
    s.aspek.mk = 'Civics (uji ' + SUF + ')'
    s.komponen.push({ id: null, label: 'Komponen uji ' + SUF, sumber: 'PDP', jenis: null, ranah: 'afektif', status: 'draft', aktif: true, bobot: null })
    bobotRata(s)
  })
  const idUji = tambahUji.isi.ditambah?.[0]?.id
  if (idUji) komponenUji.push(idUji)
  await logPenilaianTerakhir()
  cek(
    'super admin menambah komponen + mengubah teks aspek: langsung tersimpan',
    tambahUji.status === 200 && tambahUji.isi.ok === true && /^C2-PDP-B\d+$/.test(idUji ?? ''),
    JSON.stringify(tambahUji.isi).slice(0, 200),
  )
  const rowUji = idUji ? await db.komponen.findUnique({ where: { id: idUji } }) : null
  cek(
    'tabel Komponen: baris baru dengan pengubah super admin',
    rowUji?.aspekId === 'C2' && rowUji.aktif === true && rowUji.resmi === false && rowUji.diubahOleh === saId,
    JSON.stringify(rowUji),
  )
  cek('tabel Aspek: teks C2 tersimpan', (await db.aspek.findUnique({ where: { id: 'C2' } }))?.mk === 'Civics (uji ' + SUF + ')')
  await admin('/api/data')
  cek(
    'pintu API berikutnya memakai komponen dan teks baru',
    getKomponen('C2').some((k) => k.id === idUji) && getAspekList().find((a) => a.id === 'C2')?.mk === 'Civics (uji ' + SUF + ')',
  )
  cek('tanpa perubahan ditolak (400)', (await kirimPenilaian(sa, () => {})).status === 400)
  const gantiSumber = await kirimPenilaian(sa, (s) => {
    s.komponen.find((x) => x.id !== idUji && x.sumber === 'MK').sumber = 'PDP'
  })
  cek(
    'sumber komponen yang sudah dinilai tidak bisa diganti (400)',
    gantiSumber.status === 400 && /tidak bisa diganti/.test(gantiSumber.isi.galat ?? ''),
    JSON.stringify(gantiSumber.isi),
  )
  const pAdmin = await kirimPenilaian(
    admin,
    (s) => {
      s.komponen.find((x) => x.id === idUji).label = 'Komponen uji ' + SUF + ' (diganti admin)'
    },
    'Admin memperjelas nama komponen uji',
  )
  if (pAdmin.isi?.permintaan?.id) {
    permintaanUji.push(Number(pAdmin.isi.permintaan.id.slice(2)))
    targetLog.push('permintaan ' + pAdmin.isi.permintaan.id)
  }
  cek(
    'admin biasa selalu mengajukan (menunggu), nama belum berubah',
    pAdmin.isi.menunggu === true && (await db.komponen.findUnique({ where: { id: idUji } }))?.label === 'Komponen uji ' + SUF,
    JSON.stringify(pAdmin.isi),
  )
  const setujuP = await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: pAdmin.isi.permintaan?.id, keputusan: 'disetujui' } })
  await logPenilaianTerakhir()
  cek(
    'super admin menyetujui: nama berubah, pengubah = admin',
    setujuP.isi.ok === true && (await db.komponen.findUnique({ where: { id: idUji } }))?.diubahOleh === adminId,
    JSON.stringify(setujuP.isi).slice(0, 160),
  )
  await admin('/api/data')
  const arsipUji = await kirimPenilaian(sa, (s) => {
    s.komponen.find((x) => x.id === idUji).aktif = false
    bobotRata(s)
  })
  const logArsip = await logPenilaianTerakhir()
  await admin('/api/data')
  cek(
    'hapus = masuk arsip: baris tetap ada, tidak dihitung',
    arsipUji.isi.ok === true && (await db.komponen.findUnique({ where: { id: idUji } }))?.aktif === false && !getKomponen('C2').some((k) => k.id === idUji),
    JSON.stringify(arsipUji.isi).slice(0, 160),
  )
  cek(
    'log UBAH_PENILAIAN mencatat alasan dan komponen yang diarsipkan',
    logArsip?.rincian?.alasan === 'Uji otomatis penilaian aspek C2' && logArsip.rincian.diarsipkan?.includes(idUji),
    JSON.stringify(logArsip?.rincian ?? null).slice(0, 200),
  )

  // Padanan Inggris (fase 5 rapat 24 Okt 2026): kolom *En lewat pintu yang sama, dan tidak mengubah hasil mahasiswa.
  const TUGAS_EN = 'Test task ' + SUF
  const enUji = await kirimPenilaian(sa, (s) => {
    s.aspek.namaEn = 'Test aspect ' + SUF
    s.aspek.deskripsiEn = 'Test description ' + SUF
    s.aspek.mkEn = 'Test course ' + SUF
    s.komponen.find((k) => k.aktif).labelEn = TUGAS_EN
  })
  const logEn = await logPenilaianTerakhir()
  const kurikulumEn = await ambilKurikulum()
  const komponenEn = kurikulumEn.komponen.find((k) => k.labelEn === TUGAS_EN)
  cek('padanan Inggris tersimpan dan ikut kurikulum', enUji.status === 200 && Boolean(komponenEn) && kurikulumEn.aspek.C2?.namaEn === 'Test aspect ' + SUF && kurikulumEn.aspek.C2?.deskripsiEn === 'Test description ' + SUF, JSON.stringify(enUji.isi).slice(0, 200))
  cek('padanan Inggris terpasang di kamus data', padananData(komponenEn?.label) === TUGAS_EN && padananData(kurikulumEn.aspek.C2?.nama) === 'Test aspect ' + SUF)
  cek('padanan Inggris tidak mengubah hasil mahasiswa', enUji.isi.dampak?.berubah === 0, JSON.stringify(enUji.isi.dampak))
  cek('log mencatat isian Inggris yang berubah', logEn?.rincian?.aspek?.bidang?.includes('namaEn') && logEn.rincian.diubah?.some((x) => x.sesudah?.labelEn === TUGAS_EN), JSON.stringify(logEn?.rincian ?? null).slice(0, 200))
  const enPanjang = await kirimPenilaian(sa, (s) => {
    s.komponen.find((k) => k.aktif).labelEn = 'x'.repeat(192)
  })
  cek('padanan Inggris terlalu panjang ditolak 400', enPanjang.status === 400, String(enPanjang.status))
  const enKosong = await kirimPenilaian(sa, (s) => {
    s.komponen.find((k) => k.aktif).labelEn = ''
  })
  await logPenilaianTerakhir()
  cek('mengosongkan padanan Inggris menyimpan null', enKosong.status === 200 && !(await ambilKurikulum()).komponen.some((k) => k.labelEn === TUGAS_EN))

  /* ------------------------------ periode ------------------------------ */
  garis('17. PERIODE AKADEMIK')
  periodeAsli = await db.konfigurasi.findUnique({ where: { kunci: KUNCI_PERIODE } })
  await sa('/api/data') // tangani() memasang periode dari basis data ke PERIODE_AKTIF
  const awal = { ...PERIODE_AKTIF }
  const maju = periodeSetelah(awal, 1)
  const semesterMhs = async () => (await mhs('/api/sesi')).isi.akun?.mahasiswa?.semesterAktif
  const logPeriodeTerakhir = async () => {
    const l = await db.logAktivitas.findFirst({ where: { aksi: 'UBAH_PERIODE' }, orderBy: { id: 'desc' } })
    if (l && !logPeriodeUji.includes(l.id)) logPeriodeUji.push(l.id)
    return l
  }
  const jumlahLogPeriode = () => db.logAktivitas.count({ where: { aksi: 'UBAH_PERIODE' } })
  const pindah = (pelaku, isi) => pelaku('/api/periode', { metode: 'POST', isi })
  const ALASAN = 'Uji otomatis periode akademik'
  console.log('periode awal', awal.semester, awal.tahun, '· baris Konfigurasi', periodeAsli ? 'ada' : 'belum ada')

  cek('tanpa sesi ditolak 401', (await pindah(tamu, { ...maju, alasan: ALASAN })).status === 401)
  cek('admin biasa ditolak 403', (await pindah(admin, { ...maju, alasan: ALASAN })).status === 403)
  cek('dosen ditolak 403', (await pindah(dosen, { ...maju, alasan: ALASAN })).status === 403)
  const logSebelum = await jumlahLogPeriode()
  cek('alasan kurang dari 10 karakter ditolak 400', (await pindah(sa, { ...maju, alasan: 'pendek' })).status === 400)
  cek('periode tidak sah ditolak 400', (await pindah(sa, { tahun: '2026/2028', semester: 'Genap', alasan: ALASAN })).status === 400)
  cek('semester tidak dikenal ditolak 400', (await pindah(sa, { tahun: maju.tahun, semester: 'Pendek', alasan: ALASAN })).status === 400)
  cek('lompat dua semester ditolak 400', (await pindah(sa, { ...periodeSetelah(awal, 2), alasan: ALASAN })).status === 400)
  cek('penolakan tidak menulis apa pun', (await jumlahLogPeriode()) === logSebelum && samaPeriode((await ambilPeriode()) ?? awal, awal))

  const semesterAwal = await semesterMhs()
  const majuR = await pindah(sa, { ...maju, alasan: ALASAN })
  const logMaju = await logPeriodeTerakhir()
  cek('super admin memindahkan satu semester maju', majuR.status === 200 && samaPeriode(majuR.isi.periode, maju), JSON.stringify(majuR.isi))
  cek('tersimpan di Konfigurasi PERIODE_AKTIF', samaPeriode((await ambilPeriode()) ?? awal, maju))
  cek(
    'log UBAH_PERIODE mencatat sebelum, sesudah, dan alasan',
    logMaju?.rincian?.alasan === ALASAN && samaPeriode(logMaju.rincian.sebelum, awal) && samaPeriode(logMaju.rincian.sesudah, maju),
    JSON.stringify(logMaju?.rincian ?? null),
  )
  cek(
    'semester mahasiswa ikut naik (/api/sesi)',
    semesterAwal >= 1 && (await semesterMhs()) === Math.min(CONFIG.TOTAL_SEMESTER_PROGRAM, semesterAwal + 1),
    semesterAwal + ' → ' + (await semesterMhs()),
  )
  cek(
    'semester mahasiswa ikut naik (/api/data)',
    (await mhs('/api/data')).isi.mahasiswa?.[0]?.semesterAktif === Math.min(CONFIG.TOTAL_SEMESTER_PROGRAM, semesterAwal + 1),
  )
  cek('data master membawa periode baru', samaPeriode((await ambilMaster()).periode ?? awal, maju))
  const logSama = await jumlahLogPeriode()
  cek(
    'memindah ke periode yang sama tidak menulis log',
    (await pindah(sa, { ...maju, alasan: ALASAN })).status === 200 && (await jumlahLogPeriode()) === logSama,
  )

  const mundurR = await pindah(sa, { ...awal, alasan: ALASAN })
  await logPeriodeTerakhir()
  cek('kembali satu semester mundur', mundurR.status === 200 && samaPeriode((await ambilPeriode()) ?? maju, awal), JSON.stringify(mundurR.isi))
  cek('semester mahasiswa kembali seperti semula', (await semesterMhs()) === semesterAwal)

  /* ------------------------------ akses pengguna ------------------------------ */
  garis('18. AKSES PENGGUNA')
  // Hanya akun mahasiswa sementara yang dicabut lalu dipulihkan; log UBAH_AKSES-nya bertarget 'akun <EMAIL>'.
  const ubah = (pelaku, isi) => pelaku('/api/akses/ubah', { metode: 'POST', isi })
  const ALASAN_AKSES = 'Uji otomatis akses mahasiswa'
  const idSA = (await db.pengguna.findUnique({ where: { email: 'super.admin@umn.ac.id' } })).id
  cek('daftar akun tanpa sesi ditolak 401', (await tamu('/api/akses', { metode: 'POST' })).status === 401)
  cek('daftar akun oleh admin biasa ditolak 403', (await admin('/api/akses', { metode: 'POST' })).status === 403)
  const daftarAkun = await sa('/api/akses', { metode: 'POST' })
  const akunMhs = daftarAkun.isi.akun?.find((a) => a.id === akunUji.id)
  cek(
    'daftar akun memuat mahasiswa beserta NIM, prodi, dan angkatan',
    daftarAkun.status === 200 &&
      akunMhs?.peran === 'mahasiswa' &&
      akunMhs.nim === NIM &&
      akunMhs.prodi === prodi.nama &&
      akunMhs.angkatan === angkatan.label &&
      akunMhs.aktif === true,
    JSON.stringify(akunMhs ?? null),
  )
  cek(
    'daftar akun juga memuat dosen dan super admin',
    daftarAkun.isi.akun?.some((a) => a.peran === 'dosen' && a.nip) && daftarAkun.isi.akun?.some((a) => a.peran === 'superadmin'),
  )
  cek('ubah akses oleh admin biasa ditolak 403', (await ubah(admin, { id: akunUji.id, aktif: false, alasan: ALASAN_AKSES })).status === 403)
  cek('alasan kurang dari 10 karakter ditolak 400', (await ubah(sa, { id: akunUji.id, aktif: false, alasan: 'pendek' })).status === 400)
  cek('akun yang tidak ada ditolak 404', (await ubah(sa, { id: 0, aktif: false, alasan: ALASAN_AKSES })).status === 404)
  cek('akses akun sendiri tidak bisa diubah (403)', (await ubah(sa, { id: idSA, aktif: false, alasan: ALASAN_AKSES })).status === 403)

  const cabut = await ubah(sa, { id: akunUji.id, aktif: false, alasan: ALASAN_AKSES })
  cek('super admin mencabut akses mahasiswa', cabut.status === 200 && cabut.isi.akun?.aktif === false && cabut.isi.akun?.nim === NIM, JSON.stringify(cabut.isi))
  const logCabut = await db.logAktivitas.findFirst({ where: { aksi: 'UBAH_AKSES', target: 'akun ' + EMAIL }, orderBy: { id: 'desc' } })
  cek(
    'log UBAH_AKSES mencatat peran, sebelum, sesudah, dan alasan',
    logCabut?.rincian?.peran === 'mahasiswa' && logCabut.rincian.sebelum === true && logCabut.rincian.sesudah === false && logCabut.rincian.alasan === ALASAN_AKSES,
    JSON.stringify(logCabut?.rincian ?? null),
  )
  cek('sesi mahasiswa yang dicabut langsung ditolak 401', (await mhs('/api/data')).status === 401)
  const masukDicabut = await tamu('/api/masuk', { metode: 'POST', isi: { email: EMAIL, password: 'umn12345' } })
  cek('mahasiswa yang dicabut tidak bisa masuk (403)', masukDicabut.status === 403 && /dinonaktifkan/.test(masukDicabut.isi.galat ?? ''), JSON.stringify(masukDicabut.isi))
  const logAkses = () => db.logAktivitas.count({ where: { aksi: 'UBAH_AKSES', target: 'akun ' + EMAIL } })
  const logSebelumSama = await logAkses()
  cek(
    'mencabut yang sudah dicabut tidak menulis log',
    (await ubah(sa, { id: akunUji.id, aktif: false, alasan: ALASAN_AKSES })).status === 200 && (await logAkses()) === logSebelumSama,
  )

  // Akun mahasiswa sementara sudah punya nilai dari bagian sebelumnya, jadi tidak boleh terhapus walau dicabut.
  const hapus = (pelaku, isi) => pelaku('/api/akses/hapus', { metode: 'POST', isi })
  const ditolakData = await hapus(sa, { id: akunUji.id, alasan: ALASAN_AKSES })
  cek(
    'akun yang masih punya nilai tidak bisa dihapus (409) dan pesannya menyebut nilainya',
    ditolakData.status === 409 && /\d+ nilai/.test(ditolakData.isi.galat ?? ''),
    JSON.stringify(ditolakData.isi),
  )
  cek(
    'akun dan nilainya tetap utuh sesudah ditolak',
    Boolean(await db.pengguna.findUnique({ where: { id: akunUji.id } })) && (await db.nilai.count({ where: { mahasiswaId } })) > 0,
  )

  const pulih = await ubah(sa, { id: akunUji.id, aktif: true, alasan: ALASAN_AKSES })
  cek('super admin memulihkan akses mahasiswa', pulih.status === 200 && pulih.isi.akun?.aktif === true)
  cek('mahasiswa bisa masuk lagi', (await mhs('/api/masuk', { metode: 'POST', isi: { email: EMAIL, password: 'umn12345' } })).status === 200)
  cek('data mahasiswa tetap utuh sesudah dipulihkan', (await mhs('/api/data')).isi.mahasiswa?.[0]?.nim === NIM)

  /* Hapus akun sampai benar-benar hilang dari basis data. Tiga akun sementara tanpa data dibuat lewat
     /api/akses/tambah; log TAMBAH_AKUN, UBAH_AKSES, dan HAPUS_AKUN-nya bertarget 'akun <email>' (targetLog). */
  const ALASAN_HAPUS = 'Uji otomatis hapus akun'
  cek('hapus akun oleh admin biasa ditolak 403', (await hapus(admin, { id: akunUji.id, alasan: ALASAN_HAPUS })).status === 403)
  cek('hapus akun sendiri ditolak 403', (await hapus(sa, { id: idSA, alasan: ALASAN_HAPUS })).status === 403)
  cek('hapus akun yang tidak ada ditolak 404', (await hapus(sa, { id: 0, alasan: ALASAN_HAPUS })).status === 404)
  const isianHapus = {
    admin: {},
    dosen: { nama: 'Dosen Uji Hapus', nip: HAPUS_UJI.dosen.nip, jabatan: 'Dosen', prodi: prodi.nama, sumber: 'MK', semester: '1' },
    mahasiswa: { nama: 'Mahasiswa Uji Hapus', nim: HAPUS_UJI.mahasiswa.nim, prodi: prodi.nama, angkatanId: angkatan.id },
  }
  for (const [peran, isi] of Object.entries(isianHapus)) {
    const { email } = HAPUS_UJI[peran]
    const baru = await sa('/api/akses/tambah', { metode: 'POST', isi: { ...isi, peran, email, sandi: 'umn12345' } })
    const id = baru.isi.akun?.id
    cek('akun ' + peran + ' sementara dibuat', baru.status === 200 && Number.isInteger(id), JSON.stringify(baru.isi))
    cek('akun ' + peran + ' yang masih aktif tidak bisa dihapus (409)', (await hapus(sa, { id, alasan: ALASAN_HAPUS })).status === 409)
    cek('alasan hapus kurang dari 10 karakter ditolak 400', (await hapus(sa, { id, alasan: 'pendek' })).status === 400)
    await ubah(sa, { id, aktif: false, alasan: ALASAN_HAPUS })
    const r = await hapus(sa, { id, alasan: ALASAN_HAPUS })
    const [sisaAkun, sisaMhs, sisaDosen] = await Promise.all([
      db.pengguna.findUnique({ where: { id } }),
      db.mahasiswa.findFirst({ where: { penggunaId: id } }),
      db.dosen.findFirst({ where: { penggunaId: id } }),
    ])
    cek(
      'akun ' + peran + ' tanpa data hilang dari basis data, termasuk baris mahasiswa/dosennya',
      r.status === 200 && r.isi.id === id && !sisaAkun && !sisaMhs && !sisaDosen,
      JSON.stringify(r.isi),
    )
    const logHapus = await db.logAktivitas.findFirst({ where: { aksi: 'HAPUS_AKUN', target: 'akun ' + email } })
    cek(
      'log HAPUS_AKUN ' + peran + ' mencatat email, peran, dan alasan',
      logHapus?.aktorId === idSA && logHapus.rincian?.email === email && logHapus.rincian.peran === peran && logHapus.rincian.alasan === ALASAN_HAPUS,
      JSON.stringify(logHapus?.rincian ?? null),
    )
    cek('akun ' + peran + ' yang sudah dihapus tidak ditemukan lagi (404)', (await hapus(sa, { id, alasan: ALASAN_HAPUS })).status === 404)
  }

  /* ------------------------------ izin dan data master ------------------------------ */
  garis('19. IZIN DAN DATA MASTER')
  const akunAdmin = await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })
  izinAdminAsli = akunAdmin.kelolaMaster
  // Mulai dari keadaan tanpa izin, apa pun isi basis datanya; nilai aslinya dikembalikan di bersihkan().
  if (akunAdmin.kelolaMaster) await db.pengguna.update({ where: { id: akunAdmin.id }, data: { kelolaMaster: false } })
  const izin = (pelaku, isi) => pelaku('/api/akses/izin', { metode: 'POST', isi })
  const kirimMaster = (pelaku, jenis, isi) => pelaku('/api/master/' + jenis, { metode: 'POST', isi })
  /** Log terbaru untuk aksi dan target itu; id-nya dicatat supaya dihapus di bersihkan(). */
  const logBaru = async (aksi, target) => {
    const l = await db.logAktivitas.findFirst({ where: { aksi, target }, orderBy: { id: 'desc' } })
    if (l) logDataMasterUji.push(l.id)
    return l
  }
  const ALASAN_DM = 'Uji otomatis data master'

  cek('sesi admin tanpa izin: kelolaMaster false', (await admin('/api/sesi')).isi.akun?.kelolaMaster === false)
  cek(
    'admin tanpa izin tidak boleh menambah angkatan (403)',
    (await kirimMaster(admin, 'angkatan', { aksi: 'tambah', tahun: 2026, semester: 'Ganjil' })).status === 403,
  )
  cek('dosen tidak boleh mengubah prodi (403)', (await kirimMaster(dosen, 'prodi', { jenis: 'prodi', aksi: 'tambah' })).status === 403)
  cek('mahasiswa tidak boleh mengubah data mahasiswa (403)', (await kirimMaster(mhs, 'mahasiswa', { aksi: 'ubah', nim: NIM })).status === 403)
  cek('admin tidak boleh memberi izin (403)', (await izin(admin, { id: akunAdmin.id, aktif: true, alasan: ALASAN_DM })).status === 403)
  cek('izin tanpa alasan cukup ditolak (400)', (await izin(sa, { id: akunAdmin.id, aktif: true, alasan: 'pendek' })).status === 400)
  cek('izin untuk super admin ditolak (403)', (await izin(sa, { id: idSA, aktif: true, alasan: ALASAN_DM })).status === 403)
  cek('izin untuk akun mahasiswa ditolak (403)', (await izin(sa, { id: akunUji.id, aktif: true, alasan: ALASAN_DM })).status === 403)
  const beri = await izin(sa, { id: akunAdmin.id, aktif: true, alasan: ALASAN_DM })
  cek('super admin memberi izin', beri.status === 200 && beri.isi.akun?.kelolaMaster === true, JSON.stringify(beri.isi))
  const logBeri = await logBaru('UBAH_IZIN', 'akun ' + EMAIL_ADMIN)
  cek(
    'log UBAH_IZIN mencatat pelaku, sebelum, sesudah, dan alasan',
    logBeri?.aktorId === idSA &&
      logBeri.rincian?.sebelum === false &&
      logBeri.rincian.sesudah === true &&
      logBeri.rincian.alasan === ALASAN_DM,
    JSON.stringify(logBeri?.rincian ?? null),
  )
  const jumlahLogIzin = await db.logAktivitas.count({ where: { aksi: 'UBAH_IZIN' } })
  await izin(sa, { id: akunAdmin.id, aktif: true, alasan: ALASAN_DM })
  cek('memberi izin yang sudah ada tidak mencatat log baru', (await db.logAktivitas.count({ where: { aksi: 'UBAH_IZIN' } })) === jumlahLogIzin)
  cek('sesi admin sesudah diberi izin: kelolaMaster true', (await admin('/api/sesi')).isi.akun?.kelolaMaster === true)
  const daftarIzin = (await sa('/api/akses', { metode: 'POST', isi: {} })).isi.akun ?? []
  cek('daftar Akses Pengguna menandai izin admin', daftarIzin.find((a) => a.id === akunAdmin.id)?.kelolaMaster === true)
  // Rapat 24 Okt 2026: data master dipegang penuh super admin; izin admin hanya untuk melihat.
  cek(
    'admin berizin tetap tidak boleh menambah angkatan (403): izinnya hanya untuk melihat',
    (await kirimMaster(admin, 'angkatan', { aksi: 'tambah', tahun: 2026, semester: 'Ganjil' })).status === 403,
  )
  // Penulisan data master di bawah oleh super admin.

  // Angkatan: tahun dan semester masuk yang belum ada, paling jauh satu tahun di depan periode aktif.
  const batasAtas = Number(String(PERIODE_AKTIF.tahun).slice(0, 4)) + 1
  const adaAngkatan = new Set((await db.angkatan.findMany({ select: { id: true } })).map((a) => a.id))
  let pilihAngkatan = null
  for (let t = batasAtas; t >= 2000 && !pilihAngkatan; t--) {
    if (!adaAngkatan.has(String(t))) pilihAngkatan = { tahun: t, semester: 'Ganjil', id: String(t), label: String(t) }
    else if (!adaAngkatan.has(t + 'B')) pilihAngkatan = { tahun: t, semester: 'Genap', id: t + 'B', label: t + ' Genap' }
  }
  cek(
    'tahun di luar batas ditolak (400)',
    (await kirimMaster(sa, 'angkatan', { aksi: 'tambah', tahun: batasAtas + 1, semester: 'Ganjil' })).status === 400,
  )
  cek(
    'semester masuk tidak sah ditolak (400)',
    (await kirimMaster(sa, 'angkatan', { aksi: 'tambah', tahun: pilihAngkatan.tahun, semester: 'Pendek' })).status === 400,
  )
  cek('aksi selain tambah/ubah ditolak (400)', (await kirimMaster(sa, 'angkatan', { aksi: 'hapus', id: angkatan.id })).status === 400)
  const tambahAng = await kirimMaster(sa, 'angkatan', { aksi: 'tambah', tahun: pilihAngkatan.tahun, semester: pilihAngkatan.semester })
  if (tambahAng.status === 200) angkatanUji.push(pilihAngkatan.id)
  const barisAng = await db.angkatan.findUnique({ where: { id: pilihAngkatan.id } })
  cek(
    'super admin menambah angkatan ' + pilihAngkatan.label + ': kode, label, dan periode dibentuk server',
    tambahAng.status === 200 &&
      barisAng?.label === pilihAngkatan.label &&
      barisAng.tahun === pilihAngkatan.tahun &&
      barisAng.periodeTahun === pilihAngkatan.tahun + '/' + (pilihAngkatan.tahun + 1) &&
      barisAng.periodeSemester === (pilihAngkatan.semester === 'Genap' ? 'GENAP' : 'GANJIL') &&
      barisAng.status === 'AKTIF',
    JSON.stringify({ isi: tambahAng.isi, barisAng }),
  )
  cek('jawaban membawa data master terbaru', tambahAng.isi.master?.angkatan?.some((a) => a.id === pilihAngkatan.id))
  const logAng = await logBaru('TAMBAH_ANGKATAN', 'angkatan ' + pilihAngkatan.label)
  cek('log TAMBAH_ANGKATAN atas nama super admin', logAng?.aktorId === idSA, JSON.stringify(logAng))
  cek(
    'angkatan kembar ditolak (409)',
    (await kirimMaster(sa, 'angkatan', { aksi: 'tambah', tahun: pilihAngkatan.tahun, semester: pilihAngkatan.semester })).status === 409,
  )
  const LABEL_UJI = 'Uji Label ' + SUF
  cek(
    'ubah label tanpa alasan ditolak (400)',
    (await kirimMaster(sa, 'angkatan', { aksi: 'ubah', id: pilihAngkatan.id, label: LABEL_UJI })).status === 400,
  )
  cek(
    'label yang sudah dipakai angkatan lain ditolak (409)',
    (await kirimMaster(sa, 'angkatan', { aksi: 'ubah', id: pilihAngkatan.id, label: angkatan.label, alasan: ALASAN_DM })).status === 409,
  )
  cek(
    'angkatan terkunci tidak bisa diubah (409)',
    (await kirimMaster(sa, 'angkatan', { aksi: 'ubah', id: ANG_A, label: 'Uji Lain ' + SUF, alasan: ALASAN_DM })).status === 409,
  )
  const ubahAng = await kirimMaster(sa, 'angkatan', { aksi: 'ubah', id: pilihAngkatan.id, label: LABEL_UJI, alasan: ALASAN_DM })
  const logUbahAng = await logBaru('UBAH_ANGKATAN', 'angkatan ' + pilihAngkatan.label)
  cek(
    'ubah label angkatan tersimpan dan tercatat beserta alasannya',
    ubahAng.status === 200 &&
      (await db.angkatan.findUnique({ where: { id: pilihAngkatan.id } }))?.label === LABEL_UJI &&
      logUbahAng?.rincian?.sesudah?.label === LABEL_UJI &&
      logUbahAng.rincian.alasan === ALASAN_DM,
    JSON.stringify(ubahAng.isi),
  )

  // Fakultas dan prodi, dikenali dari namanya.
  const tambahFak = await kirimMaster(sa, 'prodi', { jenis: 'fakultas', aksi: 'tambah', nama: FAK_UJI })
  await logBaru('TAMBAH_FAKULTAS', 'fakultas ' + FAK_UJI)
  cek('super admin menambah fakultas', tambahFak.status === 200 && Boolean(await db.fakultas.findUnique({ where: { nama: FAK_UJI } })))
  cek('fakultas kembar ditolak (409)', (await kirimMaster(sa, 'prodi', { jenis: 'fakultas', aksi: 'tambah', nama: FAK_UJI })).status === 409)
  cek('jenis selain fakultas/prodi ditolak (400)', (await kirimMaster(sa, 'prodi', { jenis: 'kampus', aksi: 'tambah', nama: 'X' })).status === 400)
  cek(
    'prodi berjenjang tidak sah ditolak (400)',
    (await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'tambah', nama: PRODI_UJI, jenjang: 'S9', fakultas: FAK_UJI })).status === 400,
  )
  cek(
    'prodi di fakultas yang tidak ada ditolak (404)',
    (await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'tambah', nama: PRODI_UJI, jenjang: 'S1', fakultas: 'Tidak Ada ' + SUF })).status === 404,
  )
  const tambahProdi = await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'tambah', nama: PRODI_UJI, jenjang: 'S1', fakultas: FAK_UJI })
  await logBaru('TAMBAH_PRODI', 'prodi ' + PRODI_UJI)
  cek(
    'super admin menambah prodi, langsung ada di data master',
    tambahProdi.status === 200 &&
      tambahProdi.isi.master?.fakultas?.find((f) => f.name === FAK_UJI)?.programs?.some((p) => p.nama === PRODI_UJI),
    JSON.stringify(tambahProdi.isi.galat ?? ''),
  )
  cek(
    'prodi kembar ditolak (409)',
    (await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'tambah', nama: prodi.nama, jenjang: 'S1', fakultas: FAK_UJI })).status === 409,
  )
  const ubahProdi = await kirimMaster(sa, 'prodi', {
    jenis: 'prodi',
    aksi: 'ubah',
    nama: PRODI_UJI,
    namaBaru: PRODI_UJI_B,
    jenjang: 'D3',
    alasan: ALASAN_DM,
  })
  const logUbahProdi = await logBaru('UBAH_PRODI', 'prodi ' + PRODI_UJI)
  cek(
    'ubah prodi: nama dan jenjang berubah, log hanya memuat yang berubah',
    ubahProdi.status === 200 &&
      (await db.programStudi.findUnique({ where: { nama: PRODI_UJI_B } }))?.jenjang === 'D3' &&
      logUbahProdi?.rincian?.sebelum?.nama === PRODI_UJI &&
      logUbahProdi.rincian.sesudah?.jenjang === 'D3' &&
      !('fakultas' in (logUbahProdi.rincian.sesudah ?? {})),
    JSON.stringify(logUbahProdi?.rincian ?? ubahProdi.isi),
  )
  const ubahFak = await kirimMaster(sa, 'prodi', { jenis: 'fakultas', aksi: 'ubah', nama: FAK_UJI, namaBaru: FAK_UJI_B, alasan: ALASAN_DM })
  await logBaru('UBAH_FAKULTAS', 'fakultas ' + FAK_UJI)
  cek(
    'ganti nama fakultas, prodinya ikut tersambung',
    ubahFak.status === 200 &&
      (await db.programStudi.findUnique({ where: { nama: PRODI_UJI_B }, include: { fakultas: true } }))?.fakultas.nama === FAK_UJI_B,
  )

  // Padanan Inggris nama (namaEn, labelEn): boleh kosong, ikut data master, tercatat di log, dan tidak dikirim berarti tetap.
  const enAng = await kirimMaster(sa, 'angkatan', { aksi: 'ubah', id: pilihAngkatan.id, label: LABEL_UJI, labelEn: '  Test Cohort  ', alasan: ALASAN_DM })
  const logEnAng = await logBaru('UBAH_ANGKATAN', 'angkatan ' + LABEL_UJI)
  cek(
    'padanan Inggris angkatan tersimpan rapi dan ikut data master',
    enAng.status === 200 &&
      (await db.angkatan.findUnique({ where: { id: pilihAngkatan.id } }))?.labelEn === 'Test Cohort' &&
      enAng.isi.master?.angkatan?.find((a) => a.id === pilihAngkatan.id)?.labelEn === 'Test Cohort',
    JSON.stringify(enAng.isi),
  )
  cek(
    'log hanya memuat padanan Inggris angkatan yang berubah',
    logEnAng?.rincian?.sesudah?.labelEn === 'Test Cohort' && !('label' in (logEnAng?.rincian?.sesudah ?? {})),
    JSON.stringify(logEnAng?.rincian ?? null),
  )
  const enFak = await kirimMaster(sa, 'prodi', { jenis: 'fakultas', aksi: 'ubah', nama: FAK_UJI_B, namaBaru: FAK_UJI_B, namaEn: 'Test Faculty', alasan: ALASAN_DM })
  const logEnFak = await logBaru('UBAH_FAKULTAS', 'fakultas ' + FAK_UJI_B)
  cek(
    'padanan Inggris fakultas tersimpan, ikut data master, dan tercatat',
    enFak.status === 200 &&
      enFak.isi.master?.fakultas?.find((f) => f.name === FAK_UJI_B)?.namaEn === 'Test Faculty' &&
      logEnFak?.rincian?.sesudah?.namaEn === 'Test Faculty' &&
      !('nama' in (logEnFak?.rincian?.sesudah ?? {})),
    JSON.stringify(logEnFak?.rincian ?? enFak.isi),
  )
  const enProdi = await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'ubah', nama: PRODI_UJI_B, namaEn: 'Test Programme', alasan: ALASAN_DM })
  const logEnProdi = await logBaru('UBAH_PRODI', 'prodi ' + PRODI_UJI_B)
  cek(
    'padanan Inggris prodi tersimpan, ikut data master, dan log hanya memuat yang berubah',
    enProdi.status === 200 &&
      enProdi.isi.master?.fakultas?.find((f) => f.name === FAK_UJI_B)?.programs?.find((p) => p.nama === PRODI_UJI_B)?.namaEn === 'Test Programme' &&
      logEnProdi?.rincian?.sesudah?.namaEn === 'Test Programme' &&
      Object.keys(logEnProdi?.rincian?.sesudah ?? {}).length === 1,
    JSON.stringify(logEnProdi?.rincian ?? enProdi.isi),
  )
  const jumlahLogProdi = await db.logAktivitas.count({ where: { aksi: 'UBAH_PRODI' } })
  await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'ubah', nama: PRODI_UJI_B, jenjang: 'D3', alasan: ALASAN_DM })
  cek(
    'padanan yang tidak dikirim tetap, dan tanpa perubahan tidak mencatat log baru',
    (await db.programStudi.findUnique({ where: { nama: PRODI_UJI_B } }))?.namaEn === 'Test Programme' &&
      (await db.logAktivitas.count({ where: { aksi: 'UBAH_PRODI' } })) === jumlahLogProdi,
  )
  cek(
    'padanan Inggris lebih dari 191 karakter ditolak (400)',
    (await kirimMaster(sa, 'prodi', { jenis: 'fakultas', aksi: 'ubah', nama: FAK_UJI_B, namaBaru: FAK_UJI_B, namaEn: 'x'.repeat(192), alasan: ALASAN_DM })).status === 400,
  )
  const kosongkanEn = await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'ubah', nama: PRODI_UJI_B, namaEn: '', alasan: ALASAN_DM })
  await logBaru('UBAH_PRODI', 'prodi ' + PRODI_UJI_B)
  cek(
    'mengosongkan padanan kembali memakai kamus (null)',
    kosongkanEn.status === 200 && (await db.programStudi.findUnique({ where: { nama: PRODI_UJI_B } }))?.namaEn === null,
  )
  const FAK_UJI_EN = FAK_UJI + ' EN'
  const PRODI_UJI_EN = PRODI_UJI + ' EN'
  const tambahFakEn = await kirimMaster(sa, 'prodi', { jenis: 'fakultas', aksi: 'tambah', nama: FAK_UJI_EN, namaEn: 'Test Faculty Two' })
  const logFakEn = await logBaru('TAMBAH_FAKULTAS', 'fakultas ' + FAK_UJI_EN)
  const tambahProdiEn = await kirimMaster(sa, 'prodi', { jenis: 'prodi', aksi: 'tambah', nama: PRODI_UJI_EN, namaEn: 'Test Programme Two', jenjang: 'S1', fakultas: FAK_UJI_EN })
  const logProdiEn = await logBaru('TAMBAH_PRODI', 'prodi ' + PRODI_UJI_EN)
  cek(
    'menambah fakultas dan prodi bersama padanan Inggrisnya',
    tambahFakEn.status === 200 &&
      tambahProdiEn.status === 200 &&
      (await db.fakultas.findUnique({ where: { nama: FAK_UJI_EN } }))?.namaEn === 'Test Faculty Two' &&
      (await db.programStudi.findUnique({ where: { nama: PRODI_UJI_EN } }))?.namaEn === 'Test Programme Two' &&
      logFakEn?.rincian?.namaEn === 'Test Faculty Two' &&
      logProdiEn?.rincian?.namaEn === 'Test Programme Two',
  )
  await db.programStudi.delete({ where: { nama: PRODI_UJI_EN } })
  await db.fakultas.delete({ where: { nama: FAK_UJI_EN } })

  // Kelas di dalam prodi (sejak 12 Nov 2026): hanya super admin, nama disimpan tanpa awalan "Kelas", unik di dalam
  // prodinya tanpa beda huruf besar/kecil, ganti nama wajib beralasan. Kelasnya ikut terhapus bersama prodi uji.
  const kirimKelasProdi = (pelaku, isi) => kirimMaster(pelaku, 'kelas', isi)
  cek('admin tidak boleh menambah kelas (403)', (await kirimKelasProdi(admin, { aksi: 'tambah', prodi: PRODI_UJI_B, nama: 'A' })).status === 403)
  cek('dosen tidak boleh menambah kelas (403)', (await kirimKelasProdi(dosen, { aksi: 'tambah', prodi: PRODI_UJI_B, nama: 'A' })).status === 403)
  cek('kelas tanpa nama ("Kelas" saja) ditolak (400)', (await kirimKelasProdi(sa, { aksi: 'tambah', prodi: PRODI_UJI_B, nama: 'Kelas ' })).status === 400)
  cek('kelas untuk prodi yang tidak ada ditolak (404)', (await kirimKelasProdi(sa, { aksi: 'tambah', prodi: 'Tidak Ada ' + SUF, nama: 'A' })).status === 404)
  const tambahKelasProdi = await kirimKelasProdi(sa, { aksi: 'tambah', prodi: PRODI_UJI_B, nama: 'Kelas A' })
  const logKelasProdi = await logBaru('TAMBAH_KELAS', 'kelas ' + PRODI_UJI_B + ' A')
  cek(
    'super admin menambah kelas; awalan "Kelas" dibuang, master dan log ikut',
    tambahKelasProdi.status === 200 &&
      (await db.kelas.count({ where: { prodi: { nama: PRODI_UJI_B }, nama: 'A' } })) === 1 &&
      tambahKelasProdi.isi.master?.fakultas?.flatMap((f) => f.programs).find((p) => p.nama === PRODI_UJI_B)?.kelas?.join() === 'A' &&
      logKelasProdi?.rincian?.prodi === PRODI_UJI_B &&
      logKelasProdi.rincian.kelas === 'A',
    JSON.stringify(tambahKelasProdi.isi),
  )
  cek(
    'nama kelas kembar di prodi yang sama ditolak (409), tanpa beda huruf besar/kecil',
    (await kirimKelasProdi(sa, { aksi: 'tambah', prodi: PRODI_UJI_B, nama: 'a' })).status === 409,
  )
  await kirimKelasProdi(sa, { aksi: 'tambah', prodi: PRODI_UJI_B, nama: 'B' })
  await logBaru('TAMBAH_KELAS', 'kelas ' + PRODI_UJI_B + ' B')
  cek('ganti nama kelas tanpa alasan ditolak (400)', (await kirimKelasProdi(sa, { aksi: 'ubah', prodi: PRODI_UJI_B, nama: 'B', namaBaru: 'C' })).status === 400)
  cek(
    'ganti nama kelas menjadi nama kelas lain di prodinya ditolak (409)',
    (await kirimKelasProdi(sa, { aksi: 'ubah', prodi: PRODI_UJI_B, nama: 'B', namaBaru: 'A', alasan: ALASAN_DM })).status === 409,
  )
  cek(
    'ganti nama kelas yang tidak ada ditolak (404)',
    (await kirimKelasProdi(sa, { aksi: 'ubah', prodi: PRODI_UJI_B, nama: 'Z', namaBaru: 'C', alasan: ALASAN_DM })).status === 404,
  )
  const ubahKelasProdi = await kirimKelasProdi(sa, { aksi: 'ubah', prodi: PRODI_UJI_B, nama: 'B', namaBaru: 'Malam', alasan: ALASAN_DM })
  const logUbahKelasProdi = await logBaru('UBAH_KELAS', 'kelas ' + PRODI_UJI_B + ' B')
  cek(
    'super admin mengganti nama kelas; log memuat sebelum/sesudah dan alasan',
    ubahKelasProdi.status === 200 &&
      (await db.kelas.findMany({ where: { prodi: { nama: PRODI_UJI_B } }, orderBy: { nama: 'asc' } })).map((k) => k.nama).join() === 'A,Malam' &&
      logUbahKelasProdi?.rincian?.sebelum?.kelas === 'B' &&
      logUbahKelasProdi.rincian.sesudah?.kelas === 'Malam' &&
      logUbahKelasProdi.rincian.alasan === ALASAN_DM,
    JSON.stringify(ubahKelasProdi.isi),
  )

  // Mahasiswa: tambah lewat tambahAkun, ubah tanpa NIM; pindah prodi/angkatan hanya selama belum punya data penilaian.
  const isiMhsDM = { aksi: 'tambah', email: EMAIL_DM, sandi: 'umn12345', nama: 'Mahasiswa Uji Master', nim: NIM_DM, prodi: PRODI_UJI_B }
  cek(
    'mahasiswa baru ke angkatan terkunci ditolak (409)',
    (await kirimMaster(sa, 'mahasiswa', { ...isiMhsDM, angkatanId: ANG_A })).status === 409,
  )
  const tambahMhs = await kirimMaster(sa, 'mahasiswa', { ...isiMhsDM, angkatanId: pilihAngkatan.id })
  await logBaru('TAMBAH_AKUN', 'akun ' + EMAIL_DM)
  cek('super admin menambah mahasiswa', tambahMhs.status === 200 && tambahMhs.isi.akun?.nim === NIM_DM, JSON.stringify(tambahMhs.isi))
  const pindahMhs = await kirimMaster(sa, 'mahasiswa', {
    aksi: 'ubah',
    nim: NIM_DM,
    nama: 'Mahasiswa Uji Master Dua',
    prodi: prodi.nama,
    angkatanId: angkatan.id,
    alasan: ALASAN_DM,
  })
  const logPindah = await logBaru('UBAH_AKUN', 'akun ' + EMAIL_DM)
  const barisMhsDM = await db.mahasiswa.findUnique({ where: { nim: NIM_DM } })
  cek(
    'mahasiswa tanpa nilai bisa diganti nama, prodi, dan angkatannya; log memuat NIM dan sebelum/sesudah',
    pindahMhs.status === 200 &&
      barisMhsDM?.nama === 'Mahasiswa Uji Master Dua' &&
      barisMhsDM.prodiId === prodi.id &&
      barisMhsDM.angkatanId === angkatan.id &&
      logPindah?.rincian?.nim === NIM_DM &&
      logPindah.rincian.sebelum?.prodi === PRODI_UJI_B &&
      logPindah.rincian.sesudah?.prodi === prodi.nama,
    JSON.stringify(pindahMhs.isi),
  )
  const pindahBernilai = await kirimMaster(sa, 'mahasiswa', { aksi: 'ubah', nim: NIM, prodi: PRODI_UJI_B, alasan: ALASAN_DM })
  cek(
    'mahasiswa yang sudah punya nilai tidak bisa pindah prodi (409), pesannya menyebut nilainya',
    pindahBernilai.status === 409 && /\d+ nilai/.test(pindahBernilai.isi.galat ?? ''),
    JSON.stringify(pindahBernilai.isi),
  )
  cek(
    'email yang sudah dipakai akun lain ditolak (409)',
    (await kirimMaster(sa, 'mahasiswa', { aksi: 'ubah', nim: NIM_DM, email: EMAIL, alasan: ALASAN_DM })).status === 409,
  )
  cek(
    'NIM yang tidak terdaftar ditolak (404)',
    (await kirimMaster(sa, 'mahasiswa', { aksi: 'ubah', nim: '00000000000', nama: 'X', alasan: ALASAN_DM })).status === 404,
  )

  // Mencabut izin langsung berlaku tanpa masuk ulang; super admin selalu boleh.
  const cabutIzin = await izin(sa, { id: akunAdmin.id, aktif: false, alasan: ALASAN_DM })
  await logBaru('UBAH_IZIN', 'akun ' + EMAIL_ADMIN)
  cek('super admin mencabut izin', cabutIzin.status === 200 && cabutIzin.isi.akun?.kelolaMaster === false)
  cek('sesudah dicabut, sesi admin langsung tanpa izin tanpa masuk ulang', (await admin('/api/sesi')).isi.akun?.kelolaMaster === false)
  const isiBalikFak = { jenis: 'fakultas', aksi: 'ubah', nama: FAK_UJI_B, namaBaru: FAK_UJI, alasan: ALASAN_DM }
  cek('admin tidak pernah boleh menulis data master (403)', (await kirimMaster(admin, 'prodi', isiBalikFak)).status === 403)
  const saLangsung = await kirimMaster(sa, 'prodi', isiBalikFak)
  await logBaru('UBAH_FAKULTAS', 'fakultas ' + FAK_UJI_B)
  cek('super admin selalu boleh mengelola data master', saLangsung.status === 200, JSON.stringify(saLangsung.isi))

  // Admin juga bisa meminta akses baca sendiri: selalu menjadi permintaan, dan disetujui berarti izinnya menyala.
  cek('permintaan akses baca tanpa alasan ditolak (400)', (await admin('/api/master/akses', { metode: 'POST', isi: { alasan: '' } })).status === 400)
  const mintaAkses = await admin('/api/master/akses', { metode: 'POST', isi: { alasan: 'Mencocokkan data angkatan dengan rekap prodi' } })
  if (mintaAkses.isi?.permintaan?.id) {
    permintaanUji.push(Number(mintaAkses.isi.permintaan.id.slice(2)))
    targetLog.push('permintaan ' + mintaAkses.isi.permintaan.id)
  }
  cek(
    'admin meminta akses baca data master: menunggu, izin belum menyala',
    mintaAkses.isi?.menunggu === true && (await admin('/api/sesi')).isi.akun?.kelolaMaster === false,
    JSON.stringify(mintaAkses.isi),
  )
  const setujuiAkses = await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: mintaAkses.isi?.permintaan?.id, keputusan: 'disetujui' } })
  cek(
    'super admin menyetujui: izin lihat admin menyala',
    setujuiAkses.isi?.ok === true && (await admin('/api/sesi')).isi.akun?.kelolaMaster === true,
    JSON.stringify(setujuiAkses.isi),
  )
  cek('izin dari permintaan tetap tidak membuka pintu tulis (403)', (await kirimMaster(admin, 'prodi', isiBalikFak)).status === 403)

  /* ------------------------------ aspek CPMK ------------------------------ */
  garis('20. ASPEK CPMK (TAMBAH, STRUKTUR, ARSIP)')
  aspekAsliUji = await db.aspek.findMany()
  const ALASAN_ASPEK = 'Uji otomatis aspek CPMK'
  const KOMPONEN_UJI = [{ label: 'Tugas uji aspek', labelEn: 'Aspect test task', sumber: 'MK', jenis: 'TUGAS', ranah: 'kognitif', status: 'resmi' }]
  const kirimAspek = (pelaku, isi) =>
    pelaku('/api/kurikulum/aspek', { metode: 'POST', isi: { versi: KURIKULUM_TERPASANG.versi, ...isi } })
  /** Log terbaru untuk aksi itu pada aspek `id`; id-nya dicatat supaya dihapus di bersihkan(). */
  const logAspek = async (aksi, id) => {
    const l = await db.logAktivitas.findFirst({ where: { aksi, target: { startsWith: 'aspek ' + id + ' ' } }, orderBy: { id: 'desc' } })
    if (l) logAspekUji.push(l.id)
    return l
  }
  /** Transkrip mahasiswa uji (angkatan berjalan) dan NIM2 (angkatan ANG_A, terkunci di bagian 8) dari /api/data. */
  const transkripUji = async () => {
    const semua = (await sa('/api/data')).isi.mahasiswa ?? []
    const cari = (nim) => semua.find((m) => m.nim === nim)
    return { aktif: hitungTranskrip(cari(NIM)), kunci: hitungTranskrip(cari(NIM2)), mhs2: cari(NIM2) }
  }

  const awalAspek = await transkripUji()
  cek(
    'angkatan terkunci menyimpan susunan aspek saat dikunci',
    JSON.stringify(awalAspek.mhs2?.aspekKunci) === JSON.stringify(getAspekList().map((a) => a.id)),
    JSON.stringify(awalAspek.mhs2?.aspekKunci),
  )
  const totalAwal = awalAspek.aktif.akhir.aspekTotal
  const isiTambah = {
    aksi: 'tambah',
    cluster: 'CL6',
    semester: 1,
    nama: 'Aspek Uji ' + SUF,
    namaEn: 'Test Aspect ' + SUF,
    deskripsi: 'Deskripsi aspek uji otomatis.',
    deskripsiEn: 'Automated test aspect description.',
    komponen: KOMPONEN_UJI,
    alasan: ALASAN_ASPEK,
  }
  const kodeUji = 'C.' + (90 + (Number(SUF) % 9)) + '.'
  cek('dosen tidak boleh mengelola aspek (403)', (await kirimAspek(dosen, { ...isiTambah, kode: kodeUji })).status === 403)
  cek('mahasiswa tidak boleh mengelola aspek (403)', (await kirimAspek(mhs, { ...isiTambah, kode: kodeUji })).status === 403)
  cek('versi kurikulum basi ditolak (409)', (await kirimAspek(sa, { ...isiTambah, kode: kodeUji, versi: -1 })).status === 409)
  cek('aspek baru tanpa komponen ditolak (400)', (await kirimAspek(sa, { ...isiTambah, kode: kodeUji, komponen: [] })).status === 400)
  cek('kode yang sudah dipakai ditolak (400)', (await kirimAspek(sa, { ...isiTambah, kode: 'A.1.' })).status === 400)
  cek('cluster tidak dikenal ditolak (400)', (await kirimAspek(sa, { ...isiTambah, kode: kodeUji, cluster: 'CL9' })).status === 400)
  cek('alasan kurang dari 10 karakter ditolak (400)', (await kirimAspek(sa, { ...isiTambah, kode: kodeUji, alasan: 'pendek' })).status === 400)

  // Super admin menambah aspek: langsung tersimpan beserta komponen pertamanya.
  const idAspekUji = idAspekBaru('CL6')
  const versiSebelum = KURIKULUM_TERPASANG.versi
  const tambahAsp = await kirimAspek(sa, { ...isiTambah, kode: kodeUji })
  if (tambahAsp.status === 200) aspekUji.push(idAspekUji)
  const barisAspekUji = await db.aspek.findUnique({ where: { id: idAspekUji } })
  const komponenAspekUji = await db.komponen.findMany({ where: { aspekId: idAspekUji } })
  cek(
    'super admin menambah aspek ' + idAspekUji + ' (' + kodeUji + '): baris aspek dan komponen pertamanya tersimpan',
    tambahAsp.status === 200 &&
      tambahAsp.isi.aspek?.id === idAspekUji &&
      barisAspekUji?.cluster === 'CL6' &&
      barisAspekUji.semester === 1 &&
      barisAspekUji.kode === kodeUji &&
      barisAspekUji.aktif === true &&
      komponenAspekUji.length === 1 &&
      komponenAspekUji[0].id === idAspekUji + '-MK-B1',
    JSON.stringify(tambahAsp.isi.galat ?? barisAspekUji),
  )
  cek(
    'aspek baru menyimpan padanan Inggris nama, deskripsi, dan komponennya',
    barisAspekUji?.namaEn === 'Test Aspect ' + SUF && barisAspekUji?.deskripsiEn === 'Automated test aspect description.' && komponenAspekUji[0]?.labelEn === 'Aspect test task',
    JSON.stringify(barisAspekUji),
  )
  cek('versi kurikulum naik dan jawaban membawa kurikulum baru', KURIKULUM_TERPASANG.versi === versiSebelum + 1 && Boolean(tambahAsp.isi.kurikulum?.aspek?.[idAspekUji]))
  const logTambahAsp = await logAspek('TAMBAH_ASPEK', idAspekUji)
  cek('log TAMBAH_ASPEK mencatat pelaku, alasan, dan komponennya', logTambahAsp?.rincian?.alasan === ALASAN_ASPEK && logTambahAsp.rincian.ditambah?.length === 1)
  const sesudahTambah = await transkripUji()
  cek(
    'mahasiswa angkatan berjalan: aspek baru ikut dihitung dan masih kosong',
    sesudahTambah.aktif.akhir.aspekTotal === totalAwal + 1 && sesudahTambah.aktif.aspekById[idAspekUji]?.komponenKosong.length === 1,
    sesudahTambah.aktif.akhir.aspekTotal,
  )
  cek(
    'angkatan terkunci: aspek baru tidak ikut, jumlah aspek tetap',
    sesudahTambah.kunci.akhir.aspekTotal === awalAspek.kunci.akhir.aspekTotal && !sesudahTambah.kunci.aspekById[idAspekUji],
  )

  // Ubah struktur: kode, semester, cluster (area ikut cluster); ID tetap.
  const kodeUji2 = 'B.' + (90 + (Number(SUF) % 9)) + '.'
  cek('ubah tanpa perubahan ditolak (400)', (await kirimAspek(sa, { aksi: 'ubah', id: idAspekUji, kode: kodeUji, alasan: ALASAN_ASPEK })).status === 400)
  const ubahAsp = await kirimAspek(sa, { aksi: 'ubah', id: idAspekUji, kode: kodeUji2, semester: 2, cluster: 'CL5', alasan: ALASAN_ASPEK })
  const logUbahAsp = await logAspek('UBAH_ASPEK', idAspekUji)
  cek(
    'ubah struktur: kode, semester, dan cluster tersimpan; area mengikuti cluster; log sebelum/sesudah',
    ubahAsp.status === 200 &&
      getAspek(idAspekUji)?.kode === kodeUji2 &&
      getAspek(idAspekUji).semester === 2 &&
      getAspek(idAspekUji).area === 'B' &&
      logUbahAsp?.rincian?.sebelum?.cluster === 'CL6' &&
      logUbahAsp.rincian.sesudah?.cluster === 'CL5',
    JSON.stringify(ubahAsp.isi.galat ?? getAspek(idAspekUji)),
  )

  // Admin biasa mengarsipkan aspek: selalu menjadi permintaan, aspeknya belum berubah sampai disetujui.
  const ajukanArsip = await kirimAspek(admin, { aksi: 'arsipkan', id: idAspekUji, alasan: ALASAN_ASPEK })
  if (ajukanArsip.isi?.permintaan?.id) {
    permintaanUji.push(nomorP(ajukanArsip))
    targetLog.push('permintaan ' + ajukanArsip.isi.permintaan.id)
  }
  cek(
    'admin biasa mengarsipkan: menjadi permintaan KELOLA_ASPEK, aspek masih aktif',
    ajukanArsip.status === 200 && ajukanArsip.isi.menunggu === true && getAspek(idAspekUji)?.aktif === true,
    JSON.stringify(ajukanArsip.isi),
  )
  const setujuArsip = await sa('/api/persetujuan/keputusan', {
    metode: 'POST',
    isi: { id: ajukanArsip.isi.permintaan?.id, keputusan: 'disetujui' },
  })
  await logAspek('ARSIPKAN_ASPEK', idAspekUji)
  cek(
    'super admin menyetujui: aspek diarsipkan, kurikulum baru dibawa pulang',
    setujuArsip.isi.status === 'disetujui' && getAspek(idAspekUji)?.aktif === false && Boolean(setujuArsip.isi.kurikulum),
    JSON.stringify(setujuArsip.isi),
  )
  cek('aspek yang diarsipkan tidak bisa diubah lagi (400)', (await kirimAspek(sa, { aksi: 'ubah', id: idAspekUji, semester: 1, alasan: ALASAN_ASPEK })).status === 400)
  cek('mengarsipkan dua kali ditolak (400)', (await kirimAspek(sa, { aksi: 'arsipkan', id: idAspekUji, alasan: ALASAN_ASPEK })).status === 400)

  // Arsipkan aspek bawaan B4: angkatan berjalan berhenti menghitungnya, angkatan terkunci tetap menghitungnya.
  const arsipB4 = await kirimAspek(sa, { aksi: 'arsipkan', id: 'B4', alasan: ALASAN_ASPEK })
  await logAspek('ARSIPKAN_ASPEK', 'B4')
  const sesudahB4 = await transkripUji()
  cek(
    'arsip B4: angkatan berjalan tidak lagi menghitung B4',
    arsipB4.status === 200 && !sesudahB4.aktif.aspekById.B4 && sesudahB4.aktif.akhir.aspekTotal === totalAwal - 1,
    JSON.stringify(arsipB4.isi.galat ?? sesudahB4.aktif.akhir.aspekTotal),
  )
  cek(
    'arsip B4: angkatan terkunci tetap menghitung B4 dengan nilai akhir yang sama',
    Boolean(sesudahB4.kunci.aspekById.B4) && sesudahB4.kunci.akhir.nilai === awalAspek.kunci.akhir.nilai,
    JSON.stringify([sesudahB4.kunci.akhir.nilai, awalAspek.kunci.akhir.nilai]),
  )
  const komponenB4 = getKomponen('B4')[0]
  const imporB4 = await sa('/api/nilai', {
    metode: 'POST',
    isi: {
      sumber: komponenB4.sumber,
      semester: 3,
      angkatanId: angkatan.id,
      cara: 'import',
      entri: [{ nim: NIM, komponenId: komponenB4.id, nilai: 80 }],
    },
  })
  cek('nilai ke komponen aspek arsip ditolak (400)', imporB4.status === 400 && /diarsipkan/.test(imporB4.isi.galat ?? ''), JSON.stringify(imporB4.isi))
  const penilaianB4 = await sa('/api/kurikulum/penilaian', {
    metode: 'POST',
    isi: { versi: KURIKULUM_TERPASANG.versi, aspekId: 'B4', aspek: {}, komponen: [] },
  })
  cek('editor penilaian menolak aspek arsip (409)', penilaianB4.status === 409, JSON.stringify(penilaianB4.isi))
  const pulihB4 = await kirimAspek(sa, { aksi: 'pulihkan', id: 'B4', alasan: ALASAN_ASPEK })
  await logAspek('PULIHKAN_ASPEK', 'B4')
  cek(
    'pulihkan B4: kembali dihitung untuk angkatan berjalan',
    pulihB4.status === 200 && Boolean((await transkripUji()).aktif.aspekById.B4),
    JSON.stringify(pulihB4.isi.galat ?? ''),
  )
  const logAsp = await sa('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', aksi: 'ARSIPKAN_ASPEK' } })
  cek('Log Aktivitas bisa disaring dengan aksi ARSIPKAN_ASPEK', logAsp.status === 200 && logAsp.isi.baris?.length >= 2, JSON.stringify(logAsp.isi.galat ?? ''))

  /* ------------------------------ kelas dosen ------------------------------ */
  garis('21. KELAS DOSEN DAN PERBAIKAN NILAI LEWAT SUPER ADMIN')
  // 25 Okt 2026: super admin memilih angkatan yang diampu dosen, dan kelasnya angkatan itu, termasuk yang sudah selesai.
  // Nilai untuk angkatan yang sudah selesai atau disahkan diajukan ke super admin dan baru tertulis saat disetujui.
  const tambahDosen = await sa('/api/akses/tambah', {
    metode: 'POST',
    isi: {
      peran: 'dosen', email: DOSEN_KELAS.email, sandi: DOSEN_KELAS.sandi, nama: 'Dosen Uji Kelas', nip: DOSEN_KELAS.nip,
      jabatan: 'Dosen', prodi: prodi.nama, sumber: 'MK', semester: 1, angkatan: [ANG_A],
    },
  })
  cek(
    'super admin menambah dosen beserta angkatan yang diampu',
    tambahDosen.status === 200 && tambahDosen.isi.akun?.angkatanDiampu?.map((a) => a.id).join() === ANG_A,
    JSON.stringify(tambahDosen.isi),
  )
  const idDosenKelas = tambahDosen.isi.akun?.id
  const ubahKelas = (p, isi) => p('/api/akses/kelas', { metode: 'POST', isi: { id: idDosenKelas, prodi: prodi.nama, sumber: 'MK', semester: 1, ...isi } })
  cek('angkatan yang tidak ada ditolak (400)', (await ubahKelas(sa, { angkatan: ['TIDAK-ADA'] })).status === 400)
  cek('admin biasa tidak boleh mengubah kelas dosen (403)', (await ubahKelas(admin, { angkatan: [] })).status === 403)
  cek('kelas hanya untuk akun dosen (409)', (await ubahKelas(sa, { id: akunUji.id, angkatan: [] })).status === 409)

  const dk = peramban()
  cek('dosen uji masuk', (await dk('/api/masuk', { metode: 'POST', isi: { email: DOSEN_KELAS.email, password: DOSEN_KELAS.sandi } })).status === 200)
  cek('sesi dosen membawa angkatan yang diampu', (await dk('/api/sesi')).isi.akun?.dosen?.angkatan?.join() === ANG_A)
  const dataDk = (await dk('/api/data')).isi
  cek(
    'kelasnya hanya angkatan yang diampu, termasuk yang sudah selesai dan disahkan',
    dataDk.mahasiswa.some((m) => m.nim === NIM2) && !dataDk.mahasiswa.some((m) => m.nim === NIM),
    JSON.stringify(dataDk.mahasiswa.map((m) => m.nim)),
  )

  const selUasA = () => db.nilai.findUnique({ where: { mahasiswaId_komponenId: { mahasiswaId: mahasiswaId2, komponenId: 'A1-MK-UAS' } } })
  const unggahDk = (nilai, alasan) => dk('/api/nilai/dosen', { metode: 'POST', isi: { entri: [{ nim: NIM2, komponenId: 'A1-MK-UAS', nilai }], alasan } })
  const tanpaAlasanDk = await unggahDk(73)
  cek('perbaikan angkatan disahkan tanpa alasan ditahan (400), tidak ada yang tertulis', tanpaAlasanDk.status === 400 && (await selUasA()) === null, JSON.stringify(tanpaAlasanDk.isi))
  const ajuan = await unggahDk(73, 'Uji: nilai UAS dikoreksi sesudah banding.')
  const idAjuan = ajuan.isi.permintaan?.id
  if (idAjuan) {
    permintaanUji.push(Number(idAjuan.slice(2)))
    targetLog.push('permintaan ' + idAjuan)
  }
  cek(
    'perbaikan diajukan ke super admin, nilainya belum berubah',
    ajuan.status === 200 && ajuan.isi.jumlah === 0 && ajuan.isi.permintaan?.aksi === 'PERBAIKAN_NILAI_DOSEN' && (await selUasA()) === null,
    JSON.stringify(ajuan.isi),
  )
  const pDosen = (await dk('/api/data')).isi.permintaan?.find((p) => p.id === idAjuan)
  cek('dosen melihat permintaannya menunggu', pDosen?.status === 'menunggu' && pDosen.milikSaya === true, JSON.stringify(pDosen))
  const pSuper = (await sa('/api/data')).isi.permintaan?.find((p) => p.id === idAjuan)
  cek(
    'super admin membaca nilai lama ke baru dan alasan dosen',
    Boolean(pSuper?.ringkasan?.baris?.some((b) => b.includes(NIM2) && b.includes('→ 73'))) && pSuper.alasan === 'Uji: nilai UAS dikoreksi sesudah banding.',
    JSON.stringify(pSuper?.ringkasan),
  )
  const setujuAjuan = await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: idAjuan, keputusan: 'disetujui' } })
  const selSetuju = await selUasA()
  cek(
    'disetujui: nilainya tertulis atas nama dosen',
    setujuAjuan.isi.ok === true && selSetuju?.nilai === 73 && selSetuju.penilaiId === idDosenKelas,
    JSON.stringify(setujuAjuan.isi),
  )
  const batchAjuan = selSetuju?.batchId ? await db.batch.findUnique({ where: { id: selSetuju.batchId } }) : null
  if (batchAjuan) targetLog.push('batch ' + batchAjuan.id)
  cek(
    'batch-nya unggahan dosen, dan perubahan data disahkan tercatat beserta alasan dosen',
    batchAjuan?.cara === 'unggah-dosen' && batchAjuan.aktorId === idDosenKelas &&
      (await logAda('UBAH_DATA_TERKUNCI', 'batch ' + batchAjuan.id))?.rincian?.alasan === 'Uji: nilai UAS dikoreksi sesudah banding.',
    JSON.stringify(batchAjuan),
  )
  cek('riwayat dosen memuat unggahan dari permintaan yang disetujui', Boolean((await dk('/api/data')).isi.unggahan?.some((u) => u.id === batchAjuan?.id)))

  // Ditarik sebelum diputuskan: tidak ada yang berubah, dan super admin tidak bisa memutuskannya lagi.
  const ajuan2 = await unggahDk(75, 'Uji: perbaikan yang akan ditarik.')
  const idAjuan2 = ajuan2.isi.permintaan?.id
  if (idAjuan2) {
    permintaanUji.push(Number(idAjuan2.slice(2)))
    targetLog.push('permintaan ' + idAjuan2)
  }
  const tarikAjuan = await dk('/api/persetujuan/batal', { metode: 'POST', isi: { id: idAjuan2 } })
  cek('dosen bisa menarik permintaannya sendiri', tarikAjuan.isi.ok === true && (await selUasA())?.nilai === 73, JSON.stringify(tarikAjuan.isi))
  cek(
    'permintaan yang ditarik tidak bisa disetujui lagi',
    (await sa('/api/persetujuan/keputusan', { metode: 'POST', isi: { id: idAjuan2, keputusan: 'disetujui' } })).isi.ok === false,
  )

  // Kelas dikembalikan ke otomatis: angkatan yang sudah selesai keluar dari kelasnya.
  const otomatis = await ubahKelas(sa, { angkatan: [] })
  cek('super admin mengubah kelas dosen menjadi otomatis', otomatis.status === 200 && otomatis.isi.akun?.angkatanDiampu?.length === 0, JSON.stringify(otomatis.isi))
  cek(
    'perubahan kelas tercatat beserta sebelum dan sesudahnya',
    (await logAda('UBAH_KELAS_DOSEN', 'akun ' + DOSEN_KELAS.email))?.rincian?.sebelum?.angkatanDiampu?.[0]?.id === ANG_A,
  )
  cek('tanpa angkatan terpilih, angkatan yang sudah selesai tidak lagi di kelasnya', !(await dk('/api/data')).isi.mahasiswa.some((m) => m.nim === NIM2))

  // Nilai uji dikembalikan (angkatan disahkan: membatalkannya wajib beralasan).
  if (batchAjuan) {
    await sa('/api/nilai/rollback', { metode: 'POST', isi: { id: batchAjuan.id, alasan: 'Uji: mengembalikan nilai bagian kelas dosen.' } })
  }
  cek('nilai uji kembali kosong sesudah dibatalkan', (await selUasA()) === null)
  // Log Aktivitas admin biasa: baris nilai dosen itu tetap ada dan bertanda dibatalkan, tetapi siapa dan alasan
  // pembatalannya (Super Admin) tidak ikut. Super admin tetap membacanya utuh.
  if (batchAjuan) {
    const barisDosen = async (p) =>
      (await p('/api/log', { metode: 'POST', isi: { jenis: 'nilai', nim: NIM2, ukuran: 100 } })).isi.baris?.find(
        (b) => b.batchId === batchAjuan.id,
      )
    const diAdmin = await barisDosen(admin)
    const diSuper = await barisDosen(sa)
    cek(
      'log admin: nilai dosen yang dibatalkan Super Admin tetap bertanda dibatalkan, tanpa siapa dan alasan pembatalannya',
      diAdmin?.dibatalkan === true && diAdmin.pembatalan === null && diAdmin.aktorPeran === 'DOSEN',
      JSON.stringify(diAdmin ?? null).slice(0, 300),
    )
    cek(
      'log super admin: pembatalan nilai dosen itu terbaca utuh',
      diSuper?.pembatalan?.oleh === 'Super Admin' && diSuper.pembatalan.alasan === 'Uji: mengembalikan nilai bagian kelas dosen.',
      JSON.stringify(diSuper ?? null).slice(0, 300),
    )
  }

  /* ------------------------------ kelas A/B ------------------------------ */
  garis('21B. KELAS A/B: ANGGOTA KELAS DAN KELAS YANG DIAMPU DOSEN')
  // 13 Nov 2026: super admin memasukkan mahasiswa ke Kelas A/B di prodinya (Data Master › Kelas › Atur mahasiswa, atau
  // ubah satu mahasiswa), dan memilih kelas yang diampu dosen, boleh beberapa dan juga di prodi lain. Dosen dengan kelas
  // terpilih hanya melihat anggota kelas itu; tanpa pilihan, semua mahasiswa prodinya seperti sebelumnya.
  const kelasSI = await db.kelas.findMany({ where: { prodiId: prodi.id }, orderBy: { nama: 'asc' } })
  const prodiLain = await db.programStudi.findFirst({
    where: { NOT: { id: prodi.id }, kelas: { some: {} } },
    include: { kelas: { orderBy: { nama: 'asc' } } },
    orderBy: { id: 'asc' },
  })
  cek(
    'prasyarat: Kelas A dan B Sistem Informasi dan satu prodi lain berkelas (migrasi kelas_prodi)',
    ['A', 'B'].every((n) => kelasSI.some((k) => k.nama === n)) && Boolean(prodiLain),
    JSON.stringify(kelasSI.map((k) => k.nama)),
  )
  const idKelas = (nama) => kelasSI.find((k) => k.nama === nama)?.id
  const kelasNim = async (nim) => (await db.mahasiswa.findUnique({ where: { nim } }))?.kelasId ?? null
  const ALASAN_KELAS = 'Uji otomatis pembagian kelas'
  const anggota = (pelaku, isi) => kirimMaster(pelaku, 'kelas', { aksi: 'anggota', prodi: prodi.nama, alasan: ALASAN_KELAS, ...isi })

  cek('admin tidak boleh memasukkan mahasiswa ke kelas (403)', (await anggota(admin, { kelas: 'A', nim: [NIM2] })).status === 403)
  cek('pembagian kelas tanpa alasan ditolak (400)', (await anggota(sa, { kelas: 'A', nim: [NIM2], alasan: '' })).status === 400)
  cek('pembagian kelas tanpa mahasiswa ditolak (400)', (await anggota(sa, { kelas: 'A', nim: [] })).status === 400)
  cek('kelas yang tidak ada di prodinya ditolak (404)', (await anggota(sa, { kelas: 'Tidak Ada', nim: [NIM2] })).status === 404)
  cek('NIM yang tidak terdaftar ditolak (404)', (await anggota(sa, { kelas: 'A', nim: ['00000000000'] })).status === 404)
  const lintasProdi = await anggota(sa, { prodi: prodiLain.nama, kelas: prodiLain.kelas[0].nama, nim: [NIM2] })
  cek(
    'mahasiswa prodi lain tidak bisa masuk ke kelas prodi ini (400)',
    lintasProdi.status === 400 && (await kelasNim(NIM2)) === null,
    JSON.stringify(lintasProdi.isi),
  )
  const masukA = await anggota(sa, { kelas: 'Kelas A', nim: [NIM2, NIM3] })
  const logMasukA = await logBaru('ATUR_KELAS_MAHASISWA', 'kelas ' + prodi.nama + ' A')
  cek(
    'super admin memasukkan dua mahasiswa ke Kelas A; awalan "Kelas" dibuang, log memuat jumlah, sebelum/sesudah, dan alasan',
    masukA.status === 200 &&
      masukA.isi.jumlah === 2 &&
      (await kelasNim(NIM2)) === idKelas('A') &&
      (await kelasNim(NIM3)) === idKelas('A') &&
      logMasukA?.rincian?.jumlah === 2 &&
      logMasukA.rincian.kelas === 'A' &&
      logMasukA.rincian.mahasiswa?.every((m) => m.sebelum?.kelas === null && m.sesudah?.kelas === 'A') &&
      logMasukA.rincian.alasan === ALASAN_KELAS,
    JSON.stringify(masukA.isi),
  )
  const jumlahLogKelas = () => db.logAktivitas.count({ where: { aksi: 'ATUR_KELAS_MAHASISWA', target: 'kelas ' + prodi.nama + ' A' } })
  const logSebelumUlang = await jumlahLogKelas()
  const ulangA = await anggota(sa, { kelas: 'a', nim: [NIM2, NIM3] })
  cek(
    'memasukkan lagi ke kelas yang sama (tanpa beda huruf besar/kecil) tidak mengubah dan tidak mencatat apa pun',
    ulangA.status === 200 && ulangA.isi.jumlah === 0 && (await jumlahLogKelas()) === logSebelumUlang,
    JSON.stringify(ulangA.isi),
  )
  await anggota(sa, { kelas: 'B', nim: [NIM3] })
  await logBaru('ATUR_KELAS_MAHASISWA', 'kelas ' + prodi.nama + ' B')
  cek('mahasiswa bisa dipindah ke Kelas B', (await kelasNim(NIM3)) === idKelas('B'))
  const dataKelasSA = (await sa('/api/data')).isi.mahasiswa ?? []
  cek(
    'data mahasiswa membawa nama kelasnya',
    dataKelasSA.find((m) => m.nim === NIM2)?.kelas === 'A' && dataKelasSA.find((m) => m.nim === NIM3)?.kelas === 'B',
    JSON.stringify(dataKelasSA.filter((m) => [NIM2, NIM3].includes(m.nim)).map((m) => [m.nim, m.kelas])),
  )
  cek(
    'daftar Akses Pengguna menulis kelas akun mahasiswa',
    (await sa('/api/akses', { metode: 'POST' })).isi.akun?.find((a) => a.nim === NIM2)?.kelas === 'A',
  )

  // Kelas yang diampu dosen: kelas yang tidak ada dan isian yang bukan larik ditolak; dua kelas di dua prodi boleh.
  cek(
    'kelas yang diampu yang tidak ada ditolak (400)',
    (await ubahKelas(sa, { angkatan: [ANG_A, ANG_C], kelas: [{ prodi: prodi.nama, nama: 'Tidak Ada' }] })).status === 400,
  )
  cek('daftar kelas yang diampu harus berupa larik (400)', (await ubahKelas(sa, { kelas: 'A' })).status === 400)
  const kelasLain = { prodi: prodiLain.nama, nama: prodiLain.kelas[0].nama }
  const pakaiKelas = await ubahKelas(sa, { angkatan: [ANG_A, ANG_C], kelas: [kelasLain, { prodi: prodi.nama, nama: 'A' }] })
  const logPakaiKelas = await db.logAktivitas.findFirst({
    where: { aksi: 'UBAH_KELAS_DOSEN', target: 'akun ' + DOSEN_KELAS.email },
    orderBy: { id: 'desc' },
  })
  const diampu = pakaiKelas.isi.akun?.kelasDiampu ?? []
  cek(
    'super admin memberi dosen dua kelas di dua prodi; daftarnya urut prodi, log memuat kelas sesudahnya',
    pakaiKelas.status === 200 &&
      diampu.length === 2 &&
      diampu.some((k) => k.prodi === prodi.nama && k.nama === 'A') &&
      diampu.some((k) => k.prodi === kelasLain.prodi && k.nama === kelasLain.nama) &&
      diampu[0].prodi.localeCompare(diampu[1].prodi, 'id') <= 0 &&
      logPakaiKelas?.rincian?.sesudah?.kelasDiampu?.length === 2 &&
      (logPakaiKelas.rincian.sebelum?.kelasDiampu ?? []).length === 0,
    JSON.stringify(pakaiKelas.isi),
  )
  const jumlahLogDosen = () => db.logAktivitas.count({ where: { aksi: 'UBAH_KELAS_DOSEN', target: 'akun ' + DOSEN_KELAS.email } })
  const logDosenSebelum = await jumlahLogDosen()
  await ubahKelas(sa, { angkatan: [ANG_C, ANG_A], kelas: [{ prodi: prodi.nama, nama: 'a' }, kelasLain] })
  cek('kelas yang sama dengan urutan berbeda tidak dicatat lagi', (await jumlahLogDosen()) === logDosenSebelum)
  cek(
    'sesi dosen membawa kelas yang diampu',
    (await dk('/api/sesi')).isi.akun?.dosen?.kelas?.some((k) => k.prodi === prodi.nama && k.nama === 'A'),
  )
  const dataDkKelas = (await dk('/api/data')).isi.mahasiswa?.map((m) => m.nim) ?? []
  cek(
    'dosen hanya melihat anggota kelas yang diampunya (NIM2 di Kelas A), bukan Kelas B (NIM3)',
    dataDkKelas.includes(NIM2) && !dataDkKelas.includes(NIM3),
    JSON.stringify(dataDkKelas),
  )
  const unggahLuarKelas = await dk('/api/nilai/dosen', {
    metode: 'POST',
    isi: { entri: [{ nim: NIM3, komponenId: 'A1-MK-UAS', nilai: 70 }], alasan: 'Uji: mahasiswa di luar kelas.' },
  })
  cek(
    'unggahan untuk mahasiswa di luar kelasnya ditolak (400)',
    unggahLuarKelas.status === 400 && /tidak terdaftar di kelas Anda/.test(unggahLuarKelas.isi.galat ?? ''),
    JSON.stringify(unggahLuarKelas.isi),
  )

  // Ubah satu mahasiswa: pindah kelas selalu boleh, juga untuk angkatan yang disahkan; kelas asing ditolak.
  cek(
    'kelas yang tidak ada saat mengubah satu mahasiswa ditolak (400)',
    (await kirimMaster(sa, 'mahasiswa', { aksi: 'ubah', nim: NIM3, kelas: 'Tidak Ada', alasan: ALASAN_KELAS })).status === 400,
  )
  const pindahKelas = await kirimMaster(sa, 'mahasiswa', { aksi: 'ubah', nim: NIM3, kelas: 'A', alasan: ALASAN_KELAS })
  const logPindahKelas = await logBaru('UBAH_AKUN', 'akun ' + EMAIL3)
  cek(
    'satu mahasiswa dipindah dari Kelas B ke A lewat ubah data; log memuat kelas sebelum dan sesudahnya',
    pindahKelas.status === 200 &&
      (await kelasNim(NIM3)) === idKelas('A') &&
      logPindahKelas?.rincian?.sebelum?.kelas === 'B' &&
      logPindahKelas.rincian.sesudah?.kelas === 'A',
    JSON.stringify(pindahKelas.isi),
  )
  cek('sesudah dipindah, dosen Kelas A melihatnya', ((await dk('/api/data')).isi.mahasiswa ?? []).some((m) => m.nim === NIM3))
  const keluarKelas = await anggota(sa, { kelas: '', nim: [NIM2] })
  const logKeluar = await logBaru('ATUR_KELAS_MAHASISWA', 'prodi ' + prodi.nama)
  cek(
    'mengeluarkan mahasiswa dari kelas: kelasnya kosong, dosen kelas itu tidak melihatnya lagi',
    keluarKelas.status === 200 &&
      keluarKelas.isi.jumlah === 1 &&
      (await kelasNim(NIM2)) === null &&
      logKeluar?.rincian?.kelas === null &&
      !((await dk('/api/data')).isi.mahasiswa ?? []).some((m) => m.nim === NIM2),
    JSON.stringify(keluarKelas.isi),
  )

  // Akun mahasiswa baru bisa langsung dimasukkan ke kelas; kelas yang tidak ada di prodinya ditolak tanpa membuat akun.
  const isiMhsKelas = {
    peran: 'mahasiswa', email: MHS_KELAS.email, sandi: 'umn12345', nama: 'Mahasiswa Uji Kelas', nim: MHS_KELAS.nim,
    prodi: prodi.nama, angkatanId: angkatan.id,
  }
  const tambahKelasAsing = await sa('/api/akses/tambah', { metode: 'POST', isi: { ...isiMhsKelas, kelas: 'Tidak Ada' } })
  cek(
    'akun mahasiswa baru dengan kelas yang tidak ada ditolak (400), akunnya tidak dibuat',
    tambahKelasAsing.status === 400 && !(await db.pengguna.findUnique({ where: { email: MHS_KELAS.email } })),
    JSON.stringify(tambahKelasAsing.isi),
  )
  const tambahDiKelas = await sa('/api/akses/tambah', { metode: 'POST', isi: { ...isiMhsKelas, kelas: 'B' } })
  cek(
    'akun mahasiswa baru langsung masuk Kelas B',
    tambahDiKelas.status === 200 && tambahDiKelas.isi.akun?.kelas === 'B' && (await kelasNim(MHS_KELAS.nim)) === idKelas('B'),
    JSON.stringify(tambahDiKelas.isi),
  )

  // Kelas dosen dikosongkan lagi: kembali memegang semua mahasiswa prodinya, apa pun kelasnya.
  const tanpaKelas = await ubahKelas(sa, { angkatan: [ANG_A, ANG_C], kelas: [] })
  const dataTanpaKelas = ((await dk('/api/data')).isi.mahasiswa ?? []).map((m) => m.nim)
  cek(
    'tanpa kelas terpilih, dosen kembali melihat mahasiswa prodinya di angkatan yang diampu, termasuk yang belum punya kelas',
    tanpaKelas.status === 200 && tanpaKelas.isi.akun?.kelasDiampu?.length === 0 && dataTanpaKelas.includes(NIM2) && dataTanpaKelas.includes(NIM3),
    JSON.stringify(dataTanpaKelas),
  )

  /* ------------------------------ pembaruan dari super admin ------------------------------ */
  garis('22. PEMBARUAN DARI SUPER ADMIN (LONCENG ADMIN)')
  // Sejak 31 Okt 2026 lonceng hanya memuat tindakan super admin yang berkaitan dengan admin itu: perubahan pada akunnya
  // dan keputusan atas permintaannya. Baris log dibuat langsung: yang berkaitan (sasaran akun admin uji, dan keputusan
  // atas permintaan milik admin uji) dan yang tidak (sasaran mahasiswa uji, akun lain, permintaan lain, tindakan admin).
  const adminNotif = await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })
  const akunSA = await db.pengguna.findUnique({ where: { email: 'super.admin@umn.ac.id' } })
  notifAdminAsli = adminNotif.notifDibacaId
  const bacaPembaruan = (pelaku) => pelaku('/api/notifikasi')
  const tandaiPembaruan = (pelaku, sampai) => pelaku('/api/notifikasi/dibaca', { metode: 'POST', isi: { sampai } })
  const nomor = (b) => Number(String(b.id).slice(2))
  // Sasaran akun admin uji dan permintaan dipakai juga oleh log asli, jadi log uji dihapus lewat id-nya (logNotifUji).
  const buatLog = async (aktorId, aksi, rincian, target = 'mahasiswa ' + NIM) => {
    const l = await db.logAktivitas.create({ data: { aktorId, aksi, target, rincian } })
    logNotifUji.push(l.id)
    return l
  }
  const AKUN_ADMIN = 'akun ' + EMAIL_ADMIN
  // Permintaan milik admin uji dari bagian sebelumnya; bila tidak ada, dibuat satu (terhapus bersama permintaanUji).
  let milikAdmin = await db.permintaanAdmin.findFirst({ where: { id: { in: permintaanUji }, diajukanOleh: adminNotif.id } })
  if (!milikAdmin) {
    milikAdmin = await db.permintaanAdmin.create({
      data: { aksi: 'UBAH_BOBOT', isi: {}, ringkasan: { judul: 'Uji lonceng' }, alasan: 'Uji lonceng admin', diajukanOleh: adminNotif.id },
    })
    permintaanUji.push(milikAdmin.id)
  }

  cek('tanpa sesi ditolak 401', (await bacaPembaruan(tamu)).status === 401)
  cek('mahasiswa ditolak 403', (await bacaPembaruan(mhs)).status === 403)
  cek('dosen ditolak 403', (await bacaPembaruan(dosen)).status === 403)
  cek('super admin ditolak 403 (yang dilaporkan tindakannya sendiri)', (await bacaPembaruan(sa)).status === 403)
  const awalP = await bacaPembaruan(admin)
  cek(
    'admin membaca { belum, terbaru, baris } paling banyak 20 baris',
    awalP.status === 200 && Number.isInteger(awalP.isi.belum) && Array.isArray(awalP.isi.baris) && awalP.isi.baris.length <= 20,
    JSON.stringify(awalP.isi).slice(0, 200),
  )

  const logAkun = await buatLog(akunSA.id, 'UBAH_IZIN', { alasan: 'Uji pembaruan dari super admin', contoh: [{ nim: NIM }] }, AKUN_ADMIN)
  const logLain = [
    await buatLog(akunSA.id, 'UBAH_AKUN', { alasan: 'Uji: data mahasiswa, bukan urusan akun admin' }),
    await buatLog(akunSA.id, 'CETAK_SERTIFIKAT', { kali: 1 }),
    await buatLog(akunSA.id, 'UBAH_IZIN', { alasan: 'Uji: akun admin lain' }, 'akun uji.lain.' + SUF + '@umn.ac.id'),
    await buatLog(akunSA.id, 'PUTUSKAN_PERSETUJUAN', { keputusan: 'ditolak' }, 'permintaan P-99999999'),
    await buatLog(adminNotif.id, 'UBAH_IZIN', null, AKUN_ADMIN),
  ]
  const logKeputusan = await buatLog(
    akunSA.id,
    'PUTUSKAN_PERSETUJUAN',
    { keputusan: 'disetujui', catatan: 'Uji keputusan permintaan admin' },
    'permintaan P-' + milikAdmin.id,
  )
  const pb1 = (await bacaPembaruan(admin)).isi
  const atas = pb1.baris?.[0]
  const barisAkunAdmin = pb1.baris?.find((b) => nomor(b) === logAkun.id)
  cek(
    'keputusan super admin atas permintaan admin ini ada di baris teratas',
    atas && nomor(atas) === logKeputusan.id && atas.aksi === 'PUTUSKAN_PERSETUJUAN',
    JSON.stringify(atas ?? null).slice(0, 200),
  )
  cek(
    'perubahan super admin pada akun admin ini masuk, dengan pelaku, waktu WIB, aksi, sasaran',
    barisAkunAdmin?.aktorPeran === 'SUPER_ADMIN' &&
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(barisAkunAdmin?.waktu ?? '') &&
      barisAkunAdmin?.aksi === 'UBAH_IZIN' &&
      barisAkunAdmin?.target === AKUN_ADMIN,
    JSON.stringify(barisAkunAdmin ?? null).slice(0, 200),
  )
  cek('baris baru bertanda baru', atas?.baru === true && barisAkunAdmin?.baru === true)
  cek('contoh dibuang dari rincian, alasan tetap', barisAkunAdmin?.rincian?.alasan === 'Uji pembaruan dari super admin' && !('contoh' in (barisAkunAdmin?.rincian ?? {})))
  cek(
    'tindakan super admin yang tidak berkaitan dengan admin ini, dan tindakan admin sendiri, tidak masuk',
    !pb1.baris.some((b) => logLain.some((l) => l.id === nomor(b))),
  )
  cek('lonceng tanpa tindakan super admin lain sama sekali', pb1.baris.every((b) => b.target === AKUN_ADMIN || /^permintaan P-\d+$/.test(b.target)))
  cek('terbaru = id log pembaruan paling baru', pb1.terbaru === logKeputusan.id, String(pb1.terbaru))
  cek('belum dibaca sedikitnya 2', pb1.belum >= 2, String(pb1.belum))

  const jumlahLog = await db.logAktivitas.count()
  cek('penanda bukan angka ditolak 400', (await tandaiPembaruan(admin, 'abc')).status === 400)
  cek('penanda tindakan super admin yang tidak berkaitan ditolak 404', (await tandaiPembaruan(admin, logLain[0].id)).status === 404)
  cek('super admin tidak bisa menandai 403', (await tandaiPembaruan(sa, logKeputusan.id)).status === 403)
  const tandaR = await tandaiPembaruan(admin, pb1.terbaru)
  cek('admin menandai semua sudah dibaca', tandaR.status === 200 && tandaR.isi.belum === 0 && tandaR.isi.baris?.[0]?.baru === false, JSON.stringify(tandaR.isi).slice(0, 200))
  cek('penanda tersimpan di akun admin', (await db.pengguna.findUnique({ where: { id: adminNotif.id } })).notifDibacaId === logKeputusan.id)
  cek('menandai dibaca tidak menulis log', (await db.logAktivitas.count()) === jumlahLog)
  await tandaiPembaruan(admin, logAkun.id)
  cek('penanda tidak mundur ke pembaruan yang lebih lama', (await db.pengguna.findUnique({ where: { id: adminNotif.id } })).notifDibacaId === logKeputusan.id)

  const logAkun2 = await buatLog(akunSA.id, 'UBAH_AKSES_ANGKATAN', { alasan: 'Uji pembaruan kedua' }, AKUN_ADMIN)
  await buatLog(akunSA.id, 'UBAH_AKUN', { alasan: 'Uji: tidak berkaitan, sesudah ditandai' })
  const pb2 = (await bacaPembaruan(admin)).isi
  cek(
    'sesudah ditandai, hanya pembaruan yang berkaitan yang terhitung baru',
    pb2.belum === 1 && nomor(pb2.baris[0]) === logAkun2.id && pb2.baris[0].baru === true && pb2.baris[1]?.baru === false,
    JSON.stringify(pb2).slice(0, 200),
  )

  /* ------------------------------ keluar ------------------------------ */
  /* ------------------------------ akses angkatan admin ------------------------------ */
  garis('23. AKSES ANGKATAN ADMIN (DIBUKA DAN DINONAKTIFKAN)')
  logAksesAngkatanSejak = (await db.logAktivitas.aggregate({ _max: { id: true } }))._max.id ?? 0
  const akunAdminUji = await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })
  const akunSimon = await db.pengguna.findUnique({ where: { email: 'simon.petrus@lecturer.umn.ac.id' } })
  // akunSA: akun super admin, dari bagian 22.
  const m3 = await db.mahasiswa.findUnique({ where: { nim: NIM3 } })
  const ALASAN_ANGKATAN = 'Uji akses angkatan untuk admin'
  const aturAngkatan = (p, isi) => p('/api/akses/angkatan', { metode: 'POST', isi })
  const labelC = 'Uji C ' + SUF
  /** aksesAngkatan sebuah akun dalam bentuk ringkas 'id:terlihat', urut id, untuk dibandingkan. */
  const ringkasAkses = (akun) => (akun?.aksesAngkatan ?? []).map((a) => a.id + ':' + a.terlihat).join()

  // Pintu dan pemeriksaan isiannya.
  cek('tanpa sesi: mengatur akses angkatan ditolak 401', (await aturAngkatan(tamu, {})).status === 401)
  cek(
    'admin biasa tidak boleh mengatur akses angkatan (403)',
    (await aturAngkatan(admin, { id: akunAdminUji.id, dibuka: [], ditutup: [], alasan: ALASAN_ANGKATAN })).status === 403,
  )
  cek('alasan pendek ditolak (400)', (await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_A], alasan: 'pendek' })).status === 400)
  cek(
    'daftar dibuka atau ditutup yang bukan larik ditolak (400)',
    (await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: ANG_A, alasan: ALASAN_ANGKATAN })).status === 400 &&
      (await aturAngkatan(sa, { id: akunAdminUji.id, ditutup: ANG_B, alasan: ALASAN_ANGKATAN })).status === 400,
  )
  cek('akun dosen ditolak (403)', (await aturAngkatan(sa, { id: akunSimon.id, dibuka: [ANG_A], alasan: ALASAN_ANGKATAN })).status === 403)
  cek('akun super admin ditolak (403)', (await aturAngkatan(sa, { id: akunSA.id, dibuka: [ANG_A], alasan: ALASAN_ANGKATAN })).status === 403)
  cek(
    'angkatan tidak dikenal ditolak (400)',
    (await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: ['TIDAKADA' + SUF], alasan: ALASAN_ANGKATAN })).status === 400,
  )
  const bukaBerjalan = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_B], alasan: ALASAN_ANGKATAN })
  cek(
    'membuka angkatan yang masih di Semester 1–3 ditolak (400), karena sudah terlihat',
    bukaBerjalan.status === 400 && /Semester 1–3/.test(bukaBerjalan.isi.galat ?? ''),
    JSON.stringify(bukaBerjalan),
  )
  const tutupLewat = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_A], ditutup: [ANG_C], alasan: ALASAN_ANGKATAN })
  cek(
    'menonaktifkan angkatan yang sudah lewat Semester 3 ditolak (400), karena sudah tersembunyi',
    tutupLewat.status === 400 && /sudah lewat Semester 3/.test(tutupLewat.isi.galat ?? ''),
    JSON.stringify(tutupLewat),
  )

  // Super admin menutup ANG_C (cukup tidak disebut di dibuka): admin uji tinggal punya ANG_A yang dibuka.
  const tutupC = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_A], ditutup: [], alasan: ALASAN_ANGKATAN })
  cek(
    'super admin menutup ANG_C untuk admin uji',
    tutupC.status === 200 && ringkasAkses(tutupC.isi.akun) === ANG_A + ':true',
    JSON.stringify(tutupC.isi),
  )
  const logTutup = await db.logAktivitas.findFirst({
    where: { aksi: 'UBAH_AKSES_ANGKATAN', target: 'akun ' + EMAIL_ADMIN, id: { gt: logAksesAngkatanSejak } },
    orderBy: { id: 'desc' },
  })
  cek(
    'tercatat UBAH_AKSES_ANGKATAN oleh super admin, dengan sebelum, sesudah, dan alasan',
    logTutup?.aktorId === akunSA.id &&
      logTutup.rincian?.sebelum?.dibuka?.includes(labelC) &&
      !logTutup.rincian?.sesudah?.dibuka?.includes(labelC) &&
      Array.isArray(logTutup.rincian?.sesudah?.ditutup) &&
      logTutup.rincian?.alasan === ALASAN_ANGKATAN,
    JSON.stringify(logTutup?.rincian),
  )
  const jumlahLogAngkatan = await db.logAktivitas.count({ where: { aksi: 'UBAH_AKSES_ANGKATAN' } })
  const samaLagi = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_A], alasan: ALASAN_ANGKATAN })
  cek(
    'menyimpan pengaturan yang sama tidak mencatat log baru',
    samaLagi.status === 200 && (await db.logAktivitas.count({ where: { aksi: 'UBAH_AKSES_ANGKATAN' } })) === jumlahLogAngkatan,
  )
  const barisAkun = (await sa('/api/akses', { metode: 'POST', isi: {} })).isi.akun?.find((a) => a.id === akunAdminUji.id)
  cek('daftar akun membawa akses angkatan admin', ringkasAkses(barisAkun) === ANG_A + ':true', JSON.stringify(barisAkun))

  // Yang dikirim ke admin uji: angkatan Semester 1–3 dan ANG_A, tanpa ANG_C maupun angkatan asli yang sudah lewat.
  const dTutup = (await admin('/api/data')).isi
  const intakeDb = (a) => ({ tahun: a.periodeTahun, semester: a.periodeSemester === 'GENAP' ? 'Genap' : 'Ganjil' })
  const harusTersembunyi = (await db.angkatan.findMany())
    .filter((a) => programSelesai(intakeDb(a)) && a.id !== ANG_A)
    .map((a) => a.id)
    .sort()
  cek(
    'angkatanTersembunyi = semua angkatan lewat Semester 3 kecuali yang dibuka (ANG_A)',
    [...(dTutup.angkatanTersembunyi ?? [])].sort().join() === harusTersembunyi.join() && harusTersembunyi.includes(ANG_C),
    JSON.stringify([dTutup.angkatanTersembunyi, harusTersembunyi]),
  )
  cek('admin tidak menerima mahasiswa ANG_C', !dTutup.mahasiswa.some((m) => m.nim === NIM3))
  cek('admin tetap menerima mahasiswa ANG_A yang dibuka', dTutup.mahasiswa.some((m) => m.nim === NIM2))
  cek('admin tetap menerima mahasiswa angkatan Semester 1–3', dTutup.mahasiswa.some((m) => m.nim === NIM))
  cek(
    'admin tidak menerima mahasiswa angkatan mana pun yang tersembunyi',
    !dTutup.mahasiswa.some((m) => harusTersembunyi.includes(m.angkatanId)),
  )
  cek(
    'jejak nilai, sertifikat, koreksi, dan batch ANG_C tidak dikirim',
    !dTutup.audit.some((a) => a.nim === NIM3) &&
      !dTutup.sertifikat.some((s) => s.nim === NIM3) &&
      !dTutup.koreksi.some((k) => k.nim === NIM3) &&
      ![...dTutup.batch, ...dTutup.batchImport].some((b) => b.angkatanId === ANG_C),
  )
  const dSA = (await sa('/api/data')).isi
  cek('super admin tetap menerima semuanya', dSA.mahasiswa.some((m) => m.nim === NIM3) && dSA.angkatanTersembunyi?.length === 0)

  // Pintu yang bisa dipakai admin untuk mahasiswa atau angkatan tertentu menolak ANG_C.
  const ringkasTutup = (await admin('/api/angkatan')).isi.angkatan ?? []
  cek(
    'ringkasan angkatan admin tanpa ANG_C, dengan ANG_A dan ANG_B',
    !ringkasTutup.some((a) => a.angkatanId === ANG_C) &&
      ringkasTutup.some((a) => a.angkatanId === ANG_A) &&
      ringkasTutup.some((a) => a.angkatanId === ANG_B),
  )
  cek('pratinjau ANG_C ditolak (403)', (await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_C } })).status === 403)
  cek('pratinjau ANG_A tetap bisa', (await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_A } })).status === 200)
  const permintaanSebelum = await db.permintaanAdmin.count()
  cek(
    'mengajukan kunci ANG_C ditolak (403) tanpa membuat permintaan',
    (await admin('/api/angkatan/kunci', { metode: 'POST', isi: { angkatanId: ANG_C, konfirmasi: labelC, alasan: ALASAN_ANGKATAN } })).status === 403 &&
      (await db.permintaanAdmin.count()) === permintaanSebelum,
  )
  cek(
    'mengajukan tanda final/sementara untuk mahasiswa ANG_C ditolak (403)',
    (
      await admin('/api/penguncian', {
        metode: 'POST',
        isi: { daftar: [{ nim: NIM3, aspekId: getAspekList()[0].id }], status: 'sementara', alasan: ALASAN_ANGKATAN },
      })
    ).status === 403 && (await db.permintaanAdmin.count()) === permintaanSebelum,
  )
  // Koreksi, permintaan sertifikat, dan satu jejak nilai mahasiswa ANG_C dibuat langsung di basis data; semuanya
  // terhapus bersama mahasiswa itu di bersihkanMahasiswa().
  const koreksiC = await db.pengajuanKoreksi.create({
    data: { mahasiswaId: m3.id, komponenId: KOMPONEN[0].id, alasan: 'Uji akses angkatan: koreksi mahasiswa ANG_C' },
  })
  const keputusanKoreksiC = await admin('/api/koreksi/keputusan', {
    metode: 'POST',
    isi: { id: 'K-' + koreksiC.id, keputusan: 'ditolak', catatan: ALASAN_ANGKATAN },
  })
  cek(
    'memutuskan koreksi mahasiswa ANG_C ditolak (403), pengajuannya tetap menunggu',
    keputusanKoreksiC.status === 403 &&
      (await db.pengajuanKoreksi.findUnique({ where: { id: koreksiC.id } })).status === 'MENUNGGU_ADMIN',
  )
  const sertifikatC = await db.permintaanSertifikat.create({ data: { mahasiswaId: m3.id } })
  const keputusanSertifikatC = await admin('/api/sertifikat/keputusan', {
    metode: 'POST',
    isi: { id: 'S-' + sertifikatC.id, keputusan: 'tidak_disarankan', catatan: ALASAN_ANGKATAN },
  })
  cek(
    'memutuskan akses cetak mahasiswa ANG_C ditolak (403), permintaannya tetap menunggu',
    keputusanSertifikatC.status === 403 &&
      (await db.permintaanSertifikat.findUnique({ where: { id: sertifikatC.id } })).status === 'MENUNGGU_ADMIN',
  )
  cek(
    'mencabut akses cetak mahasiswa ANG_C ditolak (403)',
    (await admin('/api/sertifikat/cabut', { metode: 'POST', isi: { id: 'S-' + sertifikatC.id, alasan: ALASAN_ANGKATAN } })).status === 403,
  )
  cek(
    'membuka sertifikat mahasiswa ANG_C untuk dicetak ditolak (403)',
    (await admin('/api/sertifikat/cetak', { metode: 'POST', isi: { id: 'S-' + sertifikatC.id } })).status === 403,
  )
  // Atas nama dosen, bukan super admin: perubahan oleh super admin memang tidak pernah terbaca admin biasa (bagian 9).
  await db.auditLog.create({ data: { aktorId: akunSimon.id, mahasiswaId: m3.id, komponenId: KOMPONEN[0].id, nilaiLama: 80, nilaiBaru: 81 } })
  const logNilai = (p, isi) => p('/api/log', { metode: 'POST', isi: { jenis: 'nilai', ...isi } })
  cek('log nilai admin untuk NIM ANG_C kosong', (await logNilai(admin, { nim: NIM3 })).isi.total === 0)
  cek(
    'log nilai super admin untuk NIM ANG_C tetap terbaca',
    (await logNilai(sa, { nim: NIM3 })).isi.total === (await db.auditLog.count({ where: { mahasiswaId: m3.id } })),
  )
  cek(
    'log nilai admin tanpa saringan tidak memuat mahasiswa ANG_C',
    !(await logNilai(admin, { ukuran: 100 })).isi.baris.some((b) => b.nim === NIM3),
  )

  // Membuka lagi ANG_C: langsung berlaku di permintaan berikutnya.
  const bukaC = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_C, ANG_A], alasan: ALASAN_ANGKATAN })
  cek(
    'super admin membuka lagi ANG_C (urutan isian tidak berpengaruh)',
    bukaC.status === 200 && ringkasAkses(bukaC.isi.akun) === [ANG_A, ANG_C].sort().map((x) => x + ':true').join(),
    JSON.stringify(bukaC.isi),
  )
  const dBuka = (await admin('/api/data')).isi
  cek('admin kembali menerima mahasiswa ANG_C', dBuka.mahasiswa.some((m) => m.nim === NIM3) && !dBuka.angkatanTersembunyi.includes(ANG_C))
  cek('pratinjau ANG_C kembali bisa', (await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_C } })).status === 200)
  cek('log nilai admin untuk NIM ANG_C kembali terbaca', (await logNilai(admin, { nim: NIM3 })).isi.total >= 1)

  // Menonaktifkan angkatan Semester 1–3: ANG_B dan angkatan mahasiswa uji utama (Genap 2025/2026, Semester 2).
  const nonaktif = await aturAngkatan(sa, {
    id: akunAdminUji.id,
    dibuka: [ANG_A, ANG_C],
    ditutup: [ANG_B, angkatan.id],
    alasan: ALASAN_ANGKATAN,
  })
  cek(
    'super admin menonaktifkan dua angkatan Semester 1–3, angkatan yang dibuka tetap',
    nonaktif.status === 200 &&
      ringkasAkses(nonaktif.isi.akun) ===
        [
          [ANG_A, true],
          [ANG_B, false],
          [ANG_C, true],
          [angkatan.id, false],
        ]
          .sort((x, y) => x[0].localeCompare(y[0]))
          .map(([x, t]) => x + ':' + t)
          .join(),
    JSON.stringify(nonaktif.isi),
  )
  const logNonaktif = await db.logAktivitas.findFirst({
    where: { aksi: 'UBAH_AKSES_ANGKATAN', target: 'akun ' + EMAIL_ADMIN, id: { gt: logAksesAngkatanSejak } },
    orderBy: { id: 'desc' },
  })
  cek(
    'log mencatat angkatan yang dinonaktifkan',
    logNonaktif?.rincian?.sebelum?.ditutup?.length === 0 &&
      logNonaktif.rincian?.sesudah?.ditutup?.includes('Uji B ' + SUF) &&
      logNonaktif.rincian?.sesudah?.ditutup?.includes(angkatan.label),
    JSON.stringify(logNonaktif?.rincian),
  )
  const dNonaktif = (await admin('/api/data')).isi
  cek(
    'admin tidak menerima mahasiswa angkatan yang dinonaktifkan, walau masih Semester 2',
    !dNonaktif.mahasiswa.some((m) => m.nim === NIM) &&
      dNonaktif.angkatanTersembunyi.includes(angkatan.id) &&
      dNonaktif.angkatanTersembunyi.includes(ANG_B),
    JSON.stringify(dNonaktif.angkatanTersembunyi),
  )
  cek('angkatan yang dibuka tetap terlihat', dNonaktif.mahasiswa.some((m) => m.nim === NIM2 || m.nim === NIM3))
  cek(
    'ringkasan angkatan admin tanpa ANG_B yang dinonaktifkan',
    !((await admin('/api/angkatan')).isi.angkatan ?? []).some((a) => a.angkatanId === ANG_B),
  )
  cek('pratinjau ANG_B yang dinonaktifkan ditolak (403)', (await admin('/api/angkatan/pratinjau', { metode: 'POST', isi: { angkatanId: ANG_B } })).status === 403)
  cek('log nilai admin untuk mahasiswa angkatan yang dinonaktifkan kosong', (await logNilai(admin, { nim: NIM })).isi.total === 0)
  cek('super admin tetap menerima mahasiswa angkatan itu', (await sa('/api/data')).isi.mahasiswa.some((m) => m.nim === NIM))
  const barisNonaktif = (await sa('/api/akses', { metode: 'POST', isi: {} })).isi.akun?.find((a) => a.id === akunAdminUji.id)
  cek(
    'daftar akun membedakan angkatan yang dibuka dan yang dinonaktifkan',
    barisNonaktif?.aksesAngkatan?.find((a) => a.id === ANG_B)?.terlihat === false &&
      barisNonaktif?.aksesAngkatan?.find((a) => a.id === ANG_A)?.terlihat === true,
  )

  // Mengaktifkan lagi: cukup tidak disebut di ditutup, angkatan itu kembali ke bawaannya (terlihat).
  const aktifLagi = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [ANG_A, ANG_C], ditutup: [], alasan: ALASAN_ANGKATAN })
  const dAktif = (await admin('/api/data')).isi
  cek(
    'mengaktifkan lagi: mahasiswa angkatan Semester 1–3 itu kembali dikirim',
    aktifLagi.status === 200 &&
      dAktif.mahasiswa.some((m) => m.nim === NIM) &&
      !dAktif.angkatanTersembunyi.includes(angkatan.id) &&
      !dAktif.angkatanTersembunyi.includes(ANG_B),
  )

  // Kembali ke bawaan semuanya: admin hanya melihat angkatan Semester 1–3.
  const cabutSemua = await aturAngkatan(sa, { id: akunAdminUji.id, dibuka: [], ditutup: [], alasan: ALASAN_ANGKATAN })
  const dCabut = (await admin('/api/data')).isi
  cek(
    'kembali ke bawaan: mahasiswa ANG_A dan ANG_C tidak dikirim lagi, angkatan Semester 1–3 terlihat',
    cabutSemua.status === 200 &&
      cabutSemua.isi.akun?.aksesAngkatan?.length === 0 &&
      !dCabut.mahasiswa.some((m) => m.nim === NIM2 || m.nim === NIM3) &&
      dCabut.mahasiswa.some((m) => m.nim === NIM),
  )

  /* ------------------------------ sakelar wewenang ------------------------------ */
  garis('24. SAKELAR WEWENANG (PERAN & WEWENANG)')
  logWewenangSejak = (await db.logAktivitas.findFirst({ orderBy: { id: 'desc' }, select: { id: true } }))?.id ?? 0
  const ALASAN_WEWENANG = 'Uji otomatis sakelar wewenang'
  const ubahSakelar = (pelaku, isi) => pelaku('/api/wewenang', { metode: 'POST', isi })
  const tutupSakelar = (id) => ubahSakelar(sa, { id, boleh: false, alasan: ALASAN_WEWENANG })
  const bukaSakelar = (id) => ubahSakelar(sa, { id, boleh: true, alasan: ALASAN_WEWENANG })
  const barisSakelar = (id) => db.konfigurasi.findUnique({ where: { kunci: AWALAN_WEWENANG + id } })
  const logWewenangUji = () => db.logAktivitas.findMany({ where: { aksi: 'UBAH_WEWENANG', id: { gt: logWewenangSejak } }, orderBy: { id: 'asc' } })
  /** Ditolak karena sakelarnya, bukan karena sebab lain: 403 dengan pesan sakelar itu. */
  const ditolakSakelar = (r, id) => r.status === 403 && r.isi.galat === sakelar(id).pesanTutup
  // Permintaan yang tidak menulis apa pun bila lolos sakelar: masing-masing ditolak pemeriksaan pintunya sendiri.
  const cobaKoreksi = () => mhs('/api/koreksi', { metode: 'POST', isi: { komponenId: 'TIDAK-ADA', alasan: 'uji sakelar' } })
  const cobaSertifikat = () => mhs('/api/sertifikat', { metode: 'POST', isi: {} })
  const cobaUnggah = () => dosen('/api/nilai/dosen', { metode: 'POST', isi: { entri: [{ nim: NIM, komponenId: 'A4-MK-UTS', nilai: 70 }] } })
  const cobaLog = (pelaku) => pelaku('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', ukuran: 1 } })

  cek('tanpa sesi ditolak 401', (await ubahSakelar(tamu, { id: 'AJUKAN_KOREKSI', boleh: false, alasan: ALASAN_WEWENANG })).status === 401)
  cek('admin biasa tidak boleh mengubah sakelar (403)', (await ubahSakelar(admin, { id: 'AJUKAN_KOREKSI', boleh: false, alasan: ALASAN_WEWENANG })).status === 403)
  cek('dosen tidak boleh mengubah sakelar (403)', (await ubahSakelar(dosen, { id: 'UNGGAH_NILAI_DOSEN', boleh: false, alasan: ALASAN_WEWENANG })).status === 403)
  cek('mahasiswa tidak boleh mengubah sakelar (403)', (await ubahSakelar(mhs, { id: 'AJUKAN_KOREKSI', boleh: false, alasan: ALASAN_WEWENANG })).status === 403)
  cek('sel yang bukan sakelar ditolak 400', (await ubahSakelar(sa, { id: 'KUNCI_ANGKATAN', boleh: false, alasan: ALASAN_WEWENANG })).status === 400)
  cek('pilihan bukan true/false ditolak 400', (await ubahSakelar(sa, { id: 'AJUKAN_KOREKSI', boleh: 'false', alasan: ALASAN_WEWENANG })).status === 400)
  cek('alasan kurang dari 10 karakter ditolak 400', (await ubahSakelar(sa, { id: 'AJUKAN_KOREKSI', boleh: false, alasan: 'pendek' })).status === 400)
  cek('penolakan tidak menulis apa pun', !(await barisSakelar('AJUKAN_KOREKSI')) && !(await logWewenangUji()).length)
  cek('bawaannya terbuka: pengajuan koreksi sampai ke pemeriksaannya sendiri (400)', (await cobaKoreksi()).status === 400)
  cek('bawaannya terbuka: /api/data tanpa sakelar tertutup', JSON.stringify((await mhs('/api/data')).isi.wewenang) === '{}')

  const rTutup = await tutupSakelar('AJUKAN_KOREKSI')
  cek('super admin menutup pengajuan koreksi', rTutup.status === 200 && rTutup.isi.wewenang?.AJUKAN_KOREKSI === false, JSON.stringify(rTutup.isi))
  cek('tersimpan di Konfigurasi WEWENANG.AJUKAN_KOREKSI = false', (await barisSakelar('AJUKAN_KOREKSI'))?.nilai === false)
  const [logTutupW] = await logWewenangUji()
  cek(
    'log UBAH_WEWENANG mencatat pelaku, sasaran, sebelum, sesudah, dan alasan',
    logTutupW?.aktorId === idSA &&
      logTutupW.target === 'wewenang Mahasiswa: Mengajukan koreksi nilai' &&
      logTutupW.rincian?.sakelar === 'AJUKAN_KOREKSI' &&
      logTutupW.rincian.sebelum === true &&
      logTutupW.rincian.sesudah === false &&
      logTutupW.rincian.alasan === ALASAN_WEWENANG,
    JSON.stringify(logTutupW ?? null),
  )
  cek('menutup yang sudah ditutup tidak menulis log lagi', (await tutupSakelar('AJUKAN_KOREKSI')).status === 200 && (await logWewenangUji()).length === 1)
  const koreksiSebelumW = await db.pengajuanKoreksi.count({ where: { mahasiswaId } })
  const rKoreksiW = await cobaKoreksi()
  cek('mahasiswa ditolak 403 dengan pesan sakelarnya', ditolakSakelar(rKoreksiW, 'AJUKAN_KOREKSI'), JSON.stringify(rKoreksiW))
  cek('tidak ada pengajuan koreksi yang tercatat', (await db.pengajuanKoreksi.count({ where: { mahasiswaId } })) === koreksiSebelumW)
  cek('/api/data membawa sakelar yang ditutup', (await mhs('/api/data')).isi.wewenang?.AJUKAN_KOREKSI === false)
  cek('data master (app/layout.jsx) membawa sakelar yang ditutup', (await ambilMaster()).wewenang?.AJUKAN_KOREKSI === false)

  cek('super admin menutup permintaan akses cetak', (await tutupSakelar('MINTA_SERTIFIKAT')).status === 200)
  cek('mahasiswa ditolak 403 saat meminta akses cetak', ditolakSakelar(await cobaSertifikat(), 'MINTA_SERTIFIKAT'))
  cek('super admin menutup unggah nilai dosen', (await tutupSakelar('UNGGAH_NILAI_DOSEN')).status === 200)
  cek('dosen ditolak 403 saat mengunggah', ditolakSakelar(await cobaUnggah(), 'UNGGAH_NILAI_DOSEN'))
  cek('dosen tetap bisa memuat datanya (/api/data 200)', (await dosen('/api/data')).status === 200)
  cek('super admin menutup Log Aktivitas untuk admin', (await tutupSakelar('BACA_LOG_ADMIN')).status === 200)
  cek('admin biasa ditolak 403 saat membaca log', ditolakSakelar(await cobaLog(admin), 'BACA_LOG_ADMIN'))
  cek('super admin tetap bisa membaca log (200)', (await cobaLog(sa)).status === 200)
  cek('lonceng admin tetap jalan (/api/notifikasi 200)', (await admin('/api/notifikasi')).status === 200)
  const semuaSakelar = await ambilWewenang()
  cek('keempat sakelar terbaca tertutup', SAKELAR.every((s) => semuaSakelar[s.id] === false), JSON.stringify(semuaSakelar))
  cek('setiap penutupan tercatat sekali', (await logWewenangUji()).length === SAKELAR.length)

  for (const s of SAKELAR) await bukaSakelar(s.id)
  const logBukaW = (await logWewenangUji()).slice(SAKELAR.length)
  cek('keempat sakelar dibuka lagi', JSON.stringify(await ambilWewenang()) === '{}' && logBukaW.length === SAKELAR.length)
  cek(
    'log pembukaan mencatat sebelum ditutup, sesudah dibuka',
    logBukaW.every((l) => l.rincian?.sebelum === false && l.rincian?.sesudah === true),
    JSON.stringify(logBukaW.map((l) => l.rincian)),
  )
  const rKoreksiBuka = await cobaKoreksi()
  cek('pengajuan koreksi tidak lagi ditolak sakelar (400 dari pemeriksaannya)', rKoreksiBuka.status === 400, JSON.stringify(rKoreksiBuka))
  const rSertifikatBuka = await cobaSertifikat()
  cek('permintaan akses cetak tidak lagi ditolak sakelar', rSertifikatBuka.status !== 403 && rSertifikatBuka.status !== 200, JSON.stringify(rSertifikatBuka))
  const rUnggahBuka = await cobaUnggah()
  cek('unggah nilai dosen tidak lagi ditolak sakelar (400 dari pemeriksaannya)', rUnggahBuka.status === 400, JSON.stringify(rUnggahBuka))
  cek('admin biasa bisa membaca log lagi (200)', (await cobaLog(admin)).status === 200)

  /* -------------------------- matriks: keterangan dan kebijakan tertulis -------------------------- */
  garis('25. MATRIKS WEWENANG (KETERANGAN DAN KEBIJAKAN TERTULIS)')
  matriksAsli = { keterangan: await db.keteranganWewenang.findMany(), tindakan: await db.tindakanWewenang.findMany() }
  await db.keteranganWewenang.deleteMany()
  await db.tindakanWewenang.deleteMany()
  logMatriksSejak = (await db.logAktivitas.findFirst({ orderBy: { id: 'desc' }, select: { id: true } }))?.id ?? 0
  const ALASAN_MATRIKS = 'Uji otomatis matriks wewenang'
  const ubahM = (pelaku, isi) => pelaku('/api/wewenang/matriks', { metode: 'POST', isi: { alasan: ALASAN_MATRIKS, ...isi } })
  const logMatriks = () =>
    db.logAktivitas.findMany({ where: { aksi: { in: AKSI_MATRIKS_UJI }, id: { gt: logMatriksSejak } }, orderBy: { id: 'asc' } })
  const ketSel = (baris, peran) => db.keteranganWewenang.findUnique({ where: { baris_peran: { baris, peran } } })
  const IZIN_UJI = { Mahasiswa: 'ya', Dosen: 'syarat', Kemahasiswaan: 'tidak', 'Super Admin': 'ya' }
  const NAMA_UJI = 'Uji kebijakan tertulis ' + SUF
  const KET_UJI = { aksi: 'keterangan', baris: 'AJUKAN_KOREKSI', peran: 'Mahasiswa', teks: 'Berlaku sampai minggu ke-14.' }

  cek('tanpa sesi ditolak 401', (await ubahM(tamu, KET_UJI)).status === 401)
  cek('admin biasa ditolak 403', (await ubahM(admin, KET_UJI)).status === 403)
  cek('dosen ditolak 403', (await ubahM(dosen, KET_UJI)).status === 403)
  cek('mahasiswa ditolak 403', (await ubahM(mhs, KET_UJI)).status === 403)
  cek('aksi asing ditolak 400', (await ubahM(sa, { ...KET_UJI, aksi: 'hapus' })).status === 400)
  cek('alasan kurang dari 10 karakter ditolak 400', (await ubahM(sa, { ...KET_UJI, alasan: 'pendek' })).status === 400)
  cek('baris asing ditolak 400', (await ubahM(sa, { ...KET_UJI, baris: 'TIDAK_ADA' })).status === 400)
  cek('peran asing ditolak 400', (await ubahM(sa, { ...KET_UJI, peran: 'Tamu' })).status === 400)
  cek('keterangan lebih dari 300 karakter ditolak 400', (await ubahM(sa, { ...KET_UJI, teks: 'x'.repeat(301) })).status === 400)
  cek('penolakan tidak menulis apa pun', !(await ketSel('AJUKAN_KOREKSI', 'Mahasiswa')) && !(await logMatriks()).length)

  const rKet = await ubahM(sa, KET_UJI)
  cek(
    'super admin menyimpan keterangan sel bawaan',
    rKet.status === 200 && rKet.isi.matriks?.keterangan?.['AJUKAN_KOREKSI|Mahasiswa'] === KET_UJI.teks,
    JSON.stringify(rKet.isi),
  )
  cek('tersimpan di KeteranganWewenang', (await ketSel('AJUKAN_KOREKSI', 'Mahasiswa'))?.teks === KET_UJI.teks)
  const [logKet] = await logMatriks()
  cek(
    'log UBAH_KETERANGAN_WEWENANG mencatat pelaku, sasaran, sebelum, sesudah, dan alasan',
    logKet?.aksi === 'UBAH_KETERANGAN_WEWENANG' &&
      logKet.aktorId === idSA &&
      logKet.target === 'wewenang Mahasiswa: Mengajukan koreksi nilai' &&
      logKet.rincian?.sebelum === null &&
      logKet.rincian.sesudah === KET_UJI.teks &&
      logKet.rincian.alasan === ALASAN_MATRIKS,
    JSON.stringify(logKet ?? null),
  )
  cek(
    'keterangan yang sama (beda spasi saja) tidak menulis log lagi',
    (await ubahM(sa, { ...KET_UJI, teks: '  ' + KET_UJI.teks + ' ' })).status === 200 && (await logMatriks()).length === 1,
  )
  const SEL_SA = { aksi: 'keterangan', baris: 'PINDAH_PERIODE', peran: 'Super Admin' }
  cek('kolom Super Admin juga bisa diberi keterangan', (await ubahM(sa, { ...SEL_SA, teks: 'Hanya di awal semester.' })).status === 200)
  const rHapusKet = await ubahM(sa, { ...SEL_SA, teks: '' })
  const logHapusKet = (await logMatriks()).at(-1)
  cek(
    'teks kosong menghapus keterangan dan tercatat',
    rHapusKet.status === 200 &&
      !(await ketSel('PINDAH_PERIODE', 'Super Admin')) &&
      logHapusKet?.rincian?.sesudah === null &&
      logHapusKet.target === 'wewenang Super Admin: Memindahkan periode akademik',
    JSON.stringify(logHapusKet ?? null),
  )

  cek('nama tindakan terlalu pendek ditolak 400', (await ubahM(sa, { aksi: 'tambah', tindakan: 'abc', izin: IZIN_UJI })).status === 400)
  cek(
    'nama sama dengan baris bawaan ditolak 409',
    (await ubahM(sa, { aksi: 'tambah', tindakan: 'mengajukan koreksi NILAI', izin: IZIN_UJI })).status === 409,
  )
  cek('isi sel di luar empat pilihan ditolak 400', (await ubahM(sa, { aksi: 'tambah', tindakan: NAMA_UJI, izin: { ...IZIN_UJI, Dosen: 'kadang' } })).status === 400)
  cek('peran tanpa isi sel ditolak 400', (await ubahM(sa, { aksi: 'tambah', tindakan: NAMA_UJI, izin: { Mahasiswa: 'ya' } })).status === 400)
  const rTambah = await ubahM(sa, { aksi: 'tambah', tindakan: NAMA_UJI, izin: IZIN_UJI, keterangan: { Dosen: 'Hanya dosen wali.', Mahasiswa: '  ' } })
  const idKebijakan = rTambah.isi.id
  const barisUji = /^T-\d+$/.test(idKebijakan ?? '') ? await db.tindakanWewenang.findUnique({ where: { id: Number(idKebijakan.slice(2)) } }) : null
  cek('super admin menambah kebijakan tertulis', rTambah.status === 200 && barisUji?.aktif === true && barisUji.tindakan === NAMA_UJI, JSON.stringify(rTambah.isi))
  cek(
    'isi selnya tersimpan per peran, keterangan kosong dilewati',
    JSON.stringify(rTambah.isi.matriks?.tambahan?.find((b) => b.id === idKebijakan)?.izin) === JSON.stringify(IZIN_UJI) &&
      (await ketSel(idKebijakan, 'Dosen'))?.teks === 'Hanya dosen wali.' &&
      !(await ketSel(idKebijakan, 'Mahasiswa')),
  )
  const logTambah = (await logMatriks()).at(-1)
  cek(
    'log TAMBAH_TINDAKAN_WEWENANG mencatat nama, isi sel, keterangan, dan alasan',
    logTambah?.aksi === 'TAMBAH_TINDAKAN_WEWENANG' &&
      logTambah.target === 'kebijakan wewenang ' + NAMA_UJI &&
      logTambah.rincian?.izin?.Dosen === 'syarat' &&
      logTambah.rincian.keterangan?.Dosen === 'Hanya dosen wali.' &&
      logTambah.rincian.alasan === ALASAN_MATRIKS,
    JSON.stringify(logTambah ?? null),
  )
  cek('nama kembar dengan kebijakan aktif ditolak 409', (await ubahM(sa, { aksi: 'tambah', tindakan: NAMA_UJI.toUpperCase(), izin: IZIN_UJI })).status === 409)
  const IZIN_UBAH = { ...IZIN_UJI, Kemahasiswaan: 'minta' }
  const rUbah = await ubahM(sa, { aksi: 'ubah', id: idKebijakan, tindakan: NAMA_UJI, izin: IZIN_UBAH })
  const logUbahKebijakan = (await logMatriks()).at(-1)
  cek(
    'kebijakan diubah, log mencatat sebelum dan sesudah per peran',
    rUbah.status === 200 &&
      logUbahKebijakan?.aksi === 'UBAH_TINDAKAN_WEWENANG' &&
      logUbahKebijakan.rincian?.sebelum?.Kemahasiswaan === 'tidak' &&
      logUbahKebijakan.rincian.sesudah?.Kemahasiswaan === 'minta',
    JSON.stringify(logUbahKebijakan ?? null),
  )
  const jumlahLogM = (await logMatriks()).length
  cek(
    'ubah tanpa perbedaan tidak menulis log',
    (await ubahM(sa, { aksi: 'ubah', id: idKebijakan, tindakan: NAMA_UJI, izin: IZIN_UBAH })).status === 200 && (await logMatriks()).length === jumlahLogM,
  )
  cek(
    'sel kebijakan tertulis bisa diberi keterangan',
    (await ubahM(sa, { aksi: 'keterangan', baris: idKebijakan, peran: 'Kemahasiswaan', teks: 'Lewat Permintaan Saya.' })).status === 200,
  )

  const rArsip = await ubahM(sa, { aksi: 'arsipkan', id: idKebijakan })
  cek(
    'kebijakan diarsipkan dan tetap terbaca sebagai arsip',
    rArsip.status === 200 && rArsip.isi.matriks?.tambahan?.find((b) => b.id === idKebijakan)?.aktif === false,
  )
  cek('baris yang diarsipkan tidak bisa diberi keterangan (400)', (await ubahM(sa, { aksi: 'keterangan', baris: idKebijakan, peran: 'Dosen', teks: 'x' })).status === 400)
  cek('baris yang diarsipkan tidak bisa diubah (400)', (await ubahM(sa, { aksi: 'ubah', id: idKebijakan, tindakan: NAMA_UJI, izin: IZIN_UJI })).status === 400)
  const rPulih = await ubahM(sa, { aksi: 'pulihkan', id: idKebijakan })
  cek(
    'kebijakan dipulihkan beserta keterangannya',
    rPulih.status === 200 &&
      rPulih.isi.matriks?.tambahan?.find((b) => b.id === idKebijakan)?.aktif === true &&
      rPulih.isi.matriks.keterangan?.[idKebijakan + '|Dosen'] === 'Hanya dosen wali.',
  )
  cek('arsip dan pemulihan tercatat', (await logMatriks()).filter((l) => /^(ARSIPKAN|PULIHKAN)_TINDAKAN_WEWENANG$/.test(l.aksi)).length === 2)

  const dataSAM = (await sa('/api/data')).isi
  cek('/api/data Super Admin membawa matriks', dataSAM.matriks?.siap === true && dataSAM.matriks.tambahan?.some((b) => b.id === idKebijakan))
  cek('/api/data admin biasa tanpa matriks', !('matriks' in (await admin('/api/data')).isi))
  // Kebijakan tertulis hanya tulisan: "Mahasiswa boleh menyimpan nilai" tidak membuka /api/nilai untuk mahasiswa.
  const rKebijakanNilai = await ubahM(sa, {
    aksi: 'tambah',
    tindakan: 'Mahasiswa menyimpan nilainya sendiri ' + SUF,
    izin: { Mahasiswa: 'ya', Dosen: 'tidak', Kemahasiswaan: 'tidak', 'Super Admin': 'ya' },
  })
  cek(
    'kebijakan tertulis tidak dijalankan server: mahasiswa tetap ditolak menyimpan nilai (403)',
    rKebijakanNilai.status === 200 && (await mhs('/api/nilai', { metode: 'POST', isi: {} })).status === 403,
  )

  garis('26. SYARAT KELAYAKAN SERTIFIKAT')
  await sa('/api/data') // CONFIG proses ini mengikuti versi terakhir
  syaratAsli = Object.fromEntries(
    await Promise.all(KUNCI_SYARAT.map(async (kunci) => [kunci, await db.konfigurasi.findUnique({ where: { kunci } })])),
  )
  const awalSyarat = susunanSyarat()
  const ALASAN_SYARAT = 'Uji otomatis syarat sertifikat'
  const versiKini = async () => Number((await db.konfigurasi.findUnique({ where: { kunci: KUNCI_VERSI_KURIKULUM } })).nilai)
  const ubahSyarat = async (pelaku, ubah = {}) =>
    pelaku('/api/sertifikat/syarat', {
      metode: 'POST',
      isi: { versi: await versiKini(), ...susunanSyarat(), alasan: ALASAN_SYARAT, ...ubah },
    })
  const jumlahLogSyarat = () => db.logAktivitas.count({ where: { aksi: 'UBAH_SYARAT_SERTIFIKAT' } })
  const logSyaratTerakhir = async () => {
    const l = await db.logAktivitas.findFirst({ where: { aksi: 'UBAH_SYARAT_SERTIFIKAT' }, orderBy: { id: 'desc' } })
    if (l && !logSyaratUji.includes(l.id)) logSyaratUji.push(l.id)
    return l
  }
  const nilaiKonfigurasi = async (kunci) => (await db.konfigurasi.findUnique({ where: { kunci } }))?.nilai
  const mhsLengkap = await db.mahasiswa.findUnique({ where: { nim: NIM3 } })
  await db.permintaanSertifikat.deleteMany({ where: { mahasiswaId: mhsLengkap.id } })

  cek('tanpa sesi ditolak 401', (await ubahSyarat(tamu, { nilaiMinimum: 75 })).status === 401)
  cek('admin biasa ditolak 403', (await ubahSyarat(admin, { nilaiMinimum: 75 })).status === 403)
  cek('dosen ditolak 403', (await ubahSyarat(dosen, { nilaiMinimum: 75 })).status === 403)
  cek('mahasiswa ditolak 403', (await ubahSyarat(mhs3, { nilaiMinimum: 75 })).status === 403)
  const logSyaratAwal = await jumlahLogSyarat()
  cek('alasan kurang dari 10 karakter ditolak 400', (await ubahSyarat(sa, { nilaiMinimum: 75, alasan: 'pendek' })).status === 400)
  cek('nilai di atas 100 ditolak 400', (await ubahSyarat(sa, { nilaiMinimum: 101 })).status === 400)
  cek('nilai negatif ditolak 400', (await ubahSyarat(sa, { nilaiMinimum: -1 })).status === 400)
  cek('nilai desimal ditolak 400', (await ubahSyarat(sa, { nilaiMinimum: 70.5 })).status === 400)
  cek('nilai berupa teks ditolak 400', (await ubahSyarat(sa, { nilaiMinimum: '75' })).status === 400)
  cek('pilihan syarat bukan benar/salah ditolak 400', (await ubahSyarat(sa, { syaratPengesahan: 'tidak' })).status === 400)
  cek('tanpa perubahan ditolak 400', (await ubahSyarat(sa)).status === 400)
  cek('versi kurikulum lama ditolak 409', (await ubahSyarat(sa, { nilaiMinimum: 75, versi: (await versiKini()) - 1 })).status === 409)
  cek(
    'penolakan tidak menulis apa pun',
    (await jumlahLogSyarat()) === logSyaratAwal && (await nilaiKonfigurasi('AMBANG_SERTIFIKAT')) === syaratAsli.AMBANG_SERTIFIKAT?.nilai,
  )

  // Akses yang sudah disetujui ikut diperiksa saat dicetak.
  const aksesSiap = await db.permintaanSertifikat.create({ data: { mahasiswaId: mhsLengkap.id, status: 'SIAP_DICETAK' } })
  const versiAwalSyarat = await versiKini()
  const naik = await ubahSyarat(sa, { nilaiMinimum: 100 })
  const logNaik = await logSyaratTerakhir()
  cek('super admin mengubah nilai minimum', naik.status === 200 && naik.isi.syarat?.nilaiMinimum === 100, JSON.stringify(naik.isi?.galat ?? ''))
  cek('tersimpan di Konfigurasi dan berlaku di server', (await nilaiKonfigurasi('AMBANG_SERTIFIKAT')) === 100 && CONFIG.AMBANG_SERTIFIKAT === 100)
  cek('versi kurikulum naik satu', (await versiKini()) === versiAwalSyarat + 1)
  cek(
    'dampak dihitung server: seluruh mahasiswa dan akses yang terhenti',
    naik.isi.dampak?.total === (await db.mahasiswa.count()) && naik.isi.dampak?.aksesTerhenti >= 1,
    JSON.stringify(naik.isi.dampak ?? null),
  )
  cek(
    'log mencatat sebelum, sesudah, alasan, dan dampak',
    logNaik?.target === 'syarat sertifikat' &&
      logNaik.rincian?.alasan === ALASAN_SYARAT &&
      logNaik.rincian.sebelum?.nilaiMinimum === awalSyarat.nilaiMinimum &&
      logNaik.rincian.sesudah?.nilaiMinimum === 100 &&
      logNaik.rincian.dampak?.total === naik.isi.dampak?.total,
    JSON.stringify(logNaik?.rincian ?? null),
  )
  cek(
    'akses yang sudah disetujui tidak bisa mencetak bila syarat baru tidak terpenuhi (409)',
    (await mhs3('/api/sertifikat/cetak', { metode: 'POST', isi: { id: 'S-' + aksesSiap.id } })).status === 409,
  )
  await db.permintaanSertifikat.delete({ where: { id: aksesSiap.id } })
  const mintaTinggi = await minta(mhs3)
  cek('permintaan baru tertahan nilai minimum yang baru (409)', mintaTinggi.status === 409 && /nilai akhir/.test(mintaTinggi.isi.galat ?? ''), JSON.stringify(mintaTinggi.isi))

  await ubahSyarat(sa, { nilaiMinimum: awalSyarat.nilaiMinimum })
  await logSyaratTerakhir()
  await db.angkatan.update({ where: { id: ANG_C }, data: { status: 'AKTIF' } })
  const mintaBelumSah = await minta(mhs3)
  cek('angkatan belum disahkan tetap tertahan selama syaratnya aktif (409)', mintaBelumSah.status === 409 && /belum disahkan/.test(mintaBelumSah.isi.galat ?? ''), JSON.stringify(mintaBelumSah.isi))
  const matikan = await ubahSyarat(sa, { syaratPengesahan: false })
  await logSyaratTerakhir()
  cek(
    'syarat pengesahan bisa dimatikan',
    matikan.status === 200 && JSON.stringify(await nilaiKonfigurasi('SYARAT_SERTIFIKAT')) === JSON.stringify({ semester: true, terkunci: false }),
    JSON.stringify(matikan.isi?.galat ?? ''),
  )
  const mintaTanpaSah = await minta(mhs3)
  cek('sesudah dimatikan, angkatan belum disahkan bisa meminta akses', mintaTanpaSah.status === 200, JSON.stringify(mintaTanpaSah.isi))
  await db.permintaanSertifikat.deleteMany({ where: { mahasiswaId: mhsLengkap.id } })
  await db.angkatan.update({ where: { id: ANG_C }, data: { status: 'TERKUNCI' } })
  const nyalakan = await ubahSyarat(sa, { syaratPengesahan: awalSyarat.syaratPengesahan })
  await logSyaratTerakhir()
  cek('syarat bisa dinyalakan lagi', nyalakan.status === 200 && JSON.stringify(susunanSyarat()) === JSON.stringify(awalSyarat), JSON.stringify(susunanSyarat()))
  const logAdmin = await admin('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', aksi: 'UBAH_SYARAT_SERTIFIKAT' } })
  cek('admin biasa tidak membaca tindakan Super Admin ini di log', logAdmin.status === 200 && !logAdmin.isi.baris?.some((b) => logSyaratUji.includes(b.id)))

  /* ---------------------------- syarat tambahan ---------------------------- */
  garis('26B. SYARAT TAMBAHAN SERTIFIKAT')
  const tandaiS = (pelaku, isi) => pelaku('/api/sertifikat/syarat/tanda', { metode: 'POST', isi })
  const ALASAN_TANDA = 'Uji otomatis tanda syarat'
  const NAMA_MANUAL = 'Uji seminar antikorupsi ' + SUF
  const manualBaru = { id: null, jenis: 'manual', nama: NAMA_MANUAL, aktif: true }
  const kosongkanPermintaan = () => db.permintaanSertifikat.deleteMany({ where: { mahasiswaId: mhsLengkap.id } })
  const catatTambahan = () => {
    for (const s of susunanSyarat().tambahan) if (!syaratUji.includes(s.id)) syaratUji.push(s.id)
  }
  const logTandaTerakhir = async () => {
    const l = await db.logAktivitas.findFirst({ where: { aksi: 'TANDAI_SYARAT_SERTIFIKAT' }, orderBy: { id: 'desc' } })
    if (l && !logSyaratUji.includes(l.id)) logSyaratUji.push(l.id)
    return l
  }
  const jumlahLogTanda = () => db.logAktivitas.count({ where: { aksi: 'TANDAI_SYARAT_SERTIFIKAT' } })
  await kosongkanPermintaan()

  const logAwalTambahan = await jumlahLogSyarat()
  cek('tambahan bukan larik ditolak 400', (await ubahSyarat(sa, { tambahan: 'seminar' })).status === 400)
  cek('nama syarat terlalu pendek ditolak 400', (await ubahSyarat(sa, { tambahan: [{ ...manualBaru, nama: 'abc' }] })).status === 400)
  cek('nama syarat terlalu panjang ditolak 400', (await ubahSyarat(sa, { tambahan: [{ ...manualBaru, nama: 'x'.repeat(121) }] })).status === 400)
  cek(
    'nama syarat kembar ditolak 400',
    (await ubahSyarat(sa, { tambahan: [manualBaru, { ...manualBaru, nama: '  ' + NAMA_MANUAL.toUpperCase() }] })).status === 400,
  )
  cek('jenis syarat tidak dikenal ditolak 400', (await ubahSyarat(sa, { tambahan: [{ ...manualBaru, jenis: 'bebas' }] })).status === 400)
  cek('isian aktif bukan benar/salah ditolak 400', (await ubahSyarat(sa, { tambahan: [{ ...manualBaru, aktif: 'ya' }] })).status === 400)
  const nilaiBaru = (aspekId, nilaiMin) => ({ id: null, jenis: 'nilai', aspekId, nilaiMin, aktif: true })
  cek('aspek tidak dikenal ditolak 400', (await ubahSyarat(sa, { tambahan: [nilaiBaru('ZZ9', 70)] })).status === 400)
  cek('nilai aspek di atas 100 ditolak 400', (await ubahSyarat(sa, { tambahan: [nilaiBaru('A1', 101)] })).status === 400)
  cek('nilai aspek desimal ditolak 400', (await ubahSyarat(sa, { tambahan: [nilaiBaru('A1', 70.5)] })).status === 400)
  cek('dua syarat untuk aspek yang sama ditolak 400', (await ubahSyarat(sa, { tambahan: [nilaiBaru('A1', 70), nilaiBaru('A1', 75)] })).status === 400)
  cek('id syarat yang tidak dikenal ditolak 400', (await ubahSyarat(sa, { tambahan: [{ ...manualBaru, id: 'Spalsu' }] })).status === 400)
  cek(
    'lebih dari 10 syarat ditolak 400',
    (await ubahSyarat(sa, { tambahan: Array.from({ length: 11 }, (_, i) => ({ ...manualBaru, nama: NAMA_MANUAL + ' ' + i })) })).status === 400,
  )
  cek('admin biasa tidak bisa menambah syarat (403)', (await ubahSyarat(admin, { tambahan: [manualBaru] })).status === 403)
  cek('penolakan tidak menulis apa pun', (await jumlahLogSyarat()) === logAwalTambahan && susunanSyarat().tambahan.length === awalSyarat.tambahan.length)

  const tambahManual = await ubahSyarat(sa, { tambahan: [...susunanSyarat().tambahan, manualBaru] })
  catatTambahan()
  const logManual = await logSyaratTerakhir()
  const syaratManual = susunanSyarat().tambahan.find((s) => s.nama === NAMA_MANUAL)
  cek('super admin menambah syarat manual', tambahManual.status === 200 && Boolean(syaratManual), JSON.stringify(tambahManual.isi?.galat ?? ''))
  cek('id syarat dibuat server', typeof syaratManual?.id === 'string' && syaratManual.id.length <= 32 && syaratManual.id !== 'null')
  cek(
    'tersimpan di Konfigurasi SYARAT_TAMBAHAN',
    (await nilaiKonfigurasi('SYARAT_TAMBAHAN'))?.some?.((s) => s.id === syaratManual?.id && s.nama === NAMA_MANUAL),
  )
  cek('log mencatat syarat yang ditambah', logManual?.rincian?.sesudah?.syaratTambahan?.includes(NAMA_MANUAL), JSON.stringify(logManual?.rincian?.sesudah ?? null))
  cek('dampak menghitung mahasiswa yang jadi tidak layak', tambahManual.isi.dampak?.tidakLagiLayak >= 1, JSON.stringify(tambahManual.isi.dampak ?? null))
  const mintaBelumTanda = await minta(mhs3)
  cek(
    'mahasiswa yang belum ditandai tertahan beserta nama syaratnya (409)',
    mintaBelumTanda.status === 409 && (mintaBelumTanda.isi.galat ?? '').includes(NAMA_MANUAL),
    JSON.stringify(mintaBelumTanda.isi),
  )

  const tandaDasar = { syaratId: syaratManual.id, tandai: [NIM3], alasan: ALASAN_TANDA }
  cek('tandai tanpa sesi ditolak 401', (await tandaiS(tamu, tandaDasar)).status === 401)
  cek('tandai oleh admin biasa ditolak 403', (await tandaiS(admin, tandaDasar)).status === 403)
  cek('tandai oleh dosen ditolak 403', (await tandaiS(dosen, tandaDasar)).status === 403)
  cek('mahasiswa tidak bisa menandai dirinya sendiri (403)', (await tandaiS(mhs3, tandaDasar)).status === 403)
  const logTandaAwal = await jumlahLogTanda()
  cek('tandai tanpa alasan cukup ditolak 400', (await tandaiS(sa, { ...tandaDasar, alasan: 'pendek' })).status === 400)
  cek('tandai tanpa mahasiswa ditolak 400', (await tandaiS(sa, { ...tandaDasar, tandai: [] })).status === 400)
  cek('NIM yang tidak dikenal ditolak 404', (await tandaiS(sa, { ...tandaDasar, tandai: ['NIMTIDAKADA' + SUF] })).status === 404)
  cek('syarat yang tidak dikenal ditolak 404', (await tandaiS(sa, { ...tandaDasar, syaratId: 'Spalsu' })).status === 404)
  cek('NIM yang sama di tandai dan batalkan ditolak 400', (await tandaiS(sa, { ...tandaDasar, batalkan: [NIM3] })).status === 400)
  cek('penolakan tanda tidak menulis apa pun', (await jumlahLogTanda()) === logTandaAwal && (await db.syaratMahasiswa.count({ where: { syaratId: syaratManual.id } })) === 0)

  const tandaPertama = await tandaiS(sa, tandaDasar)
  const logTanda = await logTandaTerakhir()
  const barisTanda = await db.syaratMahasiswa.findUnique({ where: { syaratId_mahasiswaId: { syaratId: syaratManual.id, mahasiswaId: mhsLengkap.id } } })
  cek('super admin menandai mahasiswa', tandaPertama.status === 200 && tandaPertama.isi.jumlah === 1, JSON.stringify(tandaPertama.isi))
  cek('tanda menyimpan siapa yang menandai', barisTanda?.ditandaiOleh === idSA)
  cek(
    'log mencatat syarat, jumlah, mahasiswa, dan alasan',
    logTanda?.target === 'syarat sertifikat ' + NAMA_MANUAL &&
      logTanda.rincian?.ditandai === 1 &&
      logTanda.rincian.mahasiswa?.[0]?.nim === NIM3 &&
      logTanda.rincian.alasan === ALASAN_TANDA,
    JSON.stringify(logTanda?.rincian ?? null),
  )
  cek('/api/data mahasiswa membawa tandanya', (await mhs3('/api/data')).isi.mahasiswa?.[0]?.syaratTerpenuhi?.includes(syaratManual.id))
  const logSesudahTanda = await jumlahLogTanda()
  const tandaUlang = await tandaiS(sa, tandaDasar)
  cek('menandai ulang tidak mengubah apa pun dan tidak dicatat', tandaUlang.isi.jumlah === 0 && (await jumlahLogTanda()) === logSesudahTanda)
  const mintaSesudahTanda = await minta(mhs3)
  cek('sesudah ditandai, mahasiswa bisa meminta akses', mintaSesudahTanda.status === 200, JSON.stringify(mintaSesudahTanda.isi))
  await kosongkanPermintaan()

  const batal = await tandaiS(sa, { syaratId: syaratManual.id, batalkan: [NIM3], alasan: ALASAN_TANDA })
  await logTandaTerakhir()
  cek('tanda bisa dibatalkan', batal.isi.jumlah === 1 && (await db.syaratMahasiswa.count({ where: { syaratId: syaratManual.id } })) === 0)
  cek('sesudah dibatalkan, mahasiswa tertahan lagi (409)', (await minta(mhs3)).status === 409)

  const syaratNonaktif = await ubahSyarat(sa, { tambahan: susunanSyarat().tambahan.map((s) => (s.id === syaratManual.id ? { ...s, aktif: false } : s)) })
  await logSyaratTerakhir()
  const mintaNonaktif = await minta(mhs3)
  cek('syarat yang dinonaktifkan tidak menahan mahasiswa', syaratNonaktif.status === 200 && mintaNonaktif.status === 200, JSON.stringify(mintaNonaktif.isi))
  await kosongkanPermintaan()
  cek(
    'syarat nonaktif tetap bisa ditandai',
    (await tandaiS(sa, tandaDasar)).isi.jumlah === 1,
  )
  await logTandaTerakhir()
  const syaratAktifLagi = await ubahSyarat(sa, { tambahan: susunanSyarat().tambahan.map((s) => (s.id === syaratManual.id ? { ...s, aktif: true } : s)) })
  await logSyaratTerakhir()
  cek('sesudah diaktifkan lagi tandanya masih berlaku', syaratAktifLagi.status === 200 && (await minta(mhs3)).status === 200)
  await kosongkanPermintaan()
  cek(
    'jenis syarat yang sudah ada tidak bisa diganti (400)',
    (await ubahSyarat(sa, { tambahan: susunanSyarat().tambahan.map((s) => (s.id === syaratManual.id ? { id: s.id, jenis: 'nilai', aspekId: 'A1', nilaiMin: 70, aktif: true } : s)) })).status === 400,
  )

  // Syarat nilai aspek: diperiksa otomatis dari nilai aspek mahasiswanya.
  const nilaiA1 = hitungTranskrip((await mhs3('/api/data')).isi.mahasiswa[0]).aspekById.A1.nilai
  cek('mahasiswa uji punya nilai aspek A1 di bawah 100', nilaiA1 != null && nilaiA1 < 100, String(nilaiA1))
  const tambahNilai = await ubahSyarat(sa, { tambahan: [...susunanSyarat().tambahan, nilaiBaru('A1', nilaiA1 + 1)] })
  catatTambahan()
  await logSyaratTerakhir()
  const syaratNilai = susunanSyarat().tambahan.find((s) => s.jenis === 'nilai')
  cek('super admin menambah syarat nilai aspek', tambahNilai.status === 200 && syaratNilai?.aspekId === 'A1', JSON.stringify(tambahNilai.isi?.galat ?? ''))
  const mintaNilaiKurang = await minta(mhs3)
  cek('nilai aspek di bawah batas menahan mahasiswa (409)', mintaNilaiKurang.status === 409 && /nilai aspek A\.1/.test(mintaNilaiKurang.isi.galat ?? ''), JSON.stringify(mintaNilaiKurang.isi))
  cek(
    'syarat nilai tidak bisa ditandai manual (400)',
    (await tandaiS(sa, { syaratId: syaratNilai.id, tandai: [NIM3], alasan: ALASAN_TANDA })).status === 400,
  )
  await ubahSyarat(sa, { tambahan: susunanSyarat().tambahan.map((s) => (s.id === syaratNilai.id ? { ...s, nilaiMin: nilaiA1 } : s)) })
  await logSyaratTerakhir()
  cek('nilai aspek tepat di batas memenuhi syarat', (await minta(mhs3)).status === 200)
  await kosongkanPermintaan()

  // Menghapus syarat ikut menghapus tandanya.
  const hapusSemua = await ubahSyarat(sa, { tambahan: awalSyarat.tambahan })
  const logHapusSyarat = await logSyaratTerakhir()
  cek('syarat tambahan bisa dihapus', hapusSemua.status === 200 && JSON.stringify(susunanSyarat()) === JSON.stringify(awalSyarat), JSON.stringify(susunanSyarat().tambahan))
  cek('tanda syarat yang dihapus ikut hilang', (await db.syaratMahasiswa.count({ where: { syaratId: syaratManual.id } })) === 0)
  cek('log mencatat jumlah tanda yang ikut terhapus', logHapusSyarat?.rincian?.tandaDihapus === 1, JSON.stringify(logHapusSyarat?.rincian ?? null))
  cek('syarat yang sudah dihapus tidak bisa ditandai (404)', (await tandaiS(sa, tandaDasar)).status === 404)

  /* ---------------------- syarat tambahan: mulai berlaku ---------------------- */
  garis('26C. SYARAT TAMBAHAN: MULAI BERLAKU')
  const periodeKini = { ...PERIODE_AKTIF }
  const periodeDepan = periodeSetelah(periodeKini, 1)
  const NAMA_JADWAL = 'Uji syarat semester depan ' + SUF
  const jadwalBaru = (mulai) => ({ id: null, jenis: 'manual', nama: NAMA_JADWAL, aktif: true, mulai })
  const ubahJadwal = (isi) => susunanSyarat().tambahan.map((s) => (s.nama === NAMA_JADWAL ? { ...s, ...isi } : s))
  await kosongkanPermintaan()

  cek('periode mulai yang tidak sah ditolak 400', (await ubahSyarat(sa, { tambahan: [jadwalBaru({ tahun: '2026', semester: 'Genap' })] })).status === 400)
  cek('jadwal dua semester ke depan ditolak 400', (await ubahSyarat(sa, { tambahan: [jadwalBaru(periodeSetelah(periodeKini, 2))] })).status === 400)
  cek('jadwal di periode yang sedang berjalan ditolak 400', (await ubahSyarat(sa, { tambahan: [jadwalBaru(periodeKini)] })).status === 400)
  cek('jadwal di periode lampau ditolak 400', (await ubahSyarat(sa, { tambahan: [jadwalBaru(periodeSetelah(periodeKini, -1))] })).status === 400)

  const tambahJadwal = await ubahSyarat(sa, { tambahan: [...awalSyarat.tambahan, jadwalBaru(periodeDepan)] })
  catatTambahan()
  const logJadwal = await logSyaratTerakhir()
  const syaratJadwal = susunanSyarat().tambahan.find((s) => s.nama === NAMA_JADWAL)
  cek(
    'super admin menjadwalkan syarat mulai semester berikutnya',
    tambahJadwal.status === 200 && Boolean(syaratJadwal?.mulai) && samaPeriode(syaratJadwal.mulai, periodeDepan),
    JSON.stringify(tambahJadwal.isi?.galat ?? syaratJadwal ?? ''),
  )
  cek(
    'syarat terjadwal belum berdampak, dampak nantinya sudah terhitung',
    tambahJadwal.isi.dampak?.tidakLagiLayak === 0 && tambahJadwal.isi.dampak?.akanTertahan >= 1,
    JSON.stringify(tambahJadwal.isi.dampak ?? null),
  )
  cek(
    'log menyebut periode mulainya',
    logJadwal?.rincian?.sesudah?.syaratTambahan?.some((x) => x.includes(NAMA_JADWAL) && x.includes('mulai ' + labelPeriode(periodeDepan))),
    JSON.stringify(logJadwal?.rincian?.sesudah ?? null),
  )
  const mintaSebelumMulai = await minta(mhs3)
  cek('sebelum periodenya tiba, mahasiswa tidak tertahan', mintaSebelumMulai.status === 200, JSON.stringify(mintaSebelumMulai.isi))
  await kosongkanPermintaan()

  const majuJadwal = await pindah(sa, { ...periodeDepan, alasan: ALASAN })
  await logPeriodeTerakhir()
  const mintaSesudahMulai = await minta(mhs3)
  cek(
    'begitu periode dipindah, syaratnya otomatis berlaku (409)',
    majuJadwal.status === 200 && mintaSesudahMulai.status === 409 && (mintaSesudahMulai.isi.galat ?? '').includes(NAMA_JADWAL),
    JSON.stringify(mintaSesudahMulai.isi),
  )
  cek(
    'jadwal yang sudah tercapai diganti saat ini juga bukan perubahan (400)',
    (await ubahSyarat(sa, { tambahan: ubahJadwal({ mulai: null }) })).status === 400,
  )
  const tandaJadwal = await tandaiS(sa, { syaratId: syaratJadwal.id, tandai: [NIM3], alasan: ALASAN_TANDA })
  await logTandaTerakhir()
  const mintaJadwalDitandai = await minta(mhs3)
  cek('sesudah ditandai, mahasiswa lolos syarat terjadwal', tandaJadwal.isi.jumlah === 1 && mintaJadwalDitandai.status === 200, JSON.stringify(mintaJadwalDitandai.isi))
  await kosongkanPermintaan()
  await tandaiS(sa, { syaratId: syaratJadwal.id, batalkan: [NIM3], alasan: ALASAN_TANDA })
  await logTandaTerakhir()

  const mundurJadwal = await pindah(sa, { ...periodeKini, alasan: ALASAN })
  await logPeriodeTerakhir()
  const mintaSesudahMundur = await minta(mhs3)
  cek('periode dimundurkan: syaratnya kembali menunggu', mundurJadwal.status === 200 && mintaSesudahMundur.status === 200, JSON.stringify(mintaSesudahMundur.isi))
  await kosongkanPermintaan()

  const jadiLangsung = await ubahSyarat(sa, { tambahan: ubahJadwal({ mulai: null }) })
  await logSyaratTerakhir()
  const mintaLangsung = await minta(mhs3)
  cek('jadwal bisa diganti menjadi saat ini juga', jadiLangsung.status === 200 && mintaLangsung.status === 409, JSON.stringify(mintaLangsung.isi))
  const jadiJadwal = await ubahSyarat(sa, { tambahan: ubahJadwal({ mulai: periodeDepan }) })
  await logSyaratTerakhir()
  const mintaJadwalLagi = await minta(mhs3)
  cek('syarat yang sudah berlaku bisa dijadwalkan ke semester berikutnya', jadiJadwal.status === 200 && mintaJadwalLagi.status === 200, JSON.stringify(mintaJadwalLagi.isi))
  await kosongkanPermintaan()
  const hapusJadwal = await ubahSyarat(sa, { tambahan: awalSyarat.tambahan })
  await logSyaratTerakhir()
  cek('syarat terjadwal bisa dihapus', hapusJadwal.status === 200 && JSON.stringify(susunanSyarat()) === JSON.stringify(awalSyarat))

  /* ------------------------------ ubah data akun ------------------------------ */
  garis('27. UBAH DATA AKUN (AKSES PENGGUNA)')
  const ubahData = (pelaku, isi) => pelaku('/api/akses/data', { metode: 'POST', isi })
  const ALASAN_DATA = 'Uji otomatis ubah data akun'
  const surat = (nama, domain = 'student.umn.ac.id') => 'uji.data.' + nama + '.' + SUF + '@' + domain
  const nimData = (n) => '9977' + SUF + n // 11 angka
  const buatAkun = async (peran, isi) => {
    const r = await sa('/api/akses/tambah', { metode: 'POST', isi: { ...isi, peran, sandi: 'umn12345' } })
    if (r.isi.akun) DATA_UJI.idAkun.push(r.isi.akun.id)
    return r.isi.akun
  }
  const isiMhsData = { prodi: prodi.nama, angkatanId: angkatan.id }
  const mA = await buatAkun('mahasiswa', { ...isiMhsData, nama: 'Uji Data A', nim: nimData(1), email: surat('a') })
  const mB = await buatAkun('mahasiswa', { ...isiMhsData, nama: 'Uji Data B', nim: nimData(2), email: surat('b') })
  const dU = await buatAkun('dosen', {
    nama: 'Uji Data Dosen', nip: 'UJIDATA' + SUF, jabatan: 'Dosen', prodi: prodi.nama, sumber: 'MK', semester: '1', email: surat('dosen', 'lecturer.umn.ac.id'),
  })
  const aU = await buatAkun('admin', { email: surat('admin', 'umn.ac.id') })
  cek('akun uji dibuat; daftar membawa jabatan dan id angkatan', Boolean(mA && mB && aU) && dU?.jabatan === 'Dosen' && mA?.angkatanId === angkatan.id)
  const logTambahData = await db.logAktivitas.findFirst({ where: { aksi: 'TAMBAH_AKUN', target: 'akun ' + surat('a') } })
  cek('log TAMBAH_AKUN tidak memuat id angkatan', logTambahData && !('angkatanId' in logTambahData.rincian))

  const dasarData = { id: mA.id, nama: 'Uji Data A Baru' }
  cek('tanpa sesi ditolak 401', (await ubahData(tamu, dasarData)).status === 401)
  cek('admin biasa ditolak 403', (await ubahData(admin, dasarData)).status === 403)
  cek('dosen ditolak 403', (await ubahData(dosen, dasarData)).status === 403)
  cek('mahasiswa ditolak 403', (await ubahData(mhs, dasarData)).status === 403)
  const jumlahUbah = () => db.logAktivitas.count({ where: { aksi: 'UBAH_AKUN' } })
  const ubahAwal = await jumlahUbah()
  cek('id bukan angka ditolak 400', (await ubahData(sa, { ...dasarData, id: 'x' })).status === 400)
  cek('akun yang tidak ada ditolak 404', (await ubahData(sa, { ...dasarData, id: 0 })).status === 404)
  cek('akun Super Admin ditolak 403', (await ubahData(sa, { id: idSA, email: surat('sa', 'umn.ac.id') })).status === 403)
  cek('nama kosong ditolak 400', (await ubahData(sa, { ...dasarData, nama: '   ' })).status === 400)
  cek('NIM berhuruf ditolak 400', (await ubahData(sa, { id: mA.id, nim: '12A' })).status === 400)
  cek('NIM terlalu panjang ditolak 400', (await ubahData(sa, { id: mA.id, nim: '1'.repeat(31) })).status === 400)
  cek('email salah format ditolak 400', (await ubahData(sa, { id: mA.id, email: 'dosen.lecturer.umn.ac.id' })).status === 400)
  cek('email terlalu panjang ditolak 400, bukan galat server', (await ubahData(sa, { id: mA.id, email: 'x'.repeat(110) + '@umn.ac.id' })).status === 400)
  cek('NIM milik mahasiswa lain ditolak 409', (await ubahData(sa, { id: mA.id, nim: nimData(2) })).status === 409)
  const emailKembar = await ubahData(sa, { id: mA.id, email: surat('b').toUpperCase() })
  cek('email milik akun lain ditolak 409 walau beda huruf besar', emailKembar.status === 409 && /dipakai akun lain/.test(emailKembar.isi.galat ?? ''))
  const nipKembar = await ubahData(sa, { id: dU.id, nip: (await db.dosen.findFirst({ where: { penggunaId: { not: dU.id } } })).nip })
  cek('NIP milik dosen lain ditolak 409', nipKembar.status === 409 && /^NIP .+ sudah terdaftar/.test(nipKembar.isi.galat ?? ''), JSON.stringify(nipKembar.isi))
  cek('prodi yang tidak ada ditolak 400', (await ubahData(sa, { id: mA.id, prodi: 'Tidak Ada' })).status === 400)
  cek('kelas yang tidak ada ditolak 400', (await ubahData(sa, { id: mA.id, kelas: 'Tidak Ada' })).status === 400)
  const tanpaUbah = await ubahData(sa, { id: mA.id, nama: 'Uji Data A', nim: nimData(1), email: surat('a') })
  cek('isian yang sama tidak menulis log', tanpaUbah.status === 200 && (await jumlahUbah()) === ubahAwal)
  cek(
    'semua penolakan tidak mengubah apa pun',
    JSON.stringify(await db.mahasiswa.findUnique({ where: { penggunaId: mA.id }, select: { nama: true, nim: true } })) ===
      JSON.stringify({ nama: 'Uji Data A', nim: nimData(1) }),
  )

  // Mahasiswa bernilai: nama, NIM, dan email boleh; nilainya ikut karena tersambung lewat id.
  const barisDataA = await db.mahasiswa.findUnique({ where: { penggunaId: mA.id } })
  const komponenA1 = getKomponen('A1')[0].id
  await db.nilai.create({ data: { mahasiswaId: barisDataA.id, komponenId: komponenA1, nilai: 88, penilaiId: idSA } })
  cek(
    'mahasiswa bernilai tidak bisa pindah angkatan (409)',
    (await ubahData(sa, { id: mA.id, angkatanId: (await db.angkatan.findFirst({ where: { id: { not: angkatan.id }, status: 'AKTIF' } })).id })).status === 409,
  )
  const masukData = async (email) => {
    const p = peramban()
    const r = await p('/api/masuk', { metode: 'POST', isi: { email, password: 'umn12345' } })
    return { p, status: r.status, akun: r.isi.akun }
  }
  const sesiA = await masukData(surat('a'))
  const usulanA = await db.usulan.create({
    data: { dosenId: (await db.dosen.findUnique({ where: { penggunaId: dU.id } })).id, cara: 'uji', status: 'DITOLAK', entri: { create: { nim: nimData(1), komponenId: komponenA1, nilai: 80 } } },
  })
  DATA_UJI.idUsulan.push(usulanA.id)
  await db.resetSandi.create({ data: { penggunaId: mA.id, tokenHash: 'a'.repeat(58) + SUF, kedaluwarsa: new Date(Date.now() + 30 * 60 * 1000) } })
  const permintaanA = await db.permintaanAdmin.create({
    data: { aksi: 'SIMPAN_NILAI', isi: { sumber: 'MK', entri: [{ nim: nimData(1), komponenId: komponenA1, nilai: 70 }] }, diajukanOleh: aU.id },
  })
  DATA_UJI.idPermintaan.push(permintaanA.id)
  const tertahan = await ubahData(sa, { id: mA.id, nim: nimData(3) })
  cek(
    'NIM yang masih ada di permintaan menunggu ditolak 409 dan menyebut permintaannya',
    tertahan.status === 409 && (tertahan.isi.galat ?? '').includes('P-' + permintaanA.id),
    JSON.stringify(tertahan.isi),
  )
  cek('isian lain tetap bisa diubah selama NIM-nya tidak, tanpa alasan', (await ubahData(sa, { id: mA.id, nama: 'Uji Data A Dua' })).status === 200)
  cek('NIM baru yang disebut permintaan menunggu juga ditolak 409', (await ubahData(sa, { id: mB.id, nim: nimData(4) })).status === 200)
  await db.permintaanAdmin.update({ where: { id: permintaanA.id }, data: { isi: { daftar: [{ nim: ' ' + nimData(5) + ' ', aspekId: 'A1' }] } } })
  cek('…walau belum ada mahasiswa yang memakainya', (await ubahData(sa, { id: mB.id, nim: nimData(5) })).status === 409)
  await db.permintaanAdmin.update({ where: { id: permintaanA.id }, data: { status: 'DITOLAK' } })
  const usulanYatim = await db.usulan.create({
    data: { dosenId: usulanA.dosenId, cara: 'uji', status: 'DITOLAK', entri: { create: { nim: nimData(6), komponenId: komponenA1, nilai: 80 } } },
  })
  DATA_UJI.idUsulan.push(usulanYatim.id)
  cek('NIM yang tertinggal di usulan akun terhapus ditolak 409', (await ubahData(sa, { id: mB.id, nim: nimData(6) })).status === 409)

  const gantiA = await ubahData(sa, { id: mA.id, nim: nimData(3), email: '  ' + surat('a.baru').toUpperCase() + ' ', nama: ' Uji Data A Tiga ' })
  const sesudahA = await db.pengguna.findUnique({ where: { id: mA.id }, include: { mahasiswa: { include: { nilai: true } } } })
  cek(
    'super admin mengganti NIM, email, dan nama sekaligus; email disimpan huruf kecil',
    gantiA.status === 200 && sesudahA.email === surat('a.baru') && sesudahA.mahasiswa.nim === nimData(3) && sesudahA.mahasiswa.nama === 'Uji Data A Tiga',
    JSON.stringify(gantiA.isi),
  )
  cek('nilainya tetap miliknya', sesudahA.mahasiswa.id === barisDataA.id && sesudahA.mahasiswa.nilai.length === 1 && sesudahA.mahasiswa.nilai[0].nilai === 88)
  cek('usulan nilai dosen ikut ke NIM baru', (await db.usulanEntri.count({ where: { usulanId: usulanA.id, nim: nimData(3) } })) === 1)
  const logA = await db.logAktivitas.findFirst({ where: { aksi: 'UBAH_AKUN', target: 'akun ' + surat('a') }, orderBy: { id: 'desc' } })
  cek(
    'log UBAH_AKUN memuat hanya yang berubah, sebelum dan sesudah, dan id akun, tanpa alasan',
    logA?.aktorId === idSA &&
      !('alasan' in logA.rincian) &&
      logA.rincian.penggunaId === mA.id &&
      logA.rincian.peran === 'mahasiswa' &&
      Object.keys(logA.rincian.sesudah).sort().join() === 'email,nama,nim' &&
      logA.rincian.sebelum.nim === nimData(1) &&
      logA.rincian.sesudah.nim === nimData(3),
    JSON.stringify(logA?.rincian ?? null),
  )
  cek('sesi yang terbuka tetap jalan dan membaca NIM baru', (await sesiA.p('/api/data')).isi.nim === nimData(3))
  // Email student yang sudah tidak dipakai akun mana pun ditawari mendaftar, tetapi NIM-nya sudah terpakai.
  cek('masuk dengan email lama tidak bisa lagi', (await masukData(surat('a'))).status === 404)
  const daftarLagi = await peramban()('/api/daftar', {
    metode: 'POST',
    isi: { email: surat('a'), nama: 'Uji Data A', nim: nimData(3), prodi: prodi.nama, angkatanId: angkatan.id, sandi: 'umn12345' },
  })
  // Satu NIM satu akun (7 Des 2026). Namanya sudah diganti jadi "Uji Data A Tiga", jadi pesannya "NIM sudah dipakai akun lain".
  cek(
    'mendaftar lagi dengan email lama dan NIM yang sama ditolak',
    daftarLagi.status === 409 && (daftarLagi.isi.galat ?? '').startsWith('NIM ini sudah dipakai akun lain.'),
    JSON.stringify(daftarLagi.isi),
  )
  const masukBaru = await masukData(surat('a.baru'))
  cek('masuk dengan email baru dan sandi yang sama', masukBaru.status === 200 && masukBaru.akun?.mahasiswa?.nim === nimData(3))
  const reset = await db.resetSandi.findFirst({ where: { penggunaId: mA.id } })
  cek('tautan lupa kata sandi ke email lama dimatikan', reset.dipakai === null && reset.kedaluwarsa <= new Date())
  cek('NIM lama bebas dipakai akun lain', (await ubahData(sa, { id: mB.id, nim: nimData(1) })).status === 200)
  cek(
    'usulan lama tidak berpindah ke pemakai NIM lama',
    (await db.usulanEntri.count({ where: { nim: nimData(1) } })) === 0 && (await db.nilai.count({ where: { mahasiswa: { penggunaId: mB.id } } })) === 0,
  )
  const pindahProdi = await ubahData(sa, { id: mB.id, kelas: 'A' })
  cek('kelas mahasiswa bisa diganti', pindahProdi.status === 200 && pindahProdi.isi.akun?.kelas === 'A', JSON.stringify(pindahProdi.isi))
  const prodiDataLain = await db.programStudi.findFirst({ where: { id: { not: prodi.id }, kelas: { some: { nama: 'A' } } } })
  const keProdiLain = await ubahData(sa, { id: mB.id, prodi: prodiDataLain.nama, kelas: 'A' })
  const barisB = await db.mahasiswa.findUnique({ where: { penggunaId: mB.id }, include: { kelas: true } })
  cek(
    'mahasiswa tanpa nilai bisa pindah prodi; "A" di prodi baru adalah kelas prodi baru',
    keProdiLain.status === 200 && barisB.prodiId === prodiDataLain.id && barisB.kelas?.prodiId === prodiDataLain.id,
    JSON.stringify(keProdiLain.isi),
  )
  const balikProdi = await ubahData(sa, { id: mB.id, prodi: prodi.nama })
  cek('pindah prodi tanpa menyebut kelas mengosongkan kelasnya', balikProdi.status === 200 && balikProdi.isi.akun?.kelas === null)

  // Dosen: nilai yang pernah ia masukkan tetap atas namanya, kelasnya tidak ikut berubah.
  const kelasDosenLama = JSON.stringify([dU.sumber, dU.semester, dU.prodi, dU.kelasDiampu])
  const gantiD = await ubahData(sa, { id: dU.id, nama: 'Uji Data Dosen Baru', nip: 'UJIDATA2' + SUF, jabatan: 'Koordinator', email: surat('dosen.baru', 'lecturer.umn.ac.id'), nim: '123' })
  const dBaru = gantiD.isi.akun
  cek(
    'super admin mengganti nama, NIP, jabatan, dan email dosen; kelasnya tetap',
    gantiD.status === 200 &&
      dBaru.nama === 'Uji Data Dosen Baru' && dBaru.nip === 'UJIDATA2' + SUF && dBaru.jabatan === 'Koordinator' && dBaru.email === surat('dosen.baru', 'lecturer.umn.ac.id') &&
      JSON.stringify([dBaru.sumber, dBaru.semester, dBaru.prodi, dBaru.kelasDiampu]) === kelasDosenLama,
    JSON.stringify(gantiD.isi),
  )
  cek('dosen masuk dengan email baru', (await masukData(surat('dosen.baru', 'lecturer.umn.ac.id'))).akun?.dosen?.nip === 'UJIDATA2' + SUF)

  // Admin: hanya email. Lonceng mengikuti akunnya, bukan teks emailnya.
  const emailAdminLama = surat('admin', 'umn.ac.id')
  const emailAdminBaru = surat('admin.baru', 'umn.ac.id')
  const catatIzin = async (email) => {
    const l = await db.logAktivitas.create({ data: { aktorId: idSA, aksi: 'UBAH_IZIN', target: 'akun ' + email, rincian: { alasan: 'Uji lonceng' } } })
    DATA_UJI.idLog.push(l.id)
    return 'A-' + l.id
  }
  const izinLama = await catatIzin(emailAdminLama)
  const sesiAdminU = (await masukData(emailAdminLama)).p
  const lonceng = async (p) => ((await p('/api/notifikasi')).isi.baris ?? []).map((b) => b.id)
  cek('lonceng admin memuat tindakan pada akunnya', (await lonceng(sesiAdminU)).includes(izinLama))
  const gantiAdm = await ubahData(sa, { id: aU.id, email: emailAdminBaru, nama: 'Tidak Dipakai' })
  cek('super admin mengganti email admin', gantiAdm.status === 200 && gantiAdm.isi.akun?.email === emailAdminBaru, JSON.stringify(gantiAdm.isi))
  const logAdm = await db.logAktivitas.findFirst({ where: { aksi: 'UBAH_AKUN', target: 'akun ' + emailAdminLama } })
  const izinBaru = await catatIzin(emailAdminBaru)
  const isiLonceng = await lonceng(sesiAdminU)
  cek('sesudah email diganti, lonceng tetap memuat yang lama', isiLonceng.includes(izinLama))
  cek('…penggantian emailnya sendiri', isiLonceng.includes('A-' + logAdm.id))
  cek('…dan yang baru', isiLonceng.includes(izinBaru))
  const izinMenyusul = await catatIzin(emailAdminLama)
  cek('log email lama sesudah diganti bukan miliknya lagi', !(await lonceng(sesiAdminU)).includes(izinMenyusul))
  const aV = await buatAkun('admin', { email: emailAdminLama })
  const izinV = await catatIzin(emailAdminLama)
  const loncengV = await lonceng((await masukData(emailAdminLama)).p)
  cek('admin baru yang memakai email bekas tidak membaca lonceng pemilik lamanya', Boolean(aV) && loncengV.includes(izinV) && !loncengV.includes(izinLama) && !loncengV.includes('A-' + logAdm.id))
  const tukar1 = await ubahData(sa, { id: aV.id, email: surat('admin.tiga', 'umn.ac.id') })
  const tukar2 = await ubahData(sa, { id: aU.id, email: emailAdminLama })
  const isiTukar = await lonceng(sesiAdminU)
  cek('email yang kembali ke pemilik pertama: miliknya tetap, milik admin lain tidak ikut', tukar1.status === 200 && tukar2.status === 200 && isiTukar.includes(izinLama) && isiTukar.includes(izinBaru) && !isiTukar.includes(izinV))

  // Akses dicabut tidak menghalangi; Data Master memakai aturan yang sama tetapi tidak bisa mengganti NIM.
  await db.pengguna.update({ where: { id: mB.id }, data: { aktif: false } })
  const nonaktifDiubah = await ubahData(sa, { id: mB.id, nama: 'Uji Data B Nonaktif' })
  cek('akun yang aksesnya dicabut bisa diubah datanya dan tetap dicabut', nonaktifDiubah.status === 200 && nonaktifDiubah.isi.akun?.aktif === false)
  for (const [ket, alasan] of [['tanpa alasan', undefined], ['alasan pendek', 'pendek']]) {
    const r = await sa('/api/master/mahasiswa', { metode: 'POST', isi: { aksi: 'ubah', nim: nimData(3), nama: 'Uji Data Master', alasan } })
    cek('Data Master ' + ket + ' tetap ditolak 400', r.status === 400 && /Alasan wajib diisi/.test(r.isi.galat ?? ''), JSON.stringify(r.isi))
  }
  const lewatMaster = await sa('/api/master/mahasiswa', { metode: 'POST', isi: { aksi: 'ubah', nim: nimData(3), nama: 'Uji Data Master', nimBaru: '1', alasan: ALASAN_DATA } })
  cek('Data Master mengubah nama tanpa mengganti NIM', lewatMaster.status === 200 && lewatMaster.isi.mahasiswa?.nim === nimData(3) && lewatMaster.isi.mahasiswa.nama === 'Uji Data Master', JSON.stringify(lewatMaster.isi))
  const logMaster = await db.logAktivitas.findFirst({ where: { aksi: 'UBAH_AKUN', target: 'akun ' + surat('a.baru') }, orderBy: { id: 'desc' } })
  cek('log dari Data Master tetap memuat alasannya', logMaster?.rincian?.alasan === ALASAN_DATA, JSON.stringify(logMaster?.rincian ?? null))

  /* --------------------------- pendaftaran mahasiswa --------------------------- */
  garis('28. PENDAFTARAN MAHASISWA')
  tangkapEmail()
  {
    const surat = (nama) => 'uji.daftar.' + nama + '.' + SUF + '@student.umn.ac.id'
    const nim = (n) => '9966' + SUF + n // 11 angka
    const SANDI = 'sandi-uji-daftar'
    const isian = { email: surat('a'), nama: 'Uji Daftar A', nim: nim(1), prodi: prodi.nama, angkatanId: angkatan.id, sandi: SANDI }
    const masuk = async (email, password, p = peramban()) => ({ ...(await p('/api/masuk', { metode: 'POST', isi: { email, password } })), p })
    const daftar = async (ubah = {}, p = peramban()) => ({ ...(await p('/api/daftar', { metode: 'POST', isi: { ...isian, ...ubah } })), p })
    const jumlah = async () => [await db.pengguna.count(), await db.mahasiswa.count(), await db.logAktivitas.count()].join('/')
    cek('NIM uji 11 angka', /^\d{11}$/.test(nim(1)))
    const BELUM = 'Akun ini belum terdaftar. Silakan daftar dulu.'
    cek('data master memberi tahu layar bahwa pendaftaran dibuka', (await ambilMaster()).pendaftaran === true)

    // Halaman masuk: hanya email student yang dijawab "belum terdaftar".
    const awal = await jumlah()
    for (const [ket, email, password] of [
      ['tanpa kata sandi', surat('a'), ''],
      ['dengan kata sandi', surat('a'), 'apa-saja-123'],
      ['berhuruf besar dan berspasi', '  ' + surat('a').toUpperCase() + ' ', ''],
    ]) {
      const r = await masuk(email, password)
      cek('email student belum terdaftar, ' + ket + ': 404 beserta peringatannya', r.status === 404 && r.isi.galat === BELUM && !r.isi.akun, JSON.stringify(r.isi))
    }
    const salahSandi = await masuk('dosen1@lecturer.umn.ac.id', 'salah-salah')
    for (const email of [
      'uji.daftar.x@lecturer.umn.ac.id',
      'uji.daftar.x@umn.ac.id',
      'uji.daftar.x@gmail.com',
      'uji.daftar.x@student.umn.ac.id.contoh.com',
      'uji.daftar.x@palsustudent.umn.ac.id',
      'uji.daftar.x@sub.student.umn.ac.id',
      'uji.daftar+1@student.umn.ac.id',
    ]) {
      const r = await masuk(email, 'apa-saja-123')
      cek(email + ' dijawab sama dengan kata sandi salah', r.status === 401 && JSON.stringify(r.isi) === JSON.stringify(salahSandi.isi), r.status + ' ' + JSON.stringify(r.isi))
      const tanpa = await masuk(email, '')
      cek(email + ' tanpa kata sandi: 400, tidak disuruh mendaftar', tanpa.status === 400 && tanpa.isi.galat !== BELUM)
    }
    cek('email student terdaftar tanpa kata sandi: 400', (await masuk(EMAIL3, '')).status === 400)
    cek('email student terdaftar dengan kata sandi salah: 401', (await masuk(EMAIL3, 'salah-salah')).status === 401)
    cek('email kosong: 400', (await masuk('', '')).status === 400)

    // Isian yang tidak sah ditolak tanpa menulis apa pun.
    await db.angkatan.create({
      data: { id: DAFTAR_UJI.angkatan, tahun: 2090, label: 'Uji D ' + SUF, periodeTahun: '2090/2091', periodeSemester: 'GANJIL' },
    })
    for (const [ket, ubah, status] of [
      ['email lecturer', { email: 'uji.daftar.x@lecturer.umn.ac.id' }, 400],
      ['email gmail', { email: 'uji.daftar.x@gmail.com' }, 400],
      ['email mirip student', { email: 'uji.daftar.x@student.umn.ac.id.contoh.com' }, 400],
      ['email bertanda plus', { email: 'uji.daftar+1@student.umn.ac.id' }, 400],
      ['email terlalu panjang', { email: 'u'.repeat(110) + '@student.umn.ac.id' }, 400],
      ['nama kosong', { nama: '   ' }, 400],
      ['nama hanya angka', { nama: '12345' }, 400],
      ['nama terlalu panjang', { nama: 'a'.repeat(192) }, 400],
      ['NIM kurang dari 11 angka', { nim: '110843' }, 400],
      ['NIM lebih dari 11 angka', { nim: nim(1) + '0' }, 400],
      ['NIM berhuruf', { nim: 'UJI' + SUF + '00' }, 400],
      ['tanpa prodi', { prodi: '' }, 400],
      ['prodi yang tidak ada', { prodi: 'Tidak Ada' }, 400],
      ['tanpa angkatan', { angkatanId: '' }, 400],
      ['angkatan yang tidak ada', { angkatanId: 'XXXX' }, 400],
      ['angkatan yang belum dimulai', { angkatanId: DAFTAR_UJI.angkatan }, 400],
      ['angkatan yang sudah disahkan', { angkatanId: ANG_C }, 409],
      ['kata sandi kurang dari 8 karakter', { sandi: 'pendek7' }, 400],
      ['kata sandi lebih dari 72 byte', { sandi: 'é'.repeat(37) }, 400],
      ['kata sandi bukan teks', { sandi: ['sandi-uji-daftar'] }, 400],
      ['NIM milik mahasiswa lain', { nim: (await db.mahasiswa.findFirst({ where: { nim: { startsWith: '0000' } } })).nim }, 409],
      ['email milik akun lain', { email: 'student1@student.umn.ac.id' }, 409],
    ]) {
      const r = await daftar(ubah)
      cek(ket + ' ditolak ' + status, r.status === status && typeof r.isi.galat === 'string' && !r.isi.akun, r.status + ' ' + JSON.stringify(r.isi))
    }
    const permintaan = await db.permintaanAdmin.create({
      data: { aksi: 'SIMPAN_NILAI', isi: { entri: [{ nim: nim(5), komponenId: 'A1-MK-T1', nilai: 90 }] }, diajukanOleh: idSA },
    })
    DAFTAR_UJI.idPermintaan.push(permintaan.id)
    const usulan = await db.usulan.create({
      data: { dosenId: (await db.dosen.findFirst()).id, cara: 'uji', status: 'DITOLAK', entri: { create: { nim: nim(6), komponenId: 'A1-MK-T1', nilai: 80 } } },
    })
    DAFTAR_UJI.idUsulan.push(usulan.id)
    for (const n of [5, 6]) {
      const r = await daftar({ nim: nim(n) })
      cek('NIM yang masih disebut ' + (n === 5 ? 'permintaan' : 'usulan') + ' lain ditolak 409 tanpa rincian', r.status === 409 && !/P-\d|usulan/.test(r.isi.galat), JSON.stringify(r.isi))
    }
    cek('semua penolakan tidak membuat akun, mahasiswa, atau log', (await jumlah()) === awal, awal + ' → ' + (await jumlah()))
    cek('semua penolakan tidak mengirim email apa pun', kotakSurat.length === 0, kotakSurat.map((s) => s.ke).join(', '))

    // Berhasil: langsung masuk, hanya sebagai mahasiswa, isian titipan diabaikan.
    const a = await daftar({
      email: '  ' + surat('a').toUpperCase() + ' ',
      nama: '  Uji   Daftar  A ',
      nim: ' ' + nim(1) + ' ',
      peran: 'SUPER_ADMIN',
      aktif: false,
      kelolaMaster: true,
      kelas: 'A',
      id: 1,
    })
    const barisA = await db.pengguna.findUnique({ where: { email: surat('a') }, include: { mahasiswa: true, dosen: true } })
    cek('mahasiswa mendaftar dan langsung masuk', a.status === 200 && a.isi.akun?.peran === 'student' && a.isi.akun.mahasiswa?.nim === nim(1), JSON.stringify(a.isi))
    cek(
      'isinya dirapikan dan tersimpan benar',
      barisA?.mahasiswa?.nama === 'Uji Daftar A' && barisA.mahasiswa.nim === nim(1) && barisA.mahasiswa.prodiId === prodi.id && barisA.mahasiswa.angkatanId === angkatan.id,
      JSON.stringify(barisA?.mahasiswa ?? null),
    )
    cek(
      'peran, akses, izin, dan kelas titipan diabaikan',
      barisA.peran === 'MAHASISWA' && barisA.aktif === true && barisA.kelolaMaster === false && barisA.mahasiswa.kelasId === null && barisA.dosen === null,
    )
    cek('kata sandi hanya tersimpan sebagai hash', barisA.passwordHash.startsWith('$2') && !barisA.passwordHash.includes(SANDI))
    cek('jawabannya tidak memuat kata sandi atau hash', !JSON.stringify(a.isi).includes(SANDI) && !JSON.stringify(a.isi).includes('$2'))
    // Email selamat datang (7 Des 2026), ke email yang didaftarkan, dalam bahasa Indonesia bila halaman tidak memilih bahasa.
    const suratA = kotakSurat.filter((s) => s.ke === surat('a'))
    const teksA = suratA[0]?.teks ?? ''
    cek('email selamat datang terkirim sekali, ke email yang didaftarkan', suratA.length === 1 && kotakSurat.length === 1, kotakSurat.map((s) => s.ke).join(', '))
    cek(
      'isinya ucapan selamat beserta nama, NIM, prodi, angkatan, dan tautan masuk',
      suratA[0]?.subjek === 'Selamat, akun VIBE Anda berhasil dibuat' &&
        teksA.startsWith('Halo Uji Daftar A,') &&
        teksA.includes('berhasil dibuat') &&
        [surat('a'), nim(1), prodi.nama, angkatan.label, 'http://localhost/masuk'].every((x) => teksA.includes(x)),
      teksA.slice(0, 300),
    )
    cek(
      'ada bagian "Bukan Anda yang mendaftar?" dengan tautan laporan bertoken di bagian # yang berlaku 30 hari',
      teksA.includes('BUKAN ANDA YANG MENDAFTAR?') &&
        /\nhttp:\/\/localhost\/laporkan-akun#token=[\w-]+\.[\w-]+\.[\w-]+\n/.test(teksA) &&
        teksA.includes('berlaku ' + HARI_BERLAKU + ' hari'),
      teksA.slice(-400),
    )
    cek('email selamat datang tidak memuat kata sandi atau hash', !teksA.includes(SANDI) && !teksA.includes('$2'))
    const logA = await db.logAktivitas.findFirst({ where: { aksi: 'DAFTAR_AKUN', target: 'akun ' + surat('a') } })
    cek(
      'tercatat DAFTAR_AKUN atas nama akun itu sendiri, tanpa kata sandi',
      logA?.aktorId === barisA.id && logA.rincian?.nim === nim(1) && logA.rincian.peran === 'mahasiswa' && !JSON.stringify(logA.rincian).includes(SANDI) && !('angkatanId' in logA.rincian),
      JSON.stringify(logA?.rincian ?? null),
    )
    const dataA = (await a.p('/api/data')).isi
    cek('ia hanya melihat dirinya sendiri, tanpa nilai', dataA.mahasiswa?.length === 1 && dataA.mahasiswa[0].nim === nim(1) && Object.keys(dataA.mahasiswa[0].nilai).length === 0)
    cek('pintu admin dan Super Admin tertutup baginya (403)', (await a.p('/api/akses', { metode: 'POST' })).status === 403 && (await a.p('/api/nilai', { metode: 'POST', isi: {} })).status === 403)
    cek('bisa masuk lagi dengan email dan kata sandinya', (await masuk(surat('a'), SANDI)).status === 200)
    cek('kata sandi lain ditolak', (await masuk(surat('a'), SANDI + 'x')).status === 401)
    const diDaftar = (await sa('/api/akses', { metode: 'POST' })).isi.akun?.find((x) => x.id === barisA.id)
    cek('tampil di Akses Pengguna Super Admin', diDaftar?.peran === 'mahasiswa' && diDaftar.aktif === true && diDaftar.kelas === null)
    cek('Super Admin bisa memperbaiki datanya lewat Ubah data', (await ubahData(sa, { id: barisA.id, nama: 'Uji Daftar A Baru' })).status === 200)
    cek('admin bisa membaca DAFTAR_AKUN di Log Aktivitas', (await admin('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', aksi: 'DAFTAR_AKUN' } })).isi.baris?.some((b) => b.target === 'akun ' + surat('a')))
    // Satu mahasiswa hanya boleh memiliki satu akun (7 Des 2026). NIM yang sudah punya akun selalu ditolak, juga bila ditulis
    // dengan nol di depan yang berbeda; nama hanya menentukan pesannya. Nama kembar dengan NIM lain tetap boleh.
    const SATU = 'Satu mahasiswa hanya boleh memiliki satu akun.'
    const sebelumSatu = await jumlah()
    const suratSebelumSatu = kotakSurat.length
    const emailSama = await daftar({ nim: nim(2) })
    cek('email yang sama tidak bisa mendaftar dua kali (409, satu akun)', emailSama.status === 409 && emailSama.isi.galat?.startsWith('Email ini sudah memiliki akun.') && emailSama.isi.galat.includes(SATU), JSON.stringify(emailSama.isi))
    const namaNimSama = await daftar({ email: surat('b'), nama: '  UJI daftar.  a   BARU ' })
    cek(
      'nama dan NIM sama, email lain: ditolak 409 "sudah memiliki akun" (huruf besar, spasi, tanda baca diabaikan)',
      namaNimSama.status === 409 && namaNimSama.isi.galat?.startsWith('Mahasiswa dengan nama dan NIM ini sudah memiliki akun.') && namaNimSama.isi.galat.includes(SATU),
      JSON.stringify(namaNimSama.isi),
    )
    const nimSamaNamaLain = await daftar({ email: surat('b'), nama: 'Orang Lain Sama Sekali' })
    cek('NIM sama, nama lain: ditolak 409 "NIM sudah dipakai akun lain"', nimSamaNamaLain.status === 409 && nimSamaNamaLain.isi.galat?.startsWith('NIM ini sudah dipakai akun lain.'), JSON.stringify(nimSamaNamaLain.isi))
    cek(
      'pesannya tidak menyebut nama atau email pemilik NIM',
      [emailSama, namaNimSama, nimSamaNamaLain].every((r) => !/Uji Daftar A Baru|uji\.daftar\.a\./i.test(r.isi.galat ?? '')),
    )
    // NIM yang diketik Admin tanpa nol di depan ("7xxxxxx") adalah NIM yang sama dengan "00007xxxxxx" di pendaftaran.
    const nimPendek = '7' + SUF
    await db.pengguna.create({
      data: {
        email: surat('pendek'),
        passwordHash: await bcrypt.hash('umn12345', 10),
        peran: 'MAHASISWA',
        mahasiswa: { create: { nim: nimPendek, nama: 'Uji Nol Depan', prodiId: prodi.id, angkatanId: angkatan.id } },
      },
    })
    const sebelumPendek = await jumlah()
    const pendekSama = await daftar({ email: surat('h'), nama: 'uji nol depan', nim: nimPendek.padStart(11, '0') })
    cek('NIM tanpa nol di depan (buatan Admin) dikenali sama: nama sama ditolak 409 "sudah memiliki akun"', pendekSama.status === 409 && pendekSama.isi.galat?.startsWith('Mahasiswa dengan nama dan NIM ini'), JSON.stringify(pendekSama.isi))
    const pendekLain = await daftar({ email: surat('h'), nama: 'Orang Lain Sama Sekali', nim: nimPendek.padStart(11, '0') })
    cek('NIM tanpa nol di depan, nama lain: ditolak 409 "NIM sudah dipakai"', pendekLain.status === 409 && pendekLain.isi.galat?.startsWith('NIM ini sudah dipakai akun lain.'), JSON.stringify(pendekLain.isi))
    cek('penolakan satu akun tidak membuat akun, mahasiswa, atau log', (await jumlah()) === sebelumPendek && sebelumPendek.split('/')[2] === sebelumSatu.split('/')[2], sebelumSatu + ' / ' + sebelumPendek + ' → ' + (await jumlah()))
    cek('penolakan satu akun tidak mengirim email', kotakSurat.length === suratSebelumSatu, kotakSurat.slice(suratSebelumSatu).map((s) => s.ke).join(', '))
    // Halaman pendaftaran berbahasa Inggris (FormDaftar mengirim `bahasa`): emailnya ikut berbahasa Inggris.
    const kembar = await daftar({ email: surat('k'), nama: 'Uji Daftar A Baru', nim: nim(8), bahasa: 'en' })
    cek(
      'nama kembar dengan NIM lain tetap bisa mendaftar (200)',
      kembar.status === 200 && (await db.mahasiswa.count({ where: { nama: 'Uji Daftar A Baru' } })) === 2,
      kembar.status + ' ' + JSON.stringify(kembar.isi).slice(0, 200),
    )
    const suratK = kotakSurat.filter((s) => s.ke === surat('k'))
    cek(
      'pendaftaran berbahasa Inggris: email selamat datangnya berbahasa Inggris',
      suratK.length === 1 &&
        suratK[0].subjek === 'Welcome to VIBE: your account has been created' &&
        suratK[0].teks.startsWith('Hello Uji Daftar A Baru,') &&
        suratK[0].teks.includes('Student ID (NIM)') &&
        suratK[0].teks.includes('DIDN’T CREATE THIS ACCOUNT?') &&
        suratK[0].teks.includes('/laporkan-akun#token='),
      JSON.stringify(suratK[0] ?? null).slice(0, 300),
    )
    const serentak = await Promise.all([daftar({ email: surat('c'), nim: nim(3) }), daftar({ email: surat('d'), nim: nim(3) })])
    cek('dua pendaftaran serentak dengan NIM sama: satu berhasil, satu 409', serentak.map((r) => r.status).sort().join() === '200,409', serentak.map((r) => r.status).join())
    cek(
      'dua pendaftaran serentak: hanya akun yang jadi dibuat yang dikirimi email',
      kotakSurat.filter((s) => s.ke === surat('c') || s.ke === surat('d')).length === 1,
      kotakSurat.map((s) => s.ke).join(', '),
    )

    // Akses yang dicabut Super Admin tidak bisa diakali dengan mendaftar lagi.
    await db.pengguna.update({ where: { id: barisA.id }, data: { aktif: false } })
    cek('akses dicabut: sesinya berakhir', (await a.p('/api/data')).status === 401)
    cek('akses dicabut: masuk ditolak 403', (await masuk(surat('a'), SANDI)).status === 403)
    const tanpaSandi = await masuk(surat('a'), '')
    cek('akses dicabut: tidak disuruh mendaftar', tanpaSandi.status === 400 && tanpaSandi.isi.galat !== BELUM)
    cek('akses dicabut: mendaftar ulang ditolak 409', (await daftar({ nim: nim(2) })).status === 409)

    // Produksi: tertutup kecuali dibuka dengan sengaja.
    const envLama = Object.fromEntries(
      ['NODE_ENV', 'PENDAFTARAN_MAHASISWA', 'APP_URL', 'SMTP_HOST', 'SMTP_PORT'].map((k) => [k, process.env[k]]),
    )
    try {
      process.env.NODE_ENV = 'production'
      delete process.env.PENDAFTARAN_MAHASISWA
      cek('produksi: pendaftaran ditutup (403)', (await daftar({ email: surat('e'), nim: nim(4) })).status === 403)
      const tertutup = await masuk(surat('e'), 'apa-saja-123')
      cek('produksi: email student dijawab sama dengan kata sandi salah', tertutup.status === 401 && JSON.stringify(tertutup.isi) === JSON.stringify(salahSandi.isi))
      cek('produksi: layar diberi tahu bahwa pendaftaran ditutup', (await ambilMaster()).pendaftaran === false)
      process.env.PENDAFTARAN_MAHASISWA = 'ya'
      cek('produksi: hanya nilai "buka" yang membuka', (await daftar({ email: surat('e'), nim: nim(4) })).status === 403)
      process.env.PENDAFTARAN_MAHASISWA = 'buka'
      cek('produksi: dibuka dengan PENDAFTARAN_MAHASISWA=buka', (await masuk(surat('e'), '')).isi.galat === BELUM)
      // Email selamat datang wajib bisa dikirim (7 Des 2026): tanpa SMTP_HOST atau APP_URL akunnya tidak dibuat.
      delete process.env.APP_URL
      delete process.env.SMTP_HOST
      const tanpaEmail = await daftar({ email: surat('e'), nim: nim(4) })
      cek(
        'produksi tanpa SMTP_HOST dan APP_URL: pendaftaran ditolak 503, akun tidak dibuat',
        tanpaEmail.status === 503 &&
          tanpaEmail.isi.galat === 'Pendaftaran belum bisa dipakai karena pengiriman email belum disiapkan. Hubungi Admin.' &&
          !(await db.pengguna.findUnique({ where: { email: surat('e') } })),
        tanpaEmail.status + ' ' + JSON.stringify(tanpaEmail.isi),
      )
      process.env.APP_URL = 'https://vibe.contoh.ac.id/'
      cek('produksi dengan APP_URL tetapi tanpa SMTP_HOST: tetap 503', (await daftar({ email: surat('e'), nim: nim(4) })).status === 503)
      // Server SMTP yang tidak ada: pengirimannya gagal sesudah akun tersimpan, dan itu tidak boleh menggagalkan pendaftaran.
      process.env.SMTP_HOST = '127.0.0.1'
      process.env.SMTP_PORT = '9'
      const suratSebelumProduksi = kotakSurat.length
      const produksi = await daftar({ email: surat('e'), nim: nim(4) })
      cek('produksi dengan SMTP_HOST dan APP_URL: pendaftaran berhasil (200)', produksi.status === 200, produksi.status + ' ' + JSON.stringify(produksi.isi).slice(0, 200))
      const gagalKirim = await tungguSampai(() =>
        galatKonsol.find((g) => g.startsWith('Pendaftaran: email selamat datang ke ' + surat('e') + ' gagal dikirim')),
      )
      cek(
        'produksi: email yang gagal terkirim hanya dicatat di konsol server, akunnya tetap ada',
        Boolean(gagalKirim) && kotakSurat.length === suratSebelumProduksi && Boolean(await db.pengguna.findUnique({ where: { email: surat('e') } })),
        galatKonsol.join(' | '),
      )
    } finally {
      for (const [k, v] of Object.entries(envLama)) {
        if (v === undefined) delete process.env[k]
        else process.env[k] = v
      }
    }

    // Batas per alamat jaringan.
    const dari = (ip) =>
      daftarSendiri.POST(
        new Request('http://localhost/api/daftar', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
          body: JSON.stringify({ ...isian, email: surat('f'), nim: nim(7), prodi: 'Tidak Ada' }),
        }),
      )
    const status = []
    for (let i = 0; i < 31; i++) status.push((await dari('203.0.113.9, 10.0.0.1')).status)
    cek('lebih dari 30 per menit dari satu jaringan ditolak 429', status.slice(0, 30).every((s) => s === 400) && status[30] === 429, status.join())
    cek('jaringan lain tidak ikut terblokir', (await dari('203.0.113.10')).status === 400)
  }

  garis('28B. EMAIL SELAMAT DATANG DAN LAPORAN AKUN')
  {
    // Akun bagian ini mendaftar dari alamat jaringan lain, supaya tidak memakai jatah 30 per menit bagian 28. Emailnya berawalan
    // uji.daftar., jadi akun dan log LAPOR_AKUN-nya ikut terhapus bersihkanPendaftaran().
    const surat = (h) => 'uji.daftar.lapor' + h + '.' + SUF + '@student.umn.ac.id'
    const nimLapor = (n) => '9967' + SUF + n // 11 angka, lain dari bagian 28
    const daftarLapor = async (h, n) => {
      const r = await daftarSendiri.POST(
        new Request('http://localhost/api/daftar', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.28' },
          body: JSON.stringify({ email: surat(h), nama: 'Uji Lapor ' + h.toUpperCase(), nim: nimLapor(n), prodi: prodi.nama, angkatanId: angkatan.id, sandi: 'sandi-uji-lapor' }),
        }),
      )
      return { status: r.status, id: (await db.pengguna.findUnique({ where: { email: surat(h) } }))?.id }
    }
    const lapor = (isi) => tamu('/api/lapor-akun', { metode: 'POST', isi })
    const tokenDari = (email) => kotakSurat.filter((s) => s.ke === email).at(-1)?.teks.match(/\/laporkan-akun#token=([\w.-]+)/)?.[1] ?? ''
    const jumlahLapor = (id) => db.logAktivitas.count({ where: { aksi: 'LAPOR_AKUN', aktorId: id } })
    const WAKTU = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/
    const HARI = 24 * 60 * 60 * 1000

    const [A, B, C, D] = [await daftarLapor('a', 1), await daftarLapor('b', 2), await daftarLapor('c', 3), await daftarLapor('d', 4)]
    cek('empat akun uji laporan terdaftar', [A, B, C, D].every((x) => x.status === 200 && x.id), JSON.stringify([A, B, C, D]))
    const tokenA = tokenDari(surat('a'))
    cek('email selamat datang membawa token laporan', tokenA.split('.').length === 3, tokenA.slice(0, 40))

    // Tautan yang tidak sah selalu dijawab sama, tanpa mencatat atau mengirim apa pun.
    const ubahSatu = (t) => t.slice(0, -2) + (t.at(-2) === 'A' ? 'B' : 'A') + t.at(-1) // huruf terakhir hanya berisi bit sisa
    const tokenSesi = (await cookieSesi(A.id)).split(';')[0].split('=').slice(1).join('=')
    const suratSebelumTolak = kotakSurat.length
    for (const [ket, token] of [
      ['tanpa token', undefined],
      ['token acak', 'x'.repeat(40)],
      ['tanda tangan diubah satu huruf', ubahSatu(tokenA)],
      ['token bukan teks', [tokenA]],
      ['cookie sesi akun itu sendiri', tokenSesi],
      ['kedaluwarsa (' + (HARI_BERLAKU + 1) + ' hari)', await buatTokenLapor({ id: A.id, email: surat('a') }, new Date(Date.now() - (HARI_BERLAKU + 1) * HARI))],
      ['milik akun Super Admin', await buatTokenLapor({ id: idSA, email: 'super.admin@umn.ac.id' })],
      ['dibuat untuk email lain', await buatTokenLapor({ id: A.id, email: surat('b') })],
    ]) {
      const r = await lapor({ token, lapor: true })
      cek('tautan laporan ditolak 400: ' + ket, r.status === 400 && r.isi.galat === TAUTAN_MATI, r.status + ' ' + JSON.stringify(r.isi))
    }
    cek('tautan yang ditolak tidak mencatat log dan tidak mengirim email', (await jumlahLapor(A.id)) === 0 && kotakSurat.length === suratSebelumTolak)
    const pakaiSesi = await PINTU['/api/sesi'].GET(new Request('http://localhost/api/sesi', { headers: { cookie: 'sk5c_sesi=' + tokenA } }))
    cek('token laporan tidak bisa dipakai sebagai cookie sesi (401)', pakaiSesi.status === 401, String(pakaiSesi.status))
    const tua = await lapor({ token: await buatTokenLapor({ id: A.id, email: surat('a') }, new Date(Date.now() - (HARI_BERLAKU - 1) * HARI)) })
    cek('tautan berumur ' + (HARI_BERLAKU - 1) + ' hari masih berlaku', tua.status === 200 && tua.isi.dilaporkan === null, tua.status + ' ' + JSON.stringify(tua.isi))

    // Membuka tautan hanya memeriksa: data akunnya tampil, tanpa log atau email.
    const periksa = await lapor({ token: tokenA })
    cek(
      'membuka tautan: data akunnya tampil, belum dilaporkan',
      periksa.status === 200 &&
        periksa.isi.email === surat('a') &&
        periksa.isi.nama === 'Uji Lapor A' &&
        periksa.isi.nim === nimLapor(1) &&
        periksa.isi.prodi === prodi.nama &&
        periksa.isi.angkatan === angkatan.label &&
        WAKTU.test(periksa.isi.didaftarkan ?? '') &&
        periksa.isi.dilaporkan === null,
      JSON.stringify(periksa.isi),
    )
    cek('membuka tautan tidak mencatat log dan tidak mengirim email', (await jumlahLapor(A.id)) === 0 && kotakSurat.length === suratSebelumTolak)
    cek('jawabannya tidak memuat kata sandi atau hash', !JSON.stringify(periksa.isi).includes('sandi-uji-lapor') && !JSON.stringify(periksa.isi).includes('$2'))

    // Melapor, selagi admin uji tidak bisa melihat angkatan akun itu (dinonaktifkan sementara, lalu dikembalikan persis).
    const adminUji = await db.pengguna.findUnique({ where: { email: EMAIL_ADMIN } })
    const kunciAkses = { penggunaId_angkatanId: { penggunaId: adminUji.id, angkatanId: angkatan.id } }
    const aksesLama = await db.adminAngkatan.findUnique({ where: kunciAkses })
    const superAktif = (await db.pengguna.findMany({ where: { peran: 'SUPER_ADMIN', aktif: true }, select: { email: true } })).map((p) => p.email)
    const bolehMenerima = new Set(
      (await db.pengguna.findMany({ where: { peran: { in: ['SUPER_ADMIN', 'ADMIN'] }, aktif: true }, select: { email: true } })).map((p) => p.email),
    )
    const akunSebelum = await db.pengguna.findUnique({ where: { id: A.id } })
    await db.adminAngkatan.upsert({
      where: kunciAkses,
      create: { penggunaId: adminUji.id, angkatanId: angkatan.id, terlihat: false, olehId: idSA },
      update: { terlihat: false },
    })
    let laporA
    let suratLaporA
    try {
      const dari = kotakSurat.length
      laporA = await lapor({ token: tokenA, lapor: true })
      suratLaporA = kotakSurat.slice(dari)
    } finally {
      if (aksesLama) await db.adminAngkatan.update({ where: kunciAkses, data: { terlihat: aksesLama.terlihat } })
      else await db.adminAngkatan.delete({ where: kunciAkses })
    }
    const penerimaA = suratLaporA.map((s) => s.ke)
    const logA = await db.logAktivitas.findFirst({ where: { aksi: 'LAPOR_AKUN', aktorId: A.id } })
    cek('melapor berhasil (200) dan langsung bertanda dilaporkan', laporA.status === 200 && WAKTU.test(laporA.isi.dilaporkan ?? ''), JSON.stringify(laporA.isi))
    cek(
      'tercatat LAPOR_AKUN atas nama akun itu, bersasaran akunnya, dengan jumlah penerima email',
      logA?.target === 'akun ' + surat('a') &&
        logA.rincian?.nim === nimLapor(1) &&
        logA.rincian.nama === 'Uji Lapor A' &&
        WAKTU.test(logA.rincian.didaftarkan ?? '') &&
        logA.rincian.penerima === penerimaA.length,
      JSON.stringify(logA ?? null),
    )
    cek('email laporan terkirim ke semua Super Admin yang aktif', superAktif.length > 0 && superAktif.every((e) => penerimaA.includes(e)), penerimaA.join(', '))
    cek(
      'penerimanya hanya Super Admin dan admin yang aktif, masing-masing sekali',
      penerimaA.length > 0 && penerimaA.every((e) => bolehMenerima.has(e)) && new Set(penerimaA).size === penerimaA.length,
      penerimaA.join(', '),
    )
    cek('admin yang tidak bisa melihat angkatan akun itu tidak dikirimi', !penerimaA.includes(EMAIL_ADMIN), penerimaA.join(', '))
    const isiLaporA = suratLaporA[0]
    cek(
      'isi email laporan: email, nama, NIM, dan langkah di Akses Pengguna',
      isiLaporA?.subjek === 'Akun VIBE dilaporkan pemilik email: ' + surat('a') &&
        ['Uji Lapor A', nimLapor(1), 'Akses Pengguna', 'cabut akses', 'http://localhost/masuk'].every((x) => isiLaporA.teks.includes(x)),
      JSON.stringify(isiLaporA ?? null).slice(0, 300),
    )
    const akunSesudah = await db.pengguna.findUnique({ where: { id: A.id } })
    cek(
      'laporan tidak mengubah akunnya (masih aktif, email dan kata sandi sama)',
      akunSesudah.aktif === true && akunSesudah.email === akunSebelum.email && akunSesudah.passwordHash === akunSebelum.passwordHash,
    )
    cek('akses angkatan admin uji kembali seperti semula', JSON.stringify(await db.adminAngkatan.findUnique({ where: kunciAkses })) === JSON.stringify(aksesLama))

    // Tautan yang sama dibuka atau ditekan lagi: "sudah dilaporkan", tanpa log atau email baru.
    const dariLagi = kotakSurat.length
    const lagi = await lapor({ token: tokenA, lapor: true })
    const periksaLagi = await lapor({ token: tokenA })
    cek(
      'laporan kedua: 200 dengan waktu laporan pertama, tanpa log atau email baru',
      lagi.status === 200 &&
        lagi.isi.dilaporkan === laporA.isi.dilaporkan &&
        periksaLagi.isi.dilaporkan === laporA.isi.dilaporkan &&
        (await jumlahLapor(A.id)) === 1 &&
        kotakSurat.length === dariLagi,
      JSON.stringify(lagi.isi),
    )

    const dariB = kotakSurat.length
    const laporB = await lapor({ token: tokenDari(surat('b')), lapor: true })
    const penerimaB = kotakSurat.slice(dariB).map((s) => s.ke)
    cek('admin yang bisa melihat angkatan akun itu ikut dikirimi', laporB.status === 200 && penerimaB.includes(EMAIL_ADMIN), penerimaB.join(', '))

    // Dua laporan serentak untuk akun yang sama: baris akunnya dikunci, jadi hanya satu yang tercatat dan dikirim.
    const tokenC = tokenDari(surat('c'))
    const dariC = kotakSurat.length
    const serentak = await Promise.all([lapor({ token: tokenC, lapor: true }), lapor({ token: tokenC, lapor: true })])
    const suratC = kotakSurat.slice(dariC)
    const logC = await db.logAktivitas.findFirst({ where: { aksi: 'LAPOR_AKUN', aktorId: C.id } })
    cek(
      'dua laporan serentak: keduanya 200, tercatat sekali, email terkirim sekali per penerima',
      serentak.every((r) => r.status === 200) &&
        (await jumlahLapor(C.id)) === 1 &&
        suratC.length === logC?.rincian?.penerima &&
        new Set(suratC.map((s) => s.ke)).size === suratC.length,
      serentak.map((r) => r.status).join() + ' / ' + suratC.length + ' email',
    )

    // Email akunnya diganti (misalnya oleh Super Admin): tautan lama mati.
    await db.pengguna.update({ where: { id: D.id }, data: { email: surat('d2') } })
    const laporD = await lapor({ token: tokenDari(surat('d')), lapor: true })
    cek('email akunnya sudah diganti: tautan lama ditolak 400', laporD.status === 400 && laporD.isi.galat === TAUTAN_MATI && (await jumlahLapor(D.id)) === 0, JSON.stringify(laporD.isi))

    const logAdmin = await admin('/api/log', { metode: 'POST', isi: { jenis: 'aktivitas', aksi: 'LAPOR_AKUN' } })
    cek(
      'admin bisa menyaring Log Aktivitas dengan aksi LAPOR_AKUN',
      logAdmin.status === 200 && logAdmin.isi.baris?.some((b) => b.target === 'akun ' + surat('a')),
      logAdmin.status + ' ' + JSON.stringify(logAdmin.isi).slice(0, 200),
    )
  }
  lepasEmail()

  garis('29. KELUAR')
  await sa('/api/keluar', { metode: 'POST' })
  await mhs('/api/keluar', { metode: 'POST' })
  cek('setelah keluar, sesi tidak berlaku', (await mhs('/api/sesi')).status === 401)
} catch (e) {
  gagal++
  console.log('GAGAL tak terduga: ' + (e?.stack ?? e))
} finally {
  lepasEmail()
  await bersihkan()
  const sisa = await db.mahasiswa.count({ where: { nim: NIM } })
  console.log('\nData uji dibersihkan: ' + (sisa === 0 ? 'ya' : 'TIDAK — ' + sisa + ' sisa'))
  await db.$disconnect()
}

console.log(gagal ? '\n' + gagal + ' pemeriksaan gagal' : '\nSemua pemeriksaan lulus')
process.exitCode = gagal ? 1 : 0
