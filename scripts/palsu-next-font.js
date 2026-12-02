/* Tiruan `next/font/google` untuk uji jsdom. Di luar kompiler Next modul aslinya kosong, jadi pemanggilan seperti
   Lexend({ ... }) akan gagal. Uji tidak memeriksa berkas huruf; cukup kelas dan nama variabelnya ada. */

const huruf = (opsi = {}) => ({
  className: 'huruf-palsu',
  variable: opsi.variable ? 'huruf-palsu-variabel' : '',
  style: { fontFamily: 'sans-serif' },
})

export const Lexend = huruf
export const Plus_Jakarta_Sans = huruf
// Huruf pilihan desain sertifikat (src/halaman/mahasiswa/bagian/hurufSertifikat.js).
export const Alex_Brush = huruf
export const Allura = huruf
export const Cinzel = huruf
export const Cormorant_Garamond = huruf
export const Dancing_Script = huruf
export const Great_Vibes = huruf
export const Libre_Baskerville = huruf
export const Montserrat = huruf
export const Parisienne = huruf
export const Pinyon_Script = huruf
export const Playfair_Display = huruf
