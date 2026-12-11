import { createContext, useContext, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Footer from '../../components/kerangka/Footer'
import {
  ID_MENU_SAMPING,
  PangkalAtas,
  RemahKerja,
  TombolSembunyikanMenu,
  useKelasSamping,
} from '../../components/kerangka/KerangkaKerja'
import Laci from '../../components/kerangka/Laci'
import LogoVibe from '../../components/kerangka/LogoVibe'
import MenuAkun from '../../components/kerangka/MenuAkun'
import MenuAksesibilitas, { PemanduBaca, useAkarAksesibilitas } from '../../components/kerangka/MenuAksesibilitas'
import MenuSamping from '../../components/kerangka/MenuSamping'
import TombolBahasa from '../../components/kerangka/TombolBahasa'
import TombolTema from '../../components/kerangka/TombolTema'
import LayananTambahan from '../../components/kerangka/LayananTambahan'
import { IconCertificate, IconDocument, IconGauge, IconInfo, IconList, IconRoute } from '../../components/Icons'
import { mahasiswaSesi, transkripOf } from '../../lib/data'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { useTeks } from '../../lib/bahasa'
import { kunciSesi, useProfil } from '../../lib/profil'
import { useTurPanel } from '../../lib/tur'
import { useAksesibilitas } from '../../lib/aksesibilitas'
import { useBilahSusut } from '../../lib/bilahSusut'
import { useGulirHalus } from '../../lib/gulirHalus'
import LoncengMahasiswa from './bagian/LoncengMahasiswa'
import TurMahasiswa from './bagian/TurMahasiswa'
import PeralihanTentang from '../tentang/bagian/PeralihanTentang'

const PINTASAN = [
  { ke: '/mahasiswa/transkrip', label: 'Transkrip', icon: IconDocument },
  { ke: '/mahasiswa/peta', label: 'Peta Perjalanan', icon: IconRoute },
  { ke: '/mahasiswa/riwayat', label: 'Riwayat', icon: IconList },
  { ke: '/mahasiswa/sertifikat', label: 'Sertifikat', icon: IconCertificate },
]

/* Halaman Tentang VIBE (makna nama dan logo): butir terakhir menu samping dan laci, juga di menu akun dan logo VIBE footer. */
const TENTANG = '/mahasiswa/tentang'

const MENU = [
  { to: '/mahasiswa', label: 'Beranda', icon: IconGauge, end: true },
  { to: '/mahasiswa/transkrip', label: 'Transkrip', icon: IconDocument },
  { to: '/mahasiswa/peta', label: 'Peta Perjalanan', icon: IconRoute },
  { to: '/mahasiswa/riwayat', label: 'Riwayat', icon: IconList },
  { to: '/mahasiswa/sertifikat', label: 'Sertifikat', icon: IconCertificate },
  { to: TENTANG, label: 'Tentang VIBE', icon: IconInfo },
]

const KonteksMahasiswa = createContext(null)

export const useStudent = () => useContext(KonteksMahasiswa)

const DaftarMenu = (props) => <MenuSamping items={MENU} {...props} />

const cocok = (m, jalur) => (m.end ? jalur === m.to : jalur === m.to || jalur.startsWith(m.to + '/'))

/** Lokasi halaman di bilah atas. Profil tidak ada di menu samping, jadi namanya ditulis di sini. */
function lapisRemah(jalur) {
  if (jalur === '/mahasiswa/profil') return [{ label: 'Profil', ke: null }]
  const butir = MENU.find((m) => cocok(m, jalur))
  return butir && butir.to !== '/mahasiswa' ? [{ label: butir.label, ke: null }] : []
}

export default function MahasiswaLayout({ children }) {
  const versi = useStore()
  const { user, logout } = useAuth()
  const teks = useTeks()
  const router = useRouter()
  const jalurHalaman = usePathname()
  const [laci, setLaci] = useState(false)

  const student = useMemo(() => mahasiswaSesi(user), [user, versi])
  const { foto } = useProfil(kunciSesi(user, student.nim))
  const t = transkripOf(student)
  const a11y = useAkarAksesibilitas()
  // Gulir roda yang halus; mati saat Hentikan animasi menyala (dan saat sistem meminta gerak dikurangi).
  const { setelan } = useAksesibilitas()
  useGulirHalus(!setelan.diam)
  const samping = useKelasSamping('mahasiswa')
  // Kapsul bilah atas memanjang di puncak halaman dan menyusut selebar isi saat digulir; lihat index.css › bilah atas
  // yang menyusut.
  const bilah = useBilahSusut()
  // Tur pengenalan: muncul sendiri sekali per akun di Beranda, dan bisa diulang dari tombol bantuan dan menu akun
  // (README.md › Tur panel mahasiswa). Sasarannya ditandai data-tur.
  const tur = useTurPanel(kunciSesi(user, student.nim), '/mahasiswa')

  /* Tentang VIBE adalah halaman khusus tanpa menu samping, bilah atas, dan footer panel; ia mengatur bilah atasnya sendiri
     (TentangVibe.jsx). Layout ini tetap terpasang dan urutan anaknya sama, supaya setelan aksesibilitas, gulir halus, tombol
     bantuan beserta percakapannya, dan tirai pembuka tidak dimulai ulang. Lihat README.md › Gerak. */
  const polos = jalurHalaman === TENTANG

  return (
    // panel-mahasiswa: teks redup dipertebal seperti tiga panel lain; kelasAkar: setelan menu aksesibilitas; lihat
    // index.css › menu aksesibilitas. samping.akar: lebar menu samping (padding kiri) atau samping-sembunyi; lihat
    // index.css › menu samping yang bisa disembunyikan.
    <div
      className={
        (polos ? 'panel-mahasiswa min-h-screen bg-bg ' : 'panel-mahasiswa min-h-screen bg-bg print:pl-0 ' + samping.akar) +
        a11y.kelasAkar
      }
    >
      {/* print:pl-0 wajib: sidebar disembunyikan saat mencetak. */}
      {/* -------------------------------- sidebar ------------------------------- */}
      {/* Menempel di tepi kiri setinggi layar, seperti panel dosen (KerangkaKerja.jsx). pt-[30px]: tengah logo segaris dengan
          tengah bilah atas (16px + 56px / 2). Bisa disembunyikan lewat tombol garis tiga di sebelah logo; selama
          tersembunyi ia inert. */}
      {polos ? null : (
      <aside
        id={ID_MENU_SAMPING}
        inert={samping.sembunyi}
        className={'menu-samping fixed inset-y-0 z-30 hidden w-[264px] lg:block print:hidden ' + samping.menu}
      >
        <div className="flex h-full flex-col border-r border-line bg-surface px-4 pb-5 pt-[30px]">
          <div className="mb-7 flex items-center justify-between gap-2">
            <Link href="/mahasiswa" className="flex items-center gap-2 px-2.5">
              <LogoVibe hiasan terang className="h-7 w-auto shrink-0" />
              <span className="teks-vibe teks-vibe-terang whitespace-nowrap text-[20px] font-extrabold tracking-tight text-[var(--accent-ink)]">
                VIBE
              </span>
            </Link>
            <TombolSembunyikanMenu />
          </div>

          <nav aria-label={teks('Menu mahasiswa')}>
            <DaftarMenu />
          </nav>
        </div>
      </aside>
      )}

      {polos ? (
        <div className="min-h-screen">
          <KonteksMahasiswa.Provider value={student}>{children}</KonteksMahasiswa.Provider>
        </div>
      ) : (
      <div className="flex min-h-screen flex-col" {...bilah}>
        {/* ------------------------------ bilah atas ----------------------------- */}
        <header className="bilah-kaca sticky top-0 z-20 print:hidden">
          {/* Diam selebar isi: batas 1344px dan jarak samping 32px, sama dengan <main> dan isi footer, jadi tepi kapsul
              segaris dengan tepi kartu. Di puncak halaman kapsulnya memanjang (index.css › bilah atas yang menyusut). */}
          <div className="mx-auto w-full max-w-[1344px] px-4 pb-2 pt-2 sm:px-6 lg:px-8 lg:pt-4">
            <div className="bilah-utilitas flex h-14 items-center gap-1.5 px-2 sm:gap-3 sm:px-3.5">
              <PangkalAtas
                laci={laci}
                onLaci={() => setLaci(true)}
                tombol="h-10 w-10 shrink-0 place-items-center rounded-2xl text-ink transition hover:bg-surface"
              >
                <Link href="/mahasiswa" className="flex shrink-0 items-center gap-2">
                  <LogoVibe terang className="h-6 w-auto shrink-0" />
                  <span className="teks-vibe teks-vibe-terang hidden text-[14px] font-extrabold tracking-tight text-[var(--accent-ink)] sm:block">
                    VIBE
                  </span>
                </Link>
              </PangkalAtas>

              <RemahKerja akar={{ ke: '/mahasiswa', label: 'Beranda' }} lapis={lapisRemah(jalurHalaman)} />

              <div className="ml-auto flex items-center gap-1">
                <LoncengMahasiswa t={t} />
                {/* Pembungkus ini hanya penanda satu langkah tur (bahasa, tema, aksesibilitas); jaraknya sama, jadi susunan
                    bilah tidak berubah. */}
                <div data-tur="tampilan" className="flex items-center gap-1">
                  {/* Di HP pemilih bahasa pindah ke laci, seperti panel Kemahasiswaan, supaya tombol menu aksesibilitas
                      muat sampai lebar 360px. */}
                  <span className="hidden sm:block">
                    <TombolBahasa nada="terang" />
                  </span>
                  <TombolTema />
                  <MenuAksesibilitas />
                </div>
                {/* Nama dan NIM baru tampil mulai md: di layar 640 sampai 680px isi kapsul tidak muat bersama logo. */}
                <div data-tur="akun">
                  <MenuAkun
                    foto={foto}
                    tone="terang"
                    rinci={{ judul: student.name, sub: student.nim + ' · ' + teks(student.program) }}
                    rinciDari="md:block"
                    tentang={TENTANG}
                    onTur={tur.mulai}
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* isi-zoom: "Ukuran tulisan" di menu aksesibilitas memperbesar isi halaman dan footer saja; bilah atas dan
            menu samping tetap, supaya kendalinya tidak terdorong keluar layar HP. */}
        <div className="isi-zoom flex flex-1 flex-col" style={a11y.gayaIsi}>
          <main className="mx-auto w-full max-w-[1344px] flex-1 px-4 pb-4 pt-2 sm:px-6 lg:px-8">
            <KonteksMahasiswa.Provider value={student}>
              {/* Dikunci per jalur supaya animasi masuknya berjalan lagi setiap pindah menu. */}
              <div key={jalurHalaman} className="animate-halaman">
                {children}
              </div>
            </KonteksMahasiswa.Provider>
          </main>

          {/* Menempel di dasar kolom isi, selebar kolom. kelasIsi sama dengan <main>, jadi isi footer segaris dengan isi halaman. */}
          <Footer pintasan={PINTASAN} kelasIsi="max-w-[1344px] px-5 sm:px-6 lg:px-8" tentang={TENTANG} />
        </div>
      </div>
      )}

      <LayananTambahan asisten="mahasiswa" onTur={tur.mulai} />
      <TurMahasiswa buka={tur.buka} onTutup={tur.selesai} menu={MENU} nama={student.name.split(' ')[0]} />
      <PeralihanTentang alamat={TENTANG} />
      {a11y.pemandu ? <PemanduBaca /> : null}

      {/* --------------------------- laci layar kecil -------------------------- */}
      <Laci buka={laci} onTutup={() => setLaci(false)}>
        <nav aria-label={teks('Menu mahasiswa')} className="p-3">
          <DaftarMenu besar onPilih={() => setLaci(false)} />

          <span className="my-3 block h-px bg-line" />

          <Link
            href="/mahasiswa/profil"
            onClick={() => setLaci(false)}
            className="block rounded-2xl px-3.5 py-3.5 text-[16px] font-bold text-ink transition hover:bg-surface-2"
          >
            {teks('Profil')}
          </Link>
          <button
            type="button"
            onClick={() => {
              setLaci(false)
              logout()
              router.replace('/masuk')
            }}
            className="block w-full rounded-2xl px-3.5 py-3.5 text-left text-[16px] font-bold text-[var(--critical)] transition hover:bg-surface-2"
          >
            {teks('Keluar')}
          </button>
          <div className="mt-3 px-3.5 sm:hidden">
            <TombolBahasa nada="terang" />
          </div>
        </nav>
      </Laci>
    </div>
  )
}
