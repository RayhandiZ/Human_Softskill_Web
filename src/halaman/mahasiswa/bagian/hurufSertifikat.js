import {
  Alex_Brush,
  Allura,
  Cinzel,
  Cormorant_Garamond,
  Dancing_Script,
  Great_Vibes,
  Libre_Baskerville,
  Montserrat,
  Parisienne,
  Pinyon_Script,
  Playfair_Display,
} from 'next/font/google'

/* Huruf web pilihan desain sertifikat (JENIS_HURUF di src/lib/desainSertifikat.js). next/font mengunduhnya saat aplikasi
   dibangun dan menyajikannya dari aplikasi sendiri. preload: false, jadi berkas huruf baru diunduh peramban saat ada teks
   yang memakainya (pratinjau dan daftar Jenis huruf di menu Sertifikat, atau lembar cetak), bukan di setiap halaman.
   Lembar cetak tersembunyi di layar, jadi tungguHurufCetak (LembarSertifikat.jsx) memuatnya sebelum dialog cetak dibuka.
   Huruf berbobot tunggal (400) ditebalkan dan dimiringkan sendiri oleh peramban bila Tebal atau Miring dipilih.
   Pemanggilan next/font harus berupa objek tertulis langsung, jadi opsinya diulang di setiap baris. */

const montserrat = Montserrat({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-montserrat', display: 'swap', preload: false })
const playfair = Playfair_Display({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-playfair', display: 'swap', preload: false })
const cormorant = Cormorant_Garamond({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-cormorant', display: 'swap', preload: false })
const baskerville = Libre_Baskerville({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-baskerville', display: 'swap', preload: false })
const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', display: 'swap', preload: false })
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: '400', variable: '--font-great-vibes', display: 'swap', preload: false })
const parisienne = Parisienne({ subsets: ['latin'], weight: '400', variable: '--font-parisienne', display: 'swap', preload: false })
const alexBrush = Alex_Brush({ subsets: ['latin'], weight: '400', variable: '--font-alex-brush', display: 'swap', preload: false })
const pinyonScript = Pinyon_Script({ subsets: ['latin'], weight: '400', variable: '--font-pinyon-script', display: 'swap', preload: false })
const allura = Allura({ subsets: ['latin'], weight: '400', variable: '--font-allura', display: 'swap', preload: false })
const dancingScript = Dancing_Script({ subsets: ['latin'], variable: '--font-dancing-script', display: 'swap', preload: false })

/** Kelas yang memasang variabel CSS semua huruf di atas; dipasang di lembar sertifikat dan di daftar Jenis huruf. */
export const kelasHurufSertifikat = [
  montserrat,
  playfair,
  cormorant,
  baskerville,
  cinzel,
  greatVibes,
  parisienne,
  alexBrush,
  pinyonScript,
  allura,
  dancingScript,
]
  .map((h) => h.variable)
  .join(' ')
