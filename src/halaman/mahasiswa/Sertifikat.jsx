import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { IconAlert, IconCheck, IconClock, IconPrint, IconX } from '../../components/Icons'
import { CatatanKaki, StatusTeks } from '../../components/Ui'
import { kelayakanSertifikat } from '../../lib/rules'
import { hurufMutu } from '../../lib/scoring'
import {
  catatCetakSertifikat,
  mintaSertifikat,
  segarkanData,
  sertifikatMilik,
  siapkanDesainCetak,
  useStore,
} from '../../lib/store'
import { keadaanSertifikat } from '../../lib/duaLapis'
import { useBahasa } from '../../lib/bahasa'
import { boleh } from '../../lib/wewenang'
import { useStudent } from './MahasiswaLayout'
import { LembarCetak, tungguHurufCetak } from './bagian/LembarSertifikat'

/* Sertifikat mahasiswa. Sejak rapat 24 Okt 2026 memenuhi seluruh syarat saja belum cukup: mahasiswa meminta akses
   cetak, admin Kemahasiswaan meninjaunya, lalu Super Admin menyetujuinya, baru sertifikat bisa dicetak atau disimpan
   sebagai PDF dari halaman ini. Rekomendasi admin untuk Super Admin tidak dikirim ke mahasiswa (susunSertifikat di
   src/server/muat.js); yang terbaca di sini hanya keputusan akhirnya. Sertifikat tidak dikirim lewat surel. Akses yang sudah disetujui bisa dicabut Kemahasiswaan, dan
   setiap kali dibuka untuk dicetak tercatat. Lihat src/server/sertifikat.js dan README.md › Sertifikat. */

/* Halaman ini memisahkan dua hal: izin cetak (dikelola Kemahasiswaan) dan kelayakan akademik (syarat nilai dan aspek).
   Dulu keduanya bercampur, jadi akses yang dicabut terbaca bertentangan dengan syarat yang semuanya tercentang.
   Selama ditinjau dan sesudah siap, kartu izin hanya memuat statusnya: "Sedang ditinjau", lalu "Siap dicetak" beserta
   tombol cetak (permintaan pemilik produk, 9 Nov 2026). Rincian hanya untuk yang ditolak atau dicabut, karena di sana
   mahasiswa perlu alasannya. Keduanya hanya memuat alasan dan tombol Ajukan peninjauan cetak (dicabut sejak 12 Nov 2026,
   ditolak sejak 18 Nov 2026): tanpa siapa dan kapan diputuskan, tanpa "Yang perlu dilakukan", tanpa tombol Hubungi
   Kemahasiswaan, dan tanpa catatan di bawah kartu. Sejak 18 Nov 2026 tombol itu membuka isian penjelasan yang wajib
   (minimal 10 karakter), dikirim lewat Kirim pengajuan atau ditutup lewat Batal; penjelasannya dibaca admin
   Kemahasiswaan serta Super Admin saat meninjau. */

const JUDUL_IZIN = {
  belum_layak: 'Belum bisa diminta',
  bisa_diminta: 'Belum diminta',
  menunggu_admin: 'Sedang ditinjau',
  menunggu_superadmin: 'Sedang ditinjau',
  siap_dicetak: 'Siap dicetak',
  ditolak: 'Permintaan akses cetak ditolak',
  dicabut: 'Akses cetak dicabut',
}

const KALIMAT_IZIN = {
  belum_layak: 'Akses cetak bisa diminta setelah seluruh syarat di bawah terpenuhi, tanpa terlewat satu pun.',
  bisa_diminta: 'Semua syarat terpenuhi. Minta akses cetak untuk mendapatkan sertifikatmu.',
}

// Catatan di bawah kartu saat belum bisa diminta atau belum diminta. Kartu yang ditolak atau dicabut tidak memakainya.
const CATATAN_CETAK =
  'Setelah akses disetujui, tombol Cetak / Simpan PDF akan tersedia di halaman ini. Sertifikat tidak dikirim lewat surel.'

export default function Sertifikat() {
  useStore()
  const { t: teks } = useBahasa()
  const student = useStudent()
  const k = kelayakanSertifikat(student)
  const t = k.transkrip
  const permintaan = sertifikatMilik(student.nim)
  const keadaan = keadaanSertifikat(k.layak, permintaan)
  const bolehCetak = keadaan === 'siap_dicetak'
  const ditinjau = keadaan === 'menunggu_admin' || keadaan === 'menunggu_superadmin'
  const peringatan = keadaan === 'ditolak' || keadaan === 'dicabut'
  // Keadaan yang tombol permintaannya tampil, dan apakah Super Admin sedang menutup permintaan baru (sakelar
  // MINTA_SERTIFIKAT di Peran & Wewenang). Permintaan yang berjalan dan akses yang sudah disetujui tidak terpengaruh.
  const bisaMinta = keadaan === 'bisa_diminta' || peringatan
  const permintaanDitutup = bisaMinta && !boleh('MINTA_SERTIFIKAT')
  // Selama ditutup, kalimat "Minta akses cetak ..." tidak ditawarkan; syarat yang terpenuhi tetap disebut.
  const kalimatIzin =
    permintaanDitutup && keadaan === 'bisa_diminta' ? 'Semua syarat nilai dan aspek terpenuhi.' : KALIMAT_IZIN[keadaan]
  const [sibuk, setSibuk] = useState(false)
  const [galat, setGalat] = useState('')
  // Desain yang dipakai lembar cetak (menu Sertifikat Super Admin) dan gambar latarnya yang sudah termuat, atau null.
  const [mencetak, setMencetak] = useState(null)
  const [penjelasan, setPenjelasan] = useState('')
  // Isian penjelasan peninjauan cetak baru muncul setelah tombol Ajukan peninjauan cetak diklik (18 Nov 2026).
  const [formPeninjauan, setFormPeninjauan] = useState(false)
  const tombolPeninjauan = useRef(null)

  function bukaFormPeninjauan() {
    setGalat('')
    setFormPeninjauan(true)
  }

  // Batal menutup isiannya dan mengembalikan fokus ke tombol yang membukanya.
  function tutupFormPeninjauan() {
    setGalat('')
    setPenjelasan('')
    flushSync(() => setFormPeninjauan(false))
    tombolPeninjauan.current?.focus()
  }

  async function minta() {
    setGalat('')
    // Pengajuan peninjauan cetak (sesudah ditolak atau dicabut) wajib berpenjelasan; server memeriksanya lagi.
    if (peringatan && penjelasan.trim().length < 10) {
      setGalat(teks('Penjelasan wajib diisi, minimal 10 karakter, supaya Admin tahu kenapa kamu mengajukan peninjauan cetak.'))
      return
    }
    setSibuk(true)
    try {
      await mintaSertifikat({ student, ...(peringatan ? { penjelasan: penjelasan.trim() } : {}) })
      setPenjelasan('')
      setFormPeninjauan(false)
    } catch (e) {
      setGalat(teks(e.message))
    } finally {
      setSibuk(false)
    }
  }

  async function cetak() {
    setSibuk(true)
    setGalat('')
    try {
      // Gambar desain dimuat lebih dulu, supaya gambar yang gagal dimuat tidak terhitung sebagai satu kali cetak.
      const desain = await siapkanDesainCetak()
      // Server mencatat dan memeriksa dulu: akses yang baru dicabut ditolak walau halaman ini dimuat sebelumnya.
      await catatCetakSertifikat(permintaan.id, { aktor: student.name })
      flushSync(() => setMencetak(desain))
      await tungguHurufCetak()
      const selesai = () => {
        window.removeEventListener('afterprint', selesai)
        setMencetak(null)
      }
      window.addEventListener('afterprint', selesai)
      window.print()
    } catch (e) {
      setGalat(teks(e.message))
      segarkanData()
    } finally {
      setSibuk(false)
    }
  }

  return (
    <>
      {/* Lembar hanya dipasang selama dialog cetak yang dibuka tombol Cetak / Simpan PDF, jadi Ctrl+P biasa tidak
          menghasilkan sertifikat: setiap cetak tercatat, dan akses yang sudah dicabut tidak bisa dipakai. */}
      {bolehCetak && mencetak ? (
        <LembarCetak student={student} transkrip={t} desain={mencetak.desain} gambar={mencetak.gambar} />
      ) : (
        <p className="hidden p-8 text-[14px] text-black print:block">
          {teks('Sertifikat hanya bisa dicetak lewat tombol Cetak / Simpan PDF di halaman ini, setelah akses cetaknya disetujui.')}
        </p>
      )}

      <div className="space-y-6 print:hidden">
        <header className="judul-maju pt-2">
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-ink sm:text-[28px]">
            {teks('Sertifikat Pembinaan VIBE')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-2">
            {teks('Sertifikat butuh dua hal: kelayakan akademik dari nilaimu, dan izin cetak dari Admin.')}
          </p>
        </header>

        {/* ------------------------------- izin cetak ------------------------------ */}
        {/* Peringatan memakai permukaan padat: statusnya harus terbaca sama di atas apa pun. */}
        <section aria-labelledby="judul-izin" className={'kartu px-6 py-5 sm:px-7 ' + (peringatan ? 'kartu-peringatan' : '')}>
          <p id="judul-izin" className="text-[13.5px] font-bold text-ink">
            {teks('Izin cetak')}
          </p>

          <div className="mt-3 flex items-start gap-3">
            <TandaIzin keadaan={keadaan} />
            <div className="min-w-0 flex-1">
              <h2
                className={
                  'text-[20px] font-extrabold leading-tight tracking-tight ' +
                  (peringatan ? 'text-[color:var(--teks-kritis)]' : 'text-ink')
                }
              >
                {teks(JUDUL_IZIN[keadaan])}
              </h2>
              {KALIMAT_IZIN[keadaan] ? (
                <p id="alasan-cetak" className="mt-1 text-[14px] leading-relaxed text-ink-2">
                  {teks(kalimatIzin)}
                </p>
              ) : null}
            </div>
          </div>

          {/* Ditolak atau dicabut: hanya alasannya (dicabut sejak 12 Nov, ditolak sejak 18 Nov 2026); siapa yang
              memutuskan dan "Yang perlu dilakukan" tidak ditampilkan. */}
          {peringatan ? (
            <RincianAkses
              baris={[
                [
                  'Alasan',
                  (keadaan === 'ditolak' ? permintaan?.ditolak?.catatan : permintaan?.dicabut?.alasan) ||
                    teks('Alasannya belum dicatat.'),
                ],
              ]}
            />
          ) : null}

          {permintaanDitutup ? (
            <p className="mt-4 flex items-start gap-2 text-[14px] font-semibold leading-relaxed text-ink">
              <IconClock size={17} className="mt-0.5 shrink-0 text-ink-2" />
              {teks('Permintaan akses cetak sedang ditutup Super Admin untuk sementara. Tombolnya muncul lagi setelah dibuka.')}
            </p>
          ) : null}

          {/* Pengajuan peninjauan cetak (18 Nov 2026): isian penjelasan yang wajib baru muncul setelah tombol Ajukan
              peninjauan cetak diklik, lalu dikirim dengan Kirim pengajuan atau ditutup dengan Batal. Penjelasannya
              dibaca admin Kemahasiswaan dan Super Admin. Selama ditinjau tidak ada tombol sama sekali; tombol cetak
              baru muncul saat siap. */}
          {formPeninjauan && peringatan && !permintaanDitutup ? (
            <div className="mt-4 space-y-3">
              <label htmlFor="penjelasan-peninjauan" className="block">
                <span className="mb-1.5 block text-[14px] font-bold text-ink">{teks('Penjelasan pengajuan')}</span>
                <textarea
                  id="penjelasan-peninjauan"
                  className="field min-h-[84px] !py-2.5"
                  maxLength={1000}
                  autoFocus
                  value={penjelasan}
                  onChange={(e) => setPenjelasan(e.target.value)}
                  aria-describedby="penjelasan-peninjauan-bantuan"
                />
                <span id="penjelasan-peninjauan-bantuan" className="mt-1.5 block text-[13px] leading-relaxed text-ink-2">
                  {teks('Jelaskan kenapa kamu mengajukan peninjauan cetak, minimal 10 karakter. Penjelasan ini dibaca Admin dan Super Admin.')}
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={minta} disabled={sibuk} className="btn-primary inline-flex min-h-[44px] items-center gap-2">
                  <IconCheck size={17} />
                  {teks('Kirim pengajuan')}
                </button>
                <button type="button" onClick={tutupFormPeninjauan} disabled={sibuk} className="btn-ghost min-h-[44px]">
                  {teks('Batal')}
                </button>
              </div>
            </div>
          ) : ditinjau ? null : (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {bisaMinta && !permintaanDitutup ? (
                <button
                  ref={peringatan ? tombolPeninjauan : undefined}
                  type="button"
                  onClick={peringatan ? bukaFormPeninjauan : minta}
                  disabled={sibuk}
                  className="btn-primary inline-flex min-h-[44px] items-center gap-2"
                >
                  <IconCheck size={17} />
                  {teks(peringatan ? 'Ajukan peninjauan cetak' : 'Minta akses cetak')}
                </button>
              ) : null}
              {bolehCetak ? (
                <button type="button" onClick={cetak} disabled={sibuk} className="btn-primary inline-flex min-h-[44px] items-center gap-2">
                  <IconPrint size={17} />
                  {teks('Cetak / Simpan PDF')}
                </button>
              ) : null}
            </div>
          )}

          {galat ? (
            <p
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl bg-[color-mix(in_srgb,var(--critical)_10%,transparent)] px-3.5 py-3 text-[13px] font-semibold text-[color:var(--teks-kritis,var(--critical))]"
            >
              <IconAlert size={16} className="mt-px shrink-0" />
              {galat}
            </p>
          ) : null}

          {ditinjau || bolehCetak || peringatan ? null : <CatatanKaki>{teks(CATATAN_CETAK)}</CatatanKaki>}
        </section>

        {/* --------------------------- kelayakan akademik --------------------------- */}
        <section aria-labelledby="judul-kelayakan" className="kartu px-6 py-5 sm:px-7">
          <h2 id="judul-kelayakan" className="text-[17px] font-extrabold text-ink">
            {teks('Kelayakan akademik')}
          </h2>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
            {k.layak
              ? teks('Semua syarat terpenuhi.') +
                ' ' +
                teks('Nilai akhir {nilai}, predikat {huruf}.', { nilai: t.akhir.nilai, huruf: hurufMutu(t.akhir.nilai)?.huruf })
              : teks('{n} dari {total} syarat belum terpenuhi.', { n: k.gagal.length, total: k.syarat.length })}
          </p>
          <ul className="mt-2 divide-y divide-line">
            {k.syarat.map((s) => (
              <li key={s.id} className="flex items-start gap-3 py-3">
                <span className="mt-0.5 text-ink-2">{s.lolos ? <IconCheck size={18} /> : <IconX size={18} />}</span>
                <div className="min-w-0 flex-1">
                  {/* labelT/alasanT, bukan label/alasan: kalimat jadi yang berisi angka tidak ada di kamus, jadi dulu
                      tetap berbahasa Indonesia di mode Inggris. Sama seperti DetailMahasiswa di panel admin. */}
                  <p className="text-[14.5px] font-semibold text-ink">{teks(...s.labelT)}</p>
                  {!s.lolos && s.alasanT ? (
                    <p className="mt-0.5 text-[13px] leading-snug text-ink-2">{teks(...s.alasanT)}</p>
                  ) : null}
                </div>
                <StatusTeks kuat={!s.lolos}>{teks(s.lolos ? 'Terpenuhi' : 'Belum terpenuhi')}</StatusTeks>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

function TandaIzin({ keadaan }) {
  const Ikon =
    keadaan === 'ditolak' || keadaan === 'dicabut'
      ? IconAlert
      : keadaan === 'siap_dicetak'
        ? IconCheck
        : keadaan === 'menunggu_admin' || keadaan === 'menunggu_superadmin'
          ? IconClock
          : null
  if (!Ikon) return null
  return (
    <span
      className={
        'grid h-9 w-9 shrink-0 place-items-center rounded-xl ' +
        (Ikon === IconAlert ? 'tanda-peringatan' : 'bg-brand-soft text-brand-ink')
      }
    >
      <Ikon size={19} />
    </span>
  )
}

/** Baris berlabel di bawah judul status yang ditolak atau dicabut (kini hanya Alasan). `baris`: [kunci kamus label, isi]. */
function RincianAkses({ baris }) {
  const { t: teks } = useBahasa()
  return (
    <dl className="mt-4 grid gap-x-6 gap-y-2.5 border-t border-line pt-4 sm:grid-cols-[170px_minmax(0,1fr)]">
      {baris
        .filter(([, isi]) => isi)
        .map(([label, isi]) => (
          <div key={label} className="contents">
            <dt className="text-[14px] font-bold leading-relaxed text-ink">{teks(label)}</dt>
            <dd className="-mt-2 text-[14px] leading-relaxed text-ink sm:mt-0">{isi}</dd>
          </div>
        ))}
    </dl>
  )
}

