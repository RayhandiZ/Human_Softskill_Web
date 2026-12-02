import { tangani } from '../../../../src/server/api'
import { ubahDataAkun } from '../../../../src/server/ubahAkun'

/* Super admin mengubah data akun mahasiswa, dosen, atau admin: nama, NIM/NIP, email, dan sebagainya. */
export const POST = (request) => tangani(request, ['superadmin'], ubahDataAkun)
