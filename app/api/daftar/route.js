import { daftarMahasiswa } from '../../../src/server/daftar'
import { akunDariId } from '../../../src/server/masuk'
import { cookieSesi } from '../../../src/server/sesi'
import { jawabGalat } from '../../../src/server/api'

/* Mahasiswa mendaftar sendiri dari halaman masuk dengan email student. Tanpa sesi; berhasil berarti langsung masuk, dengan
   jawaban dan cookie yang sama seperti /api/masuk. Isinya di src/server/daftar.js. */
export async function POST(request) {
  try {
    const { id } = await daftarMahasiswa(await request.json().catch(() => ({})), request)
    return Response.json({ akun: await akunDariId(id) }, { headers: { 'Set-Cookie': await cookieSesi(id) } })
  } catch (e) {
    return jawabGalat(e)
  }
}
