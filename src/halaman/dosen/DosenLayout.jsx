import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Footer from '../../components/kerangka/Footer'
import KerangkaKerja, { MerekAtas, PangkalAtas, RemahKerja } from '../../components/kerangka/KerangkaKerja'
import Laci from '../../components/kerangka/Laci'
import LayananTambahan from '../../components/kerangka/LayananTambahan'
import MenuAkun from '../../components/kerangka/MenuAkun'
import MenuAksesibilitas from '../../components/kerangka/MenuAksesibilitas'
import MenuSamping from '../../components/kerangka/MenuSamping'
import TombolBahasa from '../../components/kerangka/TombolBahasa'
import TombolTema from '../../components/kerangka/TombolTema'
import { IconGauge, IconInfo, IconUpload, IconUsers } from '../../components/Icons'
import { useAuth } from '../../lib/auth'
import { SUMBER } from '../../lib/curriculum'
import { PERIODE_AKTIF, cakupanKelasDosen, dosenSesi, labelPeriode } from '../../lib/data'
import { useStore } from '../../lib/store'
import { useTeks } from '../../lib/bahasa'
import { kunciSesi, useProfil } from '../../lib/profil'
import { useTurPanel } from '../../lib/tur'
import StatusData from '../admin/bagian/StatusData'
import PeralihanTentang from '../tentang/bagian/PeralihanTentang'
import TurDosen from './bagian/TurDosen'

/* Panel dosen. Kebutuhan tulisan yang lebih besar, kontras, dan alat bantu lain dinyalakan sendiri lewat menu
   aksesibilitas di bilah atas. Menu samping berlabel di layar lebar; di HP tombol garis tiga membuka laci, sama dengan
   panel mahasiswa (sejak 15 Nov 2026; sebelumnya bilah bawah berlabel). Footer sama dengan panel mahasiswa. Sejak rapat
   24 Okt 2026 menu kerjanya tinggal dua: Beranda memantau, Unggah Nilai menerima rekap Excel; Profil dan Tentang VIBE
   melengkapinya. Lihat README.md › Panel Dosen dan › Panel kerja. */

/* Halaman Tentang VIBE (makna nama dan logo): butir terakhir menu samping dan laci, juga di menu akun dan logo VIBE footer. */
const TENTANG = '/dosen/tentang'

const MENU = [
  { to: '/dosen', label: 'Beranda', icon: IconGauge, end: true },
  { to: '/dosen/nilai', label: 'Unggah Nilai', icon: IconUpload },
  { to: '/dosen/profil', label: 'Profil', icon: IconUsers },
  { to: TENTANG, label: 'Tentang VIBE', icon: IconInfo },
]

// Tanpa Tentang VIBE: logo VIBE di footer yang sama sudah menuju ke sana.
const PINTASAN = MENU.filter((m) => m.to !== TENTANG).map(({ to, label, icon }) => ({ ke: to, label, icon }))

const cocok = (m, jalur) => (m.end ? jalur === m.to : jalur === m.to || jalur.startsWith(m.to + '/'))

export default function DosenLayout({ children }) {
  useStore()
  const t = useTeks()
  const { user, logout } = useAuth()
  const router = useRouter()
  const jalur = usePathname() ?? '/dosen'
  const [laci, setLaci] = useState(false)
  const { foto } = useProfil(kunciSesi(user))
  // Tur pengenalan: muncul sendiri sekali per akun di Beranda, dan bisa diulang dari tombol bantuan dan menu akun
  // (README.md › Tur panel dosen). Sasarannya ditandai data-tur.
  const tur = useTurPanel(kunciSesi(user), '/dosen')

  const dosen = dosenSesi(user)

  // Kelas yang diampu (Sistem Informasi Kelas A, ...) bila Super Admin sudah memilihnya, atau nama prodinya.
  const kelas = dosen
    ? t('{unit} Semester {semester}, {prodi}', {
        unit: SUMBER[dosen.sumber]?.label ?? dosen.sumber,
        semester: dosen.semester,
        prodi: cakupanKelasDosen(dosen, t),
      })
    : null
  const periode = t('Periode {periode}', { periode: labelPeriode(PERIODE_AKTIF) })

  const butir = MENU.find((m) => cocok(m, jalur))
  const lapis = butir && butir.to !== '/dosen' ? [{ label: butir.label, ke: null }] : []

  return (
    <KerangkaKerja
      panel="panel-dosen"
      beranda="/dosen"
      peran={t('Dosen')}
      labelMenu={t('Menu dosen')}
      menu={MENU}
      sisipMenu={
        kelas ? (
          // data-tur: sasaran langkah Kelas Anda di tur panel dosen (bagian/TurDosen.jsx).
          <div data-tur="kelas" className="mb-5 rounded-2xl bg-surface-2 px-3.5 py-3">
            <p className="text-[12.5px] font-semibold text-ink-2">{t('Kelas Anda')}</p>
            <p className="mt-0.5 text-[13.5px] font-bold leading-snug text-ink">{kelas}</p>
          </div>
        ) : null
      }
      kiriAtas={
        <>
          <PangkalAtas laci={laci} onLaci={() => setLaci(true)}>
            <MerekAtas beranda="/dosen" />
          </PangkalAtas>
          <RemahKerja akar={{ ke: '/dosen', label: 'Beranda' }} lapis={lapis} />
        </>
      }
      kananAtas={
        <>
          {/* Pembungkus ini hanya penanda satu langkah tur (bahasa, tema, aksesibilitas); jaraknya sama dengan jarak tombol
              bilah atas, jadi susunannya tidak berubah. */}
          <div data-tur="tampilan" className="flex items-center gap-1 sm:gap-2">
            {/* Di HP pemilih bahasa pindah ke laci, seperti panel mahasiswa, supaya tombol garis tiga muat di bilah atas. */}
            <span className="hidden sm:block">
              <TombolBahasa nada="terang" />
            </span>
            <TombolTema />
            <MenuAksesibilitas />
          </div>
          <div data-tur="akun">
            <MenuAkun
              foto={foto}
              tone="terang"
              rinci={{ judul: user?.name ?? '', sub: user?.email ?? '' }}
              rinciDari="min-[1280px]:block"
              tentang={TENTANG}
              onTur={tur.mulai}
            />
          </div>
        </>
      }
      meta={
        <>
          {/* Di HP dan saat menu samping disembunyikan, langkah Kelas Anda menyorot baris ini. */}
          <p data-tur="kelas" className="text-[13.5px] text-ink-2">{kelas ? kelas + ' · ' + periode : periode}</p>
          <StatusData />
        </>
      }
      kunci={jalur}
      // Tentang VIBE adalah halaman khusus tanpa bingkai panel, dibuka lewat pembukanya (README.md › Gerak).
      polos={jalur === TENTANG}
      // Seperti panel mahasiswa: menempel di dasar kolom isi, dan isinya segaris dengan <main> KerangkaKerja.
      kakiIsi={<Footer pintasan={PINTASAN} kelasIsi="max-w-[1320px] px-5 sm:px-6 lg:px-5" tentang={TENTANG} />}
      lapisan={
        <>
          <LayananTambahan asisten="dosen" onTur={tur.mulai} />
          {/* Nama tanpa gelar di belakang koma: "Simon Petrus Wenehenubun, S.S., M.M." disapa "Simon Petrus Wenehenubun". */}
          <TurDosen buka={tur.buka} onTutup={tur.selesai} menu={MENU} nama={(user?.name ?? '').split(',')[0].trim()} />
          <PeralihanTentang alamat={TENTANG} />
          {/* --------------------------- laci layar kecil -------------------------- */}
          {/* Sama dengan laci panel mahasiswa. Profil sudah termasuk menu dosen, jadi tidak ditulis lagi di bawah garis. */}
          <Laci buka={laci} onTutup={() => setLaci(false)}>
            <nav aria-label={t('Menu dosen')} className="p-3">
              <MenuSamping items={MENU} besar onPilih={() => setLaci(false)} />

              <span className="my-3 block h-px bg-line" />

              <button
                type="button"
                onClick={() => {
                  setLaci(false)
                  logout()
                  router.replace('/masuk')
                }}
                className="block w-full rounded-2xl px-3.5 py-3.5 text-left text-[16px] font-bold text-[var(--critical)] transition hover:bg-surface-2"
              >
                {t('Keluar')}
              </button>
              <div className="mt-3 px-3.5 sm:hidden">
                <TombolBahasa nada="terang" />
              </div>
            </nav>
          </Laci>
        </>
      }
    >
      {children}
    </KerangkaKerja>
  )
}
