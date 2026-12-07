/* Pendaftaran akun mahasiswa dari halaman masuk (30 Nov 2026), selama VIBE belum tersambung ke sistem kampus. Aturannya
   dipakai layar untuk pesan cepat dan server untuk memutuskan. Lihat README.md › Masuk › Pendaftaran mahasiswa. */

export const DOMAIN_STUDENT = '@student.umn.ac.id'
// NIM UMN 11 angka dengan nol di depan. Yang disingkat ("110843") tidak akan cocok dengan rekap nilai dosen.
export const NIM_PANJANG = 11
export const SANDI_MIN = 8
// bcrypt hanya membaca 72 byte pertama; sandi yang lebih panjang ditolak, bukan dipotong diam-diam.
const SANDI_MAKS_BYTE = 72
const NAMA_MIN = 3

/** Pendaftaran dibuka atau ditutup, dari data master yang dikirim server (isiMaster di data.js). */
export const PENDAFTARAN = { buka: false }

export const rapikanEmail = (email) => String(email ?? '').trim().toLowerCase()
export const rapikanNama = (nama) => String(nama ?? '').trim().replace(/\s+/g, ' ')

/**
 * Apakah dua nama sama, tanpa membedakan huruf besar-kecil, spasi, dan tanda baca: "UMI  SALAMAH" sama dengan "Umi Salamah",
 * "M. Rizki" sama dengan "M Rizki". Dipakai server saat NIM yang didaftarkan sudah punya akun (src/server/daftar.js).
 */
export function samaNama(a, b) {
  const kunci = (n) => rapikanNama(String(n ?? '').normalize('NFKC').toLocaleLowerCase('id').replace(/[^\p{L}\p{N}\s]/gu, ' '))
  return kunci(a) !== '' && kunci(a) === kunci(b)
}

/**
 * Apakah ini alamat email student: tepat berakhiran @student.umn.ac.id, dan bagian depannya hanya huruf, angka, titik, garis
 * bawah, atau tanda hubung. Tanda plus ditolak, karena "nama+1@" dan "nama+2@" sampai ke kotak surat yang sama.
 */
export function emailStudent(email) {
  const alamat = rapikanEmail(email)
  return alamat.endsWith(DOMAIN_STUDENT) && /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/.test(alamat.slice(0, -DOMAIN_STUDENT.length))
}

/** Pesan galat pertama dari isian pendaftaran, atau null bila semuanya sah. */
export function periksaPendaftaran({ email, nama, nim, prodi, angkatanId, sandi } = {}) {
  if (!emailStudent(email)) return 'Pendaftaran hanya bisa memakai email student (@student.umn.ac.id).'
  const teksNama = rapikanNama(nama)
  if (!teksNama) return 'Nama lengkap wajib diisi.'
  if ((teksNama.match(/\p{L}/gu) ?? []).length < NAMA_MIN) return 'Nama lengkap minimal 3 huruf.'
  if (!new RegExp('^\\d{' + NIM_PANJANG + '}$').test(String(nim ?? '').trim())) return 'NIM harus 11 angka, termasuk nol di depan.'
  if (!String(angkatanId ?? '').trim()) return 'Pilih angkatan lebih dulu.'
  if (!String(prodi ?? '').trim()) return 'Pilih program studi lebih dulu.'
  if (typeof sandi !== 'string' || sandi.length < SANDI_MIN) return 'Kata sandi minimal 8 karakter.'
  if (new TextEncoder().encode(sandi).length > SANDI_MAKS_BYTE) return 'Kata sandi terlalu panjang (paling banyak 72 karakter).'
  return null
}
