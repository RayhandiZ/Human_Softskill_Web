'use client'

import { useEffect, useState } from 'react'

/* Bilah atas keempat panel (MahasiswaLayout, dan KerangkaKerja untuk dosen, admin, dan Super Admin): di puncak halaman
   kapsulnya memanjang, dan begitu halaman digulir lebih dari AMBANG ia menyusut selebar isi halaman. Ukuran dan geraknya
   di index.css › bilah atas yang menyusut. */

const AMBANG = 12

/** Atribut untuk kolom isi (pembungkus bilah atas dan <main>): `data-bilah` panjang atau susut, dan `data-bilah-gerak`
 *  begitu transisi boleh jalan. */
export function useBilahSusut() {
  const [susut, setSusut] = useState(false)
  const [gerak, setGerak] = useState(false)

  useEffect(() => {
    let bingkai = 0
    const baca = () => {
      bingkai = 0
      setSusut(window.scrollY > AMBANG)
    }
    // Paling banyak sekali per bingkai; React melewati render bila nilainya sama.
    const saatGulir = () => {
      if (!bingkai) bingkai = requestAnimationFrame(baca)
    }
    baca()
    /* Transisi baru dipasang sesudah keadaan awal tergambar (dua bingkai), supaya halaman yang dibuka di tengah, misalnya
       setelah muat ulang, tidak memperlihatkan bilah menyusut begitu tampil. */
    let siap = requestAnimationFrame(() => {
      siap = requestAnimationFrame(() => setGerak(true))
    })
    window.addEventListener('scroll', saatGulir, { passive: true })
    return () => {
      window.removeEventListener('scroll', saatGulir)
      cancelAnimationFrame(bingkai)
      cancelAnimationFrame(siap)
    }
  }, [])

  return { 'data-bilah': susut ? 'susut' : 'panjang', 'data-bilah-gerak': gerak ? '' : undefined }
}
