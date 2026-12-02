import { useSyncExternalStore } from 'react'

/* Menu samping layar lebar (mulai 1024px) yang bisa disembunyikan; lihat README.md › Panel kerja.

   Tombol garis tiga di sebelah logo menu samping menyembunyikannya, dan tombol garis tiga di kiri bilah atas
   menampilkannya lagi (KerangkaKerja.jsx). Pilihannya disimpan di peramban ini, seperti tema dan bahasa, dan berlaku di
   keempat panel.

   `bergeser` menyala selama menu bergeser keluar atau masuk. Hanya selama itu index.css memasang transisinya, jadi
   mengubah ukuran jendela melewati 1024px atau kembali dari halaman Tentang VIBE tidak ikut menggeser isi halaman. */

const KUNCI = 'sk5c.menuSamping'
/** Sedikit lebih lama dari transisinya (300ms di index.css), supaya kelasnya tidak dicabut sebelum geseran selesai. */
const LAMA_GESER = 400

const BAWAAN = { sembunyi: false, bergeser: false }
const pendengar = new Set()
let keadaan = null
let pewaktu = 0

function ambil() {
  if (keadaan === null) {
    let sembunyi = false
    try {
      sembunyi = localStorage.getItem(KUNCI) === 'sembunyi'
    } catch {
      // Penyimpanan peramban diblokir: menu tetap tampil.
    }
    keadaan = sembunyi ? { sembunyi: true, bergeser: false } : BAWAAN
  }
  return keadaan
}

function ubah(baru) {
  keadaan = { ...ambil(), ...baru }
  pendengar.forEach((fn) => fn())
}

function langganan(fn) {
  pendengar.add(fn)
  return () => pendengar.delete(fn)
}

/**
 * Menyembunyikan (true) atau menampilkan (false) menu samping. `fokusKe`: id tombol yang tetap terlihat sesudahnya.
 * Fokus dipindah ke sana karena tombol yang baru ditekan ikut tersembunyi, dan fokus yang tertinggal di elemen tersembunyi
 * jatuh ke awal halaman.
 */
export function aturMenuSamping(sembunyi, fokusKe) {
  if (ambil().sembunyi === sembunyi) return
  try {
    if (sembunyi) localStorage.setItem(KUNCI, 'sembunyi')
    else localStorage.removeItem(KUNCI)
  } catch {
    // Tidak tersimpan: pilihannya berlaku sampai halaman dimuat ulang.
  }
  clearTimeout(pewaktu)
  ubah({ sembunyi, bergeser: true })
  pewaktu = setTimeout(() => ubah({ bergeser: false }), LAMA_GESER)
  // Sesudah React memasang kelas barunya; tombol tujuan langsung terlihat (index.css tidak menunda visibility-nya).
  if (fokusKe) setTimeout(() => document.getElementById(fokusKe)?.focus(), 0)
}

/** { sembunyi, bergeser } */
export const useMenuSamping = () => useSyncExternalStore(langganan, ambil, () => BAWAAN)
