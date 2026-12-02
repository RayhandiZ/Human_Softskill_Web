/* Desain lembar sertifikat: gambar latar yang diunggah Super Admin (menu Sertifikat) beserta teks, letak, dan gaya setiap
   isian di atasnya. Dipakai layar (pratinjau dan lembar cetak) dan server (src/server/desainSertifikat.js), jadi bawaan
   dan aturannya hanya ditulis di sini. Tanpa desain tersimpan, sertifikat memakai latar bawaan VIBE (bingkai dan logo
   UMN) dengan isian bawaan di bawah. Lihat README.md › Sertifikat › Desain sertifikat. */

/* ----------------------------- penyimpanan ----------------------------- */

// Satu baris Konfigurasi untuk keterangan desain, lalu gambarnya dalam beberapa potongan base64. MariaDB XAMPP menolak
// satu kiriman di atas 1 MB (max_allowed_packet), jadi gambar beberapa MB tidak bisa disimpan dalam satu baris.
export const KUNCI_DESAIN = 'DESAIN_SERTIFIKAT'
export const AWALAN_POTONGAN = 'DESAIN_SERTIFIKAT.GAMBAR.'
export const PANJANG_POTONGAN = 512 * 1024

export const JENIS_GAMBAR = ['image/png', 'image/jpeg']
export const GAMBAR_MAKS = 4 * 1024 * 1024 // byte; peramban memperkecil gambar sampai paling besar 3 MB
export const GAMBAR_SASARAN = 3 * 1024 * 1024
export const SISI_MIN = 1000 // piksel, sisi panjang
export const SISI_MAKS = 7100
export const SISI_SIMPAN = 3508 // A4 300 dpi; gambar yang lebih besar diperkecil sebelum dikirim
export const NAMA_BERKAS_MAKS = 120

// A4 dalam milimeter. Lanskap atau potret mengikuti gambar latarnya; latar bawaan selalu lanskap.
export const KERTAS = { lanskap: { lebar: 297, tinggi: 210 }, potret: { lebar: 210, tinggi: 297 } }

export const orientasiGambar = (gambar) => (gambar && gambar.tinggi > gambar.lebar ? 'potret' : 'lanskap')

/* -------------------------------- isian -------------------------------- */

// Urutan di sini urutan daftar isian di layar. `teks`: kunci teks yang diubah dari isian ini (lihat TEKS_BAWAAN).
export const ELEMEN = [
  { id: 'judul', label: 'Judul', teks: ['judul'] },
  { id: 'subjudul', label: 'Subjudul', teks: ['subjudul'] },
  { id: 'pengantar', label: 'Kalimat pengantar', teks: ['pengantar'] },
  { id: 'nama', label: 'Nama mahasiswa', teks: [] },
  { id: 'identitas', label: 'NIM, program studi, dan fakultas', teks: [] },
  { id: 'kalimat', label: 'Kalimat capaian', teks: ['kalimat'] },
  { id: 'nomor', label: 'Nomor sertifikat', teks: [] },
  { id: 'tanggal', label: 'Tempat dan tanggal', teks: ['kota'] },
  { id: 'ttd', label: 'Penanda tangan', teks: ['penandaTangan', 'jabatan'] },
]
export const ID_ELEMEN = ELEMEN.map((e) => e.id)

// Teks dwibahasa { id, en }: sisi Inggris yang kosong memakai sisi Indonesia. Kota dan nama orang sama di kedua bahasa.
export const TEKS_DWIBAHASA = ['judul', 'subjudul', 'pengantar', 'kalimat', 'jabatan']
export const TEKS_TUNGGAL = ['kota', 'penandaTangan']

export const TEKS_BAWAAN = {
  judul: { id: 'Sertifikat', en: 'Certificate' },
  subjudul: { id: 'Program Pembinaan VIBE', en: 'VIBE Development Programme' },
  pengantar: { id: 'diberikan kepada', en: 'awarded to' },
  kalimat: {
    id: 'atas keberhasilannya menyelesaikan seluruh {aspek} aspek CPMK, Semester 1 sampai {semester}, dengan nilai akhir {nilai} dan predikat {huruf} ({predikat}).',
    en: 'for successfully completing all {aspek} CPMK aspects, Semester 1 to {semester}, with a final score of {nilai} and grade {huruf} ({predikat}).',
  },
  jabatan: { id: 'Head of Department', en: 'Head of Department' },
  kota: 'Tangerang',
  penandaTangan: '',
}

export const TEKS_MAKS = { judul: 80, subjudul: 150, pengantar: 80, kalimat: 400, jabatan: 120, kota: 60, penandaTangan: 120 }

// Isian yang boleh ditulis di kalimat capaian. Urutannya urutan tombol sisip di layar.
export const ISIAN_KALIMAT = ['nama', 'nim', 'prodi', 'fakultas', 'aspek', 'semester', 'nilai', 'huruf', 'predikat']

/** Kalimat dengan {isian} diganti nilainya. Isian yang tidak dikenal dibiarkan tertulis. */
export const isiPola = (pola, nilai) =>
  String(pola ?? '').replace(/\{(\w+)\}/g, (asli, k) => (nilai[k] == null ? asli : String(nilai[k])))

/** Isian di kalimat yang tidak ada di ISIAN_KALIMAT. */
export const isianAsing = (pola) =>
  [...String(pola ?? '').matchAll(/\{(\w*)\}/g)].map((m) => m[1]).filter((k) => !ISIAN_KALIMAT.includes(k))

/** Teks dwibahasa dalam bahasa `bahasa`; sisi Inggris yang kosong memakai sisi Indonesia. */
export const teksBahasa = (dua, bahasa) => (bahasa === 'en' && dua?.en?.trim() ? dua.en : dua?.id ?? '')

/* -------------------------------- letak -------------------------------- */

export const RATA = ['kiri', 'tengah', 'kanan']

/* Jenis huruf isian, berurutan tanpa kait, berkait, lalu sambung. Huruf web disajikan aplikasi sendiri lewat next/font
   (src/halaman/mahasiswa/bagian/hurufSertifikat.js), bukan diambil dari Google saat halaman dibuka; `keluarga` memakai
   variabel CSS-nya, dengan nama hurufnya sebagai cadangan. 'sans' dan 'serif' adalah id dua pilihan pertama, jadi desain
   yang tersimpan sebelum daftar ini bertambah tetap tercetak sama. Georgia satu-satunya huruf sistem: perangkat tanpa
   Georgia mencetaknya dengan huruf berkait penggantinya. Great Vibes dipilih karena paling mirip huruf sambung yang lazim
   di desain sertifikat (dibandingkan dengan contoh desain, 2 Des 2026). */
export const JENIS_HURUF = [
  { id: 'sans', nama: 'Plus Jakarta Sans', golongan: 'sans', keluarga: "var(--font-jakarta, 'Plus Jakarta Sans'), system-ui, 'Segoe UI', sans-serif" },
  { id: 'montserrat', nama: 'Montserrat', golongan: 'sans', keluarga: 'var(--font-montserrat, Montserrat), system-ui, sans-serif' },
  { id: 'serif', nama: 'Georgia', golongan: 'serif', keluarga: "Georgia, 'Times New Roman', Times, serif" },
  { id: 'playfair', nama: 'Playfair Display', golongan: 'serif', keluarga: "var(--font-playfair, 'Playfair Display'), Georgia, serif" },
  { id: 'cormorant', nama: 'Cormorant Garamond', golongan: 'serif', keluarga: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" },
  { id: 'baskerville', nama: 'Libre Baskerville', golongan: 'serif', keluarga: "var(--font-baskerville, 'Libre Baskerville'), Georgia, serif" },
  { id: 'cinzel', nama: 'Cinzel', golongan: 'serif', keluarga: 'var(--font-cinzel, Cinzel), Georgia, serif' },
  { id: 'great-vibes', nama: 'Great Vibes', golongan: 'sambung', keluarga: "var(--font-great-vibes, 'Great Vibes'), cursive" },
  { id: 'parisienne', nama: 'Parisienne', golongan: 'sambung', keluarga: 'var(--font-parisienne, Parisienne), cursive' },
  { id: 'alex-brush', nama: 'Alex Brush', golongan: 'sambung', keluarga: "var(--font-alex-brush, 'Alex Brush'), cursive" },
  { id: 'pinyon-script', nama: 'Pinyon Script', golongan: 'sambung', keluarga: "var(--font-pinyon-script, 'Pinyon Script'), cursive" },
  { id: 'allura', nama: 'Allura', golongan: 'sambung', keluarga: 'var(--font-allura, Allura), cursive' },
  { id: 'dancing-script', nama: 'Dancing Script', golongan: 'sambung', keluarga: "var(--font-dancing-script, 'Dancing Script'), cursive" },
]
export const HURUF = JENIS_HURUF.map((h) => h.id)
/** Keterangan satu jenis huruf; id yang tidak dikenal memakai Plus Jakarta Sans. */
export const jenisHuruf = (id) => JENIS_HURUF.find((h) => h.id === id) ?? JENIS_HURUF[0]
export const BATAS = { x: [0, 100], y: [0, 100], lebar: [5, 100], ukuran: [6, 72] }

const gaya = (x, y, ukuran, lain = {}) => ({
  tampil: true,
  x,
  y,
  lebar: 80,
  ukuran,
  rata: 'tengah',
  tebal: false,
  miring: false,
  kapital: false,
  huruf: 'sans',
  warna: '#000000',
  ...lain,
})

// Letak bawaan dalam persen kertas (titik tengah tegak isian; mendatar menurut rata), ukuran huruf dalam pt. Disalin dari
// lembar sertifikat sebelum ada desain unggahan, supaya sertifikat tanpa desain tercetak seperti dulu.
export const TATA_BAWAAN = {
  judul: gaya(50, 24.4, 30, { tebal: true, kapital: true }),
  subjudul: gaya(50, 30.2, 10.5),
  pengantar: gaya(50, 36.6, 10),
  nama: gaya(50, 41.9, 22.5, { tebal: true }),
  identitas: gaya(50, 46.6, 9.5),
  kalimat: gaya(50, 54.6, 10, { lebar: 55 }),
  nomor: gaya(9.8, 88.2, 9, { rata: 'kiri', lebar: 40 }),
  tanggal: gaya(79.4, 77.6, 9, { lebar: 30 }),
  ttd: gaya(79.4, 88.2, 9, { lebar: 21.4, garis: true }),
}

/* ------------------------------ merapikan ------------------------------ */

const angka = (v, [min, maks], bawaan) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.round(Math.min(maks, Math.max(min, n)) * 10) / 10 : bawaan
}
const pilihan = (v, daftar, bawaan) => (daftar.includes(v) ? v : bawaan)
const benar = (v, bawaan) => (typeof v === 'boolean' ? v : bawaan)
const warna = (v, bawaan) => (/^#[0-9a-f]{6}$/i.test(String(v ?? '')) ? String(v).toLowerCase() : bawaan)
const teks = (v, maks) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, maks)

/** Gaya satu isian yang sah: isian di luar batas dipotong ke batasnya, yang tidak dikenal memakai bawaan. */
export function rapikanGaya(id, g = {}) {
  const b = TATA_BAWAAN[id]
  const hasil = {
    tampil: benar(g.tampil, b.tampil),
    x: angka(g.x, BATAS.x, b.x),
    y: angka(g.y, BATAS.y, b.y),
    lebar: angka(g.lebar, BATAS.lebar, b.lebar),
    ukuran: angka(g.ukuran, BATAS.ukuran, b.ukuran),
    rata: pilihan(g.rata, RATA, b.rata),
    tebal: benar(g.tebal, b.tebal),
    miring: benar(g.miring, b.miring),
    kapital: benar(g.kapital, b.kapital),
    huruf: pilihan(g.huruf, HURUF, b.huruf),
    warna: warna(g.warna, b.warna),
  }
  if (id === 'ttd') hasil.garis = benar(g.garis, b.garis)
  return hasil
}

/** Teks dan letak yang sah dari kiriman layar atau isi basis data; yang hilang diisi bawaan. */
export function rapikanDesain({ teks: t = {}, tata = {} } = {}) {
  const hasilTeks = {}
  for (const k of TEKS_DWIBAHASA) {
    const v = t?.[k]
    hasilTeks[k] =
      v && typeof v === 'object'
        ? { id: teks(v.id, TEKS_MAKS[k]), en: teks(v.en, TEKS_MAKS[k]) }
        : { ...TEKS_BAWAAN[k] }
  }
  for (const k of TEKS_TUNGGAL) hasilTeks[k] = typeof t?.[k] === 'string' ? teks(t[k], TEKS_MAKS[k]) : TEKS_BAWAAN[k]
  return {
    teks: hasilTeks,
    tata: Object.fromEntries(ID_ELEMEN.map((id) => [id, rapikanGaya(id, tata?.[id])])),
  }
}

export const DESAIN_BAWAAN = rapikanDesain()

/**
 * Desain lengkap untuk dirender: `desain` null (belum pernah disimpan) menjadi latar bawaan dengan isian bawaan.
 * `gambar` keterangan gambar latarnya ({ jenis, lebar, tinggi, ukuran, nama }) atau null untuk latar bawaan.
 */
export function desainLengkap(desain) {
  const rapi = rapikanDesain(desain ?? {})
  return { ...rapi, gambar: desain?.gambar ?? null }
}

// Kalimat yang kosong pada isian yang tampil. Satu kalimat utuh per isian supaya bisa diterjemahkan dari kamus.
const PESAN_KOSONG = {
  judul: 'Teks judul masih kosong. Isi teksnya, atau sembunyikan judul dari sertifikat.',
  subjudul: 'Teks subjudul masih kosong. Isi teksnya, atau sembunyikan subjudul dari sertifikat.',
  pengantar: 'Kalimat pengantar masih kosong. Isi teksnya, atau sembunyikan isian itu dari sertifikat.',
  kalimat: 'Kalimat capaian masih kosong. Isi teksnya, atau sembunyikan isian itu dari sertifikat.',
  jabatan: 'Jabatan penanda tangan masih kosong. Isi jabatannya, atau sembunyikan penanda tangan dari sertifikat.',
}

/** Pesan masalah pertama pada desain yang sudah dirapikan, atau '' bila sah. Server memeriksa ulang dengan fungsi ini. */
export function periksaDesain({ teks: t, tata }) {
  for (const id of ['judul', 'subjudul', 'pengantar', 'kalimat']) {
    if (tata[id].tampil && !t[id].id) return PESAN_KOSONG[id]
  }
  if (tata.ttd.tampil && !t.jabatan.id) return PESAN_KOSONG.jabatan
  if (isianAsing(t.kalimat.id).length || isianAsing(t.kalimat.en).length) {
    return 'Kalimat capaian memuat isian dalam kurung kurawal yang tidak dikenal. Pakai isian dari daftar di bawah kalimatnya.'
  }
  if (!ID_ELEMEN.some((id) => tata[id].tampil)) {
    return 'Semua isian disembunyikan. Tampilkan minimal nama mahasiswa supaya sertifikatnya bermakna.'
  }
  return ''
}

export const samaDesain = (a, b) => JSON.stringify(rapikanDesain(a)) === JSON.stringify(rapikanDesain(b))

/* ------------------------------ pratinjau ------------------------------ */

/** Gaya CSS satu isian di atas kertas. `id` menentukan tebal judul (800, sisanya 700) dan jarak huruf kapitalnya. */
export function gayaIsian(id, g) {
  const geser = g.rata === 'kiri' ? '0' : g.rata === 'kanan' ? '-100%' : '-50%'
  return {
    position: 'absolute',
    left: g.x + '%',
    top: g.y + '%',
    width: g.lebar + '%',
    transform: 'translate(' + geser + ', -50%)',
    textAlign: g.rata === 'kiri' ? 'left' : g.rata === 'kanan' ? 'right' : 'center',
    fontSize: g.ukuran + 'pt',
    fontWeight: g.tebal ? (id === 'judul' ? 800 : 700) : 400,
    fontStyle: g.miring ? 'italic' : 'normal',
    textTransform: g.kapital ? 'uppercase' : 'none',
    letterSpacing: g.kapital ? (id === 'judul' ? '0.2em' : '0.08em') : 'normal',
    fontFamily: jenisHuruf(g.huruf).keluarga,
    color: g.warna,
    lineHeight: id === 'kalimat' ? 1.6 : 1.3,
    overflowWrap: 'anywhere',
  }
}

/* ------------------------------ gambar latar ----------------------------- */

/**
 * Lebar dan tinggi gambar PNG atau JPEG dari isi berkasnya (Uint8Array atau Buffer), atau null bila bukan keduanya.
 * Server memakainya supaya jenis dan ukuran gambar tidak dipercaya begitu saja dari kiriman layar.
 */
export function bacaUkuranGambar(b) {
  const u16 = (i) => (b[i] << 8) | b[i + 1]
  const u32 = (i) => ((b[i] << 24) >>> 0) + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3])
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    // PNG: tanda 8 byte, lalu potongan IHDR (panjang, nama, lebar, tinggi).
    if (String.fromCharCode(b[12], b[13], b[14], b[15]) !== 'IHDR') return null
    return { jenis: 'image/png', lebar: u32(16), tinggi: u32(20) }
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    // JPEG: telusuri penanda sampai bingkai SOF (C0–CF, kecuali C4 DHT, C8, dan CC DAC).
    let i = 2
    while (i + 8 < b.length) {
      if (b[i] !== 0xff) return null
      const m = b[i + 1]
      if (m === 0xff) {
        i++
        continue
      }
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
        i += 2
        continue
      }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { jenis: 'image/jpeg', lebar: u16(i + 7), tinggi: u16(i + 5) }
      }
      i += 2 + u16(i + 2)
    }
  }
  return null
}
