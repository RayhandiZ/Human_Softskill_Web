import { useEffect, useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import PilihanTurun from '../../../components/PilihanTurun'
import { IconAlert, IconArrowLeft, IconArrowRight } from '../../../components/Icons'
import { panelPengguna, useAuth } from '../../../lib/auth'
import { COHORTS, PROGRAMS, getAngkatan, semesterKalender } from '../../../lib/data'
import { NIM_PANJANG, SANDI_MIN, periksaPendaftaran, rapikanEmail } from '../../../lib/daftar'
import { useBahasa } from '../../../lib/bahasa'

/* Formulir pendaftaran mahasiswa di kartu halaman masuk (30 Nov 2026), tanpa alamat sendiri: dibuka dari kalimat "Belum
   memiliki akun? Daftar" (Masuk.jsx). Berhasil berarti langsung masuk. Aturan isiannya di src/lib/daftar.js, sama dengan
   server (src/server/daftar.js). */

const LABEL = 'mb-2 block text-[13px] font-bold text-ink'
const PETUNJUK = 'mt-2 text-[12.5px] leading-relaxed text-white/70'

function Isian({ label, petunjuk, children, className = '', ...sisa }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input id={id} className="field" aria-describedby={petunjuk ? id + '-petunjuk' : undefined} {...sisa} />
      {petunjuk ? (
        <p id={id + '-petunjuk'} className={PETUNJUK}>
          {petunjuk}
        </p>
      ) : null}
    </div>
  )
}

function Pilihan({ label, ...sisa }) {
  const id = useId()
  return (
    <div>
      <span id={id} className={LABEL}>
        {label}
      </span>
      <PilihanTurun labelOleh={id} kelasTombol="field" {...sisa} />
    </div>
  )
}

export default function FormDaftar({ email, onKembali }) {
  const { t, bahasa } = useBahasa()
  const router = useRouter()
  const { daftar } = useAuth()
  const [isian, setIsian] = useState({ email, nama: '', nim: '', prodi: '', angkatanId: '', sandi: '', ulang: '' })
  const [tampil, setTampil] = useState(false)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const judul = useRef(null)

  // Pembaca layar langsung membacakan bahwa kartunya berganti.
  useEffect(() => {
    judul.current?.focus()
  }, [])

  const pasang = (kunci) => (nilai) => setIsian((x) => ({ ...x, [kunci]: nilai }))
  const ketik = (kunci) => (e) => pasang(kunci)(e.target.value)
  // Angkatan yang sudah disahkan atau belum dimulai juga ditolak server.
  const angkatan = COHORTS.filter((c) => c.status !== 'terkunci' && semesterKalender(c.intake) >= 1).map((c) => c.id)
  const jenisSandi = tampil ? 'text' : 'password'

  async function kirim(e) {
    e.preventDefault()
    if (sibuk) return
    const { ulang, ...isi } = isian
    const masalah = periksaPendaftaran(isi) ?? (isi.sandi !== ulang ? 'Kedua kata sandi tidak sama.' : '')
    setGalat(masalah)
    if (masalah) return
    setSibuk(true)
    try {
      // Bahasa halaman ikut dikirim: email selamat datangnya memakai bahasa yang sama (src/server/laporAkun.js).
      router.replace(panelPengguna(await daftar({ ...isi, bahasa })))
    } catch (err) {
      setGalat(err.message)
      setSibuk(false)
    }
  }

  return (
    <div className="kaca-masuk p-6 sm:p-9">
      {/* Difokus lewat kode, jadi tanpa cincin fokus: judul bukan sesuatu yang bisa ditekan. */}
      <h2 ref={judul} tabIndex={-1} className="text-[26px] font-extrabold tracking-tight text-ink !outline-none">
        {t('Daftar akun mahasiswa')}
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-white/80">
        {t('Lengkapi data berikut untuk membuat akun.')}
      </p>

      <form onSubmit={kirim} className="mt-7 space-y-5" noValidate>
        <Isian
          label={t('Alamat email')}
          petunjuk={t('Hanya bisa memakai email student, yang berakhiran @student.umn.ac.id.')}
          type="email"
          autoComplete="username"
          value={isian.email}
          onChange={ketik('email')}
        />
        <Isian label={t('Nama lengkap')} autoComplete="name" maxLength={191} value={isian.nama} onChange={ketik('nama')} />
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-3">
          <Isian
            label="NIM"
            petunjuk={t('{n} angka, termasuk nol di depan.', { n: NIM_PANJANG })}
            inputMode="numeric"
            autoComplete="off"
            maxLength={NIM_PANJANG}
            placeholder="00000012345"
            value={isian.nim}
            onChange={ketik('nim')}
          />
          <Pilihan
            label={t('Angkatan')}
            value={isian.angkatanId}
            onChange={pasang('angkatanId')}
            options={angkatan}
            tampilkan={(id) => t(getAngkatan(id)?.label ?? id)}
            kosong={t('Pilih angkatan')}
          />
        </div>
        <Pilihan
          label={t('Program studi')}
          value={isian.prodi}
          onChange={pasang('prodi')}
          options={PROGRAMS.map((p) => p.program)}
          tampilkan={(x) => t(x)}
          kosong={t('Pilih program studi')}
        />
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-3">
          <Isian
            label={t('Kata sandi')}
            petunjuk={t('Minimal {n} karakter.', { n: SANDI_MIN })}
            type={jenisSandi}
            autoComplete="new-password"
            value={isian.sandi}
            onChange={ketik('sandi')}
          />
          <Isian label={t('Ulangi kata sandi')} type={jenisSandi} autoComplete="new-password" value={isian.ulang} onChange={ketik('ulang')} />
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-ink sm:min-h-[24px]">
          <input type="checkbox" checked={tampil} onChange={(e) => setTampil(e.target.checked)} className="h-4 w-4 accent-[var(--brand-ink)]" />
          {t('Tampilkan kata sandi')}
        </label>

        {galat ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-[color-mix(in_srgb,var(--critical)_10%,transparent)] px-3.5 py-3 text-[13px] font-semibold text-[var(--critical)]"
          >
            <IconAlert size={16} className="mt-px shrink-0" />
            {t(galat)}
          </p>
        ) : null}

        <button type="submit" className="btn tombol-masuk w-full py-3.5 text-white" disabled={sibuk} aria-busy={sibuk}>
          {sibuk ? <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" /> : null}
          <span>{t(sibuk ? 'Mendaftarkan…' : 'Daftar dan masuk')}</span>
          {sibuk ? null : <IconArrowRight size={17} className="panah-masuk" />}
        </button>
      </form>

      <button
        type="button"
        onClick={() => onKembali(rapikanEmail(isian.email))}
        className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-semibold text-brand-ink hover:underline sm:min-h-[24px]"
      >
        <IconArrowLeft size={15} className="shrink-0" />
        {t('Kembali ke halaman masuk')}
      </button>
    </div>
  )
}
