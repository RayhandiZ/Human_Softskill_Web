import { tangani } from '../../../../src/server/api'
import { simpanDesainSertifikat } from '../../../../src/server/desainSertifikat'

/* Menyimpan desain sertifikat dari menu Sertifikat: gambar latar, teks, dan letak isian. Hanya super admin. */
export const POST = (request) => tangani(request, ['superadmin'], simpanDesainSertifikat)
