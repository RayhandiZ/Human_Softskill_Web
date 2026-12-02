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

/**
 * `desain`: desain tersimpan atau draf menu Sertifikat (null = bawaan). `gambar`: alamat gambar latar yang sudah termuat.
 * `pratinjau`: tampil di layar (menu Sertifikat), bukan hanya saat dicetak. `sunting(id)`: atribut tambahan setiap isian di
 * pratinjau yang bisa digeser.
 */
export default function LembarSertifikat({ student, transkrip: tr, desain = null, gambar = null, pratinjau = false, sunting = null }) {
  const { t, bahasa } = useBahasa()
  const d = desainLengkap(desain)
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
          <div key={id} data-isian={id} style={gayaIsian(id, d.tata[id])} {...(sunting ? sunting(id) : {})}>
            {isi[id]}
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
 */
export async function tungguHurufCetak(batas = 5000) {
  if (typeof document === 'undefined' || !document.fonts?.load) return
  const lembar = [...document.body.children].find((n) => n.classList.contains('lembar-sertifikat'))
  if (!lembar) return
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
