import { db } from './db.js'
import { GalatApi } from './api.js'
import { bedaIsi, catatLog } from './log.js'
import { PERAN, SERTA, cariKelas, cariProdi, emailSah, nimSah, susunAkun, wajib } from './akses.js'

// Super admin mengubah data akun mahasiswa, dosen, dan admin dari Akses Pengguna (tombol Ubah data). Data Master memakai
// fungsi yang sama untuk mahasiswa, tanpa NIM. Nilai, riwayat, dan sertifikat tersambung lewat id, jadi ikut dengan
// sendirinya; yang menyimpan NIM atau email sebagai teks diurus di sini:
// - UsulanEntri menyambung lewat teks NIM, jadi ikut diganti;
// - permintaan yang masih menunggu menyimpan NIM di isinya, jadi harus diputuskan dulu;
// - tautan lupa kata sandi dikirim ke email lama, jadi dimatikan;
// - lonceng admin mencari log lewat 'akun <email>' dan mengikuti riwayat emailnya (notifikasi.js).
// Log lama tidak diubah: isinya mencatat NIM dan email yang berlaku saat itu.

/** Data penilaian yang sudah menempel pada mahasiswa, sebagai [keterangan, jumlah] yang jumlahnya lebih dari nol. */
async function dataPenilaian(m) {
  const hitung = [
    ['nilai', db.nilai.count({ where: { mahasiswaId: m.id } })],
    ['pengumpulan', db.pengumpulan.count({ where: { mahasiswaId: m.id } })],
    ['pengajuan koreksi', db.pengajuanKoreksi.count({ where: { mahasiswaId: m.id } })],
    ['permintaan sertifikat', db.permintaanSertifikat.count({ where: { mahasiswaId: m.id } })],
    ['penguncian aspek', db.penguncian.count({ where: { mahasiswaId: m.id } })],
    ['usulan nilai dosen', db.usulanEntri.count({ where: { nim: m.nim } })],
  ]
  const jumlah = await Promise.all(hitung.map(([, n]) => n))
  return hitung.map(([ket], i) => [ket, jumlah[i]]).filter(([, n]) => n > 0)
}

/** Apakah isi permintaan menyebut salah satu NIM di `daftar`, sedalam apa pun letaknya. */
function memuatNim(isi, daftar) {
  if (Array.isArray(isi)) return isi.some((x) => memuatNim(x, daftar))
  if (!isi || typeof isi !== 'object') return false
  return Object.entries(isi).some(([k, v]) => (k === 'nim' && daftar.includes(String(v).trim())) || memuatNim(v, daftar))
}

/** Permintaan yang masih menunggu dan isinya menyebut salah satu NIM di `daftar`. */
async function permintaanBerNim(tx, daftar) {
  const menunggu = await tx.permintaanAdmin.findMany({ where: { status: 'MENUNGGU' }, select: { id: true, isi: true } })
  return menunggu.filter((p) => memuatNim(p.isi, daftar))
}

/** Apakah salah satu NIM masih disebut usulan nilai atau permintaan yang menunggu. Dipakai pendaftaran (daftar.js). */
export async function nimTertinggal(tx, daftar) {
  if (await tx.usulanEntri.count({ where: { nim: { in: daftar } } })) return true
  return (await permintaanBerNim(tx, daftar)).length > 0
}

/**
 * Syarat mengganti NIM, diperiksa di dalam transaksi `tx`. NIM barunya juga tidak boleh tertinggal di data akun yang sudah
 * dihapus: usulan atau permintaan itu akan terbaca milik mahasiswa ini.
 */
async function periksaGantiNim(tx, lama, baru) {
  if (await tx.mahasiswa.findUnique({ where: { nim: baru }, select: { id: true } })) {
    throw new GalatApi('NIM ' + baru + ' sudah terdaftar.', 409)
  }
  if (await tx.usulanEntri.count({ where: { nim: baru } })) {
    throw new GalatApi('NIM ' + baru + ' masih tercatat di usulan nilai milik akun yang sudah dihapus, jadi tidak bisa dipakai.', 409)
  }
  const kena = await permintaanBerNim(tx, [lama, baru])
  if (kena.length) {
    throw new GalatApi(
      'NIM belum bisa diganti karena masih dipakai permintaan ' +
        kena.map((p) => 'P-' + p.id).join(', ') +
        ' yang menunggu keputusan. Putuskan dulu permintaannya, lalu ulangi.',
      409,
    )
  }
}

/* Tiap rencana: { lama, baru } untuk dibandingkan dan dicatat, dan kolom() yang menyusun kolom tabelnya dari isian yang
   berubah saja, supaya dua jendela yang menyimpan isian berbeda tidak saling menimpa. Isian yang tidak dikirim tetap. */

async function rencanaMahasiswa(akun, isi) {
  const m = akun.mahasiswa
  const prodiId = isi.prodi == null || isi.prodi === m.prodi.nama ? m.prodiId : await cariProdi(isi.prodi)
  const prodiNama = prodiId === m.prodiId ? m.prodi.nama : String(isi.prodi).trim()
  const tujuan =
    isi.angkatanId == null || isi.angkatanId === m.angkatanId
      ? m.angkatan
      : await db.angkatan.findUnique({ where: { id: wajib(isi.angkatanId, 'Angkatan') } })
  if (!tujuan) throw new GalatApi('Angkatan tidak ditemukan.')
  // Kelas tidak dikirim: tetap, kecuali pindah prodi (kelas lamanya milik prodi lama, jadi dikosongkan). Kelas kosong:
  // keluar dari kelas. Selain itu harus kelas di prodi (barunya).
  const kelas =
    isi.kelas === undefined ? (prodiId === m.prodiId ? m.kelas : null) : await cariKelas(prodiId, prodiNama, isi.kelas)

  // Pindah angkatan menggeser semesternya, dan pindah prodi memindahkannya ke dosen lain.
  if (prodiId !== m.prodiId || tujuan.id !== m.angkatanId) {
    const terkait = await dataPenilaian(m)
    if (terkait.length) {
      throw new GalatApi(
        'Prodi dan angkatan hanya bisa diubah selama mahasiswa ini belum punya data penilaian, sedangkan ia sudah punya ' +
          terkait.map(([ket, n]) => n + ' ' + ket).join(', ') +
          '.',
        409,
      )
    }
  }
  if (tujuan.id !== m.angkatanId) {
    if (m.angkatan.status === 'TERKUNCI') {
      throw new GalatApi('Angkatan ' + m.angkatan.label + ' sudah dikunci, jadi mahasiswanya tidak bisa dipindah.', 409)
    }
    if (tujuan.status === 'TERKUNCI') {
      throw new GalatApi('Angkatan ' + tujuan.label + ' sudah dikunci, jadi tidak bisa menerima mahasiswa.', 409)
    }
  }

  return {
    lama: { nama: m.nama, nim: m.nim, email: akun.email, prodi: m.prodi.nama, angkatan: m.angkatan.label, kelas: m.kelas?.nama ?? null },
    baru: {
      nama: isi.nama == null ? m.nama : wajib(isi.nama, 'Nama'),
      nim: isi.nim == null ? m.nim : nimSah(isi.nim),
      email: isi.email == null ? akun.email : emailSah(isi.email),
      prodi: prodiNama,
      angkatan: tujuan.label,
      kelas: kelas?.nama ?? null,
    },
    kolom: (s) => ({
      ...('nama' in s ? { nama: s.nama } : {}),
      ...('nim' in s ? { nim: s.nim } : {}),
      ...(prodiId !== m.prodiId ? { prodiId } : {}),
      ...(tujuan.id !== m.angkatanId ? { angkatanId: tujuan.id } : {}),
      // Lewat id, bukan nama: "A" di prodi lain adalah kelas yang berbeda.
      ...((kelas?.id ?? null) !== m.kelasId ? { kelasId: kelas?.id ?? null } : {}),
    }),
  }
}

/** Kelas dosen (prodi, sumber, semester, angkatan dan kelas yang diampu) diubah lewat ubahKelasDosen di akses.js. */
function rencanaDosen(akun, isi) {
  const d = akun.dosen
  return {
    lama: { nama: d.nama, nip: d.nip, jabatan: d.jabatan, email: akun.email },
    baru: {
      nama: isi.nama == null ? d.nama : wajib(isi.nama, 'Nama'),
      nip: isi.nip == null ? d.nip : wajib(isi.nip, 'NIP'),
      jabatan: isi.jabatan == null ? d.jabatan : wajib(isi.jabatan, 'Jabatan'),
      email: isi.email == null ? akun.email : emailSah(isi.email),
    },
    kolom: ({ email, ...s }) => s,
  }
}

/** Akun admin tidak menyimpan nama, jadi yang bisa diubah hanya emailnya. */
const rencanaAdmin = (akun, isi) => ({
  lama: { email: akun.email },
  baru: { email: isi.email == null ? akun.email : emailSah(isi.email) },
  kolom: () => ({}),
})

/**
 * Mengubah data satu akun mahasiswa, dosen, atau admin. `isi` = { id, dan isian yang diubah }: mahasiswa nama, nim, email,
 * prodi, angkatanId, kelas; dosen nama, nip, jabatan, email; admin email. Jawabannya { akun } dalam bentuk yang sama dengan
 * daftarAkses. Akses Pengguna tidak meminta alasan (30 Nov 2026); Data Master mewajibkannya sendiri dan mengirim `alasan`.
 */
export async function ubahDataAkun(pengguna, isi = {}) {
  const target = Number(isi.id)
  if (!Number.isInteger(target)) throw new GalatApi('Akun tidak valid.')
  const alasan = String(isi.alasan ?? '').trim()

  const akun = await db.pengguna.findUnique({ where: { id: target }, include: SERTA })
  if (!akun) throw new GalatApi('Akun tidak ditemukan. Mungkin sudah dihapus.', 404)
  if (akun.peran === 'SUPER_ADMIN') throw new GalatApi('Akun Super Admin diatur langsung di basis data.', 403)

  const rencana = akun.mahasiswa ? await rencanaMahasiswa(akun, isi) : akun.dosen ? rencanaDosen(akun, isi) : rencanaAdmin(akun, isi)
  const { sebelum, sesudah, berubah } = bedaIsi(rencana.lama, rencana.baru)
  if (!berubah) return { akun: susunAkun(akun) } // tidak ada yang berubah, tidak dicatat

  try {
    // Perubahan dan catatan lognya dalam satu transaksi: berhasil bersama atau gagal bersama.
    const baru = await db.$transaction(async (tx) => {
      if ('nim' in sesudah) {
        await periksaGantiNim(tx, sebelum.nim, sesudah.nim)
        await tx.usulanEntri.updateMany({ where: { nim: sebelum.nim }, data: { nim: sesudah.nim } })
      }
      const kolom = rencana.kolom(sesudah)
      if (Object.keys(kolom).length) {
        if (akun.mahasiswa) await tx.mahasiswa.update({ where: { id: akun.mahasiswa.id }, data: kolom })
        else await tx.dosen.update({ where: { id: akun.dosen.id }, data: kolom })
      }
      if ('email' in sesudah) {
        await tx.pengguna.update({ where: { id: akun.id }, data: { email: sesudah.email } })
        const sekarang = new Date()
        await tx.resetSandi.updateMany({
          where: { penggunaId: akun.id, dipakai: null, kedaluwarsa: { gt: sekarang } },
          data: { kedaluwarsa: sekarang },
        })
      }
      await catatLog(tx, {
        aktorId: pengguna.id,
        aksi: 'UBAH_AKUN',
        target: 'akun ' + akun.email,
        rincian: {
          peran: PERAN[akun.peran],
          ...(akun.mahasiswa ? { nim: akun.mahasiswa.nim } : akun.dosen ? { nip: akun.dosen.nip } : {}),
          sebelum,
          sesudah,
          ...(alasan ? { alasan } : {}),
          // Dipakai notifikasi.js untuk mengenali email lama akun ini.
          penggunaId: akun.id,
        },
      })
      return tx.pengguna.findUnique({ where: { id: akun.id }, include: SERTA })
    })
    return { akun: susunAkun(baru) }
  } catch (e) {
    if (e?.code === 'P2002') {
      const kolom = String(e.meta?.target ?? '')
      if (/nim/i.test(kolom)) throw new GalatApi('NIM ' + sesudah.nim + ' sudah terdaftar.', 409)
      if (/nip/i.test(kolom)) throw new GalatApi('NIP ' + sesudah.nip + ' sudah terdaftar.', 409)
      throw new GalatApi('Email ' + sesudah.email + ' sudah dipakai akun lain.', 409)
    }
    if (e?.code === 'P2025') throw new GalatApi('Akun tidak ditemukan. Mungkin sudah dihapus.', 404)
    throw e
  }
}
