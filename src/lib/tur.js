import { useCallback, useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

/* Tur pengenalan panel mahasiswa dan panel dosen (TurMahasiswa.jsx, TurDosen.jsx; mesinnya kerangka/TurSorot.jsx).
   Akun yang sudah menyelesaikan atau melewati turnya diingat di peramban ini (kunci sk5c.tur) supaya tur hanya muncul
   sendiri sekali per akun. Bila peramban menolak menyimpan, daftarnya diingat selama halaman terbuka. Lihat README.md ›
   Tur panel mahasiswa. */

const KUNCI = 'sk5c.tur'
/* Satu komputer bisa dipakai banyak orang; yang terlama dibuang supaya daftarnya tidak terus menggemuk. */
const BATAS = 50

/* Jeda sesudah Beranda tampil, supaya pengguna sempat melihat halamannya sebelum lapisan tur menutupinya. */
const JEDA_PERTAMA = 800
/* Diulang dari halaman lain: Beranda dibuka dulu, lalu tur menunggu halamannya selesai masuk. */
const JEDA_ULANG = 350
const JEDA_COBA_LAGI = 1000

/* Hanya dipakai saat penyimpanan peramban ditolak. */
const ingatan = new Set()

/* Melempar galat bila penyimpanan peramban diblokir; isi yang rusak dianggap kosong. */
function daftar() {
  const mentah = localStorage.getItem(KUNCI)
  try {
    const isi = JSON.parse(mentah ?? '[]')
    return Array.isArray(isi) ? isi.filter((k) => typeof k === 'string') : []
  } catch {
    return []
  }
}

/** `akun`: kunci dari kunciSesi() di src/lib/profil.js, misalnya 'nim:00000012345' atau 'nip:0312078801'. */
export function sudahTur(akun) {
  if (!akun) return false
  try {
    return daftar().includes(akun)
  } catch {
    return ingatan.has(akun)
  }
}

export function tandaiTur(akun) {
  if (!akun) return
  try {
    localStorage.setItem(KUNCI, JSON.stringify([...daftar().filter((k) => k !== akun), akun].slice(-BATAS)))
  } catch {
    ingatan.add(akun)
  }
}

/* Halaman benar-benar tergambar di tab yang terlihat, dan tidak ada laci atau penampil foto yang sedang terbuka. */
function halamanSiap() {
  return (
    document.visibilityState === 'visible' &&
    Boolean(document.querySelector('main')?.getClientRects().length) &&
    !document.querySelector('[aria-modal="true"]')
  )
}

/**
 * Kapan tur panel terbuka. `akun`: kunciSesi() pemilik sesi; `beranda`: jalur Beranda panelnya, satu-satunya halaman
 * tempat tur berjalan. Muncul sendiri sekali per akun saat Beranda terbuka. `mulai` (tombol bantuan, menu akun) membuka
 * Beranda dulu bila perlu; `selesai` menandai akunnya. Hasilnya { buka, mulai, selesai }.
 */
export function useTurPanel(akun, beranda) {
  const jalur = usePathname()
  const router = useRouter()
  const [buka, setBuka] = useState(false)
  const [minta, setMinta] = useState(false)

  useEffect(() => {
    if (buka || jalur !== beranda || !akun || (!minta && sudahTur(akun))) return undefined
    let pewaktu = 0
    const coba = () => {
      if (!halamanSiap()) {
        pewaktu = setTimeout(coba, JEDA_COBA_LAGI)
        return
      }
      setMinta(false)
      setBuka(true)
    }
    pewaktu = setTimeout(coba, minta ? JEDA_ULANG : JEDA_PERTAMA)
    return () => clearTimeout(pewaktu)
  }, [buka, jalur, akun, minta, beranda])

  // Pindah halaman di tengah tur (misalnya tombol kembali peramban): tur ditutup tanpa ditandai, jadi muncul lagi nanti.
  useEffect(() => {
    if (buka && jalur !== beranda) setBuka(false)
  }, [buka, jalur, beranda])

  const mulai = useCallback(() => {
    if (jalur === beranda) {
      setBuka(true)
      return
    }
    setMinta(true)
    router.push(beranda)
  }, [jalur, router, beranda])

  const selesai = useCallback(() => {
    tandaiTur(akun)
    setBuka(false)
  }, [akun])

  return { buka, mulai, selesai }
}
