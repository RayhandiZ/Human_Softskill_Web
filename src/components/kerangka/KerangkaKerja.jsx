import Link from 'next/link'
import { IconChevronRight, IconMenu } from '../Icons'
import LogoVibe from './LogoVibe'
import MenuSamping from './MenuSamping'
import { PemanduBaca, useAkarAksesibilitas } from './MenuAksesibilitas'
import { useAksesibilitas } from '../../lib/aksesibilitas'
import { useTeks } from '../../lib/bahasa'
import { useBilahSusut } from '../../lib/bilahSusut'
import { useGulirHalus } from '../../lib/gulirHalus'
import { useJudulTab } from '../../lib/judulTab'
import { aturMenuSamping, useMenuSamping } from '../../lib/menuSamping'

/* Kerangka bersama panel dosen, Kemahasiswaan, dan Super Admin: menu samping yang menempel di tepi kiri setinggi layar, dan
   bilah atas kapsul.
   Hanya tampilan. Daftar menu, lencana, dan isi bilah atas tetap ditentukan tiap panel (DosenLayout, AdminLayout,
   SuperLayout), jadi hak akses dan tindakan per peran tidak berubah di sini. Lihat README.md › Panel kerja. */

/* Menu samping yang bisa disembunyikan (juga dipakai MahasiswaLayout): menu dan kedua tombolnya saling merujuk lewat id
   ini. Hanya satu panel yang terpasang sekaligus, jadi id-nya tidak bertabrakan. */
export const ID_MENU_SAMPING = 'menu-samping'
const ID_SEMBUNYIKAN = 'sembunyikan-menu-samping'
const ID_TAMPILKAN = 'tampilkan-menu-samping'

/** Tombol garis tiga di sebelah logo menu samping: menyembunyikan menu itu. `gelap`: menu samping navy Super Admin. */
export function TombolSembunyikanMenu({ gelap = false }) {
  const t = useTeks()
  return (
    <button
      type="button"
      id={ID_SEMBUNYIKAN}
      onClick={() => aturMenuSamping(true, ID_TAMPILKAN)}
      aria-label={t('Sembunyikan menu samping')}
      title={t('Sembunyikan menu samping')}
      aria-controls={ID_MENU_SAMPING}
      aria-expanded="true"
      className={
        // -my-1.5: tombol 40px tidak meninggikan baris logo yang 28px, jadi logo tetap segaris dengan tengah bilah atas.
        '-my-1.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ' +
        (gelap
          ? 'text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-[#5eead4]'
          : 'text-ink-2 hover:bg-surface-2 hover:text-ink')
      }
    >
      <IconMenu size={22} />
    </button>
  )
}

/** Kelas tombol garis tiga bilah atas panel kerja; panel mahasiswa memakai sudut dan latar sorotnya sendiri. */
const TOMBOL_ATAS = 'h-10 w-10 shrink-0 place-items-center rounded-xl text-ink transition hover:bg-surface-2'

/**
 * Pangkal bilah atas: tombol garis tiga lalu logo (`children`). `laci`, `onLaci`: keadaan dan pembuka laci; `tombol`:
 * kelas tombol garis tiga.
 * Di bawah 1024px tombolnya membuka laci. Mulai 1024px keduanya hanya tampil selama menu samping disembunyikan, dan
 * tombolnya menampilkan menu itu lagi. Lebarnya tumbuh dan menyusut bersama geseran menu, jadi lokasi halaman di
 * sebelahnya ikut bergeser mulus (index.css › menu samping yang bisa disembunyikan).
 */
export function PangkalAtas({ laci, onLaci, tombol = TOMBOL_ATAS, children }) {
  const t = useTeks()
  return (
    <div className="kepala-merek shrink-0">
      <div className="kepala-merek-isi flex items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          onClick={onLaci}
          aria-label={t('Buka menu navigasi')}
          aria-expanded={laci}
          className={'grid lg:hidden ' + tombol}
        >
          <IconMenu size={23} />
        </button>
        <button
          type="button"
          id={ID_TAMPILKAN}
          onClick={() => aturMenuSamping(false, ID_SEMBUNYIKAN)}
          aria-label={t('Tampilkan menu samping')}
          title={t('Tampilkan menu samping')}
          aria-controls={ID_MENU_SAMPING}
          aria-expanded="false"
          className={'hidden lg:grid ' + tombol}
        >
          <IconMenu size={23} />
        </button>
        {children}
        {/* Pemisah logo dan lokasi halaman, yang baru bersebelahan di layar lebar: tanpa garis ini "VIBE Beranda" terbaca
            sebagai satu nama. */}
        <span aria-hidden="true" className="hidden h-6 w-px shrink-0 bg-line lg:block" />
      </div>
    </div>
  )
}

/**
 * Kelas akar panel dan menu samping menurut keadaan menu samping. `lebar`: 'kerja' (272px) atau 'mahasiswa' (264px).
 * Kelas ditulis utuh supaya Tailwind menemukannya.
 */
export function useKelasSamping(lebar) {
  const { sembunyi, bergeser } = useMenuSamping()
  const kerja = lebar === 'kerja'
  return {
    akar:
      (sembunyi ? 'samping-sembunyi ' : kerja ? 'lg:pl-[272px] ' : 'lg:pl-[264px] ') + (bergeser ? 'samping-bergeser ' : ''),
    menu: sembunyi ? (kerja ? '-left-[272px] invisible' : '-left-[264px] invisible') : 'left-0',
    sembunyi,
  }
}

/** Logo di menu samping. `gelap`: di atas permukaan navy Super Admin. */
function MerekSamping({ beranda, gelap }) {
  return (
    <Link href={beranda} className="flex items-center gap-2 px-2.5">
      <LogoVibe hiasan terang={!gelap} className="h-7 w-auto shrink-0" />
      <span
        className={
          'teks-vibe whitespace-nowrap text-[20px] font-extrabold tracking-tight ' +
          (gelap ? 'text-[var(--accent)]' : 'teks-vibe-terang text-[var(--accent-ink)]')
        }
      >
        VIBE
      </span>
    </Link>
  )
}

/**
 * Logo di bilah atas, di dalam PangkalAtas: di layar kecil, dan di layar lebar selama menu samping disembunyikan.
 * `ringkas`: di HP hanya simbol V, supaya tombol di bilah atas muat sampai lebar 360px.
 */
export function MerekAtas({ beranda, ringkas = true }) {
  return (
    <Link href={beranda} className="flex shrink-0 items-center gap-2">
      <LogoVibe terang className="h-6 w-auto shrink-0" />
      <span
        className={
          'teks-vibe teks-vibe-terang text-[16px] font-extrabold tracking-tight text-[var(--accent-ink)] ' +
          (ringkas ? 'hidden sm:block' : '')
        }
      >
        VIBE
      </span>
    </Link>
  )
}

/**
 * Lokasi halaman di bilah atas. `lapis`: daftar { label, ke } sesudah `akar`; yang terakhir adalah halaman yang terbuka
 * dan tidak bertautan. Tersembunyi di layar kecil, tempat bilah atas hanya memuat tombol.
 */
export function RemahKerja({ akar, lapis = [] }) {
  const t = useTeks()
  // Halaman yang terbuka (lapis terakhir, atau akar) sekaligus menjadi judul tab peramban.
  useJudulTab(t((lapis.length ? lapis[lapis.length - 1] : akar).label))
  return (
    <nav aria-label={t('Lokasi halaman')} className="hidden min-w-0 lg:block">
      <ol className="flex min-w-0 items-center gap-1.5 text-[14px]">
        <li className="shrink-0">
          {lapis.length ? (
            <Link href={akar.ke} className="inline-flex min-h-[24px] items-center font-semibold text-ink-2 transition hover:text-brand-ink">
              {t(akar.label)}
            </Link>
          ) : (
            <span aria-current="page" className="font-bold text-ink">
              {t(akar.label)}
            </span>
          )}
        </li>
        {lapis.map((l, i) => (
          <li key={l.label} className="flex min-w-0 items-center gap-1.5">
            <IconChevronRight size={14} className="shrink-0 text-ink-2" />
            {l.ke ? (
              <Link href={l.ke} className="inline-flex min-h-[24px] min-w-0 items-center font-semibold text-ink-2 transition hover:text-brand-ink">
                <span className="truncate">{t(l.label)}</span>
              </Link>
            ) : (
              <span aria-current={i === lapis.length - 1 ? 'page' : undefined} className="truncate font-bold text-ink">
                {t(l.label)}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * `panel`: kelas panel ('panel-dosen' dan seterusnya); `beranda` dan `peran`: tujuan logo dan nama panel di menu samping.
 * `sampingGelap`: menu samping navy Super Admin (.kartu-aurora), supaya tidak tertukar dengan panel Kemahasiswaan yang putih.
 * `labelMenu`, `menu`: nama dan isi menu samping. `sisipMenu`: isi di atas menu; `kakiMenu`: isi di dasar menu.
 * `kiriAtas`: isi kiri bilah atas (PangkalAtas dengan logonya, lalu lokasi halaman); `kananAtas`: tombol di kanan.
 * `meta`: baris konteks di atas isi halaman; `kunci`: jalur, supaya animasi masuk berjalan lagi setiap pindah halaman.
 * `kelasKolom`: kelas tambahan kolom isi; `kakiIsi`: isi sesudah <main> yang ikut diperbesar (footer);
 * `lapisan`: unsur di luar kolom (laci, tombol bantuan).
 * `polos`: halaman tanpa bingkai (tanpa menu samping, bilah atas, dan footer), yaitu halaman Tentang VIBE. Kerangkanya
 * tetap terpasang, jadi setelan aksesibilitas, gulir halus, dan `lapisan` (tirai pembuka, percakapan Asisten VIBE) tidak
 * dimulai ulang saat pindah ke sana dan kembali. Urutan anak di bawah sengaja sama di kedua keadaan.
 */
export default function KerangkaKerja({
  panel,
  beranda,
  peran,
  sampingGelap = false,
  labelMenu,
  menu,
  sisipMenu = null,
  kakiMenu = null,
  kiriAtas = null,
  kananAtas = null,
  meta = null,
  kunci,
  kelasKolom = '',
  kakiIsi = null,
  lapisan = null,
  polos = false,
  children,
}) {
  const a11y = useAkarAksesibilitas()
  // Gulir roda yang halus, sama dengan panel mahasiswa; mati saat Hentikan animasi menyala (dan saat sistem meminta gerak
  // dikurangi).
  const { setelan } = useAksesibilitas()
  useGulirHalus(!setelan.diam)
  const samping = useKelasSamping('kerja')
  // Kapsul bilah atas memanjang di puncak halaman dan menyusut selebar isi saat digulir; lihat index.css › bilah atas
  // yang menyusut.
  const bilah = useBilahSusut()

  return (
    // kelasAkar: setelan menu aksesibilitas; lihat index.css › menu aksesibilitas. samping.akar: lebar menu samping
    // (padding kiri) atau samping-sembunyi; lihat index.css › menu samping yang bisa disembunyikan.
    <div
      className={
        (polos ? panel + ' min-h-screen bg-bg ' : 'panel-kerja ' + panel + ' min-h-screen bg-bg print:pl-0 ' + samping.akar) +
        a11y.kelasAkar
      }
    >
      {/* -------------------------------- sidebar ------------------------------- */}
      {/* Menempel, tidak mengambang (permintaan pemilik produk, 11 Nov 2026): tanpa jarak ke tepi layar dan tanpa sudut bulat,
          dipisah dari isi oleh garis tepi kanan. pt-8: tengah logo segaris dengan tengah bilah atas (16px + 60px / 2).
          Bisa disembunyikan lewat tombol garis tiga di sebelah logo; selama tersembunyi ia inert. */}
      {polos ? null : (
      <aside
        id={ID_MENU_SAMPING}
        inert={samping.sembunyi}
        className={'menu-samping fixed inset-y-0 z-30 hidden w-[272px] lg:block print:hidden ' + samping.menu}
      >
        <div
          className={
            'flex h-full flex-col overflow-y-auto px-4 pb-5 pt-8 ' +
            (sampingGelap
              ? 'kartu-aurora kartu-aurora-tegak relative text-white dark:border-r dark:border-white/10'
              : 'border-r border-line bg-surface')
          }
        >
          <div className="flex items-center justify-between gap-2">
            <MerekSamping beranda={beranda} gelap={sampingGelap} />
            <TombolSembunyikanMenu gelap={sampingGelap} />
          </div>
          <p
            className={
              'mb-6 mt-3 px-2.5 text-[11px] font-extrabold uppercase tracking-[.14em] ' +
              (sampingGelap ? 'text-[var(--accent)]' : 'text-[var(--accent-ink)]')
            }
          >
            {peran}
          </p>

          {sisipMenu}

          <nav aria-label={labelMenu}>
            <MenuSamping items={menu} gelap={sampingGelap} />
          </nav>

          {kakiMenu ? <div className={'mt-auto border-t pt-4 ' + (sampingGelap ? 'border-white/10' : 'border-line')}>{kakiMenu}</div> : null}
        </div>
      </aside>
      )}

      {/* Halaman polos mengatur bilah atas dan ukuran tulisannya sendiri (TentangVibe.jsx). */}
      {polos ? (
        <div className="min-h-screen">{children}</div>
      ) : (
      <div className={'flex min-h-screen flex-col ' + kelasKolom} {...bilah}>
        {/* ------------------------------ bilah atas ----------------------------- */}
        <header className="kepala-kerja sticky top-0 z-20 print:hidden">
          {/* max-w 1280px: lebar isi <main> (1320px) dikurangi padding 20px kiri dan kanan, jadi tepi kapsul segaris dengan
              tepi kartu di setiap lebar layar. Dengan 1320px kapsul menjorok 20px di kedua sisi begitu kolom isi lebih dari
              1360px, misalnya saat menu samping disembunyikan. */}
          <div className="bilah-kerja mx-auto flex h-[56px] w-full max-w-[1280px] items-center gap-1.5 px-2 sm:h-[60px] sm:gap-3 sm:px-3.5">
            {kiriAtas}
            <div className="ml-auto flex items-center gap-1 sm:gap-2">{kananAtas}</div>
          </div>
        </header>

        {/* isi-zoom: "Ukuran tulisan" di menu aksesibilitas memperbesar isi halaman saja; bilah atas dan menu samping
            tetap, supaya kendalinya tidak terdorong keluar layar HP. */}
        <div className="isi-zoom flex flex-1 flex-col" style={a11y.gayaIsi}>
          <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-12 pt-3 sm:px-6 lg:px-5">
            {meta ? <div className="meta-maju mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">{meta}</div> : null}

            {/* Dikunci per jalur supaya animasi masuknya berjalan lagi setiap pindah menu. */}
            <div key={kunci} className="min-w-0 animate-halaman">
              {children}
            </div>
          </main>
          {kakiIsi}
        </div>
      </div>
      )}

      {lapisan}
      {a11y.pemandu ? <PemanduBaca /> : null}
    </div>
  )
}
