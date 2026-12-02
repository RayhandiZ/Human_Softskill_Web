'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import LogoVibe from '../../../components/kerangka/LogoVibe'
import { HURUF } from '../TentangVibe'
import { bukaTirai, mulaiPeralihan } from './peralihan'

/* --------------------------------------------------------------------------
   Pembuka Tentang VIBE. Dipasang di layout panel mahasiswa dan dosen, jadi berlaku untuk setiap tautan ke halaman itu:
   menu samping, laci HP, menu akun, dan logo VIBE di footer.

   1. Lingkaran navy melebar dari titik yang diklik sampai menutup layar, dan logo VIBE meletup dari titik yang sama ke
      tengah. Halaman khusus Tentang VIBE dibuka di balik tirai.
   2. Cincin toska memancar dari logo, kilau menyapu pitanya, lalu huruf V, I, B, E tersusun satu per satu.
   3. Tirai memudar. Bagian atas halaman itu tersusun sama persis (kelas vibe-* di index.css), jadi logo dan VIBE seolah
      tetap di tempatnya sementara bilah atas, keterangan, dan isi halaman muncul di sekelilingnya (peralihan.js).

   Klik di mana saja, Escape, Enter, atau Spasi mempercepatnya. Tidak berjalan bila sistem meminta gerak dikurangi, bila
   Hentikan animasi di menu aksesibilitas menyala, untuk klik dengan Ctrl/Shift/Cmd (tab baru), atau bila halaman itu
   sudah terbuka. Lihat README.md › Gerak.
   -------------------------------------------------------------------------- */

/** Lingkaran navy menutup layar; halaman baru diminta sesudahnya. Sama dengan animasi peralihan-buka di index.css. */
const MENUTUP_MS = 480
/** Paling cepat tirai memudar sejak diklik: letupan kata terakhir (E) selesai sekitar 1.600 ms sesudah tirai terpasang,
    dan tirai baru terpasang beberapa milidetik sesudah klik. Bila memudar lebih awal, hurufnya masih bergerak saat
    diserahkan ke halaman. */
const TAMPIL_MS = 1750
/** Lama tirai memudar; sama dengan animasi peralihan-serah di index.css. */
const MEMBUKA_MS = 420
/** Tirai tetap dibuka bila halamannya tidak kunjung tiba, misalnya saat server dev masih mengompilasi. */
const BATAS_MS = 8000

/* Hanya bila peramban jelas tidak meminta gerak dikurangi. matchMedia yang tidak lengkap (jsdom di uji smoke) menjawab
   false, jadi tautannya tetap berpindah biasa. */
const bolehBergerak = () =>
  window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches === true && !document.querySelector('.a11y-diam')

export default function PeralihanTentang({ alamat }) {
  const router = useRouter()
  const jalur = usePathname()
  // { x, y }: titik asal; keluar: tirai sedang terbuka.
  const [tirai, setTirai] = useState(null)
  const keadaan = useRef({ aktif: false, mulai: 0, diminta: false, tiba: false, cepat: false })
  const pewaktu = useRef([])

  const jadwal = (fn, ms) => pewaktu.current.push(setTimeout(fn, ms))
  const bersihkan = () => {
    pewaktu.current.forEach(clearTimeout)
    pewaktu.current = []
  }

  const minta = () => {
    if (keadaan.current.diminta) return
    keadaan.current.diminta = true
    router.push(alamat)
  }

  const buka = () => {
    const k = keadaan.current
    if (!k.aktif || k.membuka) return
    k.membuka = true
    setTirai((t) => (t ? { ...t, keluar: true } : t))
    bukaTirai()
    jadwal(() => {
      keadaan.current = { aktif: false }
      setTirai(null)
      bersihkan()
    }, MEMBUKA_MS)
  }

  const periksa = () => {
    const k = keadaan.current
    if (k.aktif && k.tiba && (k.cepat || performance.now() - k.mulai >= TAMPIL_MS)) buka()
  }

  const percepat = () => {
    const k = keadaan.current
    if (!k.aktif) return
    k.cepat = true
    minta()
    periksa()
  }

  useEffect(() => {
    const tangkap = (e) => {
      if (keadaan.current.aktif || e.defaultPrevented || e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null
      if (!a || a.getAttribute('href') !== alamat || (a.target && a.target !== '_self')) return
      if (window.location.pathname === alamat || !bolehBergerak()) return

      // Dicegah di fase tangkap, sebelum Link milik Next berpindah sendiri. Penangan klik lain (menutup laci atau menu
      // akun) tetap berjalan.
      e.preventDefault()
      const r = a.getBoundingClientRect()
      // Klik dari papan ketik tidak punya koordinat: mulai dari tengah tautannya.
      const x = e.detail ? e.clientX : r.left + r.width / 2
      const y = e.detail ? e.clientY : r.top + r.height / 2
      keadaan.current = { aktif: true, mulai: performance.now(), diminta: false, tiba: false, cepat: false }
      mulaiPeralihan(window.location.pathname)
      setTirai({ x, y, dx: x - window.innerWidth / 2, dy: y - window.innerHeight * 0.42, keluar: false })
      router.prefetch?.(alamat)
      jadwal(minta, MENUTUP_MS)
      jadwal(periksa, TAMPIL_MS)
      jadwal(() => {
        keadaan.current.tiba = true
        buka()
      }, BATAS_MS)
    }
    document.addEventListener('click', tangkap, true)
    return () => document.removeEventListener('click', tangkap, true)
  }, [alamat])

  // Halaman tiba di balik tirai.
  useEffect(() => {
    if (!keadaan.current.aktif || jalur !== alamat) return
    keadaan.current.tiba = true
    periksa()
  }, [jalur, alamat])

  // Papan ketik mempercepat, seperti klik.
  useEffect(() => {
    if (!tirai) return undefined
    const tombol = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        percepat()
      }
    }
    document.addEventListener('keydown', tombol)
    return () => document.removeEventListener('keydown', tombol)
  }, [Boolean(tirai)])

  // Layout dilepas di tengah pembuka (keluar dari panel): halaman lain jangan menunggu selamanya.
  useEffect(
    () => () => {
      bersihkan()
      if (keadaan.current.aktif) bukaTirai()
    },
    [],
  )

  if (!tirai) return null
  return (
    <div
      className={'peralihan-tentang print:hidden' + (tirai.keluar ? ' peralihan-keluar' : '')}
      style={{ '--x': tirai.x + 'px', '--y': tirai.y + 'px', '--dx': tirai.dx + 'px', '--dy': tirai.dy + 'px' }}
      onClick={percepat}
      aria-hidden="true"
    >
      <div className="peralihan-latar" />
      {/* Susunan yang sama dengan bagian atas TentangVibe.jsx: tirai memudar tepat di atasnya. */}
      <div className="vibe-panggung">
        <div className="vibe-logo">
          <span className="vibe-cincin" />
          <span className="vibe-cincin vibe-cincin-2" />
          <span className="relative block">
            <LogoVibe hiasan className="block h-auto w-full" />
            <span className="kilau-logo" />
          </span>
        </div>
        <div className="vibe-bawah">
          <div className="vibe-kata">
            {HURUF.map((h, i) => (
              <span key={h.huruf} className="vibe-huruf" style={{ '--i': i }}>
                <span className="teks-vibe text-[var(--accent)]">{h.huruf}</span>
                <span className="vibe-arti">{h.kata}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
