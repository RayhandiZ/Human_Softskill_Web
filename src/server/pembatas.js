/**
 * Pembatas di memori server: paling banyak `perMenit` permintaan per 60 detik dan `perHari` per 24 jam untuk satu `id` (akun
 * untuk Asisten VIBE, alamat jaringan untuk pendaftaran). Mengembalikan fungsi `(id) => null | 'menit' | 'hari'`; null berarti
 * boleh dan dicatat. Batas ini per proses server.
 */
export function buatPembatas({ perMenit, perHari }, jam = () => Date.now()) {
  const jejak = new Map()
  return (id) => {
    const kini = jam()
    const daftar = (jejak.get(id) ?? []).filter((w) => kini - w < 86_400_000)
    jejak.set(id, daftar)
    if (daftar.length >= perHari) return 'hari'
    if (daftar.filter((w) => kini - w < 60_000).length >= perMenit) return 'menit'
    daftar.push(kini)
    // Bersih-bersih sesekali supaya yang sudah lama tidak meminta tidak menumpuk.
    if (jejak.size > 5000) for (const [k, v] of jejak) if (!v.length || kini - v[v.length - 1] >= 86_400_000) jejak.delete(k)
    return null
  }
}
