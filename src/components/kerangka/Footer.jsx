import Link from 'next/link'
import { useTeks } from '../../lib/bahasa'
import { KONTAK_UMN, LAYANAN } from '../../lib/layanan'
import { TautanNav } from '../../lib/nav'
import LogoPdp from './LogoPdp'
import LogoVibe from './LogoVibe'

const KONTAK = [
  { teks: KONTAK_UMN.telepon.tampil, href: KONTAK_UMN.telepon.tautan },
  { teks: KONTAK_UMN.surel.tampil, href: KONTAK_UMN.surel.tautan },
]

/**
 * Pintasan footer dari butir menu panel, menurut urutan `alamat`. Diambil dari menu yang sudah disaring per peran, jadi
 * label dan hak aksesnya ikut menu; alamat yang tidak ada di menu peran itu dilewati.
 */
export function pintasanDari(menu, alamat) {
  return alamat
    .map((ke) => menu.find((m) => m.to === ke))
    .filter(Boolean)
    .map(({ to, label, icon }) => ({ ke: to, label, icon }))
}

function Kolom({ judul, kelas, children }) {
  return (
    <section className={kelas}>
      <h2 className="text-[16px] font-bold leading-6">{judul}</h2>
      <div className="mt-3.5 text-[14px] leading-5">{children}</div>
    </section>
  )
}

/**
 * Footer panel mahasiswa dan dosen, bersusun peta situs: kolom Pintasan, Helpdesk, dan Kontak, garis tegak, lalu merek di
 * kanan (kapsul logo, nama unit, tombol kontak); hak cipta di bawah garis. Susunannya mengikuti lebar footer sendiri
 * (index.css › footer panel). `pintasan`: [{ ke, label, icon }]; `tentang`: alamat halaman Tentang VIBE panel ini; bila
 * ada, logo VIBE di kapsul logo menjadi tautan ke sana.
 */
export default function Footer({ pintasan = [], kelasIsi = 'max-w-shell px-5 sm:px-6', tentang = null }) {
  const t = useTeks()
  const merekVibe = (
    <>
      <LogoVibe hiasan terang="tetap" className="h-[22px] w-auto shrink-0" />
      <span className="teks-vibe teks-vibe-putih text-[14px] font-extrabold tracking-tight text-[#0f766e]">
        VIBE
      </span>
    </>
  )
  return (
    <footer className="kaki-panel mt-12 bg-brand text-white print:hidden">
      <div className={'mx-auto ' + kelasIsi}>
        <div className="kaki-susun pb-8 pt-9">
          <div className="kaki-kolom">
            {pintasan.length > 0 ? (
              <Kolom judul={t('Pintasan')}>
                <ul className="kaki-pintasan">
                  {pintasan.map(({ ke, label, icon: Icon }) => (
                    <li key={ke}>
                      <Link href={ke} className="group flex w-fit items-center gap-2.5">
                        {Icon ? <Icon size={16} className="shrink-0" /> : null}
                        <span className="underline-offset-4 group-hover:underline">{t(label)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Kolom>
            ) : null}

            <Kolom judul={t('Helpdesk')} kelas="kaki-alamat">
              <address className="space-y-0.5 not-italic">
                <p>Gedung B, Lantai 3 Ruang B315</p>
                <p>Jl. Scientia Boulevard, Gading Serpong,</p>
                <p>kel. Curug Sangereng, Kec. Kelapa Dua,</p>
                <p>Kab. Tangerang, Prop. Banten 15811, Indonesia</p>
              </address>
            </Kolom>

            <Kolom judul={t('Kontak')}>
              <ul className="space-y-1.5">
                {KONTAK.map(({ teks, href }) => (
                  <li key={teks}>
                    <a href={href} className="underline-offset-4 hover:underline">
                      {teks}
                    </a>
                  </li>
                ))}
              </ul>
            </Kolom>
          </div>

          <span aria-hidden="true" className="kaki-garis" />

          <div className="kaki-merek">
            {/* Deretan logo UMN, VIBE, dan PDP di alas putih, juga di mode gelap, karena logo UMN dan PDP berwarna gelap. */}
            <div className="kapsul-logo flex w-fit items-center gap-3 rounded-full bg-white px-5 py-2 shadow-card">
              <img
                src="/logo-umn.png"
                width={114}
                height={192}
                alt="Universitas Multimedia Nusantara"
                draggable={false}
                className="h-9 w-auto shrink-0"
              />
              <span aria-hidden="true" className="h-7 w-px shrink-0 bg-[#d5d9e3]" />
              {tentang ? (
                <TautanNav
                  href={tentang}
                  end
                  aria-label={t('Tentang VIBE')}
                  title={t('Tentang VIBE')}
                  className="flex shrink-0 items-center gap-1 rounded-md transition-opacity hover:opacity-75"
                >
                  {merekVibe}
                </TautanNav>
              ) : (
                <span className="flex shrink-0 items-center gap-1">{merekVibe}</span>
              )}
              <span aria-hidden="true" className="h-7 w-px shrink-0 bg-[#d5d9e3]" />
              <LogoPdp className="h-9 w-auto shrink-0 text-[#082a52]" />
            </div>
            <p className="kaki-unit text-[14px] leading-relaxed">
              {t('Biro Kemahasiswaan & Humaniora')}
              <br />
              Universitas Multimedia Nusantara
            </p>
            {/* Saluran yang sama dengan panel tombol bantuan (LayananTambahan); nomor dan alamatnya tertulis di kolom Kontak. */}
            <ul className="kaki-saluran flex gap-2.5">
              {LAYANAN.map(({ id, ikon: Ikon, label, tautan, keluar }) => (
                <li key={id}>
                  <a
                    href={tautan}
                    target={keluar ? '_blank' : undefined}
                    rel={keluar ? 'noopener noreferrer' : undefined}
                    aria-label={t(label)}
                    title={t(label)}
                    className="grid h-9 w-9 place-items-center rounded-[10px] border border-white/30 transition hover:border-white/60 hover:bg-white/10"
                  >
                    <Ikon size={20} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="kaki-akhir border-t border-white/15 pb-5 pt-4 text-[14px]">
          <p>© Universitas Multimedia Nusantara</p>
          <p>Design by Rayhandi Zulmi</p>
        </div>
      </div>
    </footer>
  )
}
