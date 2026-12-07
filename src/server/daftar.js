import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { GalatApi } from './api.js'
import { catatLog } from './log.js'
import { NIM_MAKS, SERTA, emailSah, isianMahasiswa, susunAkun } from './akses.js'
import { nimTertinggal } from './ubahAkun.js'
import { buatPembatas } from './pembatas.js'
import { siapkanPeriode } from './kurikulum.js'
import { intakeDari } from './muat.js'
import { semesterKalender } from '../lib/data.js'
import { periksaPendaftaran, rapikanNama, samaNama } from '../lib/daftar.js'
import { alamatEmailPendaftaran, kirimSelamatDatang } from './laporAkun.js'

// Mahasiswa mendaftar sendiri dari halaman masuk (30 Nov 2026), lewat kalimat Daftar di bawah tombol Masuk. Akunnya langsung
// aktif dan selalu berperan MAHASISWA; dosen dan admin tetap dibuat Super Admin. Kepemilikan emailnya BELUM dibuktikan lewat
// tautan, dan NIM-nya diketik sendiri, jadi di produksi pendaftaran tertutup kecuali dibuka dengan sengaja. Sejak 7 Des 2026
// setiap akun yang berhasil dibuat dikabarkan lewat email ke alamat itu, dengan tautan untuk melaporkannya bila pemilik email
// tidak pernah mendaftar (src/server/laporAkun.js). Lihat README.md › Masuk › Pendaftaran mahasiswa.

/** Terbuka di `next dev`; di produksi hanya bila PENDAFTARAN_MAHASISWA=buka di .env. */
export const pendaftaranBuka = (env = process.env) => env.NODE_ENV !== 'production' || env.PENDAFTARAN_MAHASISWA === 'buka'

// Pintu ini tanpa sesi, jadi dibatasi per alamat jaringan. Cukup longgar untuk satu kelas yang mendaftar bersamaan dari
// Wi-Fi kampus yang sama.
const izinkan = buatPembatas({ perMenit: 30, perHari: 300 })
const alamatJaringan = (request) => request?.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'tidak diketahui'

// Satu mahasiswa hanya boleh memiliki satu akun (7 Des 2026). Penandanya NIM: satu NIM satu akun. NIM dibandingkan tanpa nol
// di depan, karena NIM yang diketik Admin di Data Master boleh tanpa nol ("110843"), sedangkan pendaftaran wajib 11 angka
// ("00000110843"). Nama hanya menentukan pesannya: nama dan NIM sama berarti orangnya sudah punya akun, sedangkan nama sama
// dengan NIM berbeda tetap boleh mendaftar, karena nama kembar memang ada. Pesannya tidak menyebut email atau nama pemilik
// akun itu, karena yang membaca belum tentu orangnya.

/** Semua tulisan NIM yang terbaca sama: "110843", "0110843", …, "00000110843", sampai panjang NIM terbesar. */
function ragamNim(nim) {
  const inti = nim.replace(/^0+/, '')
  const pendek = Math.max(inti.length, 1)
  return Array.from({ length: NIM_MAKS - pendek + 1 }, (_, i) => inti.padStart(pendek + i, '0'))
}

/** Membuat akun mahasiswa dari isian pendaftaran; jawabannya { id } akun barunya. */
export async function daftarMahasiswa(isi, request) {
  if (!pendaftaranBuka()) throw new GalatApi('Pendaftaran sedang ditutup. Hubungi Admin.', 403)
  const masalah = periksaPendaftaran(isi ?? {})
  if (masalah) throw new GalatApi(masalah)
  if (izinkan(alamatJaringan(request))) {
    throw new GalatApi('Terlalu banyak pendaftaran dari jaringan ini. Coba lagi sebentar lagi.', 429)
  }
  // Tanpa pengiriman email (produksi tanpa SMTP_HOST atau APP_URL) akun tidak dibuat: pemilik emailnya harus dikabari.
  const asal = alamatEmailPendaftaran(request)

  const email = emailSah(isi.email)
  if (await db.pengguna.findUnique({ where: { email }, select: { id: true } })) {
    throw new GalatApi(
      'Email ini sudah memiliki akun. Satu mahasiswa hanya boleh memiliki satu akun. Silakan masuk, atau pakai Lupa kata sandi.',
      409,
    )
  }
  const pemilik = await db.mahasiswa.findFirst({ where: { nim: { in: ragamNim(String(isi.nim).trim()) } }, select: { nama: true } })
  if (pemilik && samaNama(pemilik.nama, isi.nama)) {
    throw new GalatApi(
      'Mahasiswa dengan nama dan NIM ini sudah memiliki akun. Satu mahasiswa hanya boleh memiliki satu akun. Silakan masuk, atau pakai Lupa kata sandi.',
      409,
    )
  }
  if (pemilik) {
    throw new GalatApi('NIM ini sudah dipakai akun lain. Periksa lagi NIM Anda, atau hubungi Admin bila NIM ini memang milik Anda.', 409)
  }
  // Hanya isian ini yang dibaca: kelas, peran, dan lainnya di badan permintaan diabaikan.
  const mahasiswa = await isianMahasiswa({ nama: rapikanNama(isi.nama), nim: isi.nim, prodi: isi.prodi, angkatanId: isi.angkatanId })
  // Pintu ini tidak lewat tangani(), jadi periode untuk menghitung semester dibaca di sini.
  await siapkanPeriode()
  const angkatan = await db.angkatan.findUnique({ where: { id: mahasiswa.angkatanId } })
  if (semesterKalender(intakeDari(angkatan)) < 1) throw new GalatApi('Angkatan ' + angkatan.label + ' belum dimulai.')
  const passwordHash = await bcrypt.hash(isi.sandi, 10)

  let akunBaru
  try {
    // Akun, data mahasiswa, dan catatan log dalam satu transaksi: tidak ada akun setengah jadi.
    akunBaru = await db.$transaction(async (tx) => {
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
      return akun
    })
  } catch (e) {
    // Dua pendaftaran bersamaan bisa lolos pemeriksaan di atas; basis data tetap menolak yang kedua.
    if (e?.code === 'P2002') throw new GalatApi('Email atau NIM ini sudah memiliki akun. Satu mahasiswa hanya boleh memiliki satu akun.', 409)
    throw e
  }
  // Sesudah tersimpan: email selamat datang dalam bahasa halaman pendaftaran, dengan tautan laporan. Tidak pernah gagal di sini.
  await kirimSelamatDatang(akunBaru, { asal, bahasa: isi.bahasa })
  return { id: akunBaru.id }
}
