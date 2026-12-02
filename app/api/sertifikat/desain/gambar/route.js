import { tangani } from '../../../../../src/server/api'
import { kirimGambarDesain } from '../../../../../src/server/desainSertifikat'

/* Gambar latar desain sertifikat untuk dicetak: admin, atau mahasiswa yang akses cetaknya sudah Siap dicetak
   (diperiksa di kirimGambarDesain). ?v= wajib sama dengan versi desain yang berlaku. */
export const GET = (request) => tangani(request, ['student', 'admin'], (pengguna, isi, req) => kirimGambarDesain(pengguna, req))
