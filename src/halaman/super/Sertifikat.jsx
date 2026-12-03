import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { Card, CardHeader, CatatanKaki, JudulHalaman, Select } from '../../components/Ui'
import { IconAlert, IconCertificate, IconCheck, IconEye, IconPrint, IconUndo, IconUpload, IconX } from '../../components/Icons'
import LembarSertifikat, { LembarCetak, tungguHurufCetak } from '../mahasiswa/bagian/LembarSertifikat'
import { kelasHurufSertifikat } from '../mahasiswa/bagian/hurufSertifikat'
import { desainSertifikatBerlaku, siapkanGambarDesain, simpanDesainSertifikat, useStore } from '../../lib/store'
import { getAspekList } from '../../lib/curriculum'
import { STUDENTS } from '../../lib/data'
import {
  BATAS,
  ELEMEN,
  GAMBAR_SASARAN,
  HURUF,
  ISIAN_KALIMAT,
  KERTAS,
  SISI_MIN,
  SISI_SIMPAN,
  TATA_BAWAAN,
  TEKS_BAWAAN,
  TEKS_MAKS,
  jenisHuruf,
  orientasiGambar,
  periksaDesain,
  rapikanDesain,
  samaDesain,
} from '../../lib/desainSertifikat'
import { useBahasa } from '../../lib/bahasa'

/* Menu Sertifikat Super Admin: mengunggah desain sertifikat (gambar latar PNG atau JPG) dan mengatur teks, letak, dan gaya
   setiap isian di atasnya. Desain yang tersimpan langsung dipakai setiap kali sertifikat dicetak, oleh mahasiswa maupun
   admin; alur akses cetaknya sendiri tidak berubah. Pratinjaunya lembar cetak yang sama (LembarSertifikat) dengan data
   contoh, diperkecil, jadi letak di layar sama dengan hasil cetak. Setiap penyimpanan tercatat di Log Aktivitas.
   Lihat README.md › Sertifikat › Desain sertifikat. */

const JENIS_DITERIMA = ['image/png', 'image/jpeg', 'image/webp']
const BERKAS_MAKS = 25 * 1024 * 1024
const RASIO_A4 = 297 / 210
const PX_PER_MM = 96 / 25.4

const LABEL_RATA = { kiri: 'Kiri', tengah: 'Tengah', kanan: 'Kanan' }
/* Nama huruf di daftar Jenis huruf ditulis dengan huruf itu sendiri. Huruf sambung diperbesar karena tingginya kecil, dan
   tidak ditebalkan: kebanyakan hanya punya satu bobot, jadi tebal pilihan terpilih akan ditebalkan tiruan oleh peramban. */
const gayaNamaHuruf = (id) => {
  const h = jenisHuruf(id)
  return h.golongan === 'sambung'
    ? { fontFamily: h.keluarga, fontSize: '1.3em', lineHeight: 1.1, fontWeight: 400 }
    : { fontFamily: h.keluarga }
}
const WARNA_CEPAT = [
  ['#000000', 'Hitam'],
  ['#374151', 'Abu tua'],
  ['#12508f', 'Biru UMN'],
  ['#ffffff', 'Putih'],
]
const LABEL_ISIAN_KALIMAT = {
  nama: 'nama',
  nim: 'NIM',
  prodi: 'program studi',
  fakultas: 'fakultas',
  aspek: 'jumlah aspek',
  semester: 'semester terakhir',
  nilai: 'nilai akhir',
  huruf: 'huruf mutu',
  predikat: 'predikat',
}

/* ------------------------------- gambar latar ------------------------------ */

class GalatGambar extends Error {
  constructor(pesan, isi = {}) {
    super(pesan)
    this.isi = isi
  }
}

const keBlob = (kanvas, jenis, mutu) => new Promise((selesai) => kanvas.toBlob(selesai, jenis, mutu))
const keDataUrl = (blob) =>
  new Promise((selesai, gagal) => {
    const baca = new FileReader()
    baca.onload = () => selesai(baca.result)
    baca.onerror = () => gagal(baca.error)
    baca.readAsDataURL(blob)
  })

/**
 * Berkas pilihan Super Admin menjadi gambar yang siap dikirim: digambar ulang di atas latar putih (bagian transparan tidak
 * menjadi hitam), diperkecil sampai sisi panjangnya paling besar 3508 piksel (A4, 300 dpi), lalu disimpan sebagai PNG bila
 * aslinya PNG dan muat 3 MB, atau JPEG. Server memeriksa ulang jenis dan ukurannya dari isi berkas.
 */
async function olahGambar(berkas) {
  if (!JENIS_DITERIMA.includes(berkas.type)) {
    throw new GalatGambar('Pilih gambar PNG atau JPG. Desain dalam PDF bisa diekspor menjadi PNG lebih dulu.')
  }
  if (berkas.size > BERKAS_MAKS) throw new GalatGambar('Berkasnya lebih dari 25 MB. Perkecil dulu, lalu unggah lagi.')
  const url = URL.createObjectURL(berkas)
  try {
    const img = new Image()
    img.src = url
    try {
      await img.decode()
    } catch {
      throw new GalatGambar('Gambar ini tidak bisa dibaca. Simpan ulang sebagai PNG atau JPG, lalu unggah lagi.')
    }
    const w = img.naturalWidth
    const h = img.naturalHeight
    if (Math.max(w, h) < SISI_MIN) {
      throw new GalatGambar(
        'Gambarnya terlalu kecil ({lebar} × {tinggi} piksel). Sisi panjangnya minimal 1000 piksel, idealnya 3508 piksel (A4, 300 dpi).',
        { lebar: w, tinggi: h },
      )
    }
    let skala = Math.min(1, SISI_SIMPAN / Math.max(w, h))
    while (Math.max(w, h) * skala >= SISI_MIN) {
      const lebar = Math.round(w * skala)
      const tinggi = Math.round(h * skala)
      const kanvas = document.createElement('canvas')
      kanvas.width = lebar
      kanvas.height = tinggi
      const ctx = kanvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, lebar, tinggi)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, lebar, tinggi)
      const calon = berkas.type === 'image/png' ? [await keBlob(kanvas, 'image/png')] : []
      calon.push(await keBlob(kanvas, 'image/jpeg', 0.92))
      const cocok = calon.find((b) => b && b.size <= GAMBAR_SASARAN)
      if (cocok) {
        return { dataUrl: await keDataUrl(cocok), jenis: cocok.type, lebar, tinggi, ukuran: cocok.size, nama: berkas.name }
      }
      skala *= 0.8
    }
    throw new GalatGambar('Gambar ini tetap lebih dari 3 MB setelah diperkecil. Simpan ulang dengan ukuran berkas lebih kecil, lalu unggah lagi.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

const sebutUkuran = (byte) => (byte >= 1024 * 1024 ? (byte / 1024 / 1024).toFixed(1) + ' MB' : Math.round(byte / 1024) + ' KB')

/** Catatan untuk gambar yang tetap bisa dipakai tetapi kurang pas: resolusi rendah, atau perbandingan sisinya bukan A4. */
function catatanGambar(g, t) {
  if (!g) return []
  const hasil = []
  if (Math.max(g.lebar, g.tinggi) < 2480) {
    hasil.push(
      t('Resolusinya {lebar} × {tinggi} piksel: cukup untuk layar, tetapi bisa kurang tajam saat dicetak. Idealnya 3508 × 2480 piksel.', {
        lebar: g.lebar,
        tinggi: g.tinggi,
      }),
    )
  }
  const rasio = Math.max(g.lebar, g.tinggi) / Math.min(g.lebar, g.tinggi)
  if (Math.abs(rasio - RASIO_A4) / RASIO_A4 > 0.03) {
    hasil.push(t('Perbandingan sisinya bukan A4, jadi ada tepi putih di sisi kertas. Gambarnya tetap utuh, tidak dipotong.'))
  }
  return hasil
}

/* --------------------------------- halaman --------------------------------- */

export default function Sertifikat() {
  useStore()
  const { t } = useBahasa()
  const tersimpan = desainSertifikatBerlaku()
  const galatServer = Boolean(tersimpan?.galat)
  const asal = useMemo(() => rapikanDesain(galatServer ? {} : tersimpan ?? {}), [tersimpan, galatServer])
  const versiTersimpan = galatServer ? null : tersimpan?.versi ?? 0

  const [draf, setDraf] = useState(asal)
  const [versiAsal, setVersiAsal] = useState(versiTersimpan)
  // undefined: gambar tersimpan tetap · null: kembali ke latar bawaan · objek: gambar baru yang belum disimpan.
  const [gambarBaru, setGambarBaru] = useState(undefined)
  // Alamat gambar desain tersimpan beserta versinya: alamat versi lain tidak pernah dipakai, jadi pratinjau tidak sempat
  // menampilkan gambar lama sesudah menyimpan gambar baru.
  const [gambarMuat, setGambarMuat] = useState({ versi: null, url: null })
  const [galatGambar, setGalatGambar] = useState('')
  const [pilih, setPilih] = useState('nama')
  const [sibuk, setSibuk] = useState(false)
  const [galat, setGalat] = useState('')
  const [pesan, setPesan] = useState('')
  const [mencetak, setMencetak] = useState(false)

  const gambarTersimpan = galatServer ? null : tersimpan?.gambar ?? null
  const versiGambar = gambarTersimpan ? versiTersimpan : null
  const urlTersimpan = versiGambar != null && gambarMuat.versi === versiGambar ? gambarMuat.url : null
  const gambarDraf = gambarBaru === undefined ? gambarTersimpan : gambarBaru
  const urlDraf = gambarBaru === undefined ? urlTersimpan : gambarBaru?.dataUrl ?? null
  const desainDraf = { ...draf, gambar: gambarDraf }
  const gambarBerubah = gambarBaru !== undefined && !(gambarBaru === null && !gambarTersimpan)
  const adaPerubahan = gambarBerubah || !samaDesain(draf, asal)
  const gambarSiap = !gambarDraf || Boolean(urlDraf)

  // Gambar tersimpan dimuat sekali per versi dari server. Sesudah menyimpan gambar baru, data URL-nya dipakai sampai
  // gambar dari server siap (lihat simpan()).
  useEffect(() => {
    if (versiGambar == null) return
    let batal = false
    setGalatGambar('')
    siapkanGambarDesain(desainSertifikatBerlaku())
      .then((url) => !batal && setGambarMuat({ versi: versiGambar, url }))
      .catch((e) => !batal && setGalatGambar(t(e.message)))
    return () => {
      batal = true
    }
  }, [versiGambar, t])

  // Desain yang disimpan Super Admin lain selagi halaman ini terbuka dipakai, asal belum ada perubahan di sini.
  useEffect(() => {
    if (versiTersimpan == null || versiTersimpan === versiAsal || adaPerubahan) return
    setDraf(asal)
    setVersiAsal(versiTersimpan)
  }, [versiTersimpan])

  // Menutup tab dengan perubahan yang belum disimpan meminta konfirmasi peramban.
  useEffect(() => {
    if (!adaPerubahan) return
    const tahan = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', tahan)
    return () => window.removeEventListener('beforeunload', tahan)
  }, [adaPerubahan])

  const ubahTata = (id, isi) => setDraf((d) => ({ ...d, tata: { ...d.tata, [id]: { ...d.tata[id], ...isi } } }))
  const ubahTeks = (k, isi) => setDraf((d) => ({ ...d, teks: { ...d.teks, [k]: isi } }))

  async function pilihBerkas(berkas) {
    if (!berkas) return
    setGalatGambar('')
    setPesan('')
    try {
      setGambarBaru(await olahGambar(berkas))
    } catch (e) {
      setGalatGambar(t(e.message, e.isi))
    }
  }

  function batalkan() {
    setDraf(asal)
    setVersiAsal(versiTersimpan)
    setGambarBaru(undefined)
    setGalat('')
    setGalatGambar('')
    setPesan('')
  }

  async function simpan() {
    if (sibuk) return
    const rapi = rapikanDesain(draf)
    const masalah = periksaDesain(rapi)
    if (masalah) {
      setGalat(t(masalah))
      return
    }
    setSibuk(true)
    setGalat('')
    setPesan('')
    try {
      const hasil = await simpanDesainSertifikat({ versi: versiAsal ?? 0, ...rapi, gambar: gambarBerubah ? gambarBaru : undefined })
      // Gambar yang baru disimpan sudah ada di memori; ia tampil sampai gambar yang sama dari server selesai dimuat, kecuali
      // gambar dari server sudah lebih dulu siap.
      const versiBaru = hasil.desain?.versi
      if (gambarBaru?.dataUrl && versiBaru != null) {
        setGambarMuat((g) => (g.versi === versiBaru ? g : { versi: versiBaru, url: gambarBaru.dataUrl }))
      }
      setDraf(rapikanDesain(hasil.desain ?? {}))
      setVersiAsal(hasil.desain?.versi ?? 0)
      setGambarBaru(undefined)
      setPesan(t('Desain sertifikat tersimpan. Sertifikat yang dicetak sesudah ini memakai desain ini.'))
    } catch (e) {
      setGalat(t(e.message))
    } finally {
      setSibuk(false)
    }
  }

  async function cetakContoh() {
    flushSync(() => setMencetak(true))
    await tungguHurufCetak()
    const selesai = () => {
      window.removeEventListener('afterprint', selesai)
      setMencetak(false)
    }
    window.addEventListener('afterprint', selesai)
    window.print()
  }

  // Data contoh untuk pratinjau dan Cetak contoh, bukan mahasiswa sungguhan: cetak contoh tidak boleh menjadi jalan pintas
  // mencetak sertifikat tanpa akses cetak. Ukuran nama menyesuaikan panjangnya sendiri (pasIsian), jadi satu nama cukup.
  const sampel = {
    name: t('Nama Mahasiswa'),
    nim: '00000012345',
    program: 'Sistem Informasi',
    faculty: 'Teknik & Informatika',
    angkatanId: '2023',
  }
  const transkripSampel = { akhir: { nilai: 84, aspekTotal: getAspekList().length } }

  return (
    <div className="space-y-6">
      <JudulHalaman
        judul={t('Sertifikat')}
        keterangan={t(
          'Unggah desain sertifikat dan atur letak data mahasiswa di atasnya. Desain yang tersimpan dipakai setiap kali sertifikat dicetak, oleh mahasiswa maupun Admin.',
        )}
        aksi={
          <button type="button" className="btn-ghost" onClick={cetakContoh} disabled={!gambarSiap || galatServer}>
            <IconPrint size={17} />
            {t('Cetak contoh')}
          </button>
        }
      />

      {galatServer ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-[color-mix(in_srgb,var(--critical)_10%,transparent)] px-4 py-3 text-[13.5px] font-semibold text-[var(--critical)]"
        >
          <IconAlert size={17} className="mt-0.5 shrink-0" />
          {t('Desain sertifikat tidak bisa dibaca dari server, jadi tidak bisa diubah sekarang. Muat ulang halaman sebentar lagi.')}
        </p>
      ) : null}

      <KartuDesain
        gambar={gambarDraf}
        baru={gambarBaru}
        tersimpan={tersimpan}
        galat={galatGambar}
        nonaktif={galatServer || sibuk}
        onBerkas={pilihBerkas}
        onBawaan={() => {
          setGalatGambar('')
          setGambarBaru(gambarTersimpan ? null : undefined)
        }}
        onBatalGambar={() => {
          setGalatGambar('')
          setGambarBaru(undefined)
        }}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Pratinjau
          desain={desainDraf}
          gambar={urlDraf}
          student={sampel}
          transkrip={transkripSampel}
          pilih={pilih}
          onPilih={setPilih}
          onGeser={(id, isi) => ubahTata(id, isi)}
        />
        <div className="space-y-6">
          <DaftarIsian
            tata={draf.tata}
            pilih={pilih}
            onPilih={setPilih}
            onTampil={(id, tampil) => ubahTata(id, { tampil })}
            onSemuaTampil={(tampil) =>
              setDraf((d) => ({ ...d, tata: Object.fromEntries(ELEMEN.map((e) => [e.id, { ...d.tata[e.id], tampil }])) }))
            }
          />
          <PenyuntingIsian
            key={pilih}
            id={pilih}
            draf={draf}
            onTata={(isi) => ubahTata(pilih, isi)}
            onTeks={ubahTeks}
            onBawaan={() => {
              const e = ELEMEN.find((x) => x.id === pilih)
              setDraf((d) => ({
                tata: { ...d.tata, [pilih]: { ...TATA_BAWAAN[pilih] } },
                teks: { ...d.teks, ...Object.fromEntries(e.teks.map((k) => [k, structuredClone(TEKS_BAWAAN[k])])) },
              }))
            }}
          />
        </div>
      </div>

      <CatatanKaki>
        {t('Pratinjau memakai data contoh, bukan mahasiswa sungguhan. Cetak contoh juga memakai data contoh dan desain yang sedang diubah, jadi letaknya bisa dicoba di kertas sebelum disimpan.')}
      </CatatanKaki>

      {/* Bilah simpan menempel di bawah layar selama ada perubahan; pesan berhasil tetap di tempatnya sesudah menyimpan. */}
      {adaPerubahan || galat || pesan ? (
        <div className={'z-20 ' + (adaPerubahan ? 'sticky bottom-3' : '')}>
          <div className="card flex flex-wrap items-center justify-between gap-3 px-4 py-3 shadow-[0_12px_32px_-12px_rgba(16,20,50,0.35)] sm:px-5">
            <div className="min-w-0 flex-1 text-[13.5px]">
              {galat ? (
                <p role="alert" className="flex items-start gap-2 font-semibold text-[var(--critical)]">
                  <IconAlert size={16} className="mt-0.5 shrink-0" />
                  {galat}
                </p>
              ) : pesan && !adaPerubahan ? (
                <p role="status" className="flex items-start gap-2 font-semibold text-ink">
                  <IconCheck size={16} className="mt-0.5 shrink-0 text-[var(--accent-ink)]" />
                  {pesan}
                </p>
              ) : (
                <p className="font-semibold text-ink">{t('Ada perubahan desain yang belum disimpan.')}</p>
              )}
            </div>
            {adaPerubahan ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-ghost" onClick={batalkan} disabled={sibuk}>
                  <IconUndo size={16} />
                  {t('Batalkan perubahan')}
                </button>
                <button type="button" className="btn-primary" onClick={simpan} disabled={sibuk || galatServer}>
                  <IconCheck size={16} />
                  {sibuk ? t('Menyimpan…') : t('Simpan desain')}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {mencetak ? <LembarCetak student={sampel} transkrip={transkripSampel} desain={desainDraf} gambar={urlDraf} /> : null}
    </div>
  )
}

/* ------------------------------- kartu desain ------------------------------ */

function KartuDesain({ gambar, baru, tersimpan, galat, nonaktif, onBerkas, onBawaan, onBatalGambar }) {
  const { t } = useBahasa()
  const masukan = useRef(null)
  const [diseret, setDiseret] = useState(false)
  const orientasi = gambar ? orientasiGambar(gambar) : 'lanskap'
  const catatan = catatanGambar(gambar, t)

  const keadaan =
    baru === null
      ? t('Kembali ke desain bawaan VIBE. Belum disimpan.')
      : baru
        ? t('Gambar baru, belum disimpan.')
        : gambar
          ? t('Desain unggahan yang sedang dipakai.')
          : t('Desain bawaan VIBE: bingkai ganda dan logo UMN.')

  return (
    <Card className="overflow-hidden">
      <CardHeader
        icon={IconCertificate}
        title={t('Desain sertifikat')}
        subtitle={t('Gambar latar seukuran A4. Isian seperti nama dan nilai diletakkan di atasnya oleh sistem saat dicetak.')}
      />
      <div className="card-pad grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 space-y-3">
          <p className="text-[13px] font-semibold text-ink-2">{keadaan}</p>
          {gambar ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13.5px]">
              <dt className="text-ink-2">{t('Berkas')}</dt>
              <dd className="min-w-0 truncate font-semibold text-ink" title={gambar.nama}>
                {gambar.nama}
              </dd>
              <dt className="text-ink-2">{t('Ukuran')}</dt>
              <dd className="font-semibold text-ink">
                {gambar.lebar} × {gambar.tinggi} {t('piksel')} · {sebutUkuran(gambar.ukuran)}
              </dd>
              <dt className="text-ink-2">{t('Kertas')}</dt>
              <dd className="font-semibold text-ink">{t(orientasi === 'potret' ? 'A4 potret' : 'A4 lanskap')}</dd>
            </dl>
          ) : (
            <p className="text-[13.5px] text-ink-2">{t('Kertas A4 lanskap.')}</p>
          )}
          {!baru && tersimpan?.diubah?.waktu ? (
            <p className="text-[12.5px] text-ink-3">
              {tersimpan.diubah.oleh
                ? t('Terakhir diubah {waktu} WIB oleh {oleh}.', { waktu: tersimpan.diubah.waktu, oleh: tersimpan.diubah.oleh })
                : t('Terakhir diubah {waktu} WIB.', { waktu: tersimpan.diubah.waktu })}
            </p>
          ) : null}
          {catatan.map((c) => (
            <p key={c} className="flex items-start gap-2 text-[13px] text-ink-2">
              <IconAlert size={15} className="mt-0.5 shrink-0 text-[var(--accent-ink)]" />
              {c}
            </p>
          ))}
          {galat ? (
            <p role="alert" className="flex items-start gap-2 text-[13px] font-semibold text-[var(--critical)]">
              <IconAlert size={15} className="mt-0.5 shrink-0" />
              {galat}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-1">
            {baru !== undefined ? (
              <button type="button" className="btn-ghost" onClick={onBatalGambar} disabled={nonaktif}>
                <IconUndo size={16} />
                {t(baru === null ? 'Batal kembali ke bawaan' : 'Batalkan gambar baru')}
              </button>
            ) : null}
            {gambar && baru === undefined ? (
              <button type="button" className="btn-ghost" onClick={onBawaan} disabled={nonaktif}>
                {t('Pakai desain bawaan')}
              </button>
            ) : null}
          </div>
        </div>

        {/* Area unggah: tombol berkas biasa, atau berkas yang diseret dari folder. */}
        <div
          className={
            'flex min-h-[168px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-5 py-6 text-center transition ' +
            (diseret ? 'border-[var(--brand-ink)] bg-brand-soft' : 'border-line bg-surface-2')
          }
          onDragOver={(e) => {
            if (nonaktif) return
            e.preventDefault()
            setDiseret(true)
          }}
          onDragLeave={() => setDiseret(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDiseret(false)
            if (!nonaktif) onBerkas(e.dataTransfer.files?.[0])
          }}
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface text-brand-ink">
            <IconUpload size={22} />
          </span>
          <button type="button" className="btn-primary" disabled={nonaktif} onClick={() => masukan.current?.click()}>
            {t(gambar ? 'Ganti gambar desain' : 'Unggah desain')}
          </button>
          <input
            ref={masukan}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            disabled={nonaktif}
            onChange={(e) => {
              onBerkas(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <p className="max-w-sm text-[12.5px] leading-relaxed text-ink-2">
            {t('atau seret berkasnya ke sini. PNG atau JPG, idealnya 3508 × 2480 piksel (A4 lanskap, 300 dpi) atau 2480 × 3508 untuk potret. Sisakan ruang kosong untuk nama dan isian lainnya.')}
          </p>
        </div>
      </div>
    </Card>
  )
}

/* -------------------------------- pratinjau -------------------------------- */

/**
 * Lembar cetak dalam ukuran sebenarnya, diperkecil selebar kolomnya. Isian yang tampil bisa diseret, atau dipilih lalu
 * digeser dengan tombol panah (Shift untuk langkah besar). Garis tengah muncul saat isian menempel di tengah kertas.
 */
function Pratinjau({ desain, gambar, student, transkrip, pilih, onPilih, onGeser }) {
  const { t } = useBahasa()
  const bingkai = useRef(null)
  const seret = useRef(null)
  const [skala, setSkala] = useState(0)
  const [diTengah, setDiTengah] = useState(false)
  // Jendela pratinjau besar; namanya diingat selama halaman terbuka, jadi membuka lagi memakai nama terakhir.
  const [besar, setBesar] = useState(false)
  const [namaBesar, setNamaBesar] = useState('')
  const tombolMata = useRef(null)
  const idPetunjuk = useId()
  const orientasi = desain.gambar ? orientasiGambar(desain.gambar) : 'lanskap'
  const kertas = KERTAS[orientasi]
  const lebarPx = kertas.lebar * PX_PER_MM

  // Diukur sebelum dilukis, supaya lembar tidak sempat tampil dalam ukuran penuhnya. Tanpa lebar terukur (DOM uji tanpa
  // tata letak), separuh ukuran dipakai.
  useLayoutEffect(() => {
    const el = bingkai.current
    if (!el) return
    const ukur = () => setSkala(el.clientWidth ? el.clientWidth / lebarPx : 0.5)
    ukur()
    if (typeof ResizeObserver === 'undefined') return
    const amati = new ResizeObserver(ukur)
    amati.observe(el)
    return () => amati.disconnect()
  }, [lebarPx])

  const labelIsian = (id) => t(ELEMEN.find((e) => e.id === id).label)

  function geser(id, x, y) {
    // Menempel ke garis tengah kertas bila kurang dari 0,8% darinya.
    const tengah = Math.abs(x - 50) < 0.8
    onGeser(id, {
      x: Math.round(Math.min(BATAS.x[1], Math.max(BATAS.x[0], tengah ? 50 : x)) * 10) / 10,
      y: Math.round(Math.min(BATAS.y[1], Math.max(BATAS.y[0], y)) * 10) / 10,
    })
    return tengah
  }

  const sunting = (id) => ({
    'data-isian': id,
    tabIndex: 0,
    role: 'button',
    'aria-pressed': pilih === id,
    'aria-label': labelIsian(id),
    'aria-describedby': idPetunjuk,
    className: 'isian-sunting' + (pilih === id ? ' isian-terpilih' : ''),
    onFocus: () => onPilih(id),
    onPointerDown: (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      onPilih(id)
      e.currentTarget.focus({ preventScroll: true })
      e.currentTarget.setPointerCapture?.(e.pointerId)
      const kotak = bingkai.current.getBoundingClientRect()
      seret.current = { id, x0: e.clientX, y0: e.clientY, gx: desain.tata[id].x, gy: desain.tata[id].y, kotak }
    },
    onPointerMove: (e) => {
      const s = seret.current
      if (!s || s.id !== id) return
      const x = s.gx + ((e.clientX - s.x0) / s.kotak.width) * 100
      const y = s.gy + ((e.clientY - s.y0) / s.kotak.height) * 100
      setDiTengah(geser(id, x, y))
    },
    onPointerUp: () => {
      seret.current = null
      setDiTengah(false)
    },
    onPointerCancel: () => {
      seret.current = null
      setDiTengah(false)
    },
    onKeyDown: (e) => {
      const arah = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!arah) return
      e.preventDefault()
      const langkah = e.shiftKey ? 5 : 0.5
      const g = desain.tata[id]
      onGeser(id, {
        x: Math.round(Math.min(100, Math.max(0, g.x + arah[0] * langkah)) * 10) / 10,
        y: Math.round(Math.min(100, Math.max(0, g.y + arah[1] * langkah)) * 10) / 10,
      })
    },
  })

  return (
    <Card className="overflow-hidden xl:sticky xl:top-[84px]">
      <CardHeader
        title={t('Pratinjau')}
        action={
          <button
            ref={tombolMata}
            type="button"
            onClick={() => setBesar(true)}
            aria-label={t('Lihat pratinjau dengan nama mahasiswa')}
            title={t('Lihat pratinjau dengan nama mahasiswa')}
            aria-haspopup="dialog"
            className="-my-2 grid h-9 w-9 place-items-center rounded-lg text-ink-2 transition hover:bg-surface-2 hover:text-brand-ink"
          >
            <IconEye size={20} />
          </button>
        }
      />
      {besar ? (
        <JendelaPratinjau
          desain={desain}
          gambar={gambar}
          student={student}
          transkrip={transkrip}
          nama={namaBesar}
          onNama={setNamaBesar}
          pemicu={tombolMata}
          onTutup={() => setBesar(false)}
        />
      ) : null}
      <div className="p-4 sm:p-5">
        <div
          ref={bingkai}
          // Garis tepinya bayangan, bukan border: dengan border, isi bingkai 2 px lebih sempit dari rasio A4-nya dan lembar
          // yang diperkecil terpotong sedikit di bawah.
          className="pratinjau-sertifikat relative mx-auto w-full overflow-hidden rounded-lg bg-white shadow-[0_0_0_1px_var(--border),0_1px_3px_rgba(16,20,50,0.08)]"
          style={{
            aspectRatio: kertas.lebar + ' / ' + kertas.tinggi,
            maxWidth: orientasi === 'potret' ? '440px' : undefined,
            '--skala': skala || 1,
          }}
        >
          {skala ? (
            <div style={{ width: kertas.lebar + 'mm', height: kertas.tinggi + 'mm', transform: 'scale(' + skala + ')', transformOrigin: '0 0' }}>
              <LembarSertifikat student={student} transkrip={transkrip} desain={desain} gambar={gambar} pratinjau sunting={sunting} />
            </div>
          ) : null}
          {diTengah ? <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[var(--accent)]" /> : null}
        </div>
      </div>
    </Card>
  )
}

/**
 * Pratinjau besar di jendela di atas halaman, dengan nama yang diketik atau dipilih dari daftar mahasiswa. Hanya namanya
 * yang berubah; NIM, prodi, dan nilai tetap data contoh, dan jendela ini tidak ikut tercetak, jadi bukan jalan pintas
 * mencetak sertifikat seseorang. Lembarnya diperkecil supaya utuh di layar, lebar maupun tingginya.
 */
function JendelaPratinjau({ desain, gambar, student, transkrip, nama, onNama, pemicu, onTutup }) {
  const { t } = useBahasa()
  const dialog = useRef(null)
  const kepala = useRef(null)
  const area = useRef(null)
  const kaki = useRef(null)
  const masukan = useRef(null)
  const tutup = useRef(onTutup)
  tutup.current = onTutup
  const [ukuran, setUkuran] = useState({ skala: 0, lebarKartu: null })
  const idJudul = useId()
  const idDaftar = useId()
  const kertas = KERTAS[desain.gambar ? orientasiGambar(desain.gambar) : 'lanskap']
  const lebarPx = kertas.lebar * PX_PER_MM
  const tinggiPx = kertas.tinggi * PX_PER_MM
  const daftarNama = useMemo(
    () => [...new Set(STUDENTS.map((s) => s.name?.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id')),
    [],
  )

  // Fokus ke kotak nama saat dibuka dan kembali ke tombol mata saat ditutup (tombolnya sendiri, karena Safari tidak
  // memfokuskan tombol yang diklik); Esc menutup, Tab berputar di dalam jendela.
  useEffect(() => {
    const asalFokus = pemicu?.current ?? document.activeElement
    const asalGulir = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    masukan.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        tutup.current()
        return
      }
      if (e.key !== 'Tab' || !dialog.current) return
      const bisa = [...dialog.current.querySelectorAll('input, button:not([tabindex="-1"])')]
      const pertama = bisa[0]
      const terakhir = bisa[bisa.length - 1]
      if (e.shiftKey && document.activeElement === pertama) {
        e.preventDefault()
        terakhir.focus()
      } else if (!e.shiftKey && document.activeElement === terakhir) {
        e.preventDefault()
        pertama.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = asalGulir
      document.removeEventListener('keydown', onKey)
      asalFokus?.focus?.()
    }
  }, [])

  // Skala dari tinggi layar yang tersisa sesudah kepala dan kaki jendela, lalu dari lebarnya; kartunya selebar lembar,
  // supaya tidak ada ruang kosong di kiri dan kanan saat tinggi layar yang membatasi. Tanpa tata letak (DOM uji), separuh.
  useLayoutEffect(() => {
    const ukur = () => {
      const d = dialog.current
      const a = area.current
      if (!d || !a || !d.clientWidth) {
        setUkuran({ skala: 0.5, lebarKartu: null })
        return
      }
      const n = (v) => parseFloat(v) || 0
      const gd = getComputedStyle(d)
      const ga = getComputedStyle(a)
      const padX = n(ga.paddingLeft) + n(ga.paddingRight)
      const tinggi =
        d.clientHeight -
        n(gd.paddingTop) -
        n(gd.paddingBottom) -
        kepala.current.offsetHeight -
        kaki.current.offsetHeight -
        n(ga.paddingTop) -
        n(ga.paddingBottom)
      const lebarLayar = Math.min(1120, d.clientWidth - n(gd.paddingLeft) - n(gd.paddingRight))
      const lebarKartu = Math.floor(Math.min(lebarLayar, (tinggi / tinggiPx) * lebarPx + padX))
      setUkuran({ skala: Math.max(0.1, (lebarKartu - padX) / lebarPx), lebarKartu })
    }
    ukur()
    window.addEventListener('resize', ukur)
    const amati = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ukur)
    amati?.observe(kepala.current)
    amati?.observe(kaki.current)
    return () => {
      window.removeEventListener('resize', ukur)
      amati?.disconnect()
    }
  }, [lebarPx, tinggiPx])

  const { skala, lebarKartu } = ukuran
  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby={idJudul}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 print:hidden"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => tutup.current()}
        className="absolute inset-0 h-full w-full cursor-default bg-black/60 animate-pudar"
      />
      <div
        className="relative flex max-w-full flex-col overflow-hidden rounded-2xl bg-surface shadow-pop animate-rise"
        style={{ width: lebarKartu ?? 'min(1120px, 100%)' }}
      >
        <div ref={kepala} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:px-5">
          <h2 id={idJudul} className="mr-auto text-[15px] font-bold text-ink">
            {t('Pratinjau sertifikat')}
          </h2>
          <label className="order-last flex w-full min-w-0 items-center gap-2.5 sm:order-none sm:w-[340px]">
            <span className="shrink-0 text-[13px] font-semibold text-ink-2">{t('Nama mahasiswa')}</span>
            <input
              ref={masukan}
              list={idDaftar}
              className="field min-w-0 !py-2"
              value={nama}
              maxLength={120}
              autoComplete="off"
              placeholder={t('Ketik atau pilih nama')}
              onChange={(e) => onNama(e.target.value)}
            />
            <datalist id={idDaftar}>
              {daftarNama.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </label>
          <button
            type="button"
            onClick={() => tutup.current()}
            aria-label={t('Tutup pratinjau')}
            className="grid h-9 w-9 place-items-center rounded-lg text-ink-2 transition hover:bg-surface-2 hover:text-ink"
          >
            <IconX size={20} />
          </button>
        </div>
        <div ref={area} className="p-3 sm:p-5">
          <div
            className="relative mx-auto overflow-hidden rounded-md bg-white shadow-[0_0_0_1px_var(--border)]"
            style={{ width: lebarPx * skala, height: tinggiPx * skala }}
          >
            {skala ? (
              <div style={{ width: kertas.lebar + 'mm', height: kertas.tinggi + 'mm', transform: 'scale(' + skala + ')', transformOrigin: '0 0' }}>
                <LembarSertifikat
                  student={{ ...student, name: nama.trim() || student.name }}
                  transkrip={transkrip}
                  desain={desain}
                  gambar={gambar}
                  pratinjau
                />
              </div>
            ) : null}
          </div>
        </div>
        <p ref={kaki} className="border-t border-line px-4 py-2.5 text-[12.5px] leading-snug text-ink-2 sm:px-5">
          {t('Hanya nama yang berubah. NIM, program studi, dan nilai tetap data contoh.')}
        </p>
      </div>
    </div>,
    document.body,
  )
}

/* --------------------------------- isian --------------------------------- */

function DaftarIsian({ tata, pilih, onPilih, onTampil, onSemuaTampil }) {
  const { t } = useBahasa()
  const jumlahTampil = ELEMEN.filter((e) => tata[e.id].tampil).length
  const sebagian = jumlahTampil > 0 && jumlahTampil < ELEMEN.length
  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={t('Isian sertifikat')}
        subtitle={t('Centang yang dicantumkan. Pilih satu isian untuk mengubah teks, letak, dan gayanya.')}
      />
      {/* Kotak centang induk: tercentang bila semua isian dicantumkan, setengah bila sebagian. Selama masih ada yang
          tercentang, mengekliknya menghapus semua centang; bila tidak ada, mencentang semua. */}
      <label className="flex min-h-[44px] cursor-pointer items-center gap-1 border-b border-line bg-surface-2 pl-3 pr-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--brand-ink)]"
            ref={(n) => {
              if (n) n.indeterminate = sebagian
            }}
            checked={jumlahTampil === ELEMEN.length}
            onChange={() => onSemuaTampil(jumlahTampil === 0)}
          />
        </span>
        <span className="min-w-0 flex-1 px-2 text-[13.5px] font-bold text-ink">{t('Semua isian')}</span>
        <span className="shrink-0 text-[12px] font-semibold text-ink-3">
          {t('{n} dari {total} dicantumkan', { n: jumlahTampil, total: ELEMEN.length })}
        </span>
      </label>
      <ul className="divide-y divide-line">
        {ELEMEN.map((e) => (
          <li key={e.id} className={'flex items-center gap-1 pl-3 pr-2 ' + (pilih === e.id ? 'bg-brand-soft' : '')}>
            <label className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--brand-ink)]"
                checked={tata[e.id].tampil}
                onChange={(x) => onTampil(e.id, x.target.checked)}
                aria-label={t('Cantumkan {isian} di sertifikat', { isian: t(e.label) })}
              />
            </label>
            <button
              type="button"
              aria-pressed={pilih === e.id}
              onClick={() => onPilih(e.id)}
              className={
                'flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2 text-left text-[13.5px] transition ' +
                (pilih === e.id ? 'font-bold text-brand-ink' : 'font-semibold text-ink hover:bg-surface-2')
              }
            >
              <span className="min-w-0 truncate">{t(e.label)}</span>
              {!tata[e.id].tampil ? <span className="shrink-0 text-[12px] font-semibold text-ink-3">{t('Tidak dicantumkan')}</span> : null}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Isian angka yang boleh diketik bebas (misalnya "12," atau kosong sebentar); angkanya dipakai begitu sah. */
function IsianAngka({ label, nilai, min, maks, langkah, satuan, onUbah }) {
  const [teks, setTeks] = useState(String(nilai))
  const [fokus, setFokus] = useState(false)
  useEffect(() => {
    if (!fokus) setTeks(String(nilai))
  }, [nilai, fokus])
  const id = useId()
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block label">{label}</span>
      <span className="flex items-center gap-2">
        <input
          id={id}
          className="field !py-2.5"
          type="number"
          inputMode="decimal"
          min={min}
          max={maks}
          step={langkah}
          value={teks}
          onFocus={() => setFokus(true)}
          onBlur={() => {
            setFokus(false)
            setTeks(String(nilai))
          }}
          onChange={(e) => {
            setTeks(e.target.value)
            const n = Number(e.target.value.replace(',', '.'))
            if (e.target.value.trim() !== '' && Number.isFinite(n)) onUbah(Math.round(Math.min(maks, Math.max(min, n)) * 10) / 10)
          }}
        />
        {satuan ? <span className="shrink-0 text-[13px] font-semibold text-ink-2">{satuan}</span> : null}
      </span>
    </label>
  )
}

/** Teks dwibahasa: sisi Inggris boleh kosong, lalu sisi Indonesia yang dicetak untuk pembaca berbahasa Inggris. */
function IsianTeks({ label, nilai, maks, panjang = false, onUbah, onFokus }) {
  const { t } = useBahasa()
  const Tag = panjang ? 'textarea' : 'input'
  const atribut = panjang ? { rows: 4 } : {}
  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block label">{t('{isian} (Indonesia)', { isian: label })}</span>
        <Tag
          {...atribut}
          className="field !py-2.5"
          value={nilai.id}
          maxLength={maks}
          onFocus={(e) => onFokus?.('id', e.target)}
          onChange={(e) => onUbah({ ...nilai, id: e.target.value })}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block label">{t('{isian} (Inggris)', { isian: label })}</span>
        <Tag
          {...atribut}
          className="field !py-2.5"
          value={nilai.en}
          maxLength={maks}
          placeholder={t('Kosongkan untuk memakai teks Indonesia')}
          onFocus={(e) => onFokus?.('en', e.target)}
          onChange={(e) => onUbah({ ...nilai, en: e.target.value })}
        />
      </label>
    </div>
  )
}

function PenyuntingIsian({ id, draf, onTata, onTeks, onBawaan }) {
  const { t } = useBahasa()
  const elemen = ELEMEN.find((e) => e.id === id)
  const g = draf.tata[id]
  const terakhir = useRef({ sisi: 'id', el: null })

  // Rata kiri dan kanan menambatkan letak ke tepi kotak, rata tengah ke tengahnya; letaknya disesuaikan supaya kotaknya
  // tidak melompat saat rata diganti.
  function ubahRata(rata) {
    const kiri = g.rata === 'kiri' ? g.x : g.rata === 'kanan' ? g.x - g.lebar : g.x - g.lebar / 2
    const x = rata === 'kiri' ? kiri : rata === 'kanan' ? kiri + g.lebar : kiri + g.lebar / 2
    onTata({ rata, x: Math.round(Math.min(100, Math.max(0, x)) * 10) / 10 })
  }

  function sisipkan(k) {
    const { sisi, el } = terakhir.current
    const lama = draf.teks.kalimat[sisi] ?? ''
    // Kursor terakhir di kotak kalimat tetap tersimpan walau fokus pindah ke tombol ini; tanpa kotak, disisipkan di akhir.
    const awal = el ? el.selectionStart : lama.length
    const akhir = el ? el.selectionEnd : lama.length
    const baru = lama.slice(0, awal) + '{' + k + '}' + lama.slice(akhir)
    onTeks('kalimat', { ...draf.teks.kalimat, [sisi]: baru.slice(0, TEKS_MAKS.kalimat) })
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      const pos = awal + k.length + 2
      el.setSelectionRange(pos, pos)
    })
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader title={t(elemen.label)} subtitle={t('Ukuran dalam pt dan letak dalam persen kertas, sama di pratinjau dan hasil cetak.')} />
      <div className="card-pad space-y-5">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[13.5px] font-semibold text-ink sm:min-h-0">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--brand-ink)]"
            checked={g.tampil}
            onChange={(e) => onTata({ tampil: e.target.checked })}
          />
          {t('Cantumkan di sertifikat')}
        </label>

        {['judul', 'subjudul', 'pengantar'].includes(id) ? (
          <IsianTeks label={t('Teks')} nilai={draf.teks[id]} maks={TEKS_MAKS[id]} onUbah={(v) => onTeks(id, v)} />
        ) : null}

        {id === 'kalimat' ? (
          <div className="space-y-3">
            <IsianTeks
              label={t('Kalimat')}
              nilai={draf.teks.kalimat}
              maks={TEKS_MAKS.kalimat}
              panjang
              onUbah={(v) => onTeks('kalimat', v)}
              onFokus={(sisi, el) => {
                terakhir.current = { sisi, el }
              }}
            />
            <div>
              <p className="mb-2 text-[12.5px] leading-relaxed text-ink-2">
                {t('Isian dalam kurung kurawal diganti data mahasiswa saat dicetak. Klik untuk menyisipkannya di kalimat yang terakhir diketik.')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ISIAN_KALIMAT.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => sisipkan(k)}
                    title={t(LABEL_ISIAN_KALIMAT[k])}
                    className="min-h-[32px] rounded-lg border border-line bg-surface-2 px-2 font-mono text-[12px] font-semibold text-ink transition hover:border-[var(--brand-ink)] hover:text-brand-ink"
                  >
                    {'{' + k + '}'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {id === 'tanggal' ? (
          <label className="block">
            <span className="mb-1.5 block label">{t('Kota')}</span>
            <input
              className="field !py-2.5"
              value={draf.teks.kota}
              maxLength={TEKS_MAKS.kota}
              onChange={(e) => onTeks('kota', e.target.value)}
            />
            <span className="mt-1.5 block text-[12.5px] text-ink-2">{t('Tanggal cetak ditulis sesudahnya, mengikuti bahasa pencetak.')}</span>
          </label>
        ) : null}

        {id === 'ttd' ? (
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block label">{t('Nama penanda tangan')}</span>
              <input
                className="field !py-2.5"
                value={draf.teks.penandaTangan}
                maxLength={TEKS_MAKS.penandaTangan}
                placeholder={t('Boleh dikosongkan')}
                onChange={(e) => onTeks('penandaTangan', e.target.value)}
              />
            </label>
            <IsianTeks label={t('Jabatan')} nilai={draf.teks.jabatan} maks={TEKS_MAKS.jabatan} onUbah={(v) => onTeks('jabatan', v)} />
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[13.5px] font-semibold text-ink sm:min-h-0">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--brand-ink)]"
                checked={g.garis}
                onChange={(e) => onTata({ garis: e.target.checked })}
              />
              {t('Garis tanda tangan')}
            </label>
          </div>
        ) : null}

        {['nama', 'identitas', 'nomor'].includes(id) ? (
          <p className="text-[12.5px] leading-relaxed text-ink-2">
            {t('Isinya diambil dari data mahasiswa yang dicetak.')}
            {id === 'nama'
              ? ' ' +
                t('Ukurannya menyesuaikan panjang nama: nama pendek memakai ukuran huruf di bawah, nama yang lebih lebar dari kotaknya diperkecil supaya tetap satu baris.')
              : ''}
          </p>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <IsianAngka
            label={t('Ukuran huruf')}
            nilai={g.ukuran}
            min={BATAS.ukuran[0]}
            maks={BATAS.ukuran[1]}
            langkah={0.5}
            satuan="pt"
            onUbah={(ukuran) => onTata({ ukuran })}
          />
          <IsianAngka
            label={t('Lebar kotak')}
            nilai={g.lebar}
            min={BATAS.lebar[0]}
            maks={BATAS.lebar[1]}
            langkah={1}
            satuan="%"
            onUbah={(lebar) => onTata({ lebar })}
          />
          <IsianAngka
            label={t('Dari kiri')}
            nilai={g.x}
            min={BATAS.x[0]}
            maks={BATAS.x[1]}
            langkah={0.5}
            satuan="%"
            onUbah={(x) => onTata({ x })}
          />
          <IsianAngka
            label={t('Dari atas')}
            nilai={g.y}
            min={BATAS.y[0]}
            maks={BATAS.y[1]}
            langkah={0.5}
            satuan="%"
            onUbah={(y) => onTata({ y })}
          />
        </div>

        <div>
          <span className="mb-1.5 block label">{t('Rata')}</span>
          <div role="group" aria-label={t('Rata')} className="grid grid-cols-3 gap-1 rounded-xl border border-line p-0.5">
            {Object.entries(LABEL_RATA).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={g.rata === k}
                onClick={() => ubahRata(k)}
                className={
                  'min-h-[40px] rounded-[10px] text-[13px] font-bold transition ' +
                  (g.rata === k ? 'bg-brand-soft text-brand-ink' : 'text-ink-2 hover:bg-surface-2')
                }
              >
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {[
            ['tebal', 'Tebal'],
            ['miring', 'Miring'],
            ['kapital', 'Huruf kapital'],
          ].map(([k, label]) => (
            <label key={k} className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[13.5px] font-semibold text-ink sm:min-h-[36px]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--brand-ink)]"
                checked={g[k]}
                onChange={(e) => onTata({ [k]: e.target.checked })}
              />
              {t(label)}
            </label>
          ))}
        </div>

        <div>
          <Select
            label={t('Jenis huruf')}
            value={g.huruf}
            // Huruf sambung tidak tersambung bila ditulis kapital semua dan direnggangkan, jadi Huruf kapital dimatikan
            // saat beralih ke huruf sambung. Kotaknya tetap bisa dicentang lagi.
            onChange={(huruf) =>
              onTata(jenisHuruf(huruf).golongan === 'sambung' && g.kapital ? { huruf, kapital: false } : { huruf })
            }
            options={HURUF}
            tampilkan={(k) => jenisHuruf(k).nama}
            gayaPilihan={gayaNamaHuruf}
            className={kelasHurufSertifikat}
          />
          {jenisHuruf(g.huruf).golongan === 'sambung' && g.kapital ? (
            <p className="mt-1.5 text-[12.5px] leading-snug text-ink-2">
              {t('Huruf sambung yang ditulis kapital semua tidak tersambung. Matikan Huruf kapital bila hurufnya terlihat terpisah.')}
            </p>
          ) : null}
        </div>

        <div>
          <span className="mb-1.5 block label">{t('Warna')}</span>
          <div className="flex flex-wrap items-center gap-2">
            {WARNA_CEPAT.map(([w, label]) => (
              <button
                key={w}
                type="button"
                aria-pressed={g.warna === w}
                aria-label={t(label)}
                title={t(label)}
                onClick={() => onTata({ warna: w })}
                className={
                  'grid h-9 w-9 place-items-center rounded-full border transition ' +
                  (g.warna === w ? 'border-[var(--brand-ink)] ring-2 ring-[var(--brand-ink)] ring-offset-2 ring-offset-[var(--surface)]' : 'border-line')
                }
                style={{ backgroundColor: w }}
              />
            ))}
            <label className="flex items-center gap-2 text-[13px] font-semibold text-ink-2">
              <input
                type="color"
                value={g.warna}
                onChange={(e) => onTata({ warna: e.target.value })}
                className="h-9 w-11 cursor-pointer rounded-lg border border-line bg-surface p-0.5"
                aria-label={t('Warna lain')}
              />
              <span className="font-mono">{g.warna}</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button type="button" className="btn-ghost !px-3 !py-2 text-[13px]" onClick={() => onTata({ x: 50, rata: 'tengah' })}>
            {t('Tengahkan')}
          </button>
          <button type="button" className="btn-ghost !px-3 !py-2 text-[13px]" onClick={onBawaan}>
            <IconUndo size={15} />
            {t('Kembalikan isian ini ke bawaan')}
          </button>
        </div>
      </div>
    </Card>
  )
}
