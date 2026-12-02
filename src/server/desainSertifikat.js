import { db } from './db.js'
import { GalatApi } from './api.js'
import { catatLog } from './log.js'
import { petaAkun, waktuWib } from './muat.js'
import {
  AWALAN_POTONGAN,
  ELEMEN,
  GAMBAR_MAKS,
  JENIS_GAMBAR,
  KUNCI_DESAIN,
  NAMA_BERKAS_MAKS,
  PANJANG_POTONGAN,
  SISI_MAKS,
  SISI_MIN,
  TEKS_DWIBAHASA,
  TEKS_TUNGGAL,
  bacaUkuranGambar,
  periksaDesain,
  rapikanDesain,
} from '../lib/desainSertifikat.js'

// Desain lembar sertifikat yang diunggah dan diubah Super Admin dari menu Sertifikat. Keterangannya satu baris Konfigurasi
// (KUNCI_DESAIN), gambarnya beberapa baris potongan base64 (AWALAN_POTONGAN), dan keduanya tidak ikut kurikulum
// (ambilKurikulum di kurikulum.js melewatinya), jadi gambar beberapa MB tidak terbawa ke setiap halaman. Gambarnya hanya
// dibuka untuk dicetak: admin, atau mahasiswa yang akses cetaknya Siap dicetak. Lihat README.md › Sertifikat › Desain
// sertifikat.

const TRANSAKSI = { timeout: 30000, maxWait: 10000 }

/** Keterangan desain dari baris Konfigurasi: { versi, gambar, teks, tata, diubahOleh, diubahPada }, atau null. */
async function bacaKeterangan(klien = db) {
  const baris = await klien.konfigurasi.findUnique({ where: { kunci: KUNCI_DESAIN } })
  return baris?.nilai && typeof baris.nilai === 'object' ? baris.nilai : null
}

/**
 * Desain yang berlaku untuk layar, tanpa gambarnya (gambar dibuka lewat kirimGambarDesain), atau null bila belum pernah
 * disimpan: layar memakai latar dan isian bawaan. `denganPengubah` menambah kapan dan oleh siapa terakhir diubah.
 */
export async function ambilDesainSertifikat({ denganPengubah = false } = {}) {
  const k = await bacaKeterangan()
  if (!k) return null
  const desain = { versi: Number(k.versi) || 1, gambar: k.gambar ?? null, ...rapikanDesain(k) }
  if (denganPengubah) {
    const akun = await petaAkun([k.diubahOleh])
    desain.diubah = {
      waktu: k.diubahPada ? waktuWib(new Date(k.diubahPada)) : null,
      oleh: akun.get(k.diubahOleh)?.email ?? null,
    }
  }
  return desain
}

/** Isi data URL `data:image/png;base64,...` sebagai Buffer, dengan jenis dan ukurannya yang dibaca dari isinya sendiri. */
function bacaGambarKiriman(gambar) {
  const m = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(gambar?.dataUrl ?? ''))
  if (!m) throw new GalatApi('Gambar desain harus PNG atau JPG.')
  const base64 = m[2]
  if (base64.length > Math.ceil(GAMBAR_MAKS / 3) * 4) throw new GalatApi('Gambar desain lebih dari 4 MB. Perkecil dulu, lalu unggah lagi.')
  const isi = Buffer.from(base64, 'base64')
  const ukuran = bacaUkuranGambar(isi)
  if (!ukuran || !JENIS_GAMBAR.includes(ukuran.jenis)) throw new GalatApi('Berkas gambar desain rusak atau tidak terbaca.')
  const panjang = Math.max(ukuran.lebar, ukuran.tinggi)
  if (Math.min(ukuran.lebar, ukuran.tinggi) < 1) throw new GalatApi('Berkas gambar desain rusak atau tidak terbaca.')
  if (panjang < SISI_MIN) {
    throw new GalatApi('Gambar desain terlalu kecil. Sisi panjangnya minimal 1000 piksel, idealnya 3508 piksel (A4, 300 dpi).')
  }
  if (panjang > SISI_MAKS) throw new GalatApi('Gambar desain terlalu besar. Sisi panjangnya paling banyak 7100 piksel.')
  const nama = String(gambar.nama ?? '').replace(/[\\/]/g, '_').trim().slice(0, NAMA_BERKAS_MAKS) || 'desain'
  // Data URL dirakit ulang dari jenis yang terbaca, jadi jenis yang dikirim layar tidak pernah dipakai.
  return {
    base64: isi.toString('base64'),
    keterangan: { jenis: ukuran.jenis, lebar: ukuran.lebar, tinggi: ukuran.tinggi, ukuran: isi.length, nama },
  }
}

const sebutGambar = (g) => (g ? g.nama + ' (' + g.lebar + ' × ' + g.tinggi + ' px)' : 'Desain bawaan')

/** Isian log: hanya yang berubah, teks dwibahasa dipecah per bahasa, letak cukup disebut nama isiannya. */
function bedaDesain(lama, baru, gambarLama, gambarBaru, gambarBerubah) {
  const sebelum = {}
  const sesudah = {}
  if (gambarBerubah) {
    sebelum.gambar = sebutGambar(gambarLama)
    sesudah.gambar = sebutGambar(gambarBaru)
  }
  for (const k of TEKS_DWIBAHASA) {
    for (const [b, akhiran] of [['id', ''], ['en', 'En']]) {
      if (lama.teks[k][b] !== baru.teks[k][b]) {
        sebelum[k + akhiran] = lama.teks[k][b]
        sesudah[k + akhiran] = baru.teks[k][b]
      }
    }
  }
  for (const k of TEKS_TUNGGAL) {
    if (lama.teks[k] !== baru.teks[k]) {
      sebelum[k] = lama.teks[k]
      sesudah[k] = baru.teks[k]
    }
  }
  const letakDiubah = ELEMEN.filter((e) => JSON.stringify(lama.tata[e.id]) !== JSON.stringify(baru.tata[e.id])).map((e) => e.label)
  return { sebelum, sesudah, letakDiubah }
}

/**
 * Menyimpan desain dari menu Sertifikat. `gambar`: tidak dikirim = gambar tetap, null = kembali ke latar bawaan,
 * { dataUrl, nama } = gambar baru. `versi`: versi desain saat halaman dibuka (0 bila belum pernah disimpan); bila sudah
 * berbeda, ada Super Admin lain yang menyimpan lebih dulu dan perubahan ini ditolak supaya tidak menimpanya diam-diam.
 */
export async function simpanDesainSertifikat(pengguna, { versi = 0, teks, tata, gambar } = {}) {
  const baru = rapikanDesain({ teks, tata })
  const masalah = periksaDesain(baru)
  if (masalah) throw new GalatApi(masalah)
  const kiriman = gambar === undefined ? undefined : gambar === null ? null : bacaGambarKiriman(gambar)

  const hasil = await db.$transaction(async (tx) => {
    // Baris keterangan dikunci, supaya dua penyimpanan yang bersamaan tidak saling menimpa.
    const terkunci = await tx.$queryRaw`SELECT nilai FROM Konfigurasi WHERE kunci = ${KUNCI_DESAIN} FOR UPDATE`
    const lama = terkunci.length ? await bacaKeterangan(tx) : null
    const versiLama = lama ? Number(lama.versi) || 1 : 0
    if (versiLama !== Number(versi)) {
      throw new GalatApi('Desain sertifikat sudah diubah Super Admin lain sejak halaman ini dibuka. Muat ulang halaman, lalu ulangi perubahan Anda.', 409)
    }
    const rapiLama = rapikanDesain(lama ?? {})
    const gambarLama = lama?.gambar ?? null
    const gambarBaru = kiriman === undefined ? gambarLama : kiriman === null ? null : { ...kiriman.keterangan, potongan: 0 }
    const gambarBerubah = kiriman !== undefined && !(kiriman === null && !gambarLama)
    const beda = bedaDesain(rapiLama, baru, gambarLama, gambarBaru, gambarBerubah)
    if (!gambarBerubah && !Object.keys(beda.sesudah).length && !beda.letakDiubah.length) {
      throw new GalatApi('Tidak ada perubahan desain untuk disimpan.')
    }

    if (kiriman !== undefined) {
      // Potongan gambar lama selalu dibuang lebih dulu; gambar baru ditulis satu potongan per perintah.
      await tx.konfigurasi.deleteMany({ where: { kunci: { startsWith: AWALAN_POTONGAN } } })
      if (kiriman) {
        const jumlah = Math.ceil(kiriman.base64.length / PANJANG_POTONGAN)
        for (let i = 0; i < jumlah; i++) {
          const nilai = kiriman.base64.slice(i * PANJANG_POTONGAN, (i + 1) * PANJANG_POTONGAN)
          await tx.konfigurasi.create({ data: { kunci: AWALAN_POTONGAN + i, nilai } })
        }
        gambarBaru.potongan = jumlah
      }
    }

    const keterangan = {
      versi: versiLama + 1,
      gambar: gambarBaru,
      ...baru,
      diubahOleh: pengguna.id,
      diubahPada: new Date().toISOString(),
    }
    await tx.konfigurasi.upsert({
      where: { kunci: KUNCI_DESAIN },
      update: { nilai: keterangan },
      create: { kunci: KUNCI_DESAIN, nilai: keterangan },
    })
    await catatLog(tx, {
      aktorId: pengguna.id,
      aksi: 'UBAH_DESAIN_SERTIFIKAT',
      target: 'desain sertifikat',
      rincian: {
        sebelum: beda.sebelum,
        sesudah: beda.sesudah,
        ...(beda.letakDiubah.length ? { letakDiubah: beda.letakDiubah } : {}),
      },
    })
    return keterangan.versi
  }, TRANSAKSI)

  return { ok: true, versi: hasil, desain: await ambilDesainSertifikat({ denganPengubah: true }) }
}

/**
 * Gambar latar desain sebagai berkas gambar. `?v=` wajib sama dengan versi desain yang berlaku: layar yang memegang desain
 * lama mendapat 409 dan memuat ulang datanya, jadi gambar baru tidak pernah tercetak dengan letak isian yang lama.
 */
export async function kirimGambarDesain(pengguna, request) {
  const k = await bacaKeterangan()
  if (!k?.gambar) throw new GalatApi('Belum ada desain sertifikat yang diunggah.', 404)
  const v = new URL(request.url).searchParams.get('v')
  if (String(Number(k.versi) || 1) !== v) {
    throw new GalatApi('Desain sertifikat baru saja diganti. Muat ulang halaman, lalu coba lagi.', 409)
  }
  if (pengguna.peran === 'student') {
    const siap = await db.permintaanSertifikat.findFirst({
      where: { mahasiswaId: pengguna.mahasiswa?.id ?? -1, status: 'SIAP_DICETAK' },
      select: { id: true },
    })
    if (!siap) throw new GalatApi('Desain sertifikat hanya dibuka untuk mencetak sertifikat yang akses cetaknya sudah disetujui.', 403)
  }
  const potongan = await db.konfigurasi.findMany({ where: { kunci: { startsWith: AWALAN_POTONGAN } } })
  const urut = potongan
    .map((p) => [Number(p.kunci.slice(AWALAN_POTONGAN.length)), String(p.nilai ?? '')])
    .sort((a, b) => a[0] - b[0])
  if (urut.length !== k.gambar.potongan || urut.some(([i], n) => i !== n)) {
    throw new GalatApi('Gambar desain sertifikat tidak lengkap di basis data. Unggah ulang desainnya dari menu Sertifikat.', 500)
  }
  const isi = Buffer.from(urut.map(([, s]) => s).join(''), 'base64')
  return new Response(isi, {
    headers: {
      'Content-Type': k.gambar.jenis,
      'Content-Length': String(isi.length),
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
