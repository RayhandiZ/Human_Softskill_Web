import crypto from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { db } from './db.js'
import { GalatApi } from './api.js'
import { catatLog } from './log.js'
import { angkatanTersembunyi, waktuWib } from './muat.js'
import { alamatAplikasi, amankan, bolehCetakKonsol, kirimEmail, smtpSiap } from './email.js'
import { EN } from '../lib/teks.js'

/* Email selamat datang untuk mahasiswa yang mendaftar sendiri, dan laporan "bukan saya yang mendaftar" (7 Des 2026).

   Pendaftaran belum membuktikan kepemilikan email (daftar.js), jadi setiap akun yang baru dibuat dikabarkan ke email itu,
   lengkap dengan datanya dan tautan /laporkan-akun#token=... Pemilik email yang tidak pernah mendaftar bisa melapor lewat
   tautan itu. Laporannya tercatat di Log Aktivitas (LAPOR_AKUN) dan diteruskan lewat email ke Super Admin serta admin yang
   bisa melihat angkatan akun itu. Akunnya sendiri tidak diubah: Super Admin yang memeriksa dan, bila perlu, mencabut
   aksesnya di Akses Pengguna. Satu akun hanya dilaporkan sekali; tautan yang dibuka lagi menjawab "sudah dilaporkan".

   Token tautannya bertanda tangan dan berlaku 30 hari sejak akun dibuat, tanpa tabel baru. Kuncinya diturunkan dari
   AUTH_SECRET khusus untuk laporan, jadi token laporan tidak bisa dipakai sebagai cookie sesi (sesi.js), dan cookie sesi
   tidak bisa dipakai sebagai token laporan. Isinya id akun dan sidik email, bukan emailnya, dan tautannya mati bila email
   akun itu diganti. Token ditaruh di bagian # alamat, yang tidak pernah dikirim peramban ke server, jadi tidak tercatat di
   log server. Lihat README.md › Email selamat datang dan laporan akun. */

export const HARI_BERLAKU = 30
const SEHARI_DETIK = 24 * 60 * 60
const TUJUAN = 'vibe-lapor-akun'
export const TAUTAN_MATI = 'Tautan laporan ini sudah tidak berlaku. Bila akun ini memang bukan milik Anda, hubungi Admin.'
const SERTA = { mahasiswa: { include: { prodi: true, angkatan: true } } }

/** Kunci tanda tangan token laporan: turunan AUTH_SECRET, berbeda dari kunci cookie sesi. */
function kunci() {
  const rahasia = process.env.AUTH_SECRET
  if (!rahasia) throw new Error('AUTH_SECRET belum diatur di .env.')
  return crypto.createHmac('sha256', rahasia).update('VIBE: tautan laporan akun').digest()
}

/** Sidik email di dalam token: alamat emailnya tidak ikut tertulis di tautan. */
const sidikEmail = (email) => crypto.createHash('sha256').update(String(email).toLowerCase()).digest('base64url').slice(0, 22)

/** Token tautan laporan untuk `akun` ({ id, email }), berlaku HARI_BERLAKU hari sejak `sejak`. */
export async function buatTokenLapor(akun, sejak = new Date()) {
  const detik = Math.floor(sejak.getTime() / 1000)
  return new SignJWT({ e: sidikEmail(akun.email) })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(akun.id))
    .setAudience(TUJUAN)
    .setIssuedAt(detik)
    .setExpirationTime(detik + HARI_BERLAKU * SEHARI_DETIK)
    .sign(kunci())
}

/** Akun mahasiswa pemilik token, atau galat 400 bila tokennya rusak, kedaluwarsa, atau email akunnya sudah diganti. */
async function akunDariToken(token) {
  const t = typeof token === 'string' ? token.trim() : ''
  const k = kunci()
  let isi = null
  if (t.length >= 20 && t.length <= 1000) {
    try {
      isi = (await jwtVerify(t, k, { algorithms: ['HS256'], audience: TUJUAN })).payload
    } catch {
      isi = null
    }
  }
  const id = Number(isi?.sub)
  const akun = Number.isInteger(id) && id > 0 ? await db.pengguna.findUnique({ where: { id }, include: SERTA }) : null
  if (!akun || akun.peran !== 'MAHASISWA' || !akun.mahasiswa || sidikEmail(akun.email) !== isi.e) {
    throw new GalatApi(TAUTAN_MATI, 400)
  }
  return akun
}

/** Isian akun saat mendaftar, untuk email dan halaman laporan. Nama dan NIM diketik sendiri, jadi bisa saja milik orang lain. */
function dataAkun(akun, inggris = false) {
  const { nama, nim, prodi, angkatan } = akun.mahasiswa
  return {
    email: akun.email,
    nama,
    nim,
    prodi: inggris ? prodi.namaEn || EN[prodi.nama] || prodi.nama : prodi.nama,
    angkatan: inggris ? angkatan.labelEn || angkatan.label : angkatan.label,
  }
}

/* ------------------------------ pendaftaran ------------------------------ */

/**
 * Alamat dasar tautan email selamat datang. Diperiksa daftarMahasiswa SEBELUM akunnya dibuat: bila email tidak bisa dikirim
 * (produksi tanpa SMTP_HOST atau APP_URL), pendaftaran ditolak 503, supaya tidak ada akun yang dibuat tanpa kabar ke pemilik
 * emailnya. Di `next dev` tanpa SMTP_HOST, emailnya dicetak di konsol server (email.js).
 */
export function alamatEmailPendaftaran(request) {
  const asal = alamatAplikasi(request)
  if (!asal || (!smtpSiap() && !bolehCetakKonsol())) {
    console.error('Pendaftaran: ' + (!asal ? 'APP_URL' : 'SMTP_HOST') + ' belum diatur di .env.')
    throw new GalatApi('Pendaftaran belum bisa dipakai karena pengiriman email belum disiapkan. Hubungi Admin.', 503)
  }
  return asal
}

/**
 * Email selamat datang untuk akun yang baru dibuat (`akun` beserta mahasiswa, prodi, dan angkatannya), dalam bahasa yang dipilih
 * di halaman pendaftaran. Dikirim tanpa ditunggu dan tidak pernah melempar galat: akunnya sudah tersimpan, jadi email yang
 * gagal terkirim hanya dicatat di konsol server.
 */
export async function kirimSelamatDatang(akun, { asal, bahasa } = {}) {
  try {
    const inggris = bahasa === 'en'
    const isi = isiEmailSelamatDatang({
      ...dataAkun(akun, inggris),
      tautanMasuk: asal + '/masuk',
      tautanLapor: asal + '/laporkan-akun#token=' + (await buatTokenLapor(akun, akun.dibuat ?? new Date())),
      inggris,
    })
    kirimEmail({ ke: akun.email, ...isi }).catch((e) =>
      console.error('Pendaftaran: email selamat datang ke ' + akun.email + ' gagal dikirim: ' + (e?.message ?? e)),
    )
  } catch (e) {
    console.error('Pendaftaran: email selamat datang ke ' + akun.email + ' gagal disiapkan: ' + (e?.message ?? e))
  }
}

/* -------------------------------- laporan -------------------------------- */

const laporanPertama = (klien, penggunaId) =>
  klien.logAktivitas.findFirst({ where: { aksi: 'LAPOR_AKUN', aktorId: penggunaId }, orderBy: { id: 'asc' }, select: { waktu: true } })

/**
 * Tautan laporan. { token } hanya memeriksa: jawabannya data akun itu dan `dilaporkan` (waktu laporan pertama, atau null).
 * { token, lapor: true } melaporkan: dicatat LAPOR_AKUN atas nama akun itu (seperti DAFTAR_AKUN dan ATUR_ULANG_SANDI), lalu
 * Super Admin dan admin yang bisa melihat angkatannya dikabari lewat email. Laporan berikutnya tidak dicatat atau dikirim lagi.
 */
export async function laporAkun({ token, lapor } = {}, request) {
  const akun = await akunDariToken(token)
  const jawab = (waktu) => ({ ...dataAkun(akun), didaftarkan: waktuWib(akun.dibuat), dilaporkan: waktu ? waktuWib(waktu) : null })
  if (lapor !== true) return jawab((await laporanPertama(db, akun.id))?.waktu)

  const hasil = await db.$transaction(async (tx) => {
    // Baris akunnya dikunci lebih dulu: dari dua laporan serentak untuk akun yang sama, hanya satu yang tercatat dan dikirim.
    await tx.$queryRaw`SELECT id FROM Pengguna WHERE id = ${akun.id} FOR UPDATE`
    const lama = await laporanPertama(tx, akun.id)
    if (lama) return { waktu: lama.waktu, penerima: [] }
    const penerima = await penerimaLaporan(akun.mahasiswa.angkatanId)
    const { email, ...data } = dataAkun(akun)
    await catatLog(tx, {
      aktorId: akun.id,
      aksi: 'LAPOR_AKUN',
      target: 'akun ' + email,
      rincian: { ...data, didaftarkan: waktuWib(akun.dibuat), penerima: penerima.length },
    })
    return { waktu: (await laporanPertama(tx, akun.id)).waktu, penerima }
  })
  kirimLaporan(akun, hasil, request)
  return jawab(hasil.waktu)
}

/** Super Admin yang aktif, dan admin aktif yang bisa melihat angkatan `angkatanId` (akses angkatan admin, muat.js). */
async function penerimaLaporan(angkatanId) {
  const akun = await db.pengguna.findMany({
    where: { aktif: true, peran: { in: ['SUPER_ADMIN', 'ADMIN'] } },
    select: { id: true, email: true, peran: true },
    orderBy: { id: 'asc' },
  })
  const boleh = []
  for (const a of akun) {
    const tutup = a.peran === 'ADMIN' ? await angkatanTersembunyi({ id: a.id, peran: 'admin', superAdmin: false }) : null
    if (!tutup?.has(angkatanId)) boleh.push(a)
  }
  return boleh
}

/** Email laporan ke setiap penerima, satu per orang dan tanpa ditunggu; yang gagal terkirim dicatat di konsol server. */
function kirimLaporan(akun, { waktu, penerima }, request) {
  if (!penerima.length) return
  const isi = isiEmailLaporan({ ...dataAkun(akun), didaftarkan: akun.dibuat, dilaporkan: waktu, asal: alamatAplikasi(request) })
  for (const p of penerima) {
    kirimEmail({ ke: p.email, ...isi }).catch((e) => console.error('Laporan akun: email ke ' + p.email + ' gagal dikirim: ' + (e?.message ?? e)))
  }
}

/* ------------------------------- isi email ------------------------------- */

const KARTU = 'background:#ffffff;border:1px solid #e5e6f1;border-radius:16px;padding:28px'
const PARAGRAF = 'margin:0 0 18px;font-size:15px;line-height:1.55'
const KECIL = 'margin:0;font-size:13px;line-height:1.55;color:#545879'
const SUBJUDUL = 'margin:0 0 8px;font-size:13px;font-weight:700;color:#545879'

/** Waktu panjang dalam WIB untuk email laporan, misalnya "7 Desember 2026 pukul 14.05 WIB". */
const waktuPanjang = (d) =>
  new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long', timeStyle: 'short' }).format(d) + ' WIB'

/** Baris "Label : isi" yang rata, untuk versi teks polos. */
function tabelTeks(baris) {
  const lebar = Math.max(...baris.map(([label]) => label.length))
  return baris.map(([label, isi]) => label.padEnd(lebar) + ' : ' + isi).join('\n')
}

const tabelHtml = (baris) =>
  '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:0 0 22px;font-size:14px;line-height:1.45">' +
  baris
    .map(
      ([label, isi]) =>
        `<tr><td style="padding:5px 16px 5px 0;color:#545879;white-space:nowrap;vertical-align:top">${amankan(label)}</td>` +
        `<td style="padding:5px 0;font-weight:700;word-break:break-word">${amankan(isi)}</td></tr>`,
    )
    .join('') +
  '</table>'

const tombol = (tautan, label, warna = '#12508f') =>
  `<a href="${amankan(tautan)}" style="display:inline-block;background:${warna};color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 22px;border-radius:12px">${amankan(label)}</a>`

/** Kerangka HTML email VIBE, serupa email lupa kata sandi (lupaSandi.js). `isi` sudah berupa HTML yang aman. */
const halamanHtml = (isi) => `<!doctype html><html><body style="margin:0;background:#f4f5fb;font-family:Arial,Helvetica,sans-serif;color:#14162f">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<p style="margin:0 0 20px;font-size:22px;font-weight:800;color:#0f766e">VIBE</p>
${isi}
<p style="margin:8px 0 0;font-size:12px;color:#545879">VIBE, Universitas Multimedia Nusantara</p>
</div></body></html>`

/** Subjek, teks polos, dan HTML email selamat datang, dalam bahasa yang dipilih di halaman pendaftaran. */
export function isiEmailSelamatDatang({ email, nama, nim, prodi, angkatan, tautanMasuk, tautanLapor, inggris = false }) {
  const k = inggris
    ? {
        subjek: 'Welcome to VIBE: your account has been created',
        sapa: `Hello ${nama},`,
        buka:
          'Congratulations, your VIBE account has been created and is ready to use. With this account you can see your soft ' +
          'skill scores, transcript, and certificate.',
        data: 'Your account details',
        label: ['Email', 'Name', 'Student ID (NIM)', 'Study programme', 'Cohort'],
        masuk: 'Sign in to VIBE',
        jaga:
          'Keep your password private. If you forget it, use Forgot password on the sign-in page. If any of the details above ' +
          'are wrong, contact the VIBE admin.',
        bukan: 'Didn’t create this account?',
        bukanIsi:
          'If you never created this account, someone else may have used your email address. Report it so the VIBE admin can ' +
          'look into it.',
        lapor: 'Report this account',
        berlaku: `This report link is valid for ${HARI_BERLAKU} days.`,
        otomatis: 'This email was sent automatically when the account was created.',
      }
    : {
        subjek: 'Selamat, akun VIBE Anda berhasil dibuat',
        sapa: `Halo ${nama},`,
        buka:
          'Selamat, akun VIBE Anda berhasil dibuat dan sudah bisa langsung dipakai. Lewat akun ini Anda dapat melihat nilai soft ' +
          'skill, transkrip, dan sertifikat Anda.',
        data: 'Data akun Anda',
        label: ['Email', 'Nama', 'NIM', 'Program studi', 'Angkatan'],
        masuk: 'Masuk ke VIBE',
        jaga:
          'Jaga kerahasiaan kata sandi Anda. Bila lupa, pakai Lupa kata sandi di halaman masuk. Bila ada data di atas yang keliru, ' +
          'hubungi Admin VIBE.',
        bukan: 'Bukan Anda yang mendaftar?',
        bukanIsi:
          'Bila Anda tidak pernah membuat akun ini, mungkin ada orang lain yang memakai email Anda. Laporkan supaya Admin VIBE ' +
          'dapat memeriksanya.',
        lapor: 'Laporkan akun ini',
        berlaku: `Tautan laporan ini berlaku ${HARI_BERLAKU} hari.`,
        otomatis: 'Email ini dikirim otomatis saat akun dibuat.',
      }
  const baris = k.label.map((label, i) => [label, [email, nama, nim, prodi, angkatan][i]])
  const teks = [
    k.sapa,
    '',
    k.buka,
    '',
    k.data + ':',
    tabelTeks(baris),
    '',
    k.masuk + ':',
    tautanMasuk,
    '',
    k.jaga,
    '',
    k.bukan.toUpperCase(),
    k.bukanIsi,
    k.lapor + ':',
    tautanLapor,
    k.berlaku,
    '',
    k.otomatis,
    'VIBE, Universitas Multimedia Nusantara',
  ].join('\n')
  const html = halamanHtml(`<div style="${KARTU}">
<p style="${PARAGRAF}">${amankan(k.sapa)}</p>
<p style="${PARAGRAF}">${amankan(k.buka)}</p>
<p style="${SUBJUDUL}">${amankan(k.data)}</p>
${tabelHtml(baris)}
<p style="margin:0 0 22px">${tombol(tautanMasuk, k.masuk)}</p>
<p style="${KECIL}">${amankan(k.jaga)}</p>
</div>
<div style="margin-top:16px;background:#fff8f1;border:1px solid #f5d0b5;border-radius:16px;padding:24px 28px">
<p style="margin:0 0 8px;font-size:15px;font-weight:700;color:#9a3412">${amankan(k.bukan)}</p>
<p style="margin:0 0 18px;font-size:14px;line-height:1.55">${amankan(k.bukanIsi)}</p>
<p style="margin:0 0 12px">${tombol(tautanLapor, k.lapor, '#b42318')}</p>
<p style="${KECIL}">${amankan(k.berlaku)}</p>
<p style="margin:10px 0 0;font-size:12px;color:#545879;word-break:break-all">${amankan(tautanLapor)}</p>
</div>
<p style="margin:18px 0 0;font-size:12px;color:#545879">${amankan(k.otomatis)}</p>`)
  return { subjek: k.subjek, teks, html }
}

/** Subjek, teks polos, dan HTML email laporan untuk Super Admin dan admin, dalam bahasa Indonesia. */
export function isiEmailLaporan({ email, nama, nim, prodi, angkatan, didaftarkan, dilaporkan, asal }) {
  const subjek = 'Akun VIBE dilaporkan pemilik email: ' + email
  const buka =
    `Pemilik email ${email} melaporkan bahwa ia tidak pernah membuat akun VIBE berikut. Kemungkinan seseorang mendaftar ` +
    'memakai email orang lain.'
  const baris = [
    ['Nama', nama],
    ['NIM', nim],
    ['Email', email],
    ['Program studi', prodi],
    ['Angkatan', angkatan],
    ['Didaftarkan', waktuPanjang(didaftarkan)],
    ['Dilaporkan', waktuPanjang(dilaporkan)],
  ]
  const langkah = [
    'Periksa akun ini di Akses Pengguna (Super Admin). Bila memang bukan pemilik email yang mendaftar, cabut akses akunnya.',
    'Periksa juga nama dan NIM-nya: keduanya diketik sendiri saat mendaftar, jadi bisa saja milik mahasiswa lain.',
    'Hubungi pemilik email bila perlu memastikan datanya.',
  ]
  const catatan =
    'Laporan ini tercatat di Log Aktivitas dengan aksi "Akun dilaporkan pemilik email". Laporan tidak mengubah akunnya: ' +
    'aksesnya baru tercabut bila Super Admin mencabutnya.'
  const teks = [
    'Halo,',
    '',
    buka,
    '',
    'Akun yang dilaporkan:',
    tabelTeks(baris),
    '',
    'Yang perlu dilakukan:',
    ...langkah.map((l, i) => i + 1 + '. ' + l),
    '',
    catatan,
    ...(asal ? ['', 'Buka VIBE:', asal + '/masuk'] : []),
    '',
    'Email ini dikirim otomatis oleh VIBE.',
    'VIBE, Universitas Multimedia Nusantara',
  ].join('\n')
  const html = halamanHtml(`<div style="${KARTU}">
<p style="${PARAGRAF}">Halo,</p>
<p style="${PARAGRAF}">${amankan(buka)}</p>
<p style="${SUBJUDUL}">Akun yang dilaporkan</p>
${tabelHtml(baris)}
<p style="${SUBJUDUL}">Yang perlu dilakukan</p>
<ol style="margin:0 0 18px;padding-left:20px;font-size:14px;line-height:1.55">${langkah.map((l) => `<li style="margin:0 0 6px">${amankan(l)}</li>`).join('')}</ol>
<p style="${KECIL}">${amankan(catatan)}</p>
${asal ? `<p style="margin:22px 0 0">${tombol(asal + '/masuk', 'Buka VIBE')}</p>` : ''}
</div>
<p style="margin:18px 0 0;font-size:12px;color:#545879">Email ini dikirim otomatis oleh VIBE.</p>`)
  return { subjek, teks, html }
}
