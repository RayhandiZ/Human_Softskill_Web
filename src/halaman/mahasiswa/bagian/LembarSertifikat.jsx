import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { IconLogo } from '../../../components/Icons'
import { CONFIG } from '../../../lib/config'
import { hurufMutu } from '../../../lib/scoring'
import { useBahasa } from '../../../lib/bahasa'
import { ELEMEN, desainLengkap, gayaIsian, isiPola, orientasiGambar, teksBahasa } from '../../../lib/desainSertifikat'
import { kelasHurufSertifikat } from './hurufSertifikat'

/* Lembar sertifikat A4 dalam ukuran kertas sebenarnya (milimeter). Isinya mengikuti desain yang disimpan Super Admin di
   menu Sertifikat: gambar latar unggahan, atau latar bawaan (bingkai dan logo UMN) bila belum ada, lalu setiap isian di
   letak, ukuran, dan warnanya sendiri. Dipakai halaman sertifikat mahasiswa dan Cetak Sertifikat di panel admin (lewat
   LembarCetak), jadi hasil cetaknya sama, dan pratinjau di menu Sertifikat Super Admin. Lihat README.md › Sertifikat ›
   Desain sertifikat. */

const nomorSertifikat = (student) =>
  'SRT/' + student.angkatanId + '/' + String(student.nim).slice(-5) + '/' + new Date().getFullYear()

/** Latar bawaan: bingkai ganda 12 mm dari tepi kertas dan logo UMN di atas tengah, seperti lembar sebelum ada desain. */
function LatarBawaan() {
  return (
    <>
      <div aria-hidden="true" className="absolute inset-[12mm] border-[3px] border-double border-black" />
      <div className="absolute left-1/2 top-[23.4mm] flex -translate-x-1/2 items-center gap-3">
        <IconLogo size={46} />
        <p className="text-left text-[11px] font-bold leading-tight tracking-[.12em]">
          UNIVERSITAS
          <br />
          MULTIMEDIA NUSANTARA
        </p>
      </div>
    </>
  )
}

// Nama yang tidak muat satu baris diperkecil paling jauh sampai separuh ukuran yang diatur; lebih panjang lagi, baru
// dipecah menjadi dua baris. Sisa 1,5% menampung selisih lebar huruf antara layar dan mesin cetak.
const SKALA_PAS_MIN = 0.5
const SISA_PAS = 0.985

/**
 * Ukuran huruf isian bertanda data-pas (nama mahasiswa) disesuaikan dengan panjang teksnya: ukuran yang diatur Super Admin
 * menjadi ukuran terbesar, dan nama yang lebih lebar dari kotaknya diperkecil sampai muat satu baris. Diukur dari tata
 * letak sebenarnya (huruf, tebal, kapital, jarak huruf), jadi isian yang belum tertata (lembar cetak yang tersembunyi)
 * dibiarkan; lembar itu disesuaikan tungguHurufCetak sebelum dialog cetak dibuka.
 */
export function pasIsian(akar) {
  for (const el of akar.querySelectorAll('[data-pas]')) {
    const teks = el.firstElementChild
    if (!teks || !el.getBoundingClientRect().width) continue
    const ukuran = Number(el.dataset.pas)
    const min = ukuran * SKALA_PAS_MIN
    let u = ukuran
    el.style.fontSize = u + 'pt'
    el.style.whiteSpace = 'nowrap'
    // Lebar teks sebanding dengan ukuran hurufnya; diulang karena pembulatan dan kerning tidak persis sebanding.
    for (let i = 0; i < 4 && u > min; i++) {
      const muat = el.getBoundingClientRect().width / teks.getBoundingClientRect().width
      if (muat >= 1) break
      u = Math.max(min, Math.floor(u * muat * SISA_PAS * 100) / 100)
      el.style.fontSize = u + 'pt'
    }
    if (teks.getBoundingClientRect().width > el.getBoundingClientRect().width) el.style.whiteSpace = ''
  }
}

/**
 * `desain`: desain tersimpan atau draf menu Sertifikat (null = bawaan). `gambar`: alamat gambar latar yang sudah termuat.
 * `pratinjau`: tampil di layar (menu Sertifikat), bukan hanya saat dicetak. `sunting(id)`: atribut tambahan setiap isian di
 * pratinjau yang bisa digeser.
 */
export default function LembarSertifikat({ student, transkrip: tr, desain = null, gambar = null, pratinjau = false, sunting = null }) {
  const { t, bahasa } = useBahasa()
  const d = desainLengkap(desain)
  const akar = useRef(null)

  // Disesuaikan ulang setiap kali digambar (nama, ukuran, lebar, atau huruf berubah), dan sesudah berkas huruf web selesai
  // diunduh, karena sebelum itu lebarnya diukur dengan huruf pengganti.
  useLayoutEffect(() => {
    if (akar.current) pasIsian(akar.current)
  })
  useEffect(() => {
    const huruf = typeof document !== 'undefined' ? document.fonts : null
    if (!huruf?.addEventListener) return
    const ulang = () => akar.current && pasIsian(akar.current)
    huruf.addEventListener('loadingdone', ulang)
    huruf.ready.then(ulang)
    return () => huruf.removeEventListener('loadingdone', ulang)
  }, [])
  const tanggal = new Date().toLocaleDateString(bahasa === 'en' ? 'en-GB' : 'id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const mutu = hurufMutu(tr.akhir.nilai)
  const teks = (k) => teksBahasa(d.teks[k], bahasa)

  const isi = {
    judul: teks('judul'),
    subjudul: teks('subjudul'),
    pengantar: teks('pengantar'),
    nama: student.name,
    identitas: t('NIM') + ' ' + student.nim + ' · ' + t(student.program) + ' · ' + t(student.faculty),
    kalimat: isiPola(teks('kalimat'), {
      nama: student.name,
      nim: student.nim,
      prodi: t(student.program),
      fakultas: t(student.faculty),
      aspek: tr.akhir.aspekTotal,
      semester: CONFIG.TOTAL_SEMESTER_PROGRAM,
      nilai: tr.akhir.nilai,
      huruf: mutu?.huruf ?? '',
      predikat: t(mutu?.label ?? ''),
    }),
    nomor: t('Nomor') + ': ' + nomorSertifikat(student),
    tanggal: d.teks.kota ? d.teks.kota + ', ' + tanggal : tanggal,
    ttd: (
      <>
        {d.tata.ttd.garis ? <span aria-hidden="true" className="mb-[1mm] block border-t border-current" /> : null}
        {d.teks.penandaTangan ? <span className="block font-bold">{d.teks.penandaTangan}</span> : null}
        <span className="block">{teks('jabatan')}</span>
      </>
    ),
  }

  return (
    <section
      ref={akar}
      className={
        'lembar-sertifikat ' +
        kelasHurufSertifikat +
        ' ' +
        (d.gambar && orientasiGambar(d.gambar) === 'potret' ? 'lembar-potret ' : '') +
        (pratinjau ? 'lembar-pratinjau' : 'hidden print:block')
      }
    >
      {d.gambar ? (
        gambar ? <img src={gambar} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain" /> : null
      ) : (
        <LatarBawaan />
      )}
      {ELEMEN.map(({ id }) =>
        d.tata[id].tampil ? (
          <div
            key={id}
            data-isian={id}
            data-pas={id === 'nama' ? d.tata.nama.ukuran : undefined}
            style={gayaIsian(id, d.tata[id])}
            {...(sunting ? sunting(id) : {})}
          >
            {id === 'nama' ? <span>{isi.nama}</span> : isi[id]}
          </div>
        ) : null,
      )}
    </section>
  )
}

/** Lembar yang dipasang langsung di <body> selama dialog cetak terbuka; index.css menyembunyikan isi <body> lainnya. */
export function LembarCetak(props) {
  if (typeof document === 'undefined') return null
  return createPortal(<LembarSertifikat {...props} />, document.body)
}

/**
 * Menunggu berkas huruf web isian lembar cetak termuat, paling lama `batas` milidetik, sebelum window.print(). Lembar cetak
 * tersembunyi di layar (hidden print:block), jadi peramban belum memuat hurufnya sendiri, dan tanpa penantian ini
 * sertifikat bisa tercetak dengan huruf pengganti. Nama keluarga diambil dari gaya terhitung, karena variabel CSS
 * next/font tidak bisa dipakai langsung di document.fonts.load. Huruf yang gagal dimuat tidak menahan pencetakan.
 * Sesudah hurufnya termuat, ukuran nama disesuaikan dengan panjangnya (pasIsian).
 */
export async function tungguHurufCetak(batas = 5000) {
  if (typeof document === 'undefined') return
  const lembar = [...document.body.children].find((n) => n.classList.contains('lembar-sertifikat'))
  if (!lembar) return
  if (document.fonts?.load) await muatHurufLembar(lembar, batas)
  pasLembarTersembunyi(lembar)
}

/**
 * Lembar cetak tersembunyi di layar (display none) tidak punya tata letak untuk diukur. Selama pasIsian ia ditata di luar
 * layar dan tidak terlihat, dengan lebar milimeter yang sama dengan kertasnya, lalu dikembalikan. Ukuran hasilnya tetap
 * menempel di isiannya saat dicetak.
 */
function pasLembarTersembunyi(lembar) {
  const lama = lembar.getAttribute('style')
  lembar.style.setProperty('display', 'block', 'important')
  lembar.style.setProperty('position', 'fixed', 'important')
  lembar.style.setProperty('left', '-10000px')
  lembar.style.setProperty('top', '0')
  lembar.style.setProperty('visibility', 'hidden')
  try {
    pasIsian(lembar)
  } finally {
    if (lama == null) lembar.removeAttribute('style')
    else lembar.setAttribute('style', lama)
  }
}

async function muatHurufLembar(lembar, batas) {
  const huruf = new Map()
  for (const el of lembar.querySelectorAll('[data-isian], [data-isian] *')) {
    const teks = el.textContent.trim()
    if (!teks) continue
    const g = getComputedStyle(el)
    const kunci = g.fontStyle + ' ' + g.fontWeight + ' 16px ' + g.fontFamily
    huruf.set(kunci, (huruf.get(kunci) ?? '') + teks)
  }
  const muat = [...huruf].map(([kunci, teks]) => document.fonts.load(kunci, teks).catch(() => []))
  let jeda
  await Promise.race([Promise.all(muat), new Promise((r) => (jeda = setTimeout(r, batas)))])
  clearTimeout(jeda)
}
