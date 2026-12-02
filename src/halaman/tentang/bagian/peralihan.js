/* Status pembuka Tentang VIBE, dibagi antara tirainya (PeralihanTentang.jsx, di layout panel) dan halamannya
   (TentangVibe.jsx). Selama tirai menutup layar, animasi masuk halaman ditahan, lalu dimulai tepat saat tirai mulai
   memudar, supaya tidak habis diputar di balik tirai. Lihat README.md › Gerak. */

let berjalan = false
let asal = null
const penunggu = new Set()

export const peralihanBerjalan = () => berjalan

/** Halaman panel tempat pembuka diklik; tujuan tombol Kembali di halaman Tentang VIBE. Null bila dibuka langsung. */
export const asalPeralihan = () => asal

export function mulaiPeralihan(dari = null) {
  berjalan = true
  asal = dari
}

/** Tirai mulai memudar: halaman yang menunggu boleh memulai animasi masuknya. */
export function bukaTirai() {
  berjalan = false
  for (const fn of [...penunggu]) fn()
  penunggu.clear()
}

/** `fn` dipanggil saat tirai mulai memudar, atau langsung bila tidak ada pembuka yang berjalan. Mengembalikan pembatal. */
export function saatTiraiTerbuka(fn) {
  if (!berjalan) {
    fn()
    return () => {}
  }
  penunggu.add(fn)
  return () => penunggu.delete(fn)
}
