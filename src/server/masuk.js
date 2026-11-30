import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { turunkanSemesterAktif } from '../lib/data.js'
import { siapkanPeriode } from './kurikulum.js'
import { punyaIzinMaster } from './api.js'
import { pendaftaranBuka } from './daftar.js'
import { emailStudent } from '../lib/daftar.js'

const HASH_PENGGANTI = bcrypt.hashSync('bukan-kata-sandi-siapa-pun', 10)

const PERAN = { MAHASISWA: 'student', DOSEN: 'dosen', ADMIN: 'admin', SUPER_ADMIN: 'admin' }

// Galat yang boleh dibaca pengguna, lengkap dengan kode HTTP-nya.
export class GalatMasuk extends Error {
  constructor(pesan, status) {
    super(pesan)
    this.status = status
  }
}

const SERTA = {
  mahasiswa: { include: { prodi: { include: { fakultas: true } }, angkatan: true } },
  dosen: {
    include: { prodi: { include: { fakultas: true } }, angkatan: true, kelas: { include: { kelas: { include: { prodi: true } } } } },
  },
}

/** Kelas yang diampu dosen (DosenKelas) untuk sesi: [{ prodi, nama }], urut prodi lalu nama kelas. */
const kelasDiampu = (d) =>
  d.kelas
    .map((k) => ({ prodi: k.kelas.prodi.nama, nama: k.kelas.nama }))
    .sort((a, b) => a.prodi.localeCompare(b.prodi, 'id') || a.nama.localeCompare(b.nama, 'id'))

export async function periksaMasuk({ email, password } = {}) {
  const alamat = String(email ?? '').trim().toLowerCase()
  const sandi = String(password ?? '')
  // Mahasiswa yang belum punya akun belum punya kata sandi, jadi email student diperiksa lebih dulu. Hanya email student
  // yang dijawab "belum terdaftar": email dosen dan admin tetap dijawab sama, terdaftar atau tidak.
  const bisaDaftar = pendaftaranBuka() && emailStudent(alamat)
  if (!alamat || (!sandi && !bisaDaftar)) throw new GalatMasuk('Email dan kata sandi wajib diisi.', 400)

  const akun = await db.pengguna.findUnique({ where: { email: alamat }, include: SERTA })
  if (!akun && bisaDaftar) throw new GalatMasuk('Akun ini belum terdaftar. Silakan daftar dulu.', 404)
  if (!sandi) throw new GalatMasuk('Email dan kata sandi wajib diisi.', 400)

  const cocok = await bcrypt.compare(sandi, akun?.passwordHash ?? HASH_PENGGANTI)
  if (!akun || !cocok) throw new GalatMasuk('Email atau kata sandi salah.', 401)
  // Pintu masuk tidak lewat tangani(), jadi periode untuk semesterAktif dibaca di sini.
  await siapkanPeriode()
  return susunAkun(akun)
}

// Akun pemilik sesi, dibaca ulang dari basis data setiap halaman dimuat (/api/sesi),
// jadi perubahan nama, prodi, atau angkatan langsung terlihat tanpa masuk ulang.
export async function akunDariId(id) {
  const akun = await db.pengguna.findUnique({ where: { id }, include: SERTA })
  if (!akun) throw new GalatMasuk('Sesi berakhir. Silakan masuk lagi.', 401)
  await siapkanPeriode()
  return susunAkun(akun)
}

function susunAkun(akun) {
  if (!akun.aktif) throw new GalatMasuk('Akun ini dinonaktifkan. Hubungi Admin.', 403)

  const peran = PERAN[akun.peran]
  const m = akun.mahasiswa
  const d = akun.dosen

  // Peran tanpa baris pendampingnya tidak bisa membuka panel apa pun —
  // lebih baik ditolak di sini daripada masuk ke halaman yang setengah kosong.
  if ((peran === 'student' && !m) || (peran === 'dosen' && !d)) {
    throw new GalatMasuk('Data akun ini belum lengkap. Hubungi Admin.', 409)
  }

  return {
    penggunaId: akun.id,
    peran,
    // Sama dengan penggunaDari() di api.js. Dibandingkan dengan akun.peran (nilai basis data),
    // karena `peran` di atas sudah diterjemahkan menjadi 'admin'.
    superAdmin: akun.peran === 'SUPER_ADMIN',
    // Hanya untuk menampilkan atau menyembunyikan tombol data master; pintu API tetap memeriksanya sendiri.
    kelolaMaster: punyaIzinMaster(akun),
    email: akun.email,
    mahasiswa: m
      ? {
          id: String(m.id),
          nim: m.nim,
          nama: m.nama,
          prodi: m.prodi.nama,
          fakultas: m.prodi.fakultas.nama,
          angkatanId: m.angkatanId,
          semesterAktif: turunkanSemesterAktif({
            tahun: m.angkatan.periodeTahun,
            semester: m.angkatan.periodeSemester === 'GANJIL' ? 'Ganjil' : 'Genap',
          }),
        }
      : null,
    dosen: d
      ? {
          nip: d.nip,
          nama: d.nama,
          jabatan: d.jabatan,
          sumber: d.sumber,
          semester: d.semester,
          prodi: d.prodi.nama,
          fakultas: d.prodi.fakultas.nama,
          // Angkatan yang diampu (id), dipilih Super Admin; kosong = angkatan yang sedang di semesternya.
          angkatan: d.angkatan.map((a) => a.angkatanId).sort(),
          // Kelas yang diampu, dipilih Super Admin; kosong = semua mahasiswa prodinya (lihat diKelasDosen di muat.js).
          kelas: kelasDiampu(d),
        }
      : null,
  }
}
