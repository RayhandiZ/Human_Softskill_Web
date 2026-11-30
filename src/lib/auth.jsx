'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { modeLokal } from './modeData.js'
import { PENDAFTARAN, emailStudent } from './daftar'

const STORAGE_KEY = 'sk5c.session'

/* Panel admin dipegang Biro Kemahasiswaan dan Biro Humaniora, jadi semua akun admin bernama "Admin" (admin1, admin2,
   dan seterusnya tetap masuk dengan akunnya sendiri dan dibedakan lewat email). Nama ini juga dipakai server sebagai
   pelaku tindakan admin (petaAkun di src/server/muat.js). */
const ADMIN_PROFILE = {
  name: 'Admin',
  unit: 'Biro Kemahasiswaan & Humaniora',
  officer: 'Admin',
}

/* Super admin: wewenang tertinggi, berperan admin sehingga seluruh panel admin terbuka untuknya. */
const SUPER_ADMIN_PROFILE = {
  name: 'Super Admin',
  unit: 'Pengawas Sistem',
  /* Sama dengan nama yang dipakai server (petaNama di src/server/muat.js). */
  officer: 'Super Admin',
}

const AuthContext = createContext(null)

/* Tebakan dari domain hanya untuk petunjuk; peran yang berlaku dibaca dari basis data. */
const DOMAIN = [
  [/@student\.umn\.ac\.id$/i, 'student'],
  [/@lecturer\.umn\.ac\.id$/i, 'dosen'],
]

export function roleFromEmail(email) {
  const alamat = String(email ?? '').trim()
  for (const [pola, peran] of DOMAIN) if (pola.test(alamat)) return peran
  return 'admin'
}

const PANEL = { admin: '/admin', dosen: '/dosen', student: '/mahasiswa' }

export const panelUntuk = (role) => PANEL[role] ?? '/masuk'

/** Panel awal pemilik sesi: super admin punya panelnya sendiri; lihat README.md › Panel Super Admin. */
export const panelPengguna = (user) => (user?.superAdmin ? '/super' : panelUntuk(user?.role))

export const LABEL_PERAN = { admin: 'Admin', dosen: 'Dosen', student: 'Mahasiswa' }

/** Label peran pemilik sesi; super admin dibedakan dari admin biasa. */
export const labelPeran = (user) => (user?.superAdmin ? 'Super Admin' : LABEL_PERAN[user?.role])

const inisial = (nama) =>
  String(nama ?? '')
    .split(',')[0]
    .trim()
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()

function sesiDari(akun) {
  if (akun.peran === 'admin' && akun.superAdmin) {
    return {
      role: 'admin',
      superAdmin: true,
      kelolaMaster: true,
      email: akun.email,
      name: SUPER_ADMIN_PROFILE.name,
      initials: 'SA',
      subtitle: SUPER_ADMIN_PROFILE.unit,
    }
  }

  if (akun.peran === 'admin') {
    return {
      role: 'admin',
      // Izin lihat data master dari super admin; hanya menentukan tampilan Data Master, server tetap memeriksa.
      kelolaMaster: akun.kelolaMaster === true,
      email: akun.email,
      name: ADMIN_PROFILE.name,
      initials: 'A',
      subtitle: ADMIN_PROFILE.unit,
    }
  }

  if (akun.peran === 'dosen') {
    const d = akun.dosen
    return {
      role: 'dosen',
      nip: d.nip,
      email: akun.email,
      name: d.nama,
      initials: inisial(d.nama),
      subtitle: d.jabatan,
      sumber: d.sumber,
      semester: d.semester,
      prodi: d.prodi,
      fakultas: d.fakultas,
      // Angkatan yang diampu (id); kosong = angkatan yang sedang di semesternya. Lihat mahasiswaKelas di data.js.
      angkatan: d.angkatan ?? [],
      // Kelas yang diampu ([{ prodi, nama }]); kosong = semua mahasiswa prodinya.
      kelas: d.kelas ?? [],
    }
  }

  const m = akun.mahasiswa
  return {
    role: 'student',
    studentId: m.id,
    nim: m.nim,
    email: akun.email,
    name: m.nama,
    initials: inisial(m.nama),
    subtitle: m.prodi,
    cohort: m.angkatanId,
    semesterAktif: m.semesterAktif,
  }
}

/** POST ke pintu yang menjawab akun pemilik sesi. */
async function mintaSesi(alamat, isian, pesanGagal) {
  let jawaban
  try {
    jawaban = await fetch(alamat, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(isian),
    })
  } catch {
    throw new Error('Server tidak bisa dihubungi. Periksa koneksi, lalu coba lagi.')
  }
  const isi = await jawaban.json().catch(() => ({}))
  if (jawaban.ok && isi.akun) return isi.akun
  throw new Error(isi.galat ?? pesanGagal)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [siap, setSiap] = useState(false)

  /* Sesi dibaca sesudah komponen menempel; lihat README.md › Hidrasi. */
  useEffect(() => {
    if (!modeLokal()) {
      let batal = false
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
      }
      fetch('/api/sesi')
        .then(async (r) => {
          const isi = await r.json().catch(() => ({}))
          if (!batal) setUser(r.ok && isi.akun ? sesiDari(isi.akun) : null)
        })
        .catch(() => {
          if (!batal) setUser(null)
        })
        .finally(() => {
          if (!batal) setSiap(true)
        })
      return () => {
        batal = true
      }
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setUser(JSON.parse(raw))
    } catch {
    }
    setSiap(true)
    return undefined
  }, [])

  /* Tulis hanya setelah pembacaan awal; render pertama (user null) akan menghapus sesi. */
  useEffect(() => {
    if (!siap || !modeLokal()) return
    try {
      if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
    }
  }, [user, siap])

  const login = useCallback(async ({ email, password }) => {
    // Email student boleh tanpa kata sandi: yang belum terdaftar diberi tahu supaya mendaftar dulu.
    if (!email.trim() || (!password && !(PENDAFTARAN.buka && emailStudent(email)))) {
      throw new Error('Email dan kata sandi wajib diisi.')
    }
    const next = sesiDari(await mintaSesi('/api/masuk', { email, password }, 'Gagal masuk. Coba lagi.'))
    setUser(next)
    return next
  }, [])

  /* Mahasiswa mendaftar sendiri (src/server/daftar.js); berhasil berarti langsung masuk. */
  const daftar = useCallback(async (isian) => {
    const next = sesiDari(await mintaSesi('/api/daftar', isian, 'Gagal mendaftar. Coba lagi.'))
    setUser(next)
    return next
  }, [])

  /* Dipanggil saat NIM atau NIP akun ini ternyata sudah diganti Super Admin (PemuatData); gagal berarti sesi lama dipakai. */
  const segarkanSesi = useCallback(async () => {
    if (modeLokal()) return
    try {
      const jawaban = await fetch('/api/sesi')
      const isi = await jawaban.json()
      if (jawaban.ok && isi.akun) setUser(sesiDari(isi.akun))
    } catch {
    }
  }, [])

  const logout = useCallback(() => {
    if (!modeLokal()) fetch('/api/keluar', { method: 'POST' }).catch(() => {})
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, siap, login, daftar, logout, segarkanSesi, admin: user?.superAdmin ? SUPER_ADMIN_PROFILE : ADMIN_PROFILE }),
    [user, siap, login, daftar, logout, segarkanSesi],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}

/**
 * Penjaga peran: pindah rute di dalam efek dan tunggu sesi selesai dibaca. `superAdmin` hanya meloloskan admin
 * bertanda super admin; ini penjaga tampilan saja, pintu API tetap memeriksa ulang di server.
 */
export function RequireRole({ role, superAdmin = false, children }) {
  const { user, siap } = useAuth()
  const router = useRouter()

  const tujuan = !siap
    ? null
    : !user
      ? '/masuk'
      : user.role !== role || (superAdmin && !user.superAdmin)
        ? panelPengguna(user)
        : null

  useEffect(() => {
    if (tujuan) router.replace(tujuan)
  }, [tujuan, router])

  if (!siap || tujuan) return null
  return children
}
