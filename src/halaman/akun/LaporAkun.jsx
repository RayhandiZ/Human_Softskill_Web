import { Fragment, useEffect, useRef, useState } from 'react'
import { IconAlert, IconCheck } from '../../components/Icons'
import KerangkaMasuk from '../../components/kerangka/KerangkaMasuk'
import { useBahasa } from '../../lib/bahasa'
import { useJudulTab } from '../../lib/judulTab'
import { KembaliMasuk, kirimJson } from './LupaSandi'

/* Laporan "bukan saya yang mendaftar" (7 Des 2026): halaman tujuan tautan di email selamat datang pendaftaran,
   /laporkan-akun#token=... Tokennya dibaca sekali dari bagian # alamat (bagian itu tidak pernah dikirim peramban ke server),
   dihapus dari bilah alamat, lalu diperiksa lewat POST. Laporannya baru dikirim sesudah tombolnya ditekan, karena layanan
   email biasa membuka tautan lebih dulu untuk memindainya. Lihat src/server/laporAkun.js dan README.md › Email selamat datang
   dan laporan akun. */

// Sama dengan TAUTAN_MATI di src/server/laporAkun.js.
const TAUTAN_MATI = 'Tautan laporan ini sudah tidak berlaku. Bila akun ini memang bukan milik Anda, hubungi Admin.'

export default function LaporAkun() {
  const { t } = useBahasa()
  useJudulTab(t('Laporkan akun'))
  // memeriksa → siap → selesai; sudah bila akun ini pernah dilaporkan; mati bila tautannya tidak berlaku.
  const [keadaan, setKeadaan] = useState('memeriksa')
  const [akun, setAkun] = useState(null)
  const [pesanMati, setPesanMati] = useState('')
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const token = useRef(null)
  const judul = useRef(null)

  useEffect(() => {
    // Dibaca sekali saja: efek ini berjalan dua kali di mode ketat React, dan sesudah yang pertama alamatnya sudah bersih.
    if (token.current === null) {
      token.current = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? ''
      if (window.location.hash) window.history.replaceState(null, '', '/laporkan-akun')
    }
    if (!token.current) {
      setKeadaan('mati')
      return undefined
    }
    let batal = false
    kirimJson('/api/lapor-akun', { token: token.current })
      .then((d) => {
        if (batal) return
        setAkun(d)
        setKeadaan(d.dilaporkan ? 'sudah' : 'siap')
      })
      .catch((e) => {
        if (batal) return
        setPesanMati(e.message)
        setKeadaan('mati')
      })
    return () => {
      batal = true
    }
  }, [])

  useEffect(() => {
    if (keadaan !== 'memeriksa') judul.current?.focus()
  }, [keadaan])

  async function laporkan() {
    if (sibuk) return
    setGalat('')
    setSibuk(true)
    try {
      setAkun(await kirimJson('/api/lapor-akun', { token: token.current, lapor: true }))
      setKeadaan('selesai')
    } catch (err) {
      // Tautan yang mati di tengah jalan (kedaluwarsa atau emailnya baru diganti) memindahkan halaman ke keadaan mati.
      if (err.message === TAUTAN_MATI) {
        setPesanMati(err.message)
        setKeadaan('mati')
      } else setGalat(err.message)
    } finally {
      setSibuk(false)
    }
  }

  const kelasJudul = 'text-[26px] font-extrabold tracking-tight text-ink outline-none'
  const baris = akun
    ? [
        [t('Email'), akun.email],
        [t('Nama'), akun.nama],
        [t('NIM'), akun.nim],
        [t('Program studi'), t(akun.prodi)],
        [t('Angkatan'), t(akun.angkatan)],
        [t('Didaftarkan'), akun.didaftarkan + ' WIB'],
      ]
    : []

  return (
    <KerangkaMasuk>
      <div className="kaca-masuk p-6 sm:p-9" aria-busy={keadaan === 'memeriksa'}>
        {keadaan === 'memeriksa' ? (
          <p role="status" className="flex items-center gap-3 text-[15px] font-semibold text-ink">
            <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-white/35 border-t-white" />
            {t('Memeriksa tautan…')}
          </p>
        ) : null}

        {keadaan === 'mati' ? (
          <>
            <h2 ref={judul} tabIndex={-1} className={kelasJudul}>{t('Tautan tidak berlaku')}</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-white/80">{t(pesanMati || TAUTAN_MATI)}</p>
            <p className="mt-3 text-[14px] leading-relaxed text-white/80">
              {t('Tautan laporan berlaku 30 hari sejak akun dibuat.')}
            </p>
          </>
        ) : null}

        {keadaan === 'siap' ? (
          <>
            <h2 ref={judul} tabIndex={-1} className={kelasJudul}>{t('Laporkan akun ini?')}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/80">
              {t('Akun VIBE berikut dibuat memakai email Anda. Laporkan bila Anda tidak pernah membuatnya. Laporan Anda diteruskan ke Admin dan Super Admin VIBE untuk diperiksa.')}
            </p>
            <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-[14px] leading-snug">
              {baris.map(([label, isi]) => (
                <Fragment key={label}>
                  <dt className="text-white/70">{label}</dt>
                  <dd className="break-words font-semibold text-ink">{isi}</dd>
                </Fragment>
              ))}
            </dl>

            {galat ? (
              <p
                role="alert"
                className="mt-6 flex items-start gap-2 rounded-xl bg-[color-mix(in_srgb,var(--critical)_10%,transparent)] px-3.5 py-3 text-[13px] font-semibold text-[var(--critical)]"
              >
                <IconAlert size={16} className="mt-px shrink-0" />
                {t(galat)}
              </p>
            ) : null}

            <button type="button" onClick={laporkan} className="btn tombol-masuk mt-7 w-full py-3.5 text-white" disabled={sibuk} aria-busy={sibuk}>
              {sibuk ? <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" /> : null}
              <span>{t(sibuk ? 'Melaporkan…' : 'Laporkan akun ini')}</span>
            </button>
            <p className="mt-4 text-[13px] leading-relaxed text-white/70">
              {t('Ini akun Anda sendiri? Tidak perlu melapor, tutup saja halaman ini.')}
            </p>
          </>
        ) : null}

        {keadaan === 'selesai' || keadaan === 'sudah' ? (
          <>
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-[var(--accent-ink)]">
              <IconCheck size={24} />
            </span>
            <h2 ref={judul} tabIndex={-1} className={'mt-5 ' + kelasJudul}>
              {t(keadaan === 'selesai' ? 'Laporan terkirim' : 'Akun ini sudah dilaporkan')}
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-white/80">
              {keadaan === 'selesai'
                ? t(
                    'Terima kasih. Laporan untuk akun {email} sudah diteruskan ke Admin dan Super Admin VIBE. Admin akan memeriksanya dan menghubungi Anda lewat email ini bila perlu.',
                    { email: akun.email },
                  )
                : t('Laporan untuk akun {email} sudah diterima pada {waktu} WIB dan diteruskan ke Admin VIBE. Anda tidak perlu melapor lagi.', {
                    email: akun.email,
                    waktu: akun.dilaporkan,
                  })}
            </p>
          </>
        ) : null}

        {keadaan !== 'memeriksa' ? <KembaliMasuk /> : null}
      </div>
    </KerangkaMasuk>
  )
}
