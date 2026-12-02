import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Footer from '../../components/kerangka/Footer'
import LogoVibe from '../../components/kerangka/LogoVibe'
import MenuAksesibilitas from '../../components/kerangka/MenuAksesibilitas'
import TombolBahasa from '../../components/kerangka/TombolBahasa'
import TombolTema from '../../components/kerangka/TombolTema'
import { IconArrowLeft, IconChevronDown } from '../../components/Icons'
import { useAksesibilitas } from '../../lib/aksesibilitas'
import { useBahasa } from '../../lib/bahasa'
import { useJudulTab } from '../../lib/judulTab'
import { asalPeralihan, peralihanBerjalan, saatTiraiTerbuka } from './bagian/peralihan'

/* Halaman khusus Tentang VIBE (/mahasiswa/tentang dan /dosen/tentang), tanpa menu samping, bilah atas, dan footer panel:
   layout panel menampilkannya polos. Dibuka lewat pembuka (bagian/PeralihanTentang.jsx), yang memudar tepat di atas bagian
   atas halaman ini. Lihat README.md › Gerak. */

// Dipakai juga pembukanya (bagian/PeralihanTentang.jsx) untuk huruf dan kata VIBE.
export const HURUF = [
  { huruf: 'V', kata: 'Values', arti: 'Nilai-nilai', 
    makna: { 
      id: 'Nilai-nilai yang menjadi dasar dalam bertindak dan berperilaku.', 
      en: 'Values that serve as the foundation for action and behavior.' } },
  { huruf: 'I', kata: 'Intelligence', arti: 'Kecerdasan', 
    makna: { 
      id: 'Kemampuan untuk belajar, berpikir kritis, dan menyelesaikan masalah.', 
      en: 'The ability to learn, think critically, and solve problems.' } },
  { huruf: 'B', kata: 'Behavior', arti: 'Perilaku', 
    makna: { 
      id: 'Tindakan dan sikap yang ditunjukkan dalam situasi tertentu.', 
      en: 'Actions and attitudes displayed in specific situations.' } },
  { huruf: 'E', kata: 'Excellence', arti: 'Keunggulan', 
    makna: { 
      id: 'Pencapaian tingkat tinggi dalam segala aspek kehidupan.', 
      en: 'Achievement of a high level in all aspects of life.' } },
]

// titik: letak nomor bagian itu pada gambar logo, dalam persen dari kiri dan dari atas gambar.
const MAKNA_LOGO = [
  {
    bagian: { id: 'Huruf V dan B', en: 'The letters V and B' },
    titik: [55, 47],
    makna: {
      id: 'Desain ini menggabungkan keempat huruf VIBE menjadi dua. Keempatnya dipasangkan menjadi VI dan BE, lalu tiap pasangan diwakili huruf pertamanya: V untuk Values dan Intelligence, B untuk Behavior dan Excellence. Kalau diperhatikan, garis kanan huruf V terus naik dan melengkung menjadi huruf B, sehingga keduanya tersambung dalam satu tarikan pita. Sambungan ini menggambarkan nilai dan kecerdasan yang terwujud dalam perilaku hingga berbuah keunggulan.',
      en: 'This Design combines the four letters of VIBE into two. They are paired as VI and BE, and each pair is represented by its first letter: V for Values and Intelligence, B for Behavior and Excellence. Look closely and you will see the right stroke of the V keep rising and curl into the B, so both letters are joined in one sweep of the ribbon. The link stands for values and intelligence that show in behavior and grow into excellence.',
    },
  },
  { 
    bagian: { id: 'Bentuk pita', en: 'The ribbon' },
    titik: [30, 86],
    makna: {
      id: 'Seperti pita yang lentur, softskill perlu terus menyesuaikan diri tanpa melepas nilai yang dipegang.', 
      en: 'Like a flexible ribbon, soft skills keep adapting without letting go of the values behind them.' } },
  { 
    bagian: { id: 'Gradasi toska', en: 'The teal gradient' },
    titik: [80, 12],
    makna: {
      id: 'Gradasi warna toska dalam desain ini melambangkan keseimbangan antara emosi dan rasionalitas.', 
      en: 'The teal gradient in the design represents the balance between emotions and rationality.' } },
]

const BERKAS_INI = 'src/halaman/tentang/TentangVibe.jsx'
const pilih = (isi, bahasa) => ((bahasa === 'en' && isi.en?.trim()) || isi.id || '').trim()
const PENGEMBANGAN = process.env.NODE_ENV !== 'production'

/** `kelas`: gaya paragraf maknanya; kotak penanda (makna kosong, hanya saat pengembangan) beralas putih supaya terbaca juga di atas navy. */
function Makna({ isi, nama, daftar, kelas = 'makna-isi mt-2 text-[14.5px] leading-relaxed text-ink-2' }) {
  const { bahasa } = useBahasa()
  const teks = pilih(isi, bahasa)
  if (teks) return <p className={kelas}>{teks}</p>
  if (!PENGEMBANGAN) return null
  return (
    <div className="slot-makna mt-2 rounded-xl border border-dashed border-line-strong bg-surface px-3.5 py-2.5 text-[13px] leading-snug text-ink-2">
      <p className="font-bold text-ink">Makna {nama} belum diisi</p>
    </div>
  )
}

/* Gerak tambahan (cahaya dan logo yang mengikuti tetikus, letupan ulang, lompatan gulir) hanya bila sistem tidak meminta
   gerak dikurangi dan Hentikan animasi mati. */
const bolehGerak = () =>
  window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches === true && !document.querySelector('.a11y-diam')
const bertetikus = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches === true

export default function TentangVibe() {
  const { bahasa, t } = useBahasa()
  const router = useRouter()
  const jalur = usePathname() ?? ''
  const { setelan } = useAksesibilitas()
  useJudulTab(t('Tentang VIBE'))
  const butirLogo = MAKNA_LOGO.filter((b) => PENGEMBANGAN || pilih(b.makna, bahasa))
  const beranda = jalur.startsWith('/dosen') ? '/dosen' : '/mahasiswa'

  // Dari pembuka, bagian atas sudah tersusun di balik tirai ('serah'); dibuka langsung, bagian atas menyusun sendiri.
  const [cara] = useState(() => (peralihanBerjalan() ? 'serah' : 'sendiri'))
  const [hidup, setHidup] = useState(() => !peralihanBerjalan())
  useEffect(() => (hidup ? undefined : saatTiraiTerbuka(() => setHidup(true))), [hidup])

  // Bagian di bawah layar pertama muncul saat digulir sampai. Tanpa IntersectionObserver, saat gerak dikurangi, atau saat
  // Hentikan animasi menyala, semuanya langsung tampil. Penandanya atribut data-terlihat, bukan kelas: kelas butir yang
  // berubah (sorotan) ditulis ulang React, dan kelas tambahan dari luar React ikut terhapus.
  const akar = useRef(null)
  const [gerak, setGerak] = useState(false)
  useEffect(() => {
    const el = akar.current
    if (!hidup || !el || typeof IntersectionObserver === 'undefined' || !bolehGerak()) return undefined
    setGerak(true)
    const pengamat = new IntersectionObserver(
      (daftar) => {
        for (const e of daftar) {
          if (!e.isIntersecting) continue
          e.target.dataset.terlihat = ''
          pengamat.unobserve(e.target)
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    el.querySelectorAll('[data-muncul]').forEach((x) => pengamat.observe(x))
    return () => pengamat.disconnect()
  }, [hidup])

  // Bagian atas mengikuti tetikus: cahaya toska di latar dan logo yang sedikit miring ke arahnya. Ditulis langsung ke gaya
  // elemen (sekali per bingkai), bukan lewat state, supaya halaman tidak dirender ulang setiap tetikus bergerak.
  const pahlawan = useRef(null)
  const logoAtas = useRef(null)
  const cincinAtas = useRef([])
  const kilauAtas = useRef(null)
  useEffect(() => {
    const el = pahlawan.current
    if (!el || !bertetikus()) return undefined
    let bingkai = 0
    let x = 0
    let y = 0
    const terapkan = () => {
      bingkai = 0
      const r = el.getBoundingClientRect()
      el.style.setProperty('--px', ((x - r.left) / r.width) * 100 + '%')
      el.style.setProperty('--py', ((y - r.top) / r.height) * 100 + '%')
      const l = logoAtas.current?.getBoundingClientRect()
      if (!l) return
      const dx = Math.max(-1, Math.min(1, (x - (l.left + l.width / 2)) / (r.width / 2)))
      const dy = Math.max(-1, Math.min(1, (y - (l.top + l.height / 2)) / (r.height / 2)))
      el.style.setProperty('--miring-y', (dx * 14).toFixed(2) + 'deg')
      el.style.setProperty('--miring-x', (-dy * 10).toFixed(2) + 'deg')
    }
    const ikuti = (e) => {
      if (!bolehGerak()) return
      x = e.clientX
      y = e.clientY
      el.dataset.diikuti = ''
      if (!bingkai) bingkai = requestAnimationFrame(terapkan)
    }
    const lepas = () => {
      delete el.dataset.diikuti
      el.style.setProperty('--miring-x', '0deg')
      el.style.setProperty('--miring-y', '0deg')
    }
    el.addEventListener('pointermove', ikuti)
    el.addEventListener('pointerleave', lepas)
    return () => {
      el.removeEventListener('pointermove', ikuti)
      el.removeEventListener('pointerleave', lepas)
      cancelAnimationFrame(bingkai)
    }
  }, [])

  // Logo di bagian atas diklik: meletup lagi, dengan cincin dan kilaunya.
  const letupkan = () => {
    if (!bolehGerak() || !logoAtas.current?.animate) return
    logoAtas.current.animate([{ scale: '1' }, { scale: '0.86', offset: 0.22 }, { scale: '1.1', offset: 0.6 }, { scale: '1' }], {
      duration: 680,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    })
    cincinAtas.current.forEach((c, i) =>
      c?.animate(
        [
          { opacity: 0.9, transform: 'translate(-50%, -50%) scale(0.35)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(1.9)' },
        ],
        { duration: 1100, delay: 120 + i * 200, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      ),
    )
    kilauAtas.current?.animate(
      [
        { opacity: 1, backgroundPosition: '160% 0' },
        { opacity: 1, backgroundPosition: '-60% 0' },
      ],
      { duration: 1000, delay: 160, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    )
  }

  // Huruf di bagian atas diklik: gulir ke barisnya di Makna nama VIBE, lalu baris itu menyala sebentar.
  const [barisSorot, setBarisSorot] = useState(null)
  const keHuruf = (huruf) => {
    document
      .getElementById('makna-' + huruf)
      ?.scrollIntoView({ behavior: bolehGerak() ? 'smooth' : 'auto', block: 'center' })
    setBarisSorot(null)
    requestAnimationFrame(() => setBarisSorot(huruf))
  }
  useEffect(() => {
    if (!barisSorot) return undefined
    const waktu = setTimeout(() => setBarisSorot(null), 2400)
    return () => clearTimeout(waktu)
  }, [barisSorot])

  // Kilau logo besar sekali, saat bagian Logo VIBE mulai terlihat.
  const wadahLogo = useRef(null)
  const [kilau, setKilau] = useState(false)
  useEffect(() => {
    const el = wadahLogo.current
    if (!hidup || !el || typeof IntersectionObserver === 'undefined') return undefined
    const pengamat = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setKilau(true)
        pengamat.disconnect()
      },
      { threshold: 0.6 },
    )
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [hidup])

  // Bagian logo yang disorot: yang sedang ditunjuk (sorot), atau yang dipilih dengan klik atau ketukan (sorotTetap). Nomor
  // di gambar, labelnya, dan butir maknanya menyala bersama, dan bagian lain logo meredup.
  const [sorot, setSorot] = useState(null)
  const [sorotTetap, setSorotTetap] = useState(null)
  const aktif = sorot ?? sorotTetap
  const titikTerakhir = useRef(null)
  if (aktif != null && butirLogo[aktif]?.titik) titikTerakhir.current = butirLogo[aktif].titik
  const pilihBagian = (i) => setSorotTetap((s) => (s === i ? null : i))

  // Tombol kembali ke atas meletup sesudah bagian atas terlewati.
  const [keAtas, setKeAtas] = useState(false)
  useEffect(() => {
    let bingkai = 0
    const periksa = () => {
      bingkai = 0
      setKeAtas(window.scrollY > window.innerHeight * 0.7)
    }
    const gulir = () => {
      if (!bingkai) bingkai = requestAnimationFrame(periksa)
    }
    window.addEventListener('scroll', gulir, { passive: true })
    periksa()
    return () => {
      window.removeEventListener('scroll', gulir)
      cancelAnimationFrame(bingkai)
    }
  }, [])

  const kembali = () => router.push(asalPeralihan() ?? beranda)
  const keMakna = () =>
    document.getElementById('makna-nama')?.scrollIntoView({ behavior: bolehGerak() ? 'smooth' : 'auto', block: 'start' })

  return (
    <div
      ref={akar}
      className={'tentang-halaman tentang-' + cara + (hidup ? ' tentang-hidup' : '') + (gerak ? ' tentang-gerak' : '')}
    >
      {/* Bilah atas: kapsul kaca yang sama dengan bilah atas panel, di luar perbesaran tulisan supaya kendalinya tetap di layar. */}
      <header className="tentang-bilah-wadah fixed inset-x-0 top-0 z-30 print:hidden">
        <div className="mx-auto w-full max-w-[1600px] px-4 pt-2 sm:px-6 lg:px-8 lg:pt-4">
          <div className="tentang-bilah flex h-14 items-center gap-1.5 px-2 sm:gap-3 sm:px-3.5">
            <button
              type="button"
              onClick={kembali}
              className="flex h-10 items-center gap-2 rounded-xl px-3 text-[14px] font-bold text-ink transition hover:bg-[var(--kaca-isi-lapis)]"
            >
              <IconArrowLeft size={18} />
              {t('Kembali')}
            </button>
            <div className="ml-auto flex items-center gap-1">
              <TombolBahasa nada="terang" />
              <TombolTema />
              <MenuAksesibilitas />
            </div>
          </div>
        </div>
      </header>

      <div style={setelan.skala !== 100 ? { zoom: setelan.skala / 100 } : undefined}>
        <main>
          {/* ------------------------- bagian atas: sama dengan tirai pembuka ------------------------- */}
          <section ref={pahlawan} aria-labelledby="judul-tentang" className="tentang-pahlawan vibe-panggung">
            <span className="vibe-sorot" aria-hidden="true" />
            <h1 id="judul-tentang" className="sr-only">
              {t('Tentang VIBE')}
            </h1>
            <div className="vibe-logo">
              <span ref={(e) => (cincinAtas.current[0] = e)} className="vibe-cincin" aria-hidden="true" />
              <span ref={(e) => (cincinAtas.current[1] = e)} className="vibe-cincin vibe-cincin-2" aria-hidden="true" />
              {/* Kotaknya sama dengan pembungkus logo di tirai, jadi serah terimanya tetap tepat. */}
              <button
                ref={logoAtas}
                type="button"
                onClick={letupkan}
                aria-label={t('Putar ulang animasi logo')}
                className="vibe-miring relative block w-full cursor-pointer rounded-2xl"
              >
                <LogoVibe alt="" className="block h-auto w-full" />
                <span ref={kilauAtas} className="kilau-logo" aria-hidden="true" />
              </button>
            </div>
            <div className="vibe-bawah">
              {/* Tiap huruf membuka balon maknanya saat ditunjuk, dan membawa ke barisnya saat diklik. */}
              <div className="vibe-kata" role="group" aria-label={t('Empat huruf VIBE')}>
                {HURUF.map((h, i) => {
                  const makna = pilih(h.makna, bahasa)
                  return (
                    <button
                      key={h.huruf}
                      type="button"
                      onClick={() => keHuruf(h.huruf)}
                      aria-label={t('{kata}: lihat maknanya', { kata: h.kata })}
                      className="vibe-huruf vibe-huruf-tombol"
                      style={{ '--i': i }}
                    >
                      <span aria-hidden="true" className="teks-vibe text-[var(--accent)]">
                        {h.huruf}
                      </span>
                      <span aria-hidden="true" className="vibe-arti">
                        {h.kata}
                      </span>
                      {makna ? (
                        <span aria-hidden="true" className="vibe-gelembung">
                          {makna}
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>
              <p className="tentang-deskripsi">
                {t(
                  'VIBE merupakan sistem penilaian yang dirancang untuk mengevaluasi dan mengembangkan kemampuan interpersonal, keterampilan teknis, dan kompetensi lainnya pada mahasiswa Universitas Multimedia Nusantara.',
                )}
              </p>
            </div>
            <button type="button" onClick={keMakna} className="tentang-gulir">
              {t('Gulir untuk mengenal VIBE')}
              <IconChevronDown size={18} />
            </button>
          </section>

          {/* -------------------------------- makna nama ------------------------------- */}
          <section id="makna-nama" aria-labelledby="judul-makna-nama" className="scroll-mt-20">
            <div className="mx-auto max-w-[1100px] px-5 py-16 sm:px-8 sm:py-24">
              <h2
                id="judul-makna-nama"
                data-muncul="letup"
                className="text-[clamp(28px,3.2vw,40px)] font-extrabold leading-tight tracking-tight text-ink"
              >
                {t('Makna nama VIBE')}
              </h2>
              <p data-muncul className="mt-3 max-w-2xl text-[16px] leading-relaxed text-ink-2">
                {t('Nama VIBE diambil dari huruf pertama empat kata dalam bahasa Inggris.')}
              </p>

              <ol className="mt-10 border-t border-line">
                {HURUF.map((h) => (
                  <li
                    key={h.huruf}
                    id={'makna-' + h.huruf}
                    data-muncul
                    className={
                      'tentang-baris grid items-start gap-x-10 gap-y-2 border-b border-line py-8 sm:grid-cols-[170px_minmax(0,1fr)] sm:py-10' +
                      (barisSorot === h.huruf ? ' baris-sorot' : '')
                    }
                  >
                    {/* Kata di sebelahnya sudah diawali huruf ini, jadi pembaca layar tidak perlu mendengarnya dua kali. */}
                    <span aria-hidden="true" className="relative block w-fit">
                      <span className="halo-huruf" />
                      <span className="tentang-huruf-besar teks-vibe teks-vibe-terang relative block w-fit text-[clamp(88px,10vw,140px)] font-extrabold leading-[0.8] tracking-tight text-[var(--accent-ink)]">
                        {h.huruf}
                      </span>
                    </span>
                    <div className="min-w-0 sm:pt-2">
                      <h3 className="text-[clamp(24px,2.4vw,30px)] font-extrabold leading-tight tracking-tight text-ink">{h.kata}</h3>
                      {bahasa === 'en' ? null : <p className="mt-1 text-[16px] font-semibold text-ink-2">{h.arti}</p>}
                      <Makna
                        isi={h.makna}
                        nama={'huruf ' + h.huruf}
                        daftar="HURUF"
                        kelas="makna-isi mt-3 max-w-[62ch] text-[17px] leading-relaxed text-ink-2"
                      />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* -------------------------------- logo ------------------------------- */}
          <section aria-labelledby="judul-logo" className="tentang-pita-logo">
            <div className="mx-auto grid max-w-[1100px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div data-muncul="letup" className="tentang-logo-besar mx-auto w-full max-w-[440px]">
                <span
                  ref={wadahLogo}
                  className={'wadah-kilau relative block' + (kilau ? ' berkilau' : '')}
                  onAnimationEnd={(e) => {
                    if (e.animationName === 'kilau-logo') setKilau(false)
                  }}
                >
                  <LogoVibe alt={t('Logo VIBE')} className="block h-auto w-full" />
                  <span className="kilau-logo" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className={'logo-redup' + (aktif != null && butirLogo[aktif]?.titik ? ' nyala' : '')}
                    style={
                      titikTerakhir.current
                        ? { '--sx': titikTerakhir.current[0] + '%', '--sy': titikTerakhir.current[1] + '%' }
                        : undefined
                    }
                  />
                  {/* Nomor di gambar: tombol yang menyorot bagiannya dan memunculkan namanya. */}
                  {butirLogo.map((b, i) =>
                    b.titik ? (
                      <button
                        key={b.bagian.id}
                        type="button"
                        aria-label={i + 1 + '. ' + pilih(b.bagian, bahasa)}
                        aria-pressed={sorotTetap === i}
                        className={'titik-logo' + (aktif === i ? ' menyala' : '') + (b.titik[0] > 60 ? ' label-kiri' : '')}
                        style={{ left: b.titik[0] + '%', top: b.titik[1] + '%', '--i': i }}
                        onMouseEnter={() => setSorot(i)}
                        onMouseLeave={() => setSorot(null)}
                        onFocus={() => setSorot(i)}
                        onBlur={() => setSorot(null)}
                        onClick={() => pilihBagian(i)}
                      >
                        {i + 1}
                        <span className="titik-label" aria-hidden="true">
                          {pilih(b.bagian, bahasa)}
                        </span>
                      </button>
                    ) : null,
                  )}
                </span>
              </div>

              <div className="min-w-0">
                <h2 id="judul-logo" data-muncul="letup" className="text-[clamp(28px,3.2vw,40px)] font-extrabold leading-tight tracking-tight">
                  {t('Logo VIBE')}
                </h2>
                <p data-muncul className="mt-3 text-[16px] leading-relaxed text-white/80">
                  {t('Monogram huruf V dan B berbentuk pita bergradasi toska.')}
                </p>
                <p data-muncul className="mt-2 text-[13.5px] leading-snug text-white/65">
                  {t('Arahkan atau ketuk nomor pada logo untuk menyorot bagiannya.')}
                </p>
                <ol className="mt-8 space-y-6">
                  {butirLogo.map((b, i) => (
                    <li
                      key={b.bagian.id}
                      data-muncul
                      className={'butir-logo flex gap-4' + (aktif === i ? ' menyala' : '')}
                      onMouseEnter={() => setSorot(i)}
                      onMouseLeave={() => setSorot(null)}
                      onClick={() => pilihBagian(i)}
                    >
                      <span aria-hidden="true" className="nomor-logo">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[18px] font-bold leading-snug transition-colors">{pilih(b.bagian, bahasa)}</h3>
                        <Makna
                          isi={b.makna}
                          // Huruf pertama saja yang dikecilkan: "huruf V dan B", bukan "huruf v dan b".
                          nama={b.bagian.id.charAt(0).toLowerCase() + b.bagian.id.slice(1)}
                          daftar="MAKNA_LOGO"
                          kelas="makna-isi mt-1.5 text-[16px] leading-relaxed text-white/80"
                        />
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* Penutup: jalan kembali tanpa menggulir ke atas lagi. */}
          <section className="mx-auto max-w-[1100px] px-5 pt-14 text-center sm:px-8">
            <p data-muncul className="text-[15px] font-semibold tracking-tight text-ink-2">
              Values · Intelligence · Behavior · Excellence
            </p>
            <button
              type="button"
              data-muncul="letup"
              onClick={kembali}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-[14.5px] font-bold text-white transition hover:brightness-110"
            >
              <IconArrowLeft size={18} />
              {t('Kembali')}
            </button>
          </section>
        </main>

        <Footer kelasIsi="max-w-[1100px] px-5 sm:px-8" />
      </div>

      {keAtas ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: bolehGerak() ? 'smooth' : 'auto' })}
          aria-label={t('Kembali ke atas')}
          title={t('Kembali ke atas')}
          className="tentang-ke-atas print:hidden"
        >
          <IconChevronDown size={22} className="rotate-180" />
        </button>
      ) : null}
    </div>
  )
}
