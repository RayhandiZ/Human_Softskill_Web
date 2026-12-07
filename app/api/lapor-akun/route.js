import { laporAkun } from '../../../src/server/laporAkun'
import { jawabGalat } from '../../../src/server/api'

/* Laporan "bukan saya yang mendaftar" dari tautan di email selamat datang pendaftaran. Tanpa sesi. { token } memeriksa tautan
   (jawabannya data akun itu), { token, lapor: true } melaporkannya ke Super Admin dan admin. POST, bukan GET, supaya pemindai
   tautan di layanan email tidak ikut melapor. Isinya di src/server/laporAkun.js. */
export async function POST(request) {
  try {
    return Response.json(await laporAkun(await request.json().catch(() => ({})), request))
  } catch (e) {
    return jawabGalat(e)
  }
}
