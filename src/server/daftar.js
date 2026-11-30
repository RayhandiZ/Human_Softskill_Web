import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { GalatApi } from './api.js'
import { catatLog } from './log.js'
import { SERTA, emailSah, isianMahasiswa, susunAkun } from './akses.js'
import { nimTertinggal } from './ubahAkun.js'
import { buatPembatas } from './pembatas.js'
import { siapkanPeriode } from './kurikulum.js'
import { intakeDari } from './muat.js'
import { semesterKalender } from '../lib/data.js'
import { periksaPendaftaran, rapikanNama } from '../lib/daftar.js'

// Mahasiswa mendaftar sendiri dari halaman masuk (30 Nov 2026), lewat kalimat Daftar di bawah tombol Masuk. Akunnya langsung
// aktif dan selalu berperan MAHASISWA; dosen dan admin tetap dibuat Super Admin. Kepemilikan emailnya BELUM dibuktikan lewat
// tautan, dan NIM-nya diketik sendiri, jadi di produksi pendaftaran tertutup kecuali dibuka dengan sengaja. Lihat README.md ›
// Masuk › Pendaftaran mahasiswa.

/** Terbuka di `next dev`; di produksi hanya bila PENDAFTARAN_MAHASISWA=buka di .env. */
export const pendaftaranBuka = (env = process.env) => env.NODE_ENV !== 'production' || env.PENDAFTARAN_MAHASISWA === 'buka'

// Pintu ini tanpa sesi, jadi dibatasi per alamat jaringan. Cukup longgar untuk satu kelas yang mendaftar bersamaan dari
// Wi-Fi kampus yang sama.
const izinkan = buatPembatas({ perMenit: 30, perHari: 300 })
const alamatJaringan = (request) => request?.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'tidak diketahui'

/** Membuat akun mahasiswa dari isian pendaftaran; jawabannya { id } akun barunya. */
export async function daftarMahasiswa(isi, request) {
  if (!pendaftaranBuka()) throw new GalatApi('Pendaftaran sedang ditutup. Hubungi Admin.', 403)
  const masalah = periksaPendaftaran(isi ?? {})
  if (masalah) throw new GalatApi(masalah)
  if (izinkan(alamatJaringan(request))) {
    throw new GalatApi('Terlalu banyak pendaftaran dari jaringan ini. Coba lagi sebentar lagi.', 429)
  }

  const email = emailSah(isi.email)
  if (await db.pengguna.findUnique({ where: { email }, select: { id: true } })) {
    throw new GalatApi('Email ' + email + ' sudah terdaftar.', 409)
  }
  // Hanya isian ini yang dibaca: kelas, peran, dan lainnya di badan permintaan diabaikan.
  const mahasiswa = await isianMahasiswa({ nama: rapikanNama(isi.nama), nim: isi.nim, prodi: isi.prodi, angkatanId: isi.angkatanId })
  // Pintu ini tidak lewat tangani(), jadi periode untuk menghitung semester dibaca di sini.
  await siapkanPeriode()
  const angkatan = await db.angkatan.findUnique({ where: { id: mahasiswa.angkatanId } })
  if (semesterKalender(intakeDari(angkatan)) < 1) throw new GalatApi('Angkatan ' + angkatan.label + ' belum dimulai.')
  const passwordHash = await bcrypt.hash(isi.sandi, 10)

  try {
    // Akun, data mahasiswa, dan catatan log dalam satu transaksi: tidak ada akun setengah jadi.
    return await db.$transaction(async (tx) => {
      // NIM yang masih disebut usulan atau permintaan akun lain akan menerima nilai milik akun itu. Alasannya tidak dirinci,
      // karena yang membaca belum tentu pemilik NIM-nya.
      if (await nimTertinggal(tx, [mahasiswa.nim])) {
        throw new GalatApi('NIM ini belum bisa didaftarkan sendiri. Hubungi Admin.', 409)
      }
      const akun = await tx.pengguna.create({
        data: { email, peran: 'MAHASISWA', passwordHash, mahasiswa: { create: mahasiswa } },
        include: SERTA,
      })
      const { id, aktif, angkatanId, ...ringkas } = susunAkun(akun) // sandi tidak pernah ikut dicatat
      await catatLog(tx, { aktorId: id, aksi: 'DAFTAR_AKUN', target: 'akun ' + email, rincian: ringkas })
      return { id }
    })
  } catch (e) {
    // Dua pendaftaran bersamaan bisa lolos pemeriksaan di atas; basis data tetap menolak yang kedua.
    if (e?.code === 'P2002') throw new GalatApi('Email, NIM, atau NIP itu sudah terdaftar.', 409)
    throw e
  }
}
