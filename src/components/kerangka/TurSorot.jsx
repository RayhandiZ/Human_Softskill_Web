'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { IconArrowLeft, IconArrowRight, IconX } from '../Icons'
import LogoVibe from './LogoVibe'
import { useAksesibilitas } from '../../lib/aksesibilitas'
import { useTeks } from '../../lib/bahasa'

/* Tur sorot: lapisan redup di atas seluruh panel dengan satu lubang yang menyorot bagian yang sedang dijelaskan, dan kartu
   keterangan di sisi yang lapang. Lubangnya meluncur dari bagian ke bagian; bagian yang di luar layar digulir masuk lebih
   dulu. Dipakai panel mahasiswa (mahasiswa/bagian/TurMahasiswa.jsx) dan panel dosen (dosen/bagian/TurDosen.jsx); lihat
   README.md › Tur panel mahasiswa.

   `langkah`: [{ id, sasaran, ikon, judul, isi, judulSempit, isiSempit, daftar, sisi, jarak, sudut, sambutan }], teksnya
   sudah diterjemahkan. `sasaran` adalah pemilih CSS; yang disorot elemen pertama yang terlihat. Langkah tanpa sasaran
   tampil di tengah layar (sambutan). Langkah yang bagiannya tidak terlihat di layar ini, misalnya menu samping di HP,
   dilewati. `judulSempit`, `isiSempit`: pengganti di layar di bawah 640px. `daftar`: [{ ikon, judul, isi }] di bawah
   keterangan. `sisi`: sisi kartu yang dicoba lebih dulu. `onTutup('selesai' | 'lewati')` dipanggil sesudah lapisan
   memudar.

   Gerak (luncur lubang, denyut, munculnya kartu, gulir halus) mati saat sistem meminta gerak dikurangi dan saat
   Hentikan animasi menyala; tur tetap berjalan, hanya berpindah seketika. */

const LAMA_LUNCUR = 480
const LAMA_TUTUP = 220
/* Jarak tepi lubang ke kartu; panah kartu duduk di celah ini. */
const JARAK_KARTU = 16
const TEPI = 12
const SEMPIT = 640
const URUTAN_SISI = ['kanan', 'bawah', 'atas', 'kiri']

const kurangiGerak = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

/* ------------------------------ ukur dan cari ------------------------------ */

function terlihat(el) {
  if (!el?.isConnected || !el.getClientRects().length || el.closest('[inert]')) return false
  if (getComputedStyle(el).visibility !== 'visible') return false
  const r = el.getBoundingClientRect()
  return r.width >= 2 && r.height >= 2 && r.right > 0 && r.left < window.innerWidth
}

const cariSasaran = (pemilih) => [...document.querySelectorAll(pemilih)].find(terlihat) ?? null

const tengahLayar = () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2, w: 0, h: 0, r: 0 })

/* Sudut lubang: sudut elemennya ditambah jaraknya, kecuali langkahnya menentukan sendiri. */
function sudutDari(el, l) {
  if (l.sudut != null) return l.sudut
  return (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) + (l.jarak ?? 6)
}

function kotakSasaran(el, l, sudut) {
  if (!el.isConnected || !el.getClientRects().length) return tengahLayar()
  const r = el.getBoundingClientRect()
  const jarak = l.jarak ?? 6
  const w = r.width + jarak * 2
  const h = r.height + jarak * 2
  return { x: r.left - jarak, y: r.top - jarak, w, h, r: Math.min(sudut, w / 2, h / 2) }
}

/* Unsur yang menempel (menu samping, bilah atas, tombol bantuan) tidak perlu digulir. */
function ikutGulir(el) {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    const posisi = getComputedStyle(n).position
    if (posisi === 'fixed' || posisi === 'sticky') return false
  }
  return true
}

const lengkung = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2)
const campur = (a, b, p) => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
  w: a.w + (b.w - a.w) * p,
  h: a.h + (b.h - a.h) * p,
  r: a.r + (b.r - a.r) * p,
})
const sama = (a, b) =>
  Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5

/* Tengah bagian lubang yang ada di layar. Bagian yang lebih tinggi dari layar (Aspek penilaian dengan tulisan diperbesar)
   tengahnya bisa jauh di bawah layar; kartu dan panahnya mengacu ke yang terlihat. */
const tengahTerlihat = (kotak) => ({
  x: (Math.max(kotak.x, 0) + Math.min(kotak.x + kotak.w, window.innerWidth)) / 2,
  y: (Math.max(kotak.y, 0) + Math.min(kotak.y + kotak.h, window.innerHeight)) / 2,
})

/* ------------------------------- letak kartu ------------------------------- */

/* Kartu yang dipendekkan masih memuat kepala kartu, beberapa baris keterangan, dan tombolnya yang menempel di dasar. */
const TINGGI_MIN = 200

const muatSamping = (kotak, kartu, lebar) =>
  lebar - (kotak.x + kotak.w) - TEPI >= kartu.w + JARAK_KARTU || kotak.x - TEPI >= kartu.w + JARAK_KARTU

/* Ukuran kartu seandainya isinya tidak dipendekkan, setinggi-tingginya layar dikurangi tepinya. */
function ukuranKartu(kartu, isi) {
  const tepiIsi = isi ? isi.offsetHeight - isi.clientHeight : 0
  const tinggiIsi = isi ? isi.scrollHeight + tepiIsi : kartu.offsetHeight
  return { w: kartu.offsetWidth, h: Math.min(tinggiIsi, window.innerHeight - TEPI * 2) }
}

/**
 * Letak kartu di sisi lubang yang cukup lapang. Di layar sempit kartunya selebar layar, jadi hanya di atas atau di bawah.
 * Di layar yang pendek (HP kecil, HP mendatar, peramban yang diperbesar) kartu dipendekkan di atas atau di bawah
 * bagiannya, di sisi yang lebih lapang, dan isinya digulir (`tinggi`). Bila itu pun tidak muat, kartu menutup sebagian
 * bagiannya tanpa panah: di dasar layar bila bagian itu mulai di separuh atas (rencanaGulir sudah merapatkannya ke atas),
 * di puncak layar bila mulai di separuh bawah. Dengan begitu kepala bagiannya, yaitu judul dan tabnya, tetap terlihat.
 */
function letakKartu(kotak, kartu, urutanSisi) {
  const lebar = window.innerWidth
  const tinggi = window.innerHeight
  const ruang = {
    kanan: lebar - (kotak.x + kotak.w) - TEPI,
    kiri: kotak.x - TEPI,
    bawah: tinggi - (kotak.y + kotak.h) - TEPI,
    atas: kotak.y - TEPI,
  }
  const batasX = (x) => Math.max(TEPI, Math.min(x, lebar - kartu.w - TEPI))
  const batasY = (y) => Math.max(TEPI, Math.min(y, tinggi - kartu.h - TEPI))
  const { x: cx, y: cy } = tengahTerlihat(kotak)
  const sisiDicoba = lebar < SEMPIT ? ['bawah', 'atas'] : urutanSisi

  for (const sisi of sisiDicoba) {
    const datar = sisi === 'kanan' || sisi === 'kiri'
    if (ruang[sisi] < (datar ? kartu.w : kartu.h) + JARAK_KARTU) continue
    if (sisi === 'kanan') return { sisi, x: kotak.x + kotak.w + JARAK_KARTU, y: batasY(cy - kartu.h / 2) }
    if (sisi === 'kiri') return { sisi, x: kotak.x - JARAK_KARTU - kartu.w, y: batasY(cy - kartu.h / 2) }
    if (sisi === 'bawah') return { sisi, x: batasX(cx - kartu.w / 2), y: kotak.y + kotak.h + JARAK_KARTU }
    return { sisi, x: batasX(cx - kartu.w / 2), y: kotak.y - JARAK_KARTU - kartu.h }
  }
  const tegak = ruang.bawah >= ruang.atas ? 'bawah' : 'atas'
  const pendek = ruang[tegak] - JARAK_KARTU
  if (pendek >= TINGGI_MIN) {
    const y = tegak === 'bawah' ? kotak.y + kotak.h + JARAK_KARTU : TEPI
    return { sisi: tegak, x: batasX(cx - kartu.w / 2), y, tinggi: pendek }
  }
  return { sisi: null, x: batasX(cx - kartu.w / 2), y: kotak.y < tinggi / 2 ? batasY(tinggi) : TEPI }
}

/**
 * Posisi gulir yang membawa bagiannya ke layar, atau null bila tidak perlu digulir. Bila kartunya tidak muat di samping,
 * ruang untuk kartu di bawah bagiannya ikut dihitung. Bagian yang terlalu tinggi untuk itu, atau lebih tinggi dari
 * layar, dirapatkan ke atas; kartunya lalu menutup ujung bawahnya (letakKartu).
 */
function rencanaGulir(kotak, kartu) {
  const atas = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || TEPI
  const bawah = window.innerHeight - TEPI
  const ruang = bawah - atas
  const samping = window.innerWidth >= SEMPIT && muatSamping(kotak, kartu, window.innerWidth)
  const maks = document.documentElement.scrollHeight - window.innerHeight
  const ke = (geser) => Math.max(0, Math.min(window.scrollY + geser, maks))
  const mulai = kotak.y
  let akhir = kotak.y + kotak.h
  if (!samping) {
    if (kotak.h + JARAK_KARTU + kartu.h > ruang) return Math.abs(mulai - atas) < 2 ? null : ke(mulai - atas)
    akhir += JARAK_KARTU + kartu.h
  }
  if (mulai >= atas && akhir <= bawah) return null
  const blok = akhir - mulai
  return ke(blok <= ruang ? mulai - atas - (ruang - blok) / 2 : mulai - atas)
}

/* ---------------------------------- tur ----------------------------------- */

export default function TurSorot({ buka, langkah, onTutup }) {
  const t = useTeks()
  const { setelan } = useAksesibilitas()
  const idJudul = useId()
  const idIsi = useId()

  const lubangRef = useRef(null)
  const kartuRef = useRef(null)
  const isiRef = useRef(null)
  const panahRef = useRef(null)
  const utamaRef = useRef(null)

  const [urutan, setUrutan] = useState([])
  const [aktif, setAktif] = useState({ ke: 0, kali: 0 })
  const [siap, setSiap] = useState(-1)
  const [keluar, setKeluar] = useState(false)
  const [sempit, setSempit] = useState(false)
  const [pengumuman, setPengumuman] = useState('')

  /* Keadaan gerak yang dibaca setiap bingkai; sengaja di luar state supaya luncuran tidak merender ulang. */
  const gerak = useRef({})
  const terbaru = useRef({})
  terbaru.current = { langkah, urutan, aktif, onTutup, diam: setelan.diam }
  const diam = () => terbaru.current.diam || kurangiGerak()

  const hitungUrutan = () =>
    terbaru.current.langkah.flatMap((l, i) => (l.sasaran == null || cariSasaran(l.sasaran) ? [i] : []))

  /* ------------------------------- buka tutup ------------------------------- */

  useLayoutEffect(() => {
    if (!buka) return undefined
    const g = gerak.current
    g.asalFokus = document.activeElement
    g.asalGulir = window.scrollY
    g.menutup = false
    g.kotak = null
    g.tampil = null
    g.p = 1
    setKeluar(false)
    setSempit(window.innerWidth < SEMPIT)
    setUrutan(hitungUrutan())
    setAktif((a) => ({ ke: 0, kali: a.kali + 1 }))
    return () => {
      const asal = g.asalFokus
      if (asal && asal !== document.body && asal.isConnected) asal.focus?.({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka])

  function tutup(alasan) {
    const g = gerak.current
    if (g.menutup) return
    g.menutup = true
    setKeluar(true)
    // Halaman kembali ke tempatnya sebelum tur dimulai.
    if (Math.abs(window.scrollY - g.asalGulir) > 2) {
      window.scrollTo({ top: g.asalGulir, behavior: diam() ? 'instant' : 'smooth' })
    }
    setTimeout(() => terbaru.current.onTutup?.(alasan), diam() ? 0 : LAMA_TUTUP)
  }

  function pindahKe(ke) {
    const { urutan: u, langkah: daftar } = terbaru.current
    if (gerak.current.menutup || ke < 0) return
    if (ke >= u.length) {
      tutup('selesai')
      return
    }
    setAktif((a) => ({ ke, kali: a.kali + 1 }))
    const l = daftar[u[ke]]
    const hitungan = u.filter((i) => !daftar[i].sambutan)
    const nomor = hitungan.indexOf(u[ke]) + 1
    const lebarSempit = window.innerWidth < SEMPIT
    const judul = (lebarSempit && l.judulSempit) || l.judul
    const isi = (lebarSempit && l.isiSempit) || l.isi
    setPengumuman(
      (nomor ? t('Langkah {n} dari {total}', { n: nomor, total: hitungan.length }) + ': ' : '') + judul + '. ' + isi,
    )
  }

  const kendali = useRef({})
  kendali.current = {
    lanjut: () => pindahKe(terbaru.current.aktif.ke + 1),
    kembali: () => pindahKe(terbaru.current.aktif.ke - 1),
    tutup,
  }

  /* ---------------------------- pindah langkah ---------------------------- */

  useLayoutEffect(() => {
    if (!buka || !urutan.length) return
    const g = gerak.current
    const l = langkah[urutan[Math.min(aktif.ke, urutan.length - 1)]]
    const el = l.sasaran ? cariSasaran(l.sasaran) : null
    const sudut = el ? sudutDari(el, l) : 0
    const kotakBaru = el ? () => kotakSasaran(el, l, sudut) : tengahLayar

    // Luncuran mulai dari bagian sebelumnya yang ikut bergerak bersama halaman, atau dari posisi lubang saat ini bila
    // luncuran sebelumnya belum selesai.
    const lama = g.kotak
    const potret = g.tampil ?? tengahLayar()
    g.dari = g.p >= 1 && lama ? lama : () => potret
    g.kotak = kotakBaru
    g.kali = aktif.kali
    g.sambutan = !el
    g.urutanSisi = l.sisi ? [l.sisi, ...URUTAN_SISI.filter((s) => s !== l.sisi)] : URUTAN_SISI
    g.mulai = performance.now()
    g.p = 0
    g.stabil = 0
    g.akhirLalu = null
    g.siap = false
    if (lubangRef.current) lubangRef.current.dataset.tenang = 'tidak'

    const kartu = kartuRef.current
    if (el && kartu && ikutGulir(el)) {
      const tujuan = rencanaGulir(kotakBaru(), ukuranKartu(kartu, isiRef.current))
      if (tujuan != null) window.scrollTo({ top: tujuan, behavior: diam() ? 'instant' : 'smooth' })
    }
    if (!kartu?.contains(document.activeElement)) utamaRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka, aktif.kali])

  /* ------------------------- gerak tiap bingkai ------------------------- */

  useEffect(() => {
    if (!buka) return undefined
    const g = gerak.current
    let bingkai = 0
    const tulis = (el, kunci, nilai) => {
      if (el.style[kunci] !== nilai) el.style[kunci] = nilai
    }

    const jalan = (waktu) => {
      bingkai = requestAnimationFrame(jalan)
      const lubang = lubangRef.current
      const kartu = kartuRef.current
      if (!g.kotak || !lubang || !kartu) return

      // Baca dulu semuanya, baru tulis, supaya tata letak tidak dihitung ulang di tengah bingkai.
      const akhir = g.kotak()
      const isi = isiRef.current
      const ukuran = ukuranKartu(kartu, isi)
      const p = diam() ? 1 : Math.min(1, Math.max(0, (waktu - g.mulai) / LAMA_LUNCUR))
      const kotak = p < 1 ? campur(g.dari(), akhir, lengkung(p)) : akhir
      g.p = p
      g.tampil = kotak

      tulis(lubang, 'transform', `translate(${kotak.x}px, ${kotak.y}px)`)
      tulis(lubang, 'width', kotak.w + 'px')
      tulis(lubang, 'height', kotak.h + 'px')
      tulis(lubang, 'borderRadius', kotak.r + 'px')
      const titik = kotak.w < 8 || kotak.h < 8 ? 'ya' : 'tidak'
      if (lubang.dataset.titik !== titik) lubang.dataset.titik = titik

      // Kartu muncul sesudah lubang tiba dan bagiannya diam (gulir selesai), lalu mengikuti bagiannya bila halaman digulir.
      g.stabil = g.akhirLalu && sama(g.akhirLalu, akhir) ? g.stabil + 1 : 0
      g.akhirLalu = akhir
      if (!g.siap && p >= 1 && g.stabil >= 3) {
        g.siap = true
        lubang.dataset.tenang = 'ya'
        setSiap(g.kali)
      }
      if (!g.siap) return

      const letak = g.sambutan
        ? {
            sisi: null,
            x: Math.max(TEPI, (window.innerWidth - ukuran.w) / 2),
            y: Math.max(TEPI, (window.innerHeight - ukuran.h) / 2),
          }
        : letakKartu(akhir, ukuran, g.urutanSisi)
      tulis(kartu, 'left', Math.round(letak.x) + 'px')
      tulis(kartu, 'top', Math.round(letak.y) + 'px')
      // Kartu yang dipendekkan: isinya digulir, tombolnya tetap menempel di dasar kartu.
      if (isi) tulis(isi, 'maxHeight', letak.tinggi ? Math.floor(letak.tinggi) + 'px' : '')
      const sisi = letak.sisi ?? 'tengah'
      if (kartu.dataset.sisi !== sisi) kartu.dataset.sisi = sisi

      // Panah menunjuk tengah bagiannya, tidak lebih dekat dari 20px ke sudut kartu.
      const panah = panahRef.current
      if (panah && letak.sisi) {
        const tinggiKartu = letak.tinggi ? Math.floor(letak.tinggi) : ukuran.h
        const datar = letak.sisi === 'kanan' || letak.sisi === 'kiri'
        const tengah = tengahTerlihat(akhir)
        const tujuan = datar ? tengah.y - letak.y : tengah.x - letak.x
        const pos = Math.max(20, Math.min(tujuan, (datar ? tinggiKartu : ukuran.w) - 20)) - 7
        tulis(panah, 'left', (datar ? (letak.sisi === 'kanan' ? -7 : ukuran.w - 7) : pos) + 'px')
        tulis(panah, 'top', (datar ? pos : letak.sisi === 'bawah' ? -7 : tinggiKartu - 7) + 'px')
      }
    }

    bingkai = requestAnimationFrame(jalan)
    return () => cancelAnimationFrame(bingkai)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka])

  /* ----------------- layar berubah ukuran, papan ketik ----------------- */

  useEffect(() => {
    if (!buka) return undefined
    let pewaktu = 0
    const ukur = () => {
      clearTimeout(pewaktu)
      pewaktu = setTimeout(() => {
        setSempit(window.innerWidth < SEMPIT)
        // Melewati 640px atau 1024px bisa memunculkan atau menyembunyikan bagian (menu samping, tombol menu).
        const baru = hitungUrutan()
        const { urutan: lama, aktif: kini } = terbaru.current
        if (!baru.length || baru.join() === lama.join()) return
        const sekarang = lama[kini.ke]
        let ke = baru.indexOf(sekarang)
        if (ke < 0) {
          const sesudah = baru.findIndex((i) => i > sekarang)
          ke = sesudah >= 0 ? sesudah : baru.length - 1
        }
        setUrutan(baru)
        setAktif((a) => ({ ke, kali: a.kali + 1 }))
      }, 160)
    }

    const tekan = (e) => {
      if (gerak.current.menutup) return
      const k = kendali.current
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        k.tutup('lewati')
        return
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        k.lanjut()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        k.kembali()
      } else if (e.key === 'Tab') {
        // Fokus berputar di dalam kartu: bagian di belakang lapisan tidak bisa dipakai selama tur.
        const kartu = kartuRef.current
        const bisa = [...(kartu?.querySelectorAll('button:not([disabled])') ?? [])]
        if (!bisa.length) return
        const di = document.activeElement
        if (e.shiftKey && (di === bisa[0] || !kartu.contains(di))) {
          e.preventDefault()
          bisa[bisa.length - 1].focus()
        } else if (!e.shiftKey && (di === bisa[bisa.length - 1] || !kartu.contains(di))) {
          e.preventDefault()
          bisa[0].focus()
        }
      }
    }

    window.addEventListener('resize', ukur)
    document.addEventListener('keydown', tekan, true)
    return () => {
      clearTimeout(pewaktu)
      window.removeEventListener('resize', ukur)
      document.removeEventListener('keydown', tekan, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka])

  if (!buka || !urutan.length) return null

  const ke = Math.min(aktif.ke, urutan.length - 1)
  const l = langkah[urutan[ke]]
  const hitungan = urutan.filter((i) => !langkah[i].sambutan)
  const nomor = hitungan.indexOf(urutan[ke]) + 1
  const terakhir = ke === urutan.length - 1
  const judul = (sempit && l.judulSempit) || l.judul
  const isi = (sempit && l.isiSempit) || l.isi
  const Ikon = l.ikon

  /* Klik di luar kartu tidak menutup tur (supaya tidak tertutup tanpa sengaja); kartunya berdenyut sedikit sebagai tanda. */
  const colek = (e) => {
    const kartu = kartuRef.current
    if (!kartu || kartu.contains(e.target) || siap !== aktif.kali || diam()) return
    kartu.animate?.({ scale: [1, 1.03, 1] }, { duration: 320, easing: 'cubic-bezier(.22,.68,.35,1)' })
  }

  const tombolTutup = (kelas) => (
    <button
      type="button"
      onClick={() => tutup('lewati')}
      aria-label={t('Tutup tur')}
      title={t('Tutup tur')}
      className={
        'grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-2 transition hover:bg-surface-2 hover:text-ink ' + kelas
      }
    >
      <IconX size={18} />
    </button>
  )

  return (
    <div
      className="tur-sorot fixed inset-0 z-[60] print:hidden"
      data-keluar={keluar ? '' : undefined}
      data-sambutan={l.sambutan ? '' : undefined}
      onPointerDown={colek}
    >
      <div ref={lubangRef} className="tur-lubang" aria-hidden="true" />

      <div
        ref={kartuRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        aria-describedby={idIsi}
        data-tampil={siap === aktif.kali ? 'ya' : 'tidak'}
        className={
          'tur-kartu ' + (l.sambutan ? 'w-[min(420px,calc(100vw-24px))]' : 'w-[min(344px,calc(100vw-24px))]')
        }
      >
        <span ref={panahRef} className="tur-panah" aria-hidden="true" />
        {/* Tombol di dasar kartu menempel (sticky): pada kartu yang dipendekkan atau layar yang pendek, hanya keterangannya
            yang tergulir. Jarak bawah kartu ada di dalam kaki itu, supaya keterangan yang tergulir tidak mengintip di
            bawah tombol. */}
        <div
          ref={isiRef}
          className="tur-kartu-isi max-h-[calc(100dvh-24px)] overflow-y-auto rounded-3xl border border-line bg-surface shadow-pop"
        >
          {l.sambutan ? (
            <div className="relative px-6 pt-7 text-center sm:px-8">
              {tombolTutup('absolute right-3 top-3')}
              <span className="tur-logo mx-auto grid h-16 w-16 place-items-center rounded-[22px] bg-brand-deep dark:ring-1 dark:ring-white/15">
                <LogoVibe hiasan className="h-auto w-10" />
              </span>
              <h2 id={idJudul} className="mt-4 text-[21px] font-extrabold leading-tight tracking-tight text-ink">
                {judul}
              </h2>
              <p id={idIsi} className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
                {isi}
              </p>
              <div className="sticky bottom-0 mt-3 flex flex-col-reverse gap-2 bg-surface pb-6 pt-3 sm:flex-row sm:justify-center">
                <button type="button" onClick={() => tutup('lewati')} className="btn-ghost rounded-2xl px-5 py-3">
                  {t('Lewati tur')}
                </button>
                <button
                  ref={utamaRef}
                  type="button"
                  onClick={() => kendali.current.lanjut()}
                  className="btn-primary rounded-2xl px-5 py-3"
                >
                  {t('Mulai tur')}
                  <IconArrowRight size={17} />
                </button>
              </div>
            </div>
          ) : (
            <div className="px-5 pt-4">
              <div className="flex items-center gap-3">
                {Ikon ? (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-ink">
                    <Ikon size={20} />
                  </span>
                ) : null}
                <p className="min-w-0 flex-1 text-[12.5px] font-bold text-ink-2">
                  {nomor ? t('Langkah {n} dari {total}', { n: nomor, total: hitungan.length }) : null}
                </p>
                {tombolTutup('-mr-1.5')}
              </div>
              <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--grid)]">
                <div className="tur-kemajuan isi-toska h-full rounded-full" style={{ width: (nomor / hitungan.length) * 100 + '%' }} />
              </div>

              <h2 id={idJudul} className="mt-3.5 text-[17px] font-extrabold leading-snug text-ink">
                {judul}
              </h2>
              <p id={idIsi} className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                {isi}
              </p>
              {l.daftar?.length ? (
                <ul className="mt-3 space-y-1.5">
                  {l.daftar.map(({ ikon: IkonButir, judul: nama, isi: arti }) => (
                    <li key={nama} className="flex items-center gap-2.5 rounded-xl bg-surface-2 px-3 py-2">
                      {IkonButir ? <IkonButir size={17} className="shrink-0 text-brand-ink" /> : null}
                      <span className="min-w-0 text-[13.5px] leading-snug">
                        <span className="font-bold text-ink">{nama}</span>
                        {arti ? <span className="text-ink-2"> · {arti}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="sticky bottom-0 mt-2 flex items-center gap-2 bg-surface pb-5 pt-3">
                {nomor > 1 ? (
                  <button type="button" onClick={() => kendali.current.kembali()} className="btn-ghost rounded-2xl px-3.5 py-2.5">
                    <IconArrowLeft size={16} />
                    {t('Kembali')}
                  </button>
                ) : null}
                <button
                  ref={utamaRef}
                  type="button"
                  onClick={() => kendali.current.lanjut()}
                  className="btn-primary ml-auto rounded-2xl px-4 py-2.5"
                >
                  {terakhir ? t('Mulai menjelajah') : t('Lanjut')}
                  {terakhir ? null : <IconArrowRight size={16} />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {pengumuman}
      </p>
    </div>
  )
}
