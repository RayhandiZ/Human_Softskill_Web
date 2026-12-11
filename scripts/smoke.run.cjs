const { JSDOM } = require('jsdom')
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/', pretendToBeVisual: true })
const w = dom.window
w.matchMedia = (q) => ({ matches: false, media: q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} })
w.scrollTo = () => {}
for (const k of ['document','navigator','localStorage','HTMLElement','Element','Node','MutationObserver','requestAnimationFrame','cancelAnimationFrame','SVGElement','ResizeObserver','HTMLInputElement','HTMLSelectElement','HTMLImageElement','getComputedStyle','matchMedia','Image','FileReader','File','Blob','Event','MouseEvent','KeyboardEvent']) global[k] = w[k]
global.window = w
global.IS_REACT_ACT_ENVIRONMENT = true
w.IS_REACT_ACT_ENVIRONMENT = true
global.ResizeObserver = w.ResizeObserver || class { observe(){} unobserve(){} disconnect(){} }
w.ResizeObserver = global.ResizeObserver

const SESI = { student: JSON.stringify({ role:'student', studentId:'DEMO-2', email:'a@student.umn.ac.id', name:'X', initials:'RZ' }),
               admin:   JSON.stringify({ role:'admin',   email:'a@umn.ac.id', name:'Y', initials:'KH' }),
               dosen:   JSON.stringify({ role:'dosen',   email:'simon.petrus@lecturer.umn.ac.id', name:'Simon Petrus Wenehenubun, S.S., M.M.',
                                         initials:'SP', nip:'0312078801', sumber:'MK', semester:1, prodi:'Sistem Informasi' }),
               super:   JSON.stringify({ role:'admin', superAdmin:true, email:'super.admin@umn.ac.id', name:'Super Admin', initials:'SA' }) }

/* Tentang VIBE: halaman khusus tanpa bingkai panel, sama di panel mahasiswa dan dosen. Uji dibangun dengan NODE_ENV
   development, jadi makna yang kosong akan tampil sebagai kotak penanda. Teks maknanya sendiri tidak dicocokkan kata per
   kata, supaya uji tidak perlu diganti setiap kali kalimatnya diubah. */
const isiTentang = (panel) => [
  [/<h1[^>]*>Tentang VIBE<\/h1>/, 'judul halaman Tentang VIBE', true, true],
  [/Values[\s\S]*Intelligence[\s\S]*Behavior[\s\S]*Excellence/, 'empat kata VIBE berurutan'],
  [/Makna nama VIBE/, 'bagian makna nama'],
  // Urutan atribut bebas: React menulis src paling akhir pada <img>.
  [/<img(?=[^>]*src="\/logo-vibe\.png")(?=[^>]*alt="Logo VIBE")[^>]*>/, 'logo VIBE dengan teks alternatif', true, true],
  [/slot-makna|belum diisi/, 'semua makna sudah diisi: tidak ada kotak penanda', false, true],
  [/(?:[\s\S]*?class="makna-isi[^"]*"){7}/, 'ketujuh makna tampil (empat huruf, tiga bagian logo)', true, true],
  [/<aside/, 'halaman khusus: tanpa menu samping panel', false, true],
  [/class="tentang-bilah[^"]*"[\s\S]*?>Kembali</, 'bilah atas sendiri dengan tombol Kembali', true, true],
  [/class="titik-logo/, 'nomor bagian pada gambar logo', true, true],
  // Pembuka (bagian/PeralihanTentang.jsx) hanya berjalan sesudah tautan diklik; dibuka langsung, bagian atas menyusun sendiri.
  [/class="tentang-halaman tentang-sendiri tentang-hidup"/, 'dibuka langsung: bagian atas menyusun sendiri', true, true],
  [/peralihan-tentang/, 'tirai pembuka tidak tampil sebelum ada klik', false, true],
  [new RegExp('href="/' + panel + '/tentang"'), 'tidak ada tautan ke dirinya sendiri', false, true],
]

const ISI = {
  /* Lupa kata sandi (16 Nov 2026). Bawaan bahasa kedua rute ini Inggris seperti halaman masuk, jadi polanya dua bahasa. */
  '/lupa-sandi': [
    [/Lupa kata sandi|Forgot password/, 'judul lupa kata sandi'],
    [/<input[^>]*id="email-lupa"[^>]*type="email"/, 'kolom email', true, true],
    [/Kembali ke halaman masuk|Back to sign in/, 'jalan kembali ke halaman masuk'],
    [/sso\.umn\.ac\.id/, 'tanpa tautan SSO UMN (kata sandi VIBE disimpan sendiri)', false, true],
  ],
  '/atur-sandi': [
    [/Tautan tidak berlaku|Link no longer valid/, 'tanpa token: tautan tidak berlaku, formulir tidak tampil'],
    [/href="\/lupa-sandi"/, 'tautan untuk meminta tautan baru', true, true],
    [/autocomplete="new-password"/i, 'kolom sandi baru tidak tampil tanpa token', false, true],
  ],
  /* Laporan akun dari email selamat datang (7 Des 2026); bawaannya Inggris seperti halaman masuk. */
  '/laporkan-akun': [
    [/Tautan tidak berlaku|Link no longer valid/, 'tanpa token: tautan tidak berlaku'],
    [/Tautan laporan berlaku 30 hari|Report links are valid for 30 days/, 'masa berlaku tautan laporan disebut'],
    [/Laporkan akun ini|Report this account/, 'tombol lapor tidak tampil tanpa token', false],
    [/href="\/masuk"/, 'jalan kembali ke halaman masuk', true, true],
  ],
  '/mahasiswa/tentang': isiTentang('mahasiswa'),
  '/dosen/tentang': isiTentang('dosen'),
  '/mahasiswa': [
    [/<header[\s\S]*?aria-label="Menu aksesibilitas"/, 'tombol menu aksesibilitas di bilah atas', true, true],
    [/<aside(?:(?!<\/aside>)[\s\S])*?href="\/mahasiswa\/tentang"/, 'menu samping punya Tentang VIBE', true, true],
    [/<footer[\s\S]*?<a(?=[^>]*href="\/mahasiswa\/tentang")(?=[^>]*aria-label="Tentang VIBE")/, 'logo VIBE di footer menuju Tentang VIBE', true, true],
    /* Menu samping dan footer menempel di tepi layar, bukan kartu melayang (11 Nov 2026). */
    [/<aside[^>]*class="[^"]*\bp-4\b/, 'menu samping tidak lagi melayang (tanpa jarak ke tepi layar)', false, true],
    [/<footer[^>]*class="[^"]*(?:rounded|lg:mx-4|lg:mb-4)/, 'footer tidak lagi melayang (tanpa sudut bulat dan jarak tepi)', false, true],
    /* Kerangka panel kerja (bilah atas kapsul, susunan kartu) sengaja tidak menyentuh panel mahasiswa. */
    [/panel-kerja/, 'panel mahasiswa tidak memakai kerangka panel kerja', false, true],
    [/Nilai akhir/, 'ubin nilai akhir ada'],
    /* Ubin nilai akhir hanya angka dan grade-nya, dan ubin Aspek final dihapus (permintaan 26 Okt 2026); status dan
       dasar hitungnya tetap di Transkrip (R3, diperiksa npm run assert). */
    [/Nilai akhir\s*[\d.,]+\s*(?:Grade [A-E][+-]?|Belum Memenuhi)/, 'nilai akhir disertai grade di bawah angkanya'],
    [/Nilai akhir\s*[\d.,-]+\s*(?:Grade [A-E][+-]?|Belum Memenuhi)?\s*(?:Sementara|Final)\b/, 'nilai akhir tanpa status', false],
    [/berdasarkan \d+ dari \d+ aspek/, 'nilai akhir tanpa keterangan dasar hitung', false],
    [/Aspek final/, 'judul ubin tetap Aspek dinilai selama belum semuanya final', false],
    [/dinilai, \d+ final/, 'ringkasan lipatan HP tanpa jumlah aspek final', false],
    [/Capaian per area/, 'kartu Capaian per area sudah tidak ada (rinciannya di Transkrip)', false],
    [/Aspek dinilai[\s\S]{0,80}\/ \d+/, 'ubin jumlah aspek dinilai'],
    [/Semua \d+[\s\S]{0,60}Sudah lengkap \d+[\s\S]{0,60}Berjalan \d+[\s\S]{0,60}Belum dibuka \d+/, 'tab aspek lengkap dengan jumlahnya'],
    [/Perjalanan semester/, 'perjalanan semester ada'],
    /* Komponen yang belum dinilai pindah ke lonceng bilah atas — kartunya
       tidak boleh tertinggal di badan halaman. */
    [/<h2[^>]*>Belum dinilai<\/h2>/, 'kartu Belum dinilai tidak lagi di badan halaman', false, true],
    [/aria-label="\d+ komponen belum dinilai"/, 'lonceng Belum dinilai ada di bilah atas', true, true],
    [/Sertifikat[\s\S]{0,60}(Siap diunduh|Belum tersedia)/, 'status sertifikat tetap terlihat'],
    /* Ditambatkan ke elemen <footer>, bukan ke judul bagiannya: judulnya teks
       yang bebas diganti ("Pintasan" pernah menjadi "Short Cuts"), sedangkan
       keberadaan pintasannya sendiri yang ingin dijaga. */
    [/<footer[\s\S]*?Peta Perjalanan[\s\S]{0,900}Riwayat/, 'footer punya pintasan berikon', true, true],
    [/Helpdesk[\s\S]{0,300}vibe@umn\.ac\.id/, 'helpdesk dan kontak tercantum'],
    /* Nama lama tidak boleh tersisa; "Humaniora" di footer tidak ikut tertangkap karena polanya peka huruf. */
    [/>\s*VIBE\s*<\/span>/, 'merek VIBE di menu samping', true, true],
    [/HUMAN|[Hh]uman [Ss]kill/, 'nama lama Human Skill sudah tidak tampil', false],
    [/Akses Cepat/, 'tidak ada lagi blok tombol mati', false],
    /* Aksesoris rujukan yang sengaja tidak dibawa. */
    [/<input[^>]*type="search"/, 'tidak ada kotak pencarian hiasan', false, true],
    [/Upgrade|Kalender/, 'tidak ada kartu promosi atau kalender kosong', false],
  ],
  '/admin': [
    /* Menu aksesibilitas ada di keempat panel (README.md › Menu aksesibilitas). */
    [/<header[\s\S]*?aria-label="Menu aksesibilitas"/, 'tombol menu aksesibilitas di bilah atas', true, true],
    // Tentang VIBE hanya ada di panel mahasiswa dan dosen, jadi logo VIBE di footer admin bukan tautan.
    [/href="[^"]*\/tentang"/, 'tanpa tautan ke halaman Tentang VIBE yang tidak ada di panel admin', false, true],
    [/<aside[^>]*class="[^"]*\bp-4\b/, 'menu samping tidak lagi melayang (tanpa jarak ke tepi layar)', false, true],
    /* Kartu "Requires Review" dilebur ke lonceng — isinya mengulang angka yang
       sama dengan daftar "Belum dinilai" di sana. */
    [/Requires Review/, 'kartu Requires Review sudah tidak ada di Ringkasan', false],
    /* Kartu "Halaman lain" dilepas: menu samping sudah memuat semua halaman. Kartu "Perlu dikerjakan" juga dilepas
       (11 Nov 2026): isinya sama dengan lonceng di bilah atas, jadi Beranda admin hanya menunjuk ke sana. */
    [/id="judul-perlu"/, 'kartu Perlu dikerjakan tidak ada lagi di Beranda admin', false, true],
    [/Pekerjaan yang menunggu Anda ada di lonceng di kanan atas/, 'keterangan halaman menunjuk ke lonceng'],
    [/Halaman lain/, 'tidak ada lagi kartu Halaman lain', false],
    [/panel-kerja/, 'memakai rupa panel kerja', true, true],
    [/Mahasiswa terpantau[\s\S]{0,400}Rata-rata nilai[\s\S]{0,400}Nilai sudah final[\s\S]{0,400}Kelengkapan nilai/, 'empat kartu angka utama'],
    /* Catatan "bobot sementara" DIHAPUS dari halaman oleh pemilik proyek, jadi
       pemeriksaannya ikut dilepas — bukan karena tidak penting. Kalimat itu yang
       dulu memberi tahu bahwa rata-rata masih memakai bobot MENUNGGU_KONFIRMASI
       dan bisa berubah. Bila nanti dipasang lagi, kembalikan baris ini. */
    [/Grafik Sebaran Aspek/, 'ada satu grafik sebaran'],
    [/Kelengkapan nilai\s*\d+%\s*Nilai yang sudah masuk/, 'persentase kelengkapan nilai beserta artinya'],
    [/Di atas batas 70[\s\S]{0,40}%/, 'persentase di atas batas kelulusan'],
    [/Sudah final[\s\S]{0,40}%/, 'persentase nilai yang sudah final'],
    /* Irisan per kategori kompetensi (predikat 17 Nov 2026); data contoh hanya mengisi empat kategori teratas. Teks di
       sini belum di-decode, jadi "&" tertulis &amp; dan sengaja tidak ikut dicocokkan. */
    [/Huruf A · Professional[\s\S]{0,200}Huruf A- · Emerging Professional[\s\S]{0,200}Huruf B\+, B · Developing Professional Skills[\s\S]{0,200}Huruf B-, C\+, C · Basic Professional Awareness/, 'tiap irisan diberi label huruf beserta kategorinya, bukan warna saja'],
    [/sudah dinilai/, 'pusat donat menyebut dasar penghitungannya'],
    [/<th[^>]*>[^<]*Kelengkapan/, 'tidak ada lagi tabel kelengkapan padat', false, true],
    [/Rata-rata per aspek CPMK/, 'tidak ada lagi bar sepuluh aspek', false],
    [/Fakultas[\s\S]{0,60}Program studi[\s\S]{0,60}Angkatan[\s\S]{0,60}Semester/, 'tidak ada filter bertingkat', false],
  ],
  '/mahasiswa/riwayat': [
    [/FASE 4|Segera hadir/i, 'bukan lagi halaman segera hadir', false],
    [/Riwayat penilaian/, 'ada daftar riwayat penilaian'],
    [/Ditetapkan oleh/, 'komponen final menyebut siapa yang menetapkan'],
    [/(PDP|MK Humaniora|Kemahasiswaan) · (Ditetapkan|Dinilai) oleh/, 'tiap catatan menyebut jalur penilaiannya'],
    /* "Sudah lengkap" (status final) tidak berarti mustahil berubah: koreksi resmi tetap bisa (lihat Ajukan koreksi nilai
       di Transkrip). */
    [/Sudah lengkap<\/span> berarti nilainya sudah disahkan/, 'arti Sudah lengkap dijelaskan', true, true],
    [/tidak akan berubah lagi|tidak berubah lagi/, 'tidak ada janji absolut bahwa nilai final tidak berubah', false],
    [/<input[^>]*type="search"/, 'ada kotak cari tugas atau aspek', true, true],
    [/Terbaru/, 'urutan riwayat tertulis'],
    [/Menampilkan \d+ dari \d+ catatan/, 'jumlah hasil saringan tertulis'],
    /* Yang belum dinilai tempatnya di lonceng, bukan di riwayat. */
    [/belum masuk/, 'komponen yang belum dinilai tidak ikut masuk riwayat', false],
  ],
  '/mahasiswa/peta': [
    [/FASE 4|Segera hadir/i, 'bukan lagi halaman segera hadir', false],
    [/Anda sedang menjalani Semester 2 dari 3/, 'posisi mahasiswa disebut di kepala halaman'],
    [/Anda di sini/, 'penanda posisi ada'],
    [/Anda di sini[\s\S]*Anda di sini/, 'penanda posisi hanya satu', false],
    [/PDP-2: Teamwork[\s\S]{0,4000}Pancasila/, 'semester berjalan terbuka lebih dulu'],
    [/Religiositas|Civics/, 'semester lain tertutup saat halaman dibuka', false],
  ],
  '/mahasiswa/profil': [
    [/Nomor induk mahasiswa/, 'NIM tercantum di profil mahasiswa'],
    [/Umum/, 'bagian Umum ada'],
    [/Foto profil/, 'bagian Foto profil ada'],
    [/Akademik/, 'bagian Akademik ada'],
    [/Opsional/, 'bagian Opsional ada'],
    [/Seret berkas ke sini/, 'area seret-dan-lepas foto tersedia'],
    [/Perbarui profil/, 'ada tombol simpan yang benar-benar menyimpan'],
    /* Inti pembedaan kolom: data milik institusi tidak boleh pernah dirender
       sebagai kendali yang bisa diketik. Kalau email atau NIM sampai muncul di
       dalam <input>, seseorang bisa menampilkan identitas orang lain. */
    [/<input[^>]*type="tel"/, 'kolom telepon memang sebuah input', true, true],
    [/<input[^>]*student\.umn\.ac\.id/, 'email tidak pernah menjadi kolom isian', false, true],
    [/<input[^>]*value="\d{9,}"/, 'NIM tidak pernah menjadi kolom isian', false, true],
  ],
  '/admin/profil': [
    [/Unit pengelola/, 'identitas unit tercantum'],
    [/Penanggung jawab/, 'penanggung jawab tercantum'],
    [/Periode kerja/, 'bagian Periode kerja ada'],
    [/Perbarui profil/, 'ada tombol simpan yang benar-benar menyimpan'],
    [/<input[^>]*type="tel"/, 'kolom telepon memang sebuah input', true, true],
    [/<input[^>]*kemahasiswaan@umn\.ac\.id/, 'email unit tidak pernah menjadi kolom isian', false, true],
  ],
  '/admin/nilai': [
    [/Pilih semester terlebih dahulu/, 'gerbang semester menutup area kerja'],
    [/Semester wajib dipilih sebelum data bisa dimasukkan/, 'dropdown semester ditandai wajib'],
    [/Semester 1 .*3 aspek/, 'tiap pilihan semester menyebut jumlah aspeknya'],
    /* Sumber penilaian kini tombol pilihan (radio name="sumber"), bukan <option>. */
    /* React memasang atribut name paling akhir pada input, jadi urutannya tidak dipatok. */
    [/<input(?=[^>]*name="sumber")(?=[^>]*value="PDP")[^>]*>/, 'pilihan sumber penilaian tampil', true, true],
    [/<input(?=[^>]*name="sumber")(?=[^>]*value="ENGAGEMENT")[^>]*>/, 'Kemahasiswaan tanpa komponen tidak ditawarkan sebagai sumber', false, true],
  ],

  /* Panel dosen sejak rapat 24 Okt 2026: Beranda hanya memantau, nilai masuk lewat Unggah Nilai dan langsung
     tersimpan. Lihat README.md › Panel Dosen. */
  '/dosen': [
    [/<h1[^>]*>Beranda<\/h1>/, 'judul halaman Beranda, sama dengan menunya', true, true],
    [/<aside(?:(?!<\/aside>)[\s\S])*?href="\/dosen\/tentang"/, 'menu samping punya Tentang VIBE', true, true],
    [/<footer[\s\S]*?<a(?=[^>]*href="\/dosen\/tentang")(?=[^>]*aria-label="Tentang VIBE")/, 'logo VIBE di footer menuju Tentang VIBE', true, true],
    // Pintasan footer tetap tiga butir menu kerja; Tentang VIBE sudah dicapai lewat logo VIBE di footer yang sama.
    [/<footer(?:(?!<\/footer>)[\s\S])*?<li><a[^>]*href="\/dosen\/tentang"/, 'Tentang VIBE tidak ikut jadi pintasan footer', false, true],
    [/Nilai terisi[\s\S]{0,400}dari \d+ nilai/, 'angka utama: nilai yang sudah masuk dari seluruhnya'],
    [/MK Humaniora Semester 1, Sistem Informasi/, 'kelas yang dipegang disebut di kerangka'],
    /* Tombol utama, bukan butir menu samping yang menuju tempat yang sama. */
    [/<a[^>]*(?:href="\/dosen\/nilai"[^>]*btn-primary|btn-primary[^>]*href="\/dosen\/nilai")[^>]*>[\s\S]{0,300}Unggah Nilai/, 'satu tombol menuju Unggah Nilai', true, true],
    [/panel-kerja/, 'memakai rupa panel kerja', true, true],
    [/Kelengkapan per tugas/, 'kelengkapan per tugas'],
    [/Nilai mahasiswa/, 'daftar nilai per mahasiswa'],
    [/aria-expanded="false"[^>]*>Rincian/, 'rincian per mahasiswa bisa dibuka', true, true],
    [/langsung tersimpan/, 'dijelaskan bahwa unggahan langsung tersimpan'],
    [/Menunggu dinilai|Penilaian|Riwayat Pengiriman/, 'tidak ada sisa alur pengumpulan dan usulan lama', false],
    [/<input(?=[^>]*inputmode="decimal")/, 'tidak ada kotak isi nilai di Beranda', false, true],
    /* Footer yang sama dengan panel mahasiswa; pintasannya ketiga halaman dosen. Sejak 11 Nov 2026 menempel, bukan kartu melayang. */
    [/<footer[\s\S]*?Beranda[\s\S]{0,900}Unggah Nilai[\s\S]{0,900}Profil/, 'footer punya pintasan berikon', true, true],
    [/<footer[^>]*class="[^"]*(?:rounded|lg:mx-4|lg:mb-4)/, 'footer tidak lagi melayang (tanpa sudut bulat dan jarak tepi)', false, true],
    [/<aside[^>]*class="[^"]*\bp-4\b/, 'menu samping tidak lagi melayang (tanpa jarak ke tepi layar)', false, true],
    [/Helpdesk[\s\S]{0,300}vibe@umn\.ac\.id/, 'helpdesk dan kontak tercantum'],
    /* Ukuran panel seperti super admin; tulisan besar, kontras, dan alat lain lewat menu aksesibilitas. */
    [/<header[\s\S]*?aria-label="Menu aksesibilitas"/, 'tombol menu aksesibilitas di bilah atas', true, true],
  ],

  '/dosen/nilai': [
    [/<h1[^>]*>Unggah Nilai<\/h1>/, 'judul halaman Unggah Nilai, sama dengan menunya', true, true],
    [/aria-label="Langkah unggah nilai"[\s\S]*?aria-current="step"/, 'penunjuk lima langkah menandai langkah yang berjalan', true, true],
    [/Unduh templat \(\.xlsx\)/, 'templat Excel kelas bisa diunduh'],
    [/Templat berisi \d+ mahasiswa kelas Anda/, 'isi templat dijelaskan'],
    [/Berkas \.xlsx atau \.csv, paling besar 5 MB/, 'jenis dan batas berkas disebut'],
    [/accept="\.xlsx,\.csv/, 'kotak berkas menerima .xlsx dan .csv', true, true],
    [/belum ada yang tersimpan/, 'dijelaskan bahwa berkas diperiksa dulu sebelum disimpan'],
    [/Periksa sebelum menyimpan/, 'pratinjau baru muncul setelah ada berkas', false],
    [/Riwayat unggahan/, 'riwayat unggahan ada di halaman yang sama'],
    [/Super Admin membatalkan/, 'jalan keluar bila keliru dijelaskan'],
  ],

  '/admin/usulan': [
    /* Judulnya kini 'Persetujuan Nilai Dosen', sama dengan menu; huruf besar atau kecil sama-sama sah. */
    [/Persetujuan [Nn]ilai [Dd]osen/, 'judul halaman persetujuan'],
    [/Usulan menunggu keputusan/, 'angka utama: usulan yang tertahan'],
    [/Rahmat Nugroho/, 'usulan dosen pertama tampil'],
    [/Maria Ulfah/, 'usulan dosen kedua tampil'],
    [/Tidak satu pun sudah masuk transkrip/, 'ditegaskan nilainya masih tertahan'],
    [/Sudah diputuskan/, 'ada tab riwayat keputusan'],
  ],
  '/admin/angkatan': [
    [/Pantau kelengkapan nilai tiap angkatan/, 'judul dan penjelasan halaman angkatan'],
    [/2026[\s\S]{0,400}2025 Genap[\s\S]{0,400}2024/, 'kartu angkatan, terbaru lebih dulu'],
    [/Nilai yang belum masuk/, 'ringkasan nilai yang belum masuk'],
    [/Mahasiswa yang perlu ditindaklanjuti/, 'daftar mahasiswa yang perlu ditindaklanjuti'],
    [/Pengesahan nilai angkatan/, 'bagian pengesahan nilai angkatan'],
  ],
  '/admin/kurikulum': [
    [/Fase 8|Segera hadir/i, 'bukan lagi halaman segera hadir', false],
    [/Atur bobot komponen asesmen di setiap aspek/, 'judul dan penjelasan halaman kurikulum'],
    [/A\.1\.[\s\S]{0,3000}C\.2\./, 'kartu kesepuluh aspek'],
    [/Porsi berlaku[\s\S]{0,40}Porsi baru/, 'tabel porsi per komponen'],
    [/Dibagi otomatis[\s\S]{0,200}Atur manual/, 'pilihan otomatis atau manual'],
    [/Cara membagi bobot otomatis/, 'pengaturan pembagian otomatis'],
    [/Tinjau dan simpan/, 'bagian tinjau dan simpan'],
  ],
  '/admin/log': [
    [/Log Aktivitas/, 'judul Log Aktivitas'],
    [/Fase \d/, 'bukan lagi halaman segera hadir', false],
    [/Aktivitas[\s\S]{0,40}Perubahan nilai/, 'tab aktivitas dan perubahan nilai'],
  ],
  '/super': [
    [/<header[\s\S]*?aria-label="Menu aksesibilitas"/, 'tombol menu aksesibilitas di bilah atas', true, true],
    [/<aside[^>]*class="[^"]*\bp-4\b/, 'menu samping tidak lagi melayang (tanpa jarak ke tepi layar)', false, true],
    /* Hanya kotak langsung di dalam <aside>: kartu keputusan di Pusat Kendali juga .kartu-aurora bersudut bulat, dan itu benar. */
    [/<aside[^>]*><div[^>]*class="[^"]*kartu-aurora[^"]*rounded-3xl/, 'menu samping navy tidak lagi bersudut bulat', false, true],
    [/Pusat Kendali/, 'judul Pusat Kendali'],
    [/permintaan menunggu/, 'jumlah permintaan yang menunggu di kartu keputusan'],
    [/Perlu keputusan Anda/, 'daftar yang perlu diputuskan'],
    [/panel-kerja/, 'memakai rupa panel kerja', true, true],
    [/Perlu keputusan Anda[\s\S]*Keadaan sistem[\s\S]*Nilai tersimpan per bulan[\s\S]*Aktivitas terbaru/, 'urutan: keputusan, ringkasan, grafik, aktivitas'],
    [/Diputuskan di[\s\S]{0,400}Nilai tersimpan di[\s\S]{0,400}Angkatan disahkan[\s\S]{0,400}Aturan menunggu konfirmasi/, 'empat kartu ringkasan'],
    /* Tanpa data pendukung di server, metrik seperti ini tidak boleh muncul hanya karena referensinya punya. */
    [/uptime|pengguna online|server health|\blive\b/i, 'tidak ada metrik tanpa sumber data', false],
    [/Rantai pengawasan/, 'rantai pengawasan'],
    [/aria-label="Menu super admin"/, 'menu samping super admin', true, true],
  ],
  '/super/persetujuan': [
    [/Persetujuan Admin/, 'super admin melihat judul Persetujuan Admin'],
    [/Menunggu[\s\S]{0,40}Riwayat/, 'tab menunggu dan riwayat'],
  ],
  '/super/penilaian': [
    [/Pilih aspek yang ingin diubah/, 'pemilih aspek'],
    [/Penilaian A\.1/, 'editor penilaian aspek pertama terbuka'],
    [/Tambah komponen/, 'komponen bisa ditambah manual'],
    [/Ajukan ke Super Admin/, 'super admin tidak diminta mengajukan', false],
  ],
  '/admin/data-master': [
    [/Minta akses baca data master/, 'admin tanpa izin hanya melihat permintaan akses baca'],
    [/Simpan angkatan/, 'formulir data master tidak tampil tanpa izin', false],
  ],
  '/super/akses': [
    [/Akses Pengguna/, 'judul Akses Pengguna'],
    [/Tentukan mahasiswa, dosen, dan admin yang boleh masuk/, 'penjelasan siapa yang diatur'],
    [/Akses Super Admin tidak bisa dicabut atau dihapus dari sini/, 'catatan batas wewenang'],
  ],
  '/super/log': [
    [/Log Aktivitas/, 'judul Log Aktivitas'],
    [/Jenis tindakan/, 'penyaring jenis tindakan'],
    [/Hari ini[\s\S]{0,80}7 hari terakhir/, 'pilihan cepat rentang waktu'],
  ],
  '/super/wewenang': [
    [/Matriks wewenang/, 'matriks wewenang'],
    [/Mengesahkan nilai angkatan[\s\S]{0,400}Selalu perlu persetujuan/, 'pengesahan nilai angkatan oleh admin selalu perlu persetujuan'],
    [/Yang meminta tidak menyetujui/, 'prinsip pemisahan tugas'],
  ],
  '/super/aturan': [
    [/Aturan Sistem/, 'judul Aturan Sistem'],
    [/Nilai minimum sertifikat[\s\S]{0,200}70/, 'ambang sertifikat 70'],
    [/Menunggu konfirmasi/, 'tanda menunggu konfirmasi'],
  ],
  '/super/sertifikat': [
    [/Unggah desain sertifikat dan atur letak data mahasiswa di atasnya/, 'penjelasan halaman Sertifikat'],
    [/Desain bawaan VIBE: bingkai ganda dan logo UMN/, 'tanpa desain tersimpan: desain bawaan'],
    [/Unggah desain/, 'tombol unggah desain'],
    [/Isian sertifikat/, 'daftar isian sertifikat'],
    [/lembar-pratinjau/, 'pratinjau memakai lembar cetak yang sama', true, true],
    [/Nama Mahasiswa/, 'pratinjau memakai data contoh'],
    [/<a(?=[^>]*href="\/super\/sertifikat")(?=[^>]*menu-aktif)[^>]*>/, 'menu Sertifikat aktif', true, true],
  ],
  '/super/profil': [[/Super Admin/, 'profil berperan Super Admin']],
  '/admin/persetujuan': [
    [/Permintaan Saya/, 'admin biasa melihat judul Permintaan Saya'],
    [/menunggu persetujuan Super Admin sebelum berlaku/, 'penjelasan alur persetujuan'],
    [/Menunggu[\s\S]{0,40}Riwayat/, 'tab menunggu dan riwayat'],
    [/Setujui dan jalankan/, 'admin biasa tidak melihat tombol menyetujui', false],
  ],
  '/admin/sertifikat': [
    /* Judulnya kini 'Cetak Sertifikat', sama dengan menu; huruf s besar atau kecil sama-sama sah. */
    [/Cetak [Ss]ertifikat/, 'judul halaman cetak sertifikat'],
    [/[0-9]+ dari [0-9]+ mahasiswa sudah berhak atas sertifikat/, 'jumlah yang berhak tertulis'],
    [/Semua [0-9]+[\s\S]{0,40}Berhak [0-9]+[\s\S]{0,40}Belum berhak [0-9]+/, 'tab kelayakan lengkap dengan jumlahnya'],
    /* Rapat 24 Okt 2026: cetak menunggu persetujuan dua lapis, dan sertifikat tidak dikirim lewat surel. */
    [/hanya aktif untuk sertifikat yang akses cetaknya sudah ditinjau Admin dan disetujui Super Admin/, 'petunjuk: tombol cetak menunggu persetujuan dua lapis'],
    [/jangan kirim lewat surel/, 'petunjuk: sertifikat tidak dikirim lewat surel'],
    [/aria-label="Cetak sertifikat [^"]+"/, 'tiap baris punya tombol cetak berlabel nama mahasiswa', true, true],
  ],
}

const RUTE = [
  // Halaman di luar panel; sesinya tidak berpengaruh.
  ['student', '/lupa-sandi', 'Lupa kata sandi'],
  ['student', '/atur-sandi', 'Atur kata sandi baru'],
  ['student', '/laporkan-akun', 'Laporkan akun (tanpa token)'],
  ['student', '/mahasiswa', 'Ringkasan mahasiswa'],
  ['student', '/mahasiswa/tentang', 'Tentang VIBE (mahasiswa)'],
  ['student', '/mahasiswa/transkrip', 'Transkrip'],
  ['student', '/mahasiswa/peta', 'Peta Perjalanan'],
  ['student', '/mahasiswa/riwayat', 'History'],
  ['student', '/mahasiswa/sertifikat', 'Sertifikat'],
  ['student', '/mahasiswa/profil', 'Profil mahasiswa'],
  ['admin', '/admin', 'Ringkasan admin'],
  ['admin', '/admin/mahasiswa', 'Data mahasiswa'],
  ['admin', '/admin/mahasiswa/DEMO-3', 'Detail mahasiswa'],
  ['admin', '/admin/program-studi', 'Program studi'],
  ['admin', '/admin/nilai', 'Input nilai'],
  ['admin', '/admin/profil', 'Profil admin'],
  ['admin', '/admin/usulan', 'Persetujuan nilai dosen'],
  ['admin', '/admin/sertifikat', 'Cetak sertifikat'],
  ['admin', '/admin/angkatan', 'Angkatan'],
  ['admin', '/admin/kurikulum', 'Kurikulum CPMK'],
  ['admin', '/admin/persetujuan', 'Permintaan Saya'],
  ['admin', '/admin/log', 'Log aktivitas'],
  ['admin', '/admin/data-master', 'Data master (admin tanpa izin)'],
  ['super', '/super', 'Pusat Kendali'],
  ['super', '/super/persetujuan', 'Persetujuan (super admin)'],
  ['super', '/super/penilaian', 'Penilaian & bobot'],
  ['super', '/super/akses', 'Akses pengguna'],
  ['super', '/super/log', 'Log aktivitas (super admin)'],
  ['super', '/super/wewenang', 'Peran & wewenang'],
  ['super', '/super/aturan', 'Aturan sistem'],
  ['super', '/super/sertifikat', 'Sertifikat (desain)'],
  ['super', '/super/profil', 'Profil super admin'],
  ['dosen', '/dosen', 'Beranda dosen'],
  ['dosen', '/dosen/nilai', 'Unggah nilai dosen'],
  ['dosen', '/dosen/profil', 'Profil dosen'],
  ['dosen', '/dosen/tentang', 'Tentang VIBE (dosen)'],
]

;(async () => {
  const bundle = require('./bundle.cjs')
  const mod = require(bundle('smoke.jsx', '.smoke.cjs', { platform: 'browser', format: 'cjs', loader: { '.jsx': 'jsx' }, jsx: 'automatic' }))
  const { render, daftarUji, ujiMenuHp, ujiAspek, ujiRingkasHp, ujiPeta, ujiRiwayat, ujiLoncengAdmin, ujiPembaruanAdmin, ujiSasaranInput, ujiKeputusanKoreksi, ujiSasaranDanTanda, ujiPenyuntingFoto, ujiLihatFoto, ujiSegarkanData, ujiLaciAdmin, ujiStatusData, ujiLipatOverview, ujiAlurDosen, ujiLayarUnggah, ujiBahasa, ujiSeretBahasa, ujiLayanan, ujiPanelLain, ujiKamus, ujiOtomatis, ujiStatusPolos, ujiCetakTranskrip, ujiTandaDraft, ujiTrenSemester, ujiKurva, ujiPerkembangan, ujiPenandaMenu, ujiSertifikat, ujiSertifikatAdmin, ujiAlurSertifikat,ujiAngkatan, ujiKurikulum, ujiSuperAdmin, ujiPanelSuper, ujiRincianLog, ujiSakelarWewenang, ujiMatriksWewenang, ujiSyaratSertifikat, ujiMataSandi, ujiDaftar, ujiBahasaMasuk, ujiPenilaian, ujiTurMahasiswa, ujiTurDosen, perAngkatan, BATAS_BARIS_ASPEK } = mod
  let gagal = 0

  /* ----------------------------- tanpa data ------------------------------ */
  /* Halaman asli dimulai kosong. Tiap rute harus tetap terbuka tanpa galat,
     menyebut keadaan kosongnya dengan jujur, dan tidak memuat satu pun NIM
     data contoh — kecuali NIM pemilik sesi mahasiswa, yang datang dari login. */
  mod.kosongkanData()
  const sesiKosong = {
    student: mod.sesiLogin('rayhandi.zulmi@student.umn.ac.id'),
    admin: JSON.parse(SESI.admin),
    dosen: mod.sesiLogin('simon.petrus@lecturer.umn.ac.id'),
    super: JSON.parse(SESI.super),
  }
  const ISI_KOSONG = {
    '/mahasiswa': [[/Nilai akhir\s*-/, 'nilai akhir kosong tampil sebagai tanda strip'], [/berdasarkan \d+ dari \d+ aspek/, 'nilai akhir tanpa keterangan dasar hitung', false], [/Belum dinilai/, 'aspek tertulis belum dinilai']],
    '/mahasiswa/transkrip': [[/Belum ada nilai yang masuk dari penilai/, 'transkrip menyebut nilai belum masuk']],
    '/mahasiswa/riwayat': [[/0 komponen sudah dinilai/, 'riwayat menyebut 0 komponen dinilai']],
    '/mahasiswa/sertifikat': [[/5 dari 5 syarat belum terpenuhi/, 'sertifikat belum memenuhi syarat']],
    '/admin': [[/Mahasiswa terpantau 0/, 'nol mahasiswa terpantau'], [/Belum ada mahasiswa yang punya nilai/, 'donat menjelaskan kosongnya']],
    '/admin/mahasiswa': [[/Belum ada data mahasiswa/, 'daftar mahasiswa kosong']],
    '/admin/mahasiswa/DEMO-3': [[/Mahasiswa tidak ditemukan/, 'persona contoh tidak ditemukan']],
    '/admin/program-studi': [[/Belum ada data mahasiswa/, 'perbandingan prodi kosong']],
    '/admin/nilai?semester=1&sumber=MK': [[/Belum ada data mahasiswa/, 'input nilai menunggu data mahasiswa']],
    '/admin/usulan': [[/Belum ada usulan dari dosen/, 'antrean usulan kosong']],
    '/admin/sertifikat': [[/Belum ada data mahasiswa/, 'halaman cetak sertifikat kosong'], [/0 dari 0 mahasiswa/, 'jumlahnya nol, bukan angka contoh']],
    '/admin/angkatan': [[/Angkatan ini belum punya mahasiswa/, 'angkatan tanpa mahasiswa disebut apa adanya'], [/2025 Genap/, 'angkatan tetap dari data master']],
    '/dosen': [[/Belum ada mahasiswa di kelas Anda/, 'daftar mahasiswa kelas kosong'], [/MK Humaniora Semester 1, Sistem Informasi/, 'kelas dosen tetap dari sesi login']],
    '/dosen/nilai': [[/Belum ada mahasiswa di kelas Anda/, 'halaman unggah menjelaskan kelasnya belum punya mahasiswa'], [/Templat berisi 0 mahasiswa/, 'templat berisi 0 mahasiswa tidak ditawarkan', false], [/Belum ada unggahan/, 'riwayat unggahan kosong']],
  }
  /* Nama penilai dan dosen contoh yang dulu tampil di antrean dan riwayat. */
  const NAMA_CONTOH = /Rahmat Nugroho|Maria Ulfah|Bambang Setiawan|Yohanes Kurniawan|Tim PDP|Student Service:/
  const semuaNim = mod.nimContoh()
  for (const [peran, rute, nama] of [...RUTE, ['admin', '/admin/nilai?semester=1&sumber=MK', 'Input nilai semester 1']]) {
    w.localStorage.setItem('sk5c.session', JSON.stringify(sesiKosong[peran]))
    try {
      const html = await render(rute)
      const teks = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
      const nimSendiri = peran === 'student' ? sesiKosong.student.nim : null
      const bocor = semuaNim.filter((n) => n !== nimSendiri && html.includes(n))
      const cek = [
        ['terbuka tanpa galat', !html.includes('Aplikasi gagal dimuat')],
        ['tidak ada NIM data contoh', bocor.length === 0, bocor.slice(0, 3).join(', ')],
        ['tidak ada nama penilai contoh', !NAMA_CONTOH.test(teks), (teks.match(NAMA_CONTOH) || [])[0]],
        // Seperti ISI: unsur ketiga false berarti polanya tidak boleh ada.
        ...(ISI_KOSONG[rute] || []).map(([pola, ket, harusAda = true]) => [ket, pola.test(teks) === harusAda]),
        // Atribut tidak ada di `teks` (tag sudah dibuang), jadi yang ini dicocokkan ke html.
        ...(rute === '/admin'
          ? [['lonceng admin biasa tetap ada walau tidak ada yang baru', html.includes('aria-label="Pemberitahuan, tidak ada yang baru"')]]
          : []),
      ]
      const rusak = cek.filter(([, ok]) => !ok)
      gagal += rusak.length
      console.log((rusak.length ? 'GAGAL  ' : 'OK     ') + 'kosong ' + rute.padEnd(36) + nama)
      for (const [ket, ok, rinci] of rusak) console.log('       x ' + ket + (rinci ? '  → ' + rinci : ''))
    } catch (e) { gagal++; console.log('CRASH  kosong ' + rute + '  ' + e.message) }
  }

  /* Data master dari basis data: daftar angkatan mengikuti isiMaster (terbaru
     lebih dulu, isi awal kode tidak tersisa), dan daftar yang kosong tidak
     boleh menjatuhkan halaman Input Nilai. */
  w.localStorage.setItem('sk5c.session', SESI.admin)
  mod.pakaiMaster({
    angkatan: [
      { id: 'U1', angkatan: 2023, label: 'Uji Lama', intake: { tahun: '2023/2024', semester: 'Ganjil' }, status: 'terkunci' },
      { id: 'U2', angkatan: 2026, label: 'Uji Baru', intake: { tahun: '2026/2027', semester: 'Ganjil' }, status: 'aktif' },
    ],
  })
  const tMaster = (await render('/admin/mahasiswa')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  // Pilihan dropdown (PilihanTurun) baru dirender saat daftarnya dibuka, jadi dibaca dengan membukanya.
  const pilihanAngkatanMaster = (await mod.bacaDaftarHalaman('/admin/mahasiswa', (o) => o.textContent === 'Uji Baru')).join(' | ')
  mod.pakaiMaster({ angkatan: [] })
  const hTanpaAngkatan = await render('/admin/nilai?semester=1')
  mod.pakaiMaster(mod.MASTER_AWAL)
  const cekMaster = [
    ['filter memakai angkatan dari master, terbaru lebih dulu', /Uji Baru[\s\S]*Uji Lama/.test(pilihanAngkatanMaster), pilihanAngkatanMaster],
    ['angkatan isi awal kode tidak tersisa', pilihanAngkatanMaster !== '' && !/2025 Genap/.test(tMaster + ' ' + pilihanAngkatanMaster)],
    ['Input Nilai tanpa angkatan tetap terbuka', !hTanpaAngkatan.includes('Aplikasi gagal dimuat')],
    ['Input Nilai tanpa angkatan menjelaskan sebabnya', hTanpaAngkatan.includes('Belum ada data angkatan')],
  ]
  const rusakMaster = cekMaster.filter(([, ok]) => !ok)
  gagal += rusakMaster.length
  console.log((rusakMaster.length ? 'GAGAL  ' : 'OK     ') + 'data master dari basis data')
  for (const [ket, ok] of cekMaster) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  mod.pakaiDataContoh()
  console.log('')

  for (const [peran, rute, nama] of RUTE) {
    w.localStorage.setItem('sk5c.session', SESI[peran])
    try {
      const html = await render(rute)
      const err = html.includes('Aplikasi gagal dimuat')
      if (err) { gagal++; console.log('GAGAL  ' + rute + '  ' + html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,180)) }
      else {
        console.log('OK     ' + rute.padEnd(30) + String(html.length).padStart(7) + ' char   ' + nama)
        const teks = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
        /* Slot keempat: uji terhadap MARKUP MENTAH, bukan teks. Tanpa ini pola
           berbentuk tag seperti /<input[^>]*email/ tidak akan pernah cocok
           karena seluruh tag sudah dibuang di baris atas — dan pemeriksaan
           negatifnya akan selalu "lulus" tanpa benar-benar memeriksa apa pun. */
        for (const [pola, keterangan, harusAda = true, mentah = false] of (ISI[rute] || [])) {
          const ada = pola.test(mentah ? html : teks)
          const ok = harusAda ? ada : !ada
          if (!ok) gagal++
          console.log('       ' + (ok ? 'v ' : 'x ') + keterangan)
        }
      }
    } catch (e) { gagal++; console.log('CRASH  ' + rute + '  ' + e.message) }
  }
  /* Identitas panel mahasiswa harus mengikuti sesi, bukan persona bawaan. */
  console.log('')
  for (const m of daftarUji()) {
    w.localStorage.setItem(
      'sk5c.session',
      JSON.stringify({ role: 'student', studentId: m.id, nim: m.nim, email: m.email, name: m.name, initials: 'XX' }),
    )
    const html = await render('/mahasiswa')
    const teks = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
    const namaTampil = teks.includes(m.name)
    const nimTampil = teks.includes(m.nim)
    /* Kebocoran identitas diperiksa lewat NIM, bukan nama. Nama pengembang
       kebetulan sama dengan nama persona demo dan tercantum di baris hak cipta
       footer, sehingga pemeriksaan berbasis nama akan salah menuduh. NIM unik
       dan tidak pernah muncul di luar area identitas. */
    const nimPersona = daftarUji()[0].nim
    const bukanPersona = m.nim === nimPersona || !teks.includes(nimPersona)
    const ok = namaTampil && nimTampil && bukanPersona
    if (!ok) gagal++
    console.log(
      (ok ? 'OK     ' : 'GAGAL  ') + 'sesi ' + m.email.padEnd(36) +
        'menampilkan ' + m.name + ' (' + m.nim + ')' + (bukanPersona ? '' : ' TAPI IDENTITAS PERSONA BOCOR'),
    )
  }

  /* --------------------------- sinkronisasi foto --------------------------- */
  /* Foto yang disimpan di halaman profil harus muncul di SETIAP avatar pemilik
     sesi, bukan hanya di halaman profilnya. Pernah lolos sebaliknya: fotonya
     tersimpan rapi, tetapi avatar pojok kanan tetap menampilkan inisial karena
     Avatar tidak pernah membaca simpanan itu. */
  console.log('')
  const mFoto = daftarUji()[0]
  const TANDA = 'data:image/webp;base64,UJIFOTO'
  w.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'student', studentId: mFoto.id, nim: mFoto.nim, email: mFoto.email, name: mFoto.name, initials: 'XX' }),
  )
  mod.simpanProfil(mod.kunciSesi({ role: 'student', nim: mFoto.nim }), { foto: TANDA })

  for (const [rute, minimal] of [['/mahasiswa', 1], ['/mahasiswa/profil', 2]]) {
    const html = await render(rute)
    const jumlah = (html.match(/<img[^>]*UJIFOTO/g) || []).length
    /* Avatar pojok kanan dikenali dari tombol "Menu akun" yang membungkusnya,
       bukan dari ukurannya — ukuran berubah mengikuti desain, perannya tidak. */
    const diNavbar = /aria-label="Menu akun"[^>]*>\s*<img[^>]*UJIFOTO/.test(html)
    const ok = jumlah >= minimal && diNavbar
    if (!ok) gagal++
    console.log(
      (ok ? 'OK     ' : 'GAGAL  ') +
        'foto pada ' + rute.padEnd(24) +
        jumlah + ' avatar memakai foto' +
        (diNavbar ? ' (termasuk pojok kanan)' : ' — AVATAR POJOK KANAN MASIH INISIAL'),
    )
  }

  /* ------------------------------ menu di ponsel --------------------------- */
  console.log('')
  /* Panel dosen memakai laci yang sama dengan panel mahasiswa sejak 15 Nov 2026 (sebelumnya bilah bawah berlabel); empat
     tautannya adalah menu dosen, Profil dan Tentang VIBE termasuk di dalamnya. Laci mahasiswa: enam butir menu (terakhir
     Tentang VIBE) ditambah Profil. Lihat README.md › Panel Dosen. */
  for (const [peran, rute, harapTautan] of [['student', '/mahasiswa', 7], ['admin', '/admin', 11], ['dosen', '/dosen', 4]]) {
    w.localStorage.setItem('sk5c.session', SESI[peran])
    const h = await ujiMenuHp(rute)

    const wajib = [
      ['tombol garis tiga ada', h.adaHamburger],
      ['laci tertutup sebelum disentuh', h.laciTertutupAwal],
      ['laci terbuka setelah ditekan', h.laciTerbuka],
      ['laci memuat ' + harapTautan + ' tautan', h.tautanDiLaci === harapTautan, h.tautanDiLaci],
      ['gulir halaman dikunci selama terbuka', h.gulirTerkunci],
      ['laci menutup setelah memilih tautan', h.laciTertutupSetelahPilih],
      ['gulir pulih setelah ditutup', h.gulirPulih],
    ]
    const rusak = wajib.filter(([, ok]) => !ok)
    if (rusak.length) gagal += rusak.length
    console.log((rusak.length ? 'GAGAL  ' : 'OK     ') + 'menu ponsel ' + rute)
    for (const [ket, ok, rinci] of wajib) {
      console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
    }
  }

  /* ------------------ menu samping yang bisa disembunyikan ----------------- */
  console.log('')
  /* Keempat panel: tombol garis tiga di sebelah logo menu samping menyembunyikannya, dan tombol garis tiga di pangkal bilah
     atas menampilkannya lagi. Lihat README.md › Panel kerja. */
  for (const [peran, rute] of [['student', '/mahasiswa'], ['dosen', '/dosen'], ['admin', '/admin'], ['super', '/super']]) {
    w.localStorage.setItem('sk5c.session', SESI[peran])
    const h = await mod.ujiMenuSamping(rute)
    const wajib = [
      ['tombol sembunyikan di menu samping dan tombol tampilkan di bilah atas', h.adaTombol],
      ['kedua tombol menunjuk menu samping (aria-controls)', h.tersambung],
      ['tombol tampilkan hanya untuk layar lebar', h.tampilkanLayarLebarSaja],
      ['awalnya menu tampil dan isi bergeser selebar menu', h.awalTampil],
      ['transisi terpasang selama bergeser', h.bergeser],
      ['sesudah disembunyikan isi selebar layar dan menu inert', h.tersembunyi && h.menuInert],
      ['pilihan tersimpan', h.tersimpan],
      ['fokus pindah ke tombol di bilah atas', h.fokusKeBilahAtas],
      ['tampil lagi sesudah tombol bilah atas ditekan', h.tampilLagi],
      ['pilihan tersimpan dihapus', h.pilihanDihapus],
      ['fokus kembali ke tombol di menu samping', h.fokusKeMenuSamping],
      ['transisi dicabut sesudah geseran selesai', h.transisiDicabut],
    ]
    const rusak = wajib.filter(([, ok]) => !ok)
    gagal += rusak.length
    console.log((rusak.length ? 'GAGAL  ' : 'OK     ') + 'menu samping disembunyikan ' + rute)
    for (const [ket, ok] of wajib) console.log('       ' + (ok ? 'v ' : 'x ') + ket)
  }

  /* Kaca hanya untuk navigasi panel dosen, mahasiswa, Kemahasiswaan (termasuk portal pencarian cepatnya, .portal-admin), dan
     Super Admin (sejak 16 Nov 2026): blok CSS-nya harus terikat ke panel-panel itu dan tidak boleh bocor ke seluruh isi
     halaman. Lihat README.md › Panel Dosen › Kaca, › Panel Admin › Kaca, dan › Panel Super Admin. */
  {
    w.localStorage.setItem('sk5c.session', SESI.dosen)
    const k = await mod.ujiKacaDosen()
    const css = require('fs').readFileSync(require('path').join(__dirname, '../src/index.css'), 'utf8')
    const awalJudul = (judul) => css.lastIndexOf('/*', css.indexOf(judul))
    const blok = css.slice(awalJudul('kaca panel dosen dan mahasiswa ---'), awalJudul('menu aksesibilitas ---')).replace(/\/\*[\s\S]*?\*\//g, '')
    const pemilih = [...blok.matchAll(/([^{};]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((p) => !p.startsWith('@'))
      .flatMap((p) => p.split(/,(?![^(]*\))/).map((x) => x.trim()))
    // Peringatan bukan kaca, jadi kelasnya boleh berdiri sendiri; yang lain harus terikat ke panel-panel ini.
    const bocor = pemilih.filter(
      (p) =>
        !/^(\.dark )?(:is\()?\.(panel-(dosen|mahasiswa|admin|super)|portal-admin)\b|^\.(kartu|tanda)-peringatan$/.test(p) ||
        /\bmain\b/.test(p),
    )
    // Data tetap padat: tidak ada aturan kaca yang menyasar tabel, formulir, atau kartu (kecuali kartu peringatan yang padat).
    const kenaData = pemilih.filter((p) => /\b(table|thead|tbody|tr|td|th|form|input|select|textarea)\b|\.card\b|\.kartu(?![-\w])/.test(p))
    const wajib = [
      ['bilah atas, menu akun, dan tombol bantuan punya kelas kacanya', k.bilahAtas && k.menuAkun && k.tombolBantuan],
      ['isi halaman tidak memakai kelas kaca', k.isiTanpaKaca],
      ['aturan kaca terikat ke panel dosen, mahasiswa, admin, dan Super Admin dan tidak menyasar <main>', pemilih.length > 10 && !bocor.length, bocor.join(' | ')],
      ['aturan kaca tidak menyasar tabel, formulir, atau kartu data', !kenaData.length, kenaData.join(' | ')],
      // fixed membuat halaman dilukis ulang di setiap langkah gulir; lihat README.md › Panel Dosen › Kaca.
      ['latar panel tanpa background-attachment: fixed', !/background-attachment:\s*fixed/.test(blok)],
    ]
    const rusak = wajib.filter(([, ok]) => !ok)
    if (rusak.length) gagal += rusak.length
    console.log((rusak.length ? 'GAGAL  ' : 'OK     ') + 'kaca panel dosen')
    for (const [ket, ok, rinci] of wajib) {
      console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || !rinci ? '' : '  → ' + rinci))
    }
  }

  /* ------------------------- aspek di dashboard mahasiswa ------------------ */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const ha = await ujiAspek('/mahasiswa')
  const cekAspek = [
    /* Tab menulis jumlah SEBENARNYA; yang tampil dibatasi BATAS_BARIS_ASPEK.
       Bila ada yang terpotong, tautan bawah wajib menyebut berapa sisanya —
       kalau tidak, lima baris itu terbaca seolah seluruh aspeknya. */
    ...Object.entries(ha.tabSesuai).map(([nama, x]) => {
      const harap = Math.min(x.tertulis, BATAS_BARIS_ASPEK)
      const sisa = x.tertulis - harap
      /* Label tautannya ditentukan pemilik proyek: "Lihat Selengkapnya" saat
         masih ada sisa, "Lihat transkrip lengkap" saat semua sudah tampil. */
      const tautanBenar = sisa > 0
        ? x.tautan.some((t) => t.includes('Lihat Selengkapnya'))
        : x.tautan.some((t) => t.includes('Lihat transkrip lengkap'))
      return [
        'tab ' + nama + ': ' + x.tampil + ' dari ' + x.tertulis + ' tampil' + (sisa ? ', tautan menyebut ' + sisa + ' sisanya' : ''),
        x.terpilih && x.tampil === harap && tautanBenar,
        'tertulis ' + x.tertulis + ', tampil ' + x.tampil + ', tautan: ' + x.tautan.join(' | '),
      ]
    }),
    ['rincian tertutup sebelum diketuk', ha.rinciTertutupAwal],
    ['rincian terbuka setelah diketuk', ha.rinciTerbuka],
    ['rincian menutup saat diketuk lagi', ha.rinciTertutupLagi],
  ]
  const rusakAspek = cekAspek.filter(([, ok]) => !ok)
  gagal += rusakAspek.length
  console.log((rusakAspek.length ? 'GAGAL  ' : 'OK     ') + 'aspek di dashboard mahasiswa')
  for (const [ket, ok, rinci] of cekAspek) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok ? '' : '  → ' + rinci))
  }

  /* ------------------------ penghemat gulir di ponsel --------------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const hr = await ujiRingkasHp('/mahasiswa')
  const cekRingkas = [
    ['ubin ringkasan terlipat saat dibuka', hr.ubinTerlipatAwal],
    ['ubin membentang setelah Rincian ditekan', hr.ubinTerbuka],
    ['nilai akhir tetap di luar lipatan', hr.nilaiAkhirTetapDiLuar],
    ['di layar lebar ubin rincian tetap utuh', hr.tetapUtuhDiLayarLebar],
    ['lonceng Belum dinilai ada', hr.adaLonceng],
    ['panel lonceng tertutup sebelum ditekan', hr.panelTertutupAwal],
    ['panel lonceng terbuka setelah ditekan', hr.panelTerbuka],
    ['angka di lonceng sama dengan isi panel', hr.itemDiPanel === hr.angkaLonceng && hr.angkaLonceng > 0,
      'lonceng ' + hr.angkaLonceng + ', panel ' + hr.itemDiPanel],
    ['panel menutup dengan Escape', hr.panelTutupDenganEscape],
  ]
  const rusakRingkas = cekRingkas.filter(([, ok]) => !ok)
  gagal += rusakRingkas.length
  console.log((rusakRingkas.length ? 'GAGAL  ' : 'OK     ') + 'penghemat gulir di ponsel')
  for (const [ket, ok, rinci] of cekRingkas) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* -------------------------------- road map ------------------------------ */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const hp = await ujiPeta('/mahasiswa/peta')
  const sama = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const cekPeta = [
    ['semester berjalan (2) terbuka lebih dulu', sama(hp.awal, [2]), JSON.stringify(hp.awal)],
    ['membuka Semester 1 menutup Semester 2', sama(hp.setelahSem1, [1]), JSON.stringify(hp.setelahSem1)],
    ['Semester 1 memuat ringkasan aspek dan rincian kegiatan', /Ringkasan aspek/.test(hp.sem1) && /Rincian kegiatan/.test(hp.sem1) && /Religiositas/.test(hp.sem1)],
    ['Semester 1: Mentoring 5C ada di jalur PDP', /PDP-1: Character & Mentoring 5C[\s\S]*Mentoring 5C: Kehadiran[\s\S]*Religiositas/.test(hp.sem1)],
    ['Semester 1: tanpa jalur Kemahasiswaan', !/Student Service & Engagement/.test(hp.sem1)],
    ['Semester 3: Effective Communication di jalur PDP, tanpa jalur Kemahasiswaan', /PDP-3: Effective Communication/.test(hp.sem3) && !/Student Service & Engagement/.test(hp.sem3)],
    ['Semester 3 (terkunci) tetap bisa dibuka', sama(hp.setelahSem3, [3]), JSON.stringify(hp.setelahSem3)],
    ['Semester 3 memperlihatkan kegiatan yang akan datang', /\d+ kegiatan akan dijalani/.test(hp.sem3) && /Civics/.test(hp.sem3)],
    /* R2: aspek yang belum dibuka tidak pernah punya angka, dan kegiatannya
       tidak boleh ditulis "belum masuk" seolah terlambat. */
    ['Semester 3 tanpa angka: tiap aspek bertanda gembok', (hp.sem3.match(/Dibuka pada Semester 3/g) || []).length === 3],
    ['Semester 3 tidak menulis "belum masuk"', !/belum masuk/.test(hp.sem3)],
    ['semester bisa ditutup kembali', sama(hp.setelahTutup, []), JSON.stringify(hp.setelahTutup)],
  ]
  const rusakPeta = cekPeta.filter(([, ok]) => !ok)
  gagal += rusakPeta.length
  console.log((rusakPeta.length ? 'GAGAL  ' : 'OK     ') + 'road map')
  for (const [ket, ok, rinci] of cekPeta) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* Road Map untuk tiap posisi semester, bukan hanya persona Semester 2. */
  for (const m of perAngkatan()) {
    w.localStorage.setItem(
      'sk5c.session',
      JSON.stringify({ role: 'student', studentId: m.id, nim: m.nim, email: m.email, name: m.name, initials: 'XX' }),
    )
    const html = await render('/mahasiswa/peta')
    const teks = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
    const galat = html.includes('Aplikasi gagal dimuat')
    const tamat = m.statusAngkatan === 'terkunci'
    const kalimat = tamat
      ? /Seluruh 3 semester program sudah Anda selesaikan/.test(teks)
      : new RegExp('Anda sedang menjalani Semester ' + m.semesterAktif + ' dari 3').test(teks)
    const penanda = (teks.match(/Anda di sini/g) || []).length === (tamat ? 0 : 1)
    const ok = !galat && kalimat && penanda
    if (!ok) gagal++
    console.log(
      (ok ? 'OK     ' : 'GAGAL  ') + 'road map angkatan ' + m.angkatanLabel.padEnd(11) +
        (tamat ? 'tamat' : 'semester ' + m.semesterAktif) +
        (galat ? ' — GALAT RENDER' : '') + (kalimat ? '' : ' — kalimat posisi salah') + (penanda ? '' : ' — penanda posisi salah'),
    )
  }

  /* --------------------------------- history ------------------------------ */
  console.log('')
  const mR = daftarUji()[0]
  w.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'student', studentId: mR.id, nim: mR.nim, email: mR.email, name: mR.name, initials: 'XX' }),
  )
  const hh = await ujiRiwayat('/mahasiswa/riwayat')
  const cekRiwayat = [
    ['Final + Sementara = Semua', hh.jumlah.Final + hh.jumlah.Sementara === hh.jumlah.Semua,
      hh.jumlah.Final + ' + ' + hh.jumlah.Sementara + ' vs ' + hh.jumlah.Semua],
    ['tab Semua menampilkan semua catatan', hh.barisSemua === hh.jumlah.Semua, hh.barisSemua + ' baris'],
    ['tab Final menyaring dengan benar', hh.barisFinal === hh.jumlah.Final, hh.barisFinal + ' baris'],
    ['tab Sementara menyaring dengan benar', hh.barisSementara === hh.jumlah.Sementara, hh.barisSementara + ' baris'],
    /* Kata "ditetapkan" hanya boleh dipakai untuk nilai yang sudah final;
       nilai sementara masih bisa berubah. */
    ['tiap catatan final menyebut siapa yang menetapkan', hh.finalSelaluDisetujui],
    ['catatan sementara tidak pernah disebut ditetapkan', hh.sementaraTidakDisetujui],
    ['cari tugas menyaring catatan', hh.cariMenyaring, hh.cariRinci],
    ['saringan semester dan sumber menyaring catatan', hh.saringMenyaring],
    ['urutan Terlama membalik daftar', hh.urutanBalik],
    ['saringan tanpa hasil memberi jalan menghapusnya', hh.kosongBisaDihapus],
    ['jumlah yang ditunggu sama dengan angka di lonceng', hh.kalimat && hh.kalimat.ditunggu === hh.lonceng,
      hh.kalimat ? hh.kalimat.ditunggu + ' vs lonceng ' + hh.lonceng : 'kalimat tidak ditemukan'],
    ['jumlah yang sudah dinilai sama dengan tab Semua', hh.kalimat && hh.kalimat.dinilai === hh.jumlah.Semua],
    ['pengajuan koreksi mahasiswa ikut tercatat', hh.adaKoreksi],
  ]
  const rusakRiwayat = cekRiwayat.filter(([, ok]) => !ok)
  gagal += rusakRiwayat.length
  console.log((rusakRiwayat.length ? 'GAGAL  ' : 'OK     ') + 'history')
  for (const [ket, ok, rinci] of cekRiwayat) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* ------------------------- tur panel mahasiswa (sesi mR) ------------------------ */
  console.log('')
  const bahasaSebelumTur = w.localStorage.getItem('sk5c.bahasa.pilihan')
  w.localStorage.setItem('sk5c.bahasa.pilihan', 'id')
  const htur = await ujiTurMahasiswa()
  if (bahasaSebelumTur == null) w.localStorage.removeItem('sk5c.bahasa.pilihan')
  else w.localStorage.setItem('sk5c.bahasa.pilihan', bahasaSebelumTur)
  const judulTur = (u) => (u ?? []).map((l) => l.judul)
  const halamanTur = ['Beranda', 'Transkrip', 'Peta Perjalanan', 'Riwayat', 'Sertifikat', 'Tentang VIBE']
  const bagianTur = (tampilan) =>
    ['Nilai akhir', 'Aspek penilaian', ...(htur.adaLonceng ? ['Nilai yang belum masuk'] : []), tampilan, 'Akun Anda', 'Butuh bantuan?']
  const harapLebar = [...halamanTur, ...bagianTur('Bahasa, tema, dan aksesibilitas')]
  const harapHp = ['Menu halaman', ...bagianTur('Tema dan aksesibilitas')]
  const kunciTur = JSON.stringify(['nim:' + mR.nim])
  const nomorUrut = (u) => Boolean(u?.length) && u.every((l, i) => l.n === i + 1 && l.dari === u.length)
  const cekTur = [
    ['tidak langsung menutupi Beranda begitu terbuka', htur.tidakLangsung],
    ['muncul sendiri pada kunjungan pertama ke Beranda', htur.munculSendiri],
    ['sambutan menyebut nama depan mahasiswa', /^Selamat datang di VIBE, \S+!$/.test(htur.sambutan ?? ''), htur.sambutan],
    ['kartunya dialog modal berjudul dan berketerangan', htur.dialogModal],
    ['tidak ikut tercetak', htur.takTercetak],
    ['kartu tampil sesudah lubang tiba', htur.kartuTampil],
    ['fokus langsung di tombol Mulai tur', htur.fokusDiMulai],
    ['ada pilihan Lewati tur', htur.adaLewati],
    ['panah kiri kembali ke langkah sebelumnya', htur.panahKiriKembali],
    ['layar lebar: tiap halaman menu samping lalu bagian utama, tanpa langkah tombol menu',
      JSON.stringify(judulTur(htur.urutan)) === JSON.stringify(harapLebar), judulTur(htur.urutan).join(' › ')],
    ['nomor langkah urut, sambutan tidak dihitung', nomorUrut(htur.urutan)],
    ['tombol Kembali baru ada mulai langkah kedua', (htur.urutan ?? []).every((l, i) => l.kembali === (i > 0))],
    ['langkah terakhir: Mulai menjelajah', /Mulai menjelajah/.test(htur.urutan?.at(-1)?.utama ?? '')],
    ['tiap kartu langkah tampil', (htur.urutan ?? []).every((l) => l.tampil === 'ya')],
    ['selesai menutup tur', htur.selesaiMenutup],
    ['selesai diingat untuk akun ini', JSON.stringify(htur.tercatatSelesai) === kunciTur, JSON.stringify(htur.tercatatSelesai)],
    ['tidak muncul sendiri lagi untuk akun yang sama', htur.sekaliSaja],
    ['tombol bantuan punya pilihan Tur panel', htur.adaTombolTur],
    ['Tur panel memulai ulang dari sambutan', /^Selamat datang di VIBE/.test(htur.ulangDariBantuan ?? '')],
    ['panel bantuan menutup saat tur dimulai', htur.panelBantuanTertutup],
    ['Escape menutup tur', htur.escMenutup],
    ['menu akun punya pilihan Tur panel', htur.adaTurDiMenuAkun],
    ['Tur panel di menu akun memulai dari sambutan', /^Selamat datang di VIBE/.test(htur.ulangDariMenuAkun ?? '')],
    ['menu akun menutup saat tur dimulai', htur.menuAkunTertutup],
    ['sesudah tur ditutup, fokus kembali ke tombol menu akun', htur.fokusKembaliKeMenuAkun],
    ['dari halaman lain: Beranda dibuka dulu', htur.ulangPindahKeBeranda],
    ['dari halaman lain: tur tidak mulai di halaman itu', htur.takMulaiDiHalamanLain],
    ['HP: muncul sendiri juga', htur.hpMuncul],
    ['HP: halaman lewat tombol garis tiga, kalimat tema versi sempit',
      JSON.stringify(judulTur(htur.hpUrutan)) === JSON.stringify(harapHp), judulTur(htur.hpUrutan).join(' › ')],
    ['HP: langkah menu mendaftar keenam halaman', htur.hpUrutan?.[0]?.butir === halamanTur.length, String(htur.hpUrutan?.[0]?.butir)],
    ['HP: nomor langkah urut', nomorUrut(htur.hpUrutan)],
    ['HP: Escape menutup, dan tur yang dilewati juga diingat',
      htur.hpEscMenutup && JSON.stringify(htur.hpTercatatLewati) === kunciTur, JSON.stringify(htur.hpTercatatLewati)],
  ]
  const rusakTur = cekTur.filter(([, ok]) => !ok)
  gagal += rusakTur.length
  console.log((rusakTur.length ? 'GAGAL  ' : 'OK     ') + 'Tur panel mahasiswa')
  for (const [ket, ok, rinci] of cekTur) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* ------------------------- tur panel dosen (sesi dosen) ------------------------ */
  console.log('')
  const sesiSebelumTurDosen = w.localStorage.getItem('sk5c.session')
  w.localStorage.setItem('sk5c.session', SESI.dosen)
  w.localStorage.setItem('sk5c.bahasa.pilihan', 'id')
  const hturD = await ujiTurDosen()
  if (bahasaSebelumTur == null) w.localStorage.removeItem('sk5c.bahasa.pilihan')
  else w.localStorage.setItem('sk5c.bahasa.pilihan', bahasaSebelumTur)
  if (sesiSebelumTurDosen == null) w.localStorage.removeItem('sk5c.session')
  else w.localStorage.setItem('sk5c.session', sesiSebelumTurDosen)
  const halamanTurD = ['Beranda', 'Unggah Nilai', 'Profil', 'Tentang VIBE']
  const bagianTurD = (tampilan) => [
    'Ringkasan kelas',
    'Kelengkapan per tugas',
    ...(hturD.adaNilaiMahasiswa ? ['Nilai mahasiswa'] : []),
    tampilan,
    'Akun Anda',
    'Butuh bantuan?',
  ]
  const harapLebarD = ['Kelas Anda', ...halamanTurD, ...bagianTurD('Bahasa, tema, dan aksesibilitas')]
  const harapHpD = ['Kelas Anda', 'Menu halaman', ...bagianTurD('Tema dan aksesibilitas')]
  const kunciTurD = JSON.stringify(['nip:' + JSON.parse(SESI.dosen).nip])
  const cekTurD = [
    ['tidak langsung menutupi Beranda begitu terbuka', hturD.tidakLangsung],
    ['muncul sendiri pada kunjungan pertama ke Beranda', hturD.munculSendiri],
    ['sambutan menyebut nama dosen tanpa gelar di belakang koma',
      hturD.sambutan === 'Selamat datang di VIBE, Simon Petrus Wenehenubun!', hturD.sambutan],
    ['layar lebar: kelas, tiap halaman menu samping, lalu kartu Beranda dan bilah atas',
      JSON.stringify(judulTur(hturD.urutan)) === JSON.stringify(harapLebarD), judulTur(hturD.urutan).join(' › ')],
    ['nomor langkah urut, sambutan tidak dihitung', nomorUrut(hturD.urutan)],
    ['tiap kartu langkah tampil', (hturD.urutan ?? []).every((l) => l.tampil === 'ya')],
    ['selesai menutup tur', hturD.selesaiMenutup],
    ['selesai diingat dengan NIP dosen', JSON.stringify(hturD.tercatatSelesai) === kunciTurD, JSON.stringify(hturD.tercatatSelesai)],
    ['tidak muncul sendiri lagi untuk akun yang sama', hturD.sekaliSaja],
    ['menu akun punya pilihan Tur panel', hturD.adaTurDiMenuAkun],
    ['Tur panel di menu akun memulai dari sambutan', /^Selamat datang di VIBE/.test(hturD.ulangDariMenuAkun ?? '')],
    ['Escape menutup tur, fokus kembali ke tombol menu akun', hturD.escMenutup && hturD.fokusKembaliKeMenuAkun],
    ['tombol bantuan punya pilihan Tur panel', hturD.adaTombolTur],
    ['Tur panel di tombol bantuan memulai dari sambutan', /^Selamat datang di VIBE/.test(hturD.ulangDariBantuan ?? '')],
    ['panel bantuan menutup saat tur dimulai', hturD.panelBantuanTertutup],
    ['dari Unggah Nilai: Beranda dibuka dulu', hturD.ulangPindahKeBeranda],
    ['dari Unggah Nilai: tur tidak mulai di halaman itu', hturD.takMulaiDiHalamanLain],
    ['HP: muncul sendiri juga', hturD.hpMuncul],
    ['HP: kelas di atas isi, halaman lewat tombol garis tiga, kalimat tema versi sempit',
      JSON.stringify(judulTur(hturD.hpUrutan)) === JSON.stringify(harapHpD), judulTur(hturD.hpUrutan).join(' › ')],
    ['HP: langkah menu mendaftar keempat halaman', hturD.hpUrutan?.[1]?.butir === halamanTurD.length, String(hturD.hpUrutan?.[1]?.butir)],
    ['HP: Escape menutup, dan tur yang dilewati juga diingat',
      hturD.hpEscMenutup && JSON.stringify(hturD.hpTercatatLewati) === kunciTurD, JSON.stringify(hturD.hpTercatatLewati)],
  ]
  const rusakTurD = cekTurD.filter(([, ok]) => !ok)
  gagal += rusakTurD.length
  console.log((rusakTurD.length ? 'GAGAL  ' : 'OK     ') + 'Tur panel dosen')
  for (const [ket, ok, rinci] of cekTurD) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* ------------------- lonceng Kemahasiswaan → input nilai ----------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const hl = await ujiLoncengAdmin()
  const cekLonceng = [
    ['lonceng ada di bilah atas', hl.adaLonceng],
    ['panel tertutup sebelum ditekan', hl.panelTertutupAwal],
    ['panel terbuka setelah ditekan', hl.panelTerbuka],
    ['angka lonceng sama dengan jumlah baris', hl.angka === hl.jumlahBaris, hl.angka + ' vs ' + hl.jumlahBaris],
    ['panel memuat pengajuan koreksi', hl.adaKoreksi],
    ['panel memuat pekerjaan yang belum dinilai', hl.adaBelumDinilai],
    ['panel memuat bagian Perlu ditinjau', hl.adaPerluDitinjau],
    ['mahasiswa di bawah ambang ikut tercatat', hl.adaAmbang],
    ['angkatan siap disahkan ikut tercatat', hl.adaSiapDikunci],
    ['setiap baris menuju halaman yang menanganinya', hl.semuaPunyaTujuan],
  ]

  /* Janji fiturnya: sekali diketuk, sasaran di halaman input sudah terisi. */
  if (hl.tautanKelompok) {
    const h = await ujiSasaranInput(hl.tautanKelompok)
    const semDiminta = 'Semester ' + new URL('http://x' + hl.tautanKelompok).searchParams.get('semester')
    cekLonceng.push(
      ['tautan kelompok membuka area kerja, bukan gerbang semester', !h.gerbangMasihTertutup],
      ['semester ikut terpilih sendiri', h.semesterTerpilih === semDiminta, h.semesterTerpilih + ' vs ' + semDiminta],
    )
  }
  if (hl.tautanTunggal) {
    const q = new URL('http://x' + hl.tautanTunggal).searchParams
    const h = await ujiSasaranInput(hl.tautanTunggal)
    cekLonceng.push(
      ['kelompok satu mahasiswa: NIM terisi di kotak pencarian', h.kotakCari === q.get('cari'),
        h.kotakCari + ' vs ' + q.get('cari')],
      ['kelompok satu mahasiswa: barisnya tampil', h.teks.includes(q.get('cari'))],
    )
  } else {
    cekLonceng.push(['ada kelompok yang tinggal satu mahasiswa untuk diuji', false, 'tidak ditemukan'])
  }

  /* Pengajuan koreksi punya perlakuan sendiri: ia membuka tab koreksi, bukan
     tabel input, jadi yang diperiksa keberadaan barisnya di sana. */
  if (hl.tautanKoreksi) {
    const q = new URL('http://x' + hl.tautanKoreksi).searchParams
    const h = await ujiSasaranInput(hl.tautanKoreksi)
    cekLonceng.push(
      ['koreksi: tab Pengajuan koreksi yang terbuka', /diajukan \d{4}-\d{2}-\d{2}/.test(h.teks)],
      ['koreksi: NIM pengajunya tampil', h.teks.includes(q.get('cari'))],
    )
  }

  const rusakLonceng = cekLonceng.filter(([, ok]) => !ok)
  gagal += rusakLonceng.length
  console.log((rusakLonceng.length ? 'GAGAL  ' : 'OK     ') + 'lonceng admin')
  for (const [ket, ok, rinci] of cekLonceng) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* Tab Pembaruan: tindakan Super Admin untuk admin biasa, dengan penanda baca per akun (fase 4). */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const hpa = await ujiPembaruanAdmin()
  const cekPembaruan = [
    ['label lonceng menyebut 3 pembaruan belum dibaca', /3 pembaruan belum dibaca/.test(hpa.labelAwal), hpa.labelAwal],
    ['angka lencana = pekerjaan + pembaruan belum dibaca', hpa.lencanaBenar, hpa.lencana],
    ['panel terbuka di tab Pembaruan bila ada yang belum dibaca', hpa.bukaDiPembaruan],
    ['tiga baris pembaruan, terbaru di atas', hpa.jumlahBaris === 3 && hpa.terbaruDiAtas, hpa.jumlahBaris + ' baris'],
    ['jenis tindakan memakai label Log Aktivitas', hpa.adaLabel],
    ['sasaran diterjemahkan seperti di Log Aktivitas', hpa.adaSasaran],
    ['alasan atau catatan super admin ikut tampil', hpa.adaAlasan],
    ['pelaku dan waktu WIB tampil', hpa.adaPelakuWaktu],
    ['ketiganya terbaca "belum dibaca" oleh pembaca layar', hpa.belumDibacaAwal === 3, String(hpa.belumDibacaAwal)],
    ['tanpa tautan ke Log Aktivitas (tindakan Super Admin tidak ada di Log admin)', hpa.tanpaTautanLog],
    ['tombol Tandai semua sudah dibaca ada', hpa.adaTombolTandai],
    ['sesudah ditandai: tidak ada yang belum dibaca', hpa.belumDibacaSesudah === 0, String(hpa.belumDibacaSesudah)],
    ['sesudah ditandai: tombolnya hilang, barisnya tetap', hpa.tombolTandaiHilang && hpa.barisTetapAda],
    ['sesudah ditandai: label lonceng tidak lagi menyebut pembaruan', !/pembaruan/.test(hpa.labelSesudah), hpa.labelSesudah],
    ['pembaruan yang masuk sesudahnya terhitung satu yang baru', hpa.satuBaru && /1 pembaruan belum dibaca/.test(hpa.labelBaru), hpa.labelBaru],
    ['tab Perlu dikerjakan tetap berisi pekerjaan', hpa.tabKerjaBerisi],
    ['super admin tidak menerima pembaruan', !!hpa.labelSuper && !/pembaruan/.test(hpa.labelSuper), hpa.labelSuper],
    ['super admin: panel lama tanpa tab', hpa.superTanpaTab],
  ]
  const rusakPembaruan = cekPembaruan.filter(([, ok]) => !ok)
  gagal += rusakPembaruan.length
  console.log((rusakPembaruan.length ? 'GAGAL  ' : 'OK     ') + 'pembaruan dari Super Admin di lonceng admin')
  for (const [ket, ok, rinci] of cekPembaruan) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* Dijalankan PALING AKHIR: menyetujui koreksi mengubah keadaan bersama,
     dan uji lain menghitung berapa pengajuan yang masih menunggu. */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  /* Alamatnya diambil dari lonceng, bukan dikarang — sekaligus membuktikan
     tautan yang dihasilkan lonceng memang membuka tombol keputusannya. */
  const hk = await ujiKeputusanKoreksi(hl.tautanKoreksi ?? '/admin/nilai?tab=koreksi&semester=1&sumber=MK')
  const cekKoreksi = [
    ['admin: tombol Teruskan ke Super Admin ada di tab koreksi', hk.adaTombolTeruskan],
    ['admin: tidak ada tombol menerapkan nilai', hk.adminTanpaTombolTerapkan],
    ['admin: meneruskan tanpa nilai usulan ditahan dengan pesan', hk.tanpaNilaiDitahan],
    ['admin: meneruskan mengubah status ke Menunggu Super Admin', hk.diteruskan],
    ['admin: nilai usulan dan nama admin tercatat', hk.lapis1Tercatat],
    ['admin: nilai mahasiswa belum berubah sesudah diteruskan', hk.nilaiBelumBerubah],
    ['admin: tombolnya hilang dan tertulis menunggu Super Admin', hk.tombolAdminHilang],
    ['admin: tidak bisa memutuskan lapis kedua', hk.adminTakBisaLapisDua],
    ['super admin: nilai usulan admin sudah terisi', hk.usulanTerisi],
    ['super admin: kartu yang sudah terbuka sebelum diteruskan ikut terisi nilai usulan', hk.kartuTerbukaIkutTerisi],
    ['super admin: menolak tanpa alasan 10 karakter ditahan', hk.tolakPendekDitahan],
    ['super admin: menyetujui mengubah status ke Disetujui', hk.disetujui],
    ['super admin: nilainya masuk sebagai batch koreksi', hk.batchKoreksi],
    ['super admin: nilai mahasiswa berubah ke nilai usulan', hk.nilaiBerubah],
    ['super admin: pengajuannya hilang dari daftar menunggu', hk.hilangDariDaftar],
    ['Riwayat batch menyebut batch-nya dari pengajuan koreksi', hk.riwayatBatchMenyebutKoreksi],
    ['menekan tombol tidak melempar galat', !hk.galat, hk.galat],
  ]
  const rusakKoreksi = cekKoreksi.filter(([, ok]) => !ok)
  gagal += rusakKoreksi.length
  console.log((rusakKoreksi.length ? 'GAGAL  ' : 'OK     ') + 'keputusan pengajuan koreksi')
  for (const [ket, ok, rinci] of cekKoreksi) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci == null ? '' : '  → ' + rinci))
  }

  /* ---------------- sasaran input: prodi, fakultas, dan tanda -------------- */
  /* Sejak rapat 24 Okt 2026 hanya super admin yang mengisi nilai dan menandai baris; admin biasa hanya melihat. */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.super)
  const ht = await ujiSasaranDanTanda(
    '/admin/nilai?semester=1&sumber=MK&angkatan=2026',
    'Sistem Informasi',
    'Teknik & Informatika',
  )
  const cekTanda = [
    ['kotak Fakultas dan Program studi ada', ht.adaKeduaKotak],
    ['memilih prodi menarik fakultasnya', ht.fakultasIkut, ht.fakultasAwal + ' → ' + ht.fakultasSesudah],
    ['baris mahasiswa menyebut program studinya', ht.barisMenyebutProdi],
    ['tidak ada lagi pilihan status global', ht.tanpaPilihanGlobal],
    ['tombol pensil ada di tiap baris', ht.adaKolomTanda],
    ['pensil mati selama barisnya belum diisi', ht.tandaMatiSebelumDiisi],
    ['pensil hidup setelah barisnya diisi', ht.tandaHidupSetelahDiisi],
    ['baris lain yang belum diisi tetap mati', ht.tandaLainTetapMati],
    ['menu tertutup sebelum pensil ditekan', ht.menuTertutupAwal],
    ['menunya tepat dua pilihan', ht.jumlahPilihan === 2, 'ada ' + ht.jumlahPilihan],
    ['tidak ada lagi "Ikuti pilihan di atas"', ht.tanpaIkutiPilihan],
    ['menunya melayang, bukan di dalam sel', ht.menuMelayang],
    ['menunya memakai lapisan kaca', ht.menuBerkaca],
    ['menunya punya animasi masuk', ht.menuBeranimasi],
    ['tombol tanda rata tengah sebaris kotak nilai', ht.selRataTengah],
    ['memilih Final menandai barisnya', ht.terpilihFinal],
    ['menu menutup sendiri setelah memilih', ht.menuTertutupSesudah],
  ]
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const htmlAdminNilai = await render('/admin/nilai?semester=1&sumber=MK&angkatan=2026')
  cekTanda.push(
    ['admin biasa: nilai tampil tanpa kotak isian', !/<input[^>]*inputmode="numeric"/.test(htmlAdminNilai) && /Nilai Mahasiswa/.test(htmlAdminNilai)],
    ['admin biasa: tidak ada tombol tanda per baris', !/aria-label="Tandai status untuk/.test(htmlAdminNilai)],
  )
  const rusakTanda = cekTanda.filter(([, ok]) => !ok)
  gagal += rusakTanda.length
  console.log((rusakTanda.length ? 'GAGAL  ' : 'OK     ') + 'sasaran input & tanda per baris')
  for (const [ket, ok, rinci] of cekTanda) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* ---------------------------- penyunting foto --------------------------- */
  console.log('')
  const mFoto2 = daftarUji()[0]
  w.localStorage.setItem(
    'sk5c.session',
    JSON.stringify({ role: 'student', studentId: mFoto2.id, nim: mFoto2.nim, email: mFoto2.email, name: mFoto2.name, initials: 'XX' }),
  )
  mod.simpanProfil(mod.kunciSesi({ role: 'student', nim: mFoto2.nim }), {
    foto: 'data:image/webp;base64,UJIFOTO',
    fotoSumber: 'data:image/webp;base64,UJISUMBER',
  })
  const hf = await ujiPenyuntingFoto('/mahasiswa/profil')
  const cekFoto = [
    ['ada tombol edit pada foto tersimpan', hf.adaTombolAtur],
    ['penyunting tertutup sebelum ditekan', hf.tertutupAwal],
    ['penyunting terbuka setelah ditekan', hf.terbuka],
    ['ada area geser untuk mengatur posisi', hf.adaAreaGeser],
    ['ada penggeser perbesaran', hf.adaPenggeser],
    ['perbesaran mulai dari 100%', hf.persenAwal],
    ['menggeser mengubah perbesaran jadi 200%', hf.persenBerubah],
    ['penyunting menutup setelah dipakai', hf.tertutupSesudah],
    ['hasilnya masuk sebagai foto siap disimpan', hf.adaPratinjau],
  ]
  const rusakFoto = cekFoto.filter(([, ok]) => !ok)
  gagal += rusakFoto.length
  console.log((rusakFoto.length ? 'GAGAL  ' : 'OK     ') + 'penyunting foto profil')
  for (const [ket, ok] of cekFoto) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* -------------------------- penampil foto profil ------------------------ */
  console.log('')
  const hLihat = await ujiLihatFoto('/mahasiswa/profil')
  const cekLihat = [
    ['fotonya dan tombol Lihat sama-sama bisa membuka penampil', hLihat.duaPemicu],
    ['penampil tertutup sebelum ditekan', hLihat.tertutupAwal],
    ['penampil terbuka setelah tombol Lihat ditekan', hLihat.terbuka],
    ['penampil dipasang langsung di body', hLihat.diBody],
    ['yang ditampilkan foto yang tersimpan', hLihat.fotoTersimpan],
    ['fokus pindah ke tombol tutup', hLihat.fokusDiTutup],
    ['Esc menutup penampil', hLihat.tertutupEsc],
    ['fokus kembali ke tombol Lihat', hLihat.fokusKembali],
    ['menekan fotonya juga membuka penampil', hLihat.terbukaDariFoto],
    ['tombol tutup menutup penampil', hLihat.tertutupTombol],
  ]
  const rusakLihat = cekLihat.filter(([, ok]) => !ok)
  gagal += rusakLihat.length
  console.log((rusakLihat.length ? 'GAGAL  ' : 'OK     ') + 'penampil foto profil')
  for (const [ket, ok] of cekLihat) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ------------------------- segarkan data mahasiswa ---------------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const hs = await ujiSegarkanData()
  const cekSegar = [
    ['tombol Segarkan di bilah status ada di Data Mahasiswa', hs.adaTombol],
    ['hanya satu tombol segarkan di halaman itu', hs.satuTombol],
    ['menekannya benar-benar memuat ulang data', hs.termuatUlang],
    ['daftar mahasiswa tetap utuh setelah disegarkan', hs.daftarTetapAda],
  ]
  const rusakSegar = cekSegar.filter(([, ok]) => !ok)
  gagal += rusakSegar.length
  console.log((rusakSegar.length ? 'GAGAL  ' : 'OK     ') + 'segarkan data mahasiswa')
  for (const [ket, ok] of cekSegar) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* --------------------------- laci panel admin --------------------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const hla = await ujiLaciAdmin()
  const cekLaci = [
    ['tombol garis tiga ada', hla.adaTombol],
    ['di layar lebar menu samping yang tampil, garis tiga hanya di layar sempit', hla.menuSampingDiLayarLebar],
    ['laci terbuka saat ditekan', hla.terbuka],
    ['panelnya terang, sama dengan menu samping', hla.panelTerang],
    ['ada judul kelompok Kerja harian dan Rujukan', hla.adaJudulKelompok],
    ['semua halaman tercantum di laci', hla.adaHalamanTersembunyi],
    ['halaman yang sedang dibuka ditandai', hla.adaPenandaAktif],
  ]
  const rusakLaci = cekLaci.filter(([, ok]) => !ok)
  gagal += rusakLaci.length
  console.log((rusakLaci.length ? 'GAGAL  ' : 'OK     ') + 'laci panel admin')
  for (const [ket, ok] of cekLaci) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* -------------------- penanda kesegaran data panel admin ---------------- */
  /* Paling akhir: uji ini memutuskan satu pengajuan koreksi untuk membuktikan
     penandanya bergeser, dan itu mengubah keadaan bersama. */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const hsd = await ujiStatusData()
  const cekStatus = [
    ['penanda "Terakhir diperbarui" tampil', hsd.adaPenanda],
    ['zona waktunya ditulis tegas (WIB)', hsd.adaZona],
    ['ada keterangan relatif yang berdetak', hsd.adaRelatif],
    ['ada tombol segarkan di sebelahnya', hsd.adaTombolSegarkan],
    ['penandanya bergeser saat data berubah', hsd.bergeserSaatDataBerubah],
  ]
  const rusakStatus = cekStatus.filter(([, ok]) => !ok)
  gagal += rusakStatus.length
  console.log((rusakStatus.length ? 'GAGAL  ' : 'OK     ') + 'kesegaran data panel admin')
  for (const [ket, ok] of cekStatus) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ------------------ Ringkasan admin: hemat gulir di ponsel --------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const hlo = await ujiLipatOverview()
  const cekLipat = [
    ['angka: kartu pertama tetap terlihat', hlo.angka.kartuPertamaTetapTampil],
    ['angka: ada kaki lipat di dalam kartu', hlo.angka.adaKaki],
    ['angka: ringkasannya tertulis di kaki itu', hlo.angka.ringkasTertulis],
    ['angka: dua kartu lain terlipat saat dibuka', hlo.angka.terlipatAwal],
    ['angka: membentang setelah ditekan', hlo.angka.terbukaSetelahDitekan],
    ['angka: tetap utuh di layar lebar', hlo.angka.tetapUtuhDiLayarLebar],
    ['angka: kakinya hanya ada di ponsel', hlo.angka.kakiKhususPonsel],
  ]
  const rusakLipat = cekLipat.filter(([, ok]) => !ok)
  gagal += rusakLipat.length
  console.log((rusakLipat.length ? 'GAGAL  ' : 'OK     ') + 'Ringkasan admin di ponsel')
  for (const [ket, ok] of cekLipat) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ------------------------- Pemilih bahasa ID / EN ------------------------ */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const bh = await ujiBahasa()
  const cekBahasa = [
    ['pemilih ID / EN ada di bilah atas', bh.adaPemilih],
    ['render pertama panel selalu Indonesia', bh.mulaiIndonesia],
    ['isinya memang Indonesia', bh.isiIndonesia],
    ['menekan EN mengaktifkan Inggris', bh.inggrisAktif],
    ['isi halaman ikut berganti', bh.isiInggris],
    ['judul kartu ikut berganti', bh.judulIkutBerganti],
    ['menu navigasi ikut berganti', bh.menuIkutBerganti],
    ['pilihannya tersimpan', bh.tersimpan],
    ['atribut lang ikut diperbarui', bh.langDiperbarui],
    ['penanda {n} terisi, tidak tampil mentah', bh.penandaTerisi],
    ['bisa kembali ke Indonesia', bh.kembaliIndonesia],
  ]
  const rusakBahasa = cekBahasa.filter(([, ok]) => !ok)
  gagal += rusakBahasa.length
  console.log((rusakBahasa.length ? 'GAGAL  ' : 'OK     ') + 'Pemilih bahasa')
  for (const [ket, ok] of cekBahasa) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ---------------------- Ketahanan pencarian kamus ------------------------ */
  console.log('')
  const km = await ujiKamus()
  const cekKamus = [
    ['kalimat satu baris ditemukan', km.menerjemahkan],
    ['kalimat yang ditata ulang TETAP ditemukan', km.tahanTataUlang],
    ['mode Indonesia tidak menyentuh kamus', km.indonesiaUtuh],
    ['penanda {n} terisi di sisi Inggris', km.penandaTerisi],
    ['kalimat tanpa padanan jatuh ke Indonesia', km.kosongJatuhKeIndonesia],
    ['kamusnya memang terisi', km.kamusTidakKosong],
  ]
  const rusakKamus = cekKamus.filter(([, ok]) => !ok)
  gagal += rusakKamus.length
  console.log((rusakKamus.length ? 'GAGAL  ' : 'OK     ') + 'Ketahanan kamus terjemahan')
  for (const [ket, ok] of cekKamus) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* -------------- Isi kurikulum dan pesan server berbahasa Inggris ---------- */
  const hie = await mod.ujiIsiInggris()
  const cekIsiInggris = [
    ['nama tugas bawaan dari kamus', hie.tugasBawaan],
    ['deskripsi CPMK bawaan dari kamus', hie.deskripsiBawaan],
    ['mode Indonesia tetap kalimat aslinya', hie.indonesiaTetap],
    ['nama tugas di dalam kalimat ikut diterjemahkan', hie.nilaiSisipan],
    ['pesan server statis', hie.pesanStatis],
    ['pesan server yang dirakit', hie.pesanDirakit],
    ['pesan bertingkat: sebab di dalam pesan ikut diterjemahkan', hie.pesanBertingkat],
    ['beberapa pesan yang digabung server', hie.pesanGabungan],
    ['daftar alasan yang dipisah titik koma', hie.pesanBerdaftar],
    ['label isian di dalam pesan wajib diisi', hie.labelIsian],
    ['judul ringkasan permintaan', hie.ringkasanPermintaan],
    ['label periode di dalam kalimat', hie.periodeSisipan],
    ['label periode berdiri sendiri', hie.periodeLangsung],
    ['rincian data yang menahan akun', hie.rincianAkun],
    ['judul templat Excel mengikuti bahasa', hie.judulTemplatInggris],
    ['judul templat Excel tanpa bahasa tetap Indonesia', hie.judulIndonesiaTetap],
    ['judul templat berbahasa Inggris dikenali saat diunggah', hie.judulInggrisDikenali],
    ['kolom Inggris basis data menang atas kamus', hie.kolomMenangAtasKamus],
    ['nama tugas dari layar memakai kolom Inggrisnya', hie.komponenDariLayar],
    ['nama tugas tanpa padanan tetap tampil apa adanya', hie.tanpaPadananTetapTampil],
    ['teks aspek dari layar memakai kolom Inggrisnya', hie.aspekDariLayar],
    ['sesudah kurikulum diganti, padanan lama tidak tersisa', hie.kembaliKeKamus],
  ]
  /* Kata yang hanya muncul di nama tugas dan bukti indikator berbahasa Indonesia. Saat EN dipilih, tidak boleh tampil. */
  const INDONESIA = /Tugas( \d)?:|Sikap:|UTS:|UAS:|Refleksi|Kehadiran|Partisipasi|Penilaian fasilitator|Religiositas/
  for (const [peran, rute] of [
    ['student', '/mahasiswa'],
    ['student', '/mahasiswa/peta'],
    ['student', '/mahasiswa/riwayat'],
    ['student', '/mahasiswa/transkrip'],
    ['dosen', '/dosen'],
    ['admin', '/admin/kurikulum'],
    ['super', '/super/penilaian'],
  ]) {
    w.localStorage.setItem('sk5c.session', SESI[peran])
    const teks = await mod.teksInggris(rute)
    cekIsiInggris.push([rute + ': tanpa nama tugas berbahasa Indonesia', !INDONESIA.test(teks), (teks.match(INDONESIA) || [])[0]])
  }
  /* Nama fakultas, prodi, dan angkatan: saat EN dipilih nama Indonesianya tidak boleh tampil, termasuk di pilihan saringan
     dan lembar cetak yang tersembunyi; saat ID dipilih sebaliknya. textContent memuat keduanya. */
  const hnm = await mod.ujiNamaMaster()
  const cekNamaMaster = [
    ['semua nama bawaan punya padanan', hnm.semuaBawaanPunyaPadanan],
    ['nama fakultas', hnm.fakultas],
    ['nama fakultas di dalam kalimat: Faculty of', hnm.fakultasDiKalimat],
    ['nama prodi', hnm.prodi],
    ['prodi dan daftar angkatan di dalam kalimat', hnm.prodiDiKalimat],
    ['angkatan Genap', hnm.angkatanGenap],
    ['angkatan tahun saja tetap angkanya', hnm.angkatanGanjil],
    ['nama angkatan di dalam pesan server', hnm.pesanServer],
    ['mode Indonesia tetap nama aslinya', hnm.indonesiaTetap],
    ['contoh di kolom isian Inggris', hnm.contohKolom],
    ['prodi ketemu lewat nama Inggris', hnm.cariNamaInggris],
    ['prodi tetap ketemu lewat nama Indonesia', hnm.cariNamaIndonesia],
    ['nama dari layar memakai kolom Inggrisnya', hnm.kolomLayar],
    ['kolom Inggris menang atas kamus', hnm.kolomMenangAtasKamus],
    ['nama tanpa padanan tetap tampil apa adanya', hnm.tanpaPadananTetapTampil],
    ['memasang kurikulum tidak menghapus nama data master', hnm.kurikulumTidakMenghapusNama],
    ['pilihan saringan tertulis Inggris', hnm.pilihanTertulisInggris],
    ['angkatan yang hanya ada di basis data bisa dipilih di saringan', hnm.angkatanBasisDataBisaDipilih],
    ['saringan tetap memakai nama asli', hnm.saringMemakaiNamaAsli],
    ['kolom prodi diurutkan menurut nama yang tertulis', hnm.urutMenurutNamaTertulis],
    ['konfirmasi pengesahan menyebut label Inggris', hnm.konfirmasiTertulisInggris],
    ['konfirmasi yang salah ditolak', hnm.konfirmasiSalahDitolak],
    ['label asli juga diterima', hnm.labelAsliDiterima],
    ['label yang tertulis di layar diterima', hnm.labelTertulisDiterima],
    ['pengesahan lolos dengan label asli terkirim', hnm.pengesahanLolos],
    ['sesudah data master diganti, padanan lama tidak tersisa', hnm.kembaliKeKamus],
  ]
  const NAMA_ID = /Sistem Informasi|Informatika|Teknik (Komputer|Elektro|Fisika)|Ilmu Komunikasi|Komunikasi Strategis|Jurnalistik|Desain Komunikasi Visual|Film & Animasi|Seni & Desain|Arsitektur|Akuntansi|Manajemen|Perhotelan|Bisnis|\d{4} Genap/
  const NAMA_EN = /Information Systems|Engineering & Informatics|Strategic Communication|Visual Communication Design|Film & Animation|Art & Design|\d{4} Even/
  for (const [peran, rute] of [
    ['student', '/mahasiswa/transkrip'],
    ['student', '/mahasiswa/profil'],
    ['dosen', '/dosen'],
    ['dosen', '/dosen/nilai'],
    ['dosen', '/dosen/profil'],
    ['admin', '/admin/mahasiswa'],
    ['admin', '/admin/program-studi'],
    ['admin', '/admin/angkatan'],
    ['admin', '/admin/sertifikat'],
    ['admin', '/admin/nilai'],
    ['super', '/super'],
    ['super', '/super/aturan'],
    ['super', '/super/akses'],
  ]) {
    w.localStorage.setItem('sk5c.session', SESI[peran])
    const teksEn = await mod.teksInggris(rute)
    cekNamaMaster.push([rute + ': EN tanpa nama Indonesia', !NAMA_ID.test(teksEn), (teksEn.match(NAMA_ID) || [])[0]])
    const teksId = await mod.teksInggris(rute, 'id')
    cekNamaMaster.push([rute + ': ID tanpa nama Inggris', !NAMA_EN.test(teksId), (teksId.match(NAMA_EN) || [])[0]])
  }
  const rusakNama = cekNamaMaster.filter((c) => !c[1])
  if (rusakNama.length) gagal += rusakNama.length
  console.log((rusakNama.length ? 'GAGAL  ' : 'OK     ') + 'Nama fakultas, prodi, dan angkatan mengikuti bahasa')
  for (const [ket, ok, rinci] of cekNamaMaster) console.log('       ' + (ok ? 'v ' : 'x ') + ket + (!ok && rinci ? ' → ' + rinci : ''))

  const hxl = await mod.ujiImportExcel()
  const cekImportExcel = [
    ['NIM dari Excel mendapat kembali nol di depannya', hxl.nolKembali],
    ['nama berkoma tidak memecah kolom', hxl.komaDalamNamaAman],
    ['nilai desimal utuh', hxl.angkaUtuh],
    ['sel kosong tetap kosong, bukan nol', hxl.selKosong],
    ['format baku dari Excel dikenali', hxl.formatBakuDikenali],
    ['berkas .xls ditolak dengan penjelasan', hxl.tolakXls],
    ['jenis berkas lain ditolak', hxl.tolakJenisLain],
    ['berkas lebih dari 5 MB ditolak', hxl.tolakBesar],
    ['CSV tetap diterima', hxl.csvTetapDiterima],
  ]
  const rusakImportExcel = cekImportExcel.filter(([, ok]) => !ok)
  gagal += rusakImportExcel.length
  console.log((rusakImportExcel.length ? 'GAGAL  ' : 'OK     ') + 'Import Excel super admin')
  for (const [ket, ok] of cekImportExcel) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const rusakIsiInggris = cekIsiInggris.filter(([, ok]) => !ok)
  gagal += rusakIsiInggris.length
  console.log((rusakIsiInggris.length ? 'GAGAL  ' : 'OK     ') + 'Isi kurikulum dan pesan server berbahasa Inggris')
  for (const [ket, ok, rinci] of cekIsiInggris) {
    console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci === undefined ? '' : '  → ' + rinci))
  }

  /* ------------- Status polos & transkrip yang dicetak --------------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const sp = await ujiStatusPolos('/mahasiswa')
  const st = await ujiStatusPolos('/mahasiswa/transkrip')
  const ct = await ujiCetakTranskrip()
  const cekPolos = [
    ['dashboard: ada penanda status', sp.adaPenanda],
    ['dashboard: tanpa warna status', sp.tanpaWarna],
    ['dashboard: pembungkusnya pun tanpa warna', sp.pembungkusTanpaWarna],
    ['dashboard: tanpa ikon, hanya teks', sp.tanpaIkon],
    ['dashboard: katanya tetap terbaca', sp.tetapTerbaca],
    ['transkrip: tanpa warna status', st.tanpaWarna],
    ['transkrip: tanpa ikon, hanya teks', st.tanpaIkon],
    ['transkrip: dua grafik tetap ada di layar', ct.grafikAda],
    ['cetak: lembar resmi hanya muncul di kertas', ct.lembarHanyaDiKertas],
    ['cetak: tampilan layar tidak ikut tercetak', ct.layarTakTercetak],
    ['cetak: kartu ajukan koreksi tidak tercetak', ct.ajukanTakTercetak],
    ['cetak: judul Transkrip Sementara', ct.judul],
    ['cetak: kolom No, Kode, Aspek, Semester, Nilai, Predikat', ct.kepala === 'No|Kode|Aspek CPMK|Semester|Nilai|Predikat'],
    ['cetak: sepuluh aspek tercantum', ct.jumlahBaris === 10],
    ['cetak: aspek belum dibuka tertulis ..., bukan 0 (R2)', ct.belumBukanNol],
    ['cetak: ringkasan 7/10 aspek, nilai 79 sementara, predikat B+', ct.ringkasan],
    ['cetak: kotak Keterangan satu baris per predikat (A sampai D) sesuai contoh', ct.keterangan],
    ['cetak: tempat, tanggal, dan tanda tangan', ct.tandaTangan],
    ['cetak: alamat kampus di kaki halaman', ct.alamat],
    ['cetak: tanpa grafik di kertas, hanya logo', ct.tanpaGrafik],
  ]
  const dpResmi = await ujiTandaDraft('/mahasiswa/peta')
  const dtResmi = await ujiTandaDraft('/mahasiswa/transkrip')
  // A4-PDP-T ada di Semester 2, semester yang terbuka untuk DEMO-2.
  const dp = await ujiTandaDraft('/mahasiswa/peta', 'A4-PDP-T')
  const dt = await ujiTandaDraft('/mahasiswa/transkrip', 'A4-PDP-T')
  cekPolos.push(
    ['peta: semua komponen resmi, tanpa penanda draft', !dpResmi.ada],
    ['transkrip: semua komponen resmi, tanpa penanda draft', !dtResmi.ada],
    ['peta: ada penanda draft', dp.ada],
    ['peta: berkurung, bukan pil', dp.berkurung && dp.tanpaPil],
    ['peta: merah, bukan kuning', dp.merah],
    ['peta: kuning tak terbaca sudah hilang', dp.tanpaKuningTakTerbaca],
    ['transkrip: ada penanda draft', dt.ada],
    ['transkrip: berkurung, bukan pil', dt.berkurung && dt.tanpaPil],
    ['transkrip: kuning tak terbaca sudah hilang', dt.tanpaKuningTakTerbaca],
  )

  /* ------------- Grafik ringkas di kartu nilai akhir ----------------------- */
  const tr3 = await ujiTrenSemester(3)
  const tr2 = await ujiTrenSemester(2)
  const tr1 = await ujiTrenSemester(1)
  const cekTren = [
    /* DEMO-3: tiga semester bernilai 80, 81, 82. */
    ['tiga semester: tren yang tampil', tr3.adaTren && !tr3.adaSebaran],
    ['legenda menyebut kedua garis', tr3.legenda],
    ['nilai tiap semester bertitik isi, rata-rata gabungan bercincin', tr3.bentukBeda],
    ['tautan Cara hitung sudah dihapus dari kartu nilai akhir', tr3.tanpaCaraHitung],
    ['tidak ada sebutan lama "Rata-rata gabungan" atau "kumulatif"', tr3.tanpaSebutanLama],
    ['angka tertulis di titik terakhir kedua garis', tr3.angkaDiTitik?.includes('84') && tr3.angkaDiTitik?.includes('82'), String(tr3.angkaDiTitik)],
    ['satu titik per semester, di tiap garis', tr3.jumlahTitikSemester === 3 && tr3.jumlahTitikKumulatif === 3],
    ['satu jalur utuh per garis, tanpa putus', tr3.jumlahJalur === 2],
    ['dua ruas antar semester berurutan, di tiap garis', tr3.jumlahRuas === 4],
    ['jalurnya garis, bukan bidang terisi', tr3.takTerisi],
    ['kurva tidak melampaui rentang datanya sendiri', tr3.takMelampaui],
    ['tebal garis tidak ikut teregang', tr3.garisTakTeregang],
    ['kenaikannya dinyatakan sebagai angka', tr3.ringkasNaik],
    ['ada garis bantu horizontal', tr3.garisBantu >= 3],
    ['tiap garis bantu punya labelnya', tr3.labelSecocokGaris],
    ['label sumbu berupa kelipatan bulat', tr3.sumbuBulat],
    ['jendela sumbu tidak lebih sempit dari 20', tr3.lebarJendela >= 20],
    ['nama semester ditulis lengkap, termasuk yang terkunci', tr3.labelSemuaSemester],
    ['label tidak diredupkan (kontras tetap terbaca)', tr3.tanpaRedup && tr2.tanpaRedup],
    ['belum ada kotak info sebelum titik dipilih', tr3.tanpaTipAwal],
    ['fokus semester 3: kotak info seperti contoh', tr3.isiTip === 'Semester:3Nilai tiap semester:84Rata-rata Anda:82'],
    ['garis tegak penanda semester muncul', tr3.garisTegak === 1],
    ['titik terpilih membesar, di kedua garis', tr3.titikTerpilihBesar === 2],
    ['nama semester terpilih ditebalkan', tr3.labelTerpilihTebal],
    ['rata-rata gabungan terakhir sama dengan angka besar di kartu', tr3.kumulatifSamaAngkaBesar],
    ['kotak info tidak dibaca dua kali oleh pembaca layar', tr3.tipTersembunyiDariSR],
    ['pembaca layar mendapat kalimat lengkap per semester', tr3.kalimatKolom === 'Semester 3: Nilai tiap semester 84, Rata-rata Anda 82'],
    ['Escape menyembunyikan kotak info, fokus tetap', tr3.escapeMenyembunyikan],
    ['tunjuk dengan tetikus menampilkan, pergi menyembunyikan', tr3.tunjukMenampilkan && tr3.lepasMenyembunyikan],

    /* DEMO-2: dua semester, 71 lalu 85. */
    ['dua semester: kenaikannya dinyatakan', tr2.adaTren && tr2.ringkasNaik],
    ['dua titik ditarik satu ruas lurus, di tiap garis', tr2.jumlahRuas === 2],
    ['semester terkunci tidak ikut digambar (R2)', tr2.jumlahTitikSemester === 2 && tr2.jumlahTitikKumulatif === 2],
    ['semester terkunci tidak bisa dipilih', tr2.jumlahKolom === 2],
    ['semester terkunci bergembok', tr2.gembokTerkunci === 1],
    ['nama semester ditulis lengkap', tr2.labelSemuaSemester],
    ['kotak info semester 2: 85 dan rata-rata gabungan 79', tr2.isiTip === 'Semester:2Nilai tiap semester:85Rata-rata Anda:79'],
    ['rata-rata gabungan terakhir sama dengan angka besar (79)', tr2.kumulatifSamaAngkaBesar],

    /* DEMO-1: satu semester saja. Tren belum punya arti di sana. */
    ['satu semester: berganti ke sebaran aspek', tr1.adaSebaran && !tr1.adaTren],
  ]

  /* Jaminan anti-lampauan, diuji pada fungsinya sendiri dengan deret yang
     berbalik arah -- bentuk yang tidak dipunyai satu pun persona demo. */
  const kv = ujiKurva()
  cekTren.push(
    ['kurva: puncak 86-85-86 tidak melampaui', kv.puncakAman],
    ['kurva: lembah 65-65-62 tidak melampaui', kv.lembahAman],
    ['kurva: lonjakan 40-95-42 tidak melampaui', kv.tajamAman],
    ['kurva: deret menanjak tidak melampaui', kv.naikAman],
    ['kurva: mendatar di titik balik', kv.balikMendatar],
    ['kurva: jumlah ruasnya benar', kv.ruasBenar],
    ['kurva: dua titik ditarik lurus', kv.duaTitikLurus],
    ['kurva: nilai yang tidak berubah tergambar datar', kv.tetapTergambarDatar],
    ['kurva: kurang dari dua titik tidak menggambar apa pun', kv.satuTitikKosong],
  )
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const pk = await ujiPerkembangan()
  w.localStorage.setItem('sk5c.session', SESI.student)
  const cekPk = [
    ['grafiknya ada di Beranda admin', pk.ada],
    ['dropdown tertutup, bawaan "Semester 3"', pk.tertutupAwal],
    ['klik membuka panel berisi tiga pilihan, beranimasi masuk', pk.bukaKlik],
    ['tiap pilihan menyebut jumlah mahasiswanya', pk.keteranganOpsi === '290 mahasiswa|219 mahasiswa|148 mahasiswa'],
    ['fokus langsung ke pilihan yang sedang aktif', pk.fokusKeTerpilih],
    ['panah atas memindahkan sorotan', pk.fokusNaik],
    ['Enter memilih, menutup, dan fokus kembali ke tombol', pk.enterMemilih],
    ['panel beranimasi tutup lalu dicabut', pk.tutupBeranimasi],
    ['batang mengikuti pilihan: 3, 2, 1, lalu 3', pk.jumlahBatang === '3,2,1,3'],
    ['panah bawah pada tombol membuka ke pilihan aktif', pk.panahBawahMembuka],
    ['Home lalu Spasi memilih Semester 1', pk.homeSpasiMemilih],
    ['Escape menutup tanpa mengubah pilihan', pk.escapeBatal],
    ['klik di luar menutup panel', pk.klikLuarMenutup],
    ['klik pilihan dengan tetikus', pk.klikOpsi],
    ['penjelasan ikut: 219 mahasiswa, naik 3', pk.penjelasanDua],
    ['tinggi batang sebanding nilainya dari nol', pk.dariNol],
    ['angka pada batang: 77, 80, 82', pk.angkaBatang === '77,80,82'],
    ['warna batang dari ramp ordinal semester', pk.rampOrdinal],
    ['ujung data membulat, pangkal persegi', pk.ujungBulat],
    ['angka memakai warna teks, bukan warna batang', pk.angkaWarnaTeks],
    ['sumbu samping 0 sampai 100, ambang 70 ditandai', pk.sumbuNilai === '0,20,40,60,80,100,70'],
    ['garis ambang putus-putus di 70', pk.ambangPutus],
    ['tiap batang punya kalimat lengkap untuk pembaca layar',
      /^Semester 1: 77\. \d+ dari 148 mahasiswa di atas rata-rata minimal 70$/.test(pk.kalimatBatang[0] ?? '') &&
      /^Semester 3: 82\. Naik 2 dari Semester 2\. \d+ dari 148 mahasiswa/.test(pk.kalimatBatang[2] ?? '')],
    ['tunjuk batang: tooltip muncul dengan nilainya', pk.tipMuncul],
    ['tooltip menyebut perubahan dari semester sebelumnya', pk.tipPerubahan],
    ['tooltip menyebut jumlah yang lolos rata-rata', pk.tipAmbang],
    ['batang yang ditunjuk menyala', pk.batangDuaMenyala],
    ['tooltip tidak dibaca dua kali oleh pembaca layar', pk.tipTersembunyiDariSR],
    ['tetikus bisa pindah ke tooltip tanpa ia lenyap', pk.tetapSaatDiTip],
    ['tooltip hilang setelah tetikus pergi', pk.hilangSetelahLepas],
    ['fokus papan ketik menampilkan tooltip yang sama', pk.tipFokus],
    ['Escape menyembunyikan tooltip, fokus tetap', pk.escapeMenyembunyikan],
    ['tidak ada tooltip bawaan peramban yang ikut muncul', pk.tanpaTitleBawaan],
    ['penjelasan: naik 5, 148 mahasiswa, angkatan 2024 dan 2025', pk.penjelasan3],
    ['penjelasan: yang di atas rata-rata 84% → 85% → 91%', pk.ambangNaik],
    ['tabel memuat jumlah mahasiswa dan ketiga semester', /Mahasiswa.*Semester 1.*Semester 2.*Semester 3/.test(pk.kepalaTabel)],
    ['tabel per angkatan, tertua dulu, lalu gabungan', pk.barisTabel === '2024,2025,Gabungan'],
    ['baris gabungan sama dengan batangnya', pk.gabunganSamaDenganBatang],
  ]
  const rusakPk = cekPk.filter(([, ok]) => !ok)
  gagal += rusakPk.length
  console.log('')
  console.log((rusakPk.length ? 'GAGAL  ' : 'OK     ') + 'Perkembangan per semester (Beranda admin)')
  for (const [ket, ok] of cekPk) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const srBelum = await ujiSertifikat(null)
  const srKosong = await ujiSertifikat('DEMO-KOSONG')
  /* Alur dua lapis sampai Siap dicetak; uji cetak mahasiswa dan admin untuk yang layak berjalan di dalamnya. */
  const alur = await ujiAlurSertifikat()
  const srLayak = alur.cetakMahasiswa ?? {}
  const cekSr = [
    ['belum layak: tidak ada tombol cetak', !srBelum.adaTombol],
    ['belum layak: tidak ada yang tercetak', srBelum.dicetak === 0],
    ['belum layak: tidak ada lembar sertifikat sama sekali', !srBelum.adaLembar],
    ['kelima syarat tercantum beserta statusnya', srBelum.jumlahSyarat === 5 && srBelum.belum === 4],
    ['satu komponen kosong saja sudah menghilangkan tombol cetak', !srKosong.adaTombol && !srKosong.adaLembar],
    ['alur berjalan tanpa galat', !alur.galat, alur.galat],
    ['layak tanpa permintaan: hanya tombol Minta akses cetak', alur.awalBisaMinta],
    ['layak tanpa permintaan: belum ada lembar sertifikat', alur.awalTanpaLembar],
    ['meminta: tercatat Menunggu Admin', alur.mintaTercatat],
    ['permintaan pertama tanpa isian penjelasan dan tersimpan tanpa penjelasan', alur.permintaanPertamaTanpaPenjelasan],
    ['meminta: kartu izin hanya tertulis Sedang ditinjau, tanpa rincian dan tanpa tombol', alur.menungguDitinjau],
    ['meminta: tanpa deretan langkah', alur.tanpaLangkah],
    ['meminta: lembar sertifikat tetap tidak ada', alur.masihTanpaLembar],
    ['permintaan kedua selagi berjalan ditahan', alur.gandaDitahan],
    ['admin: tab Menunggu Anda memuat permintaannya dengan tautan Tinjau ke detail mahasiswa', alur.adminAdaTinjau],
    ['admin: detail mahasiswa tanpa ?tinjau tidak memasang keputusan', alur.detailBiasaTanpaKeputusan],
    ['admin: mode tinjau memuat kalimat pembuka dan keputusan di kartu Kelayakan sertifikat', alur.tinjauTerbuka],
    ['admin: mode tinjau menautkan kembali ke Cetak Sertifikat', alur.tinjauKembaliKeDaftar],
    ['admin: tidak ada tombol Tolak, hanya Teruskan disarankan / tidak disarankan', alur.adminTanpaTolak],
    ['admin: meneruskan tanpa alasan ditahan', alur.teruskanTanpaAlasanDitahan],
    ['admin: meneruskan tidak disarankan tercatat beserta alasannya', alur.diteruskanTidakDisarankan],
    ['admin: sesudah memutuskan kembali ke tab Menunggu Anda', alur.kembaliSesudahMemutuskan],
    ['super admin: membaca rekomendasi dan alasan admin', alur.superMelihatRekomendasi],
    ['super admin: ada tautan ke nilai tiap aspek', alur.superAdaTautanNilai, alur.tautanKartuSa],
    ['super admin: menolak tanpa alasan ditahan', alur.tolakTanpaAlasanDitahan],
    ['super admin: menolak dengan alasan tercatat', alur.ditolak],
    ['mahasiswa melihat alasan penolakan', alur.alasanTampil],
    ['mahasiswa tidak melihat alasan rekomendasi admin', alur.rekomendasiTidakTampil],
    ['mahasiswa: kartu ditolak hanya alasan dan tombol Ajukan peninjauan cetak, isian penjelasan belum tampil (tanpa siapa, langkah, Hubungi Admin, dan catatan)', alur.penolakanRingkas],
    ['mahasiswa: klik Ajukan peninjauan cetak memunculkan isian penjelasan (langsung difokus) dengan Kirim pengajuan dan Batal', alur.isianMunculSesudahKlik],
    ['mahasiswa: Batal menutup isian, mengosongkannya, dan mengembalikan fokus ke tombol', alur.batalMenutupIsian],
    ['mahasiswa: peninjauan tanpa penjelasan (atau kurang dari 10 karakter) ditahan, tidak terkirim', alur.peninjauanTanpaPenjelasanDitahan],
    ['mahasiswa bisa mengajukan peninjauan sesudah ditolak', alur.mintaLagi],
    ['mahasiswa: penjelasan tersimpan bersama permintaan baru', alur.penjelasanTersimpan],
    ['admin: membaca penjelasan mahasiswa di atas panel keputusan', alur.adminMembacaPenjelasan],
    ['admin: meneruskan disarankan tercatat atas namanya', alur.diteruskan],
    ['admin: tidak bisa memutuskan lapis kedua', alur.adminTakBisaLapisDua],
    ['admin: keputusan di jendela lain ikut hilang sesudah diputuskan', alur.panelJendelaLainHilang],
    ['sesudah diteruskan mahasiswa belum bisa mencetak', alur.belumBisaCetak],
    ['super admin: permintaannya ada di halaman Persetujuan dengan rekomendasi Disarankan', alur.superMelihat],
    ['super admin: membaca penjelasan mahasiswa', alur.superMembacaPenjelasan],
    ['super admin: menyetujui membuat sertifikat Siap dicetak', alur.siap],
    ['super admin: permintaannya hilang dari daftar menunggu', alur.hilangDariDaftar],
    ['mahasiswa: tertulis Siap dicetak dan tombol cetak muncul, tanpa rincian', alur.langkahSelesai],
    ['siap dicetak: lembar belum terpasang sebelum tombol Cetak ditekan', alur.lembarBelumDipasang],
    ['siap dicetak: tombol hidup dan klik mencetak', srLayak.adaTombol && !srLayak.mati && srLayak.dicetak === 1],
    ['siap dicetak: lembar sertifikat memuat nama dan nilai', /Kirana Wulandari/.test(srLayak.isiLembar ?? '') && /nilai akhir [0-9]+ dan predikat [A-D]/.test(srLayak.isiLembar ?? '')],
    ['siap dicetak: lembar mahasiswa juga dipasang langsung di <body>', srLayak.lembarDiBody === true],
    ['setiap pembukaan cetak tercatat (mahasiswa lalu admin)', alur.jumlahCetak === 2, alur.jumlahCetak],
    ['admin: tombol Cabut akses ada untuk yang Siap dicetak', alur.adaTombolCabut],
    ['admin: Cabut akses membuka panel', alur.panelCabutTerbuka],
    ['admin: panel menyebut berapa kali sudah dibuka untuk dicetak', alur.jumlahCetakDisebut],
    ['admin: mencabut tanpa alasan ditahan', alur.cabutTanpaAlasanDitahan],
    ['admin: mencabut dengan alasan tercatat atas namanya', alur.dicabut],
    ['admin: barisnya tertulis Dicabut, tombol Cetak mati, tombol Cabut hilang', alur.barisMenyebutDicabut],
    ['mahasiswa: alasan pencabutan tampil dan bisa mengajukan peninjauan', alur.mahasiswaMelihatPencabutan],
    ['mahasiswa: kartu dicabut hanya alasan dan tombol Ajukan peninjauan cetak, isian belum tampil (tanpa siapa, langkah, dan Hubungi Admin)', alur.pencabutanRingkas],
    ['mahasiswa: sesudah dicabut tidak ada catatan cetak di bawah kartu', alur.tanpaCatatanSesudahDicabut],
    ['mahasiswa: sesudah dicabut tidak ada lembar sertifikat', alur.tanpaLembarSesudahDicabut],
    ['sesudah dicabut pencetakan ditolak dan tidak terhitung', alur.cetakSesudahDicabutDitolak],
    ['sesudah dicabut permintaan baru masuk lagi ke lapis pertama', alur.mintaLagiSesudahDicabut],
    ['sesudah dicabut peninjauan juga wajib berpenjelasan dan penjelasannya tersimpan', alur.penjelasanSesudahDicabut],
  ]
  const rusakSr = cekSr.filter(([, ok]) => !ok)
  gagal += rusakSr.length
  console.log((rusakSr.length ? 'GAGAL  ' : 'OK     ') + 'Sertifikat mahasiswa: akses cetak dua lapis')
  for (const [ket, ok, rinci] of cekSr) console.log('       ' + (ok ? 'v ' : 'x ') + ket + (ok || rinci == null ? '' : '  → ' + rinci))

  const saLayak = alur.cetakAdmin ?? {}
  const saKosong = await ujiSertifikatAdmin('DEMO-KOSONG')
  const cekSa = [
    ['?cari= mengisi kotak cari dan menyaring ke satu mahasiswa', saLayak.cariTerisi && saLayak.satuBaris && saKosong.satuBaris],
    ['layak: tertulis Berhak', /^Berhak/.test(saLayak.status ?? '')],
    ['belum layak: tertulis Belum berhak beserta alasannya', /^Belum berhak./.test(saKosong.status) && saKosong.alasanTerkait],
    ['belum layak: tombol cetak ada tapi mati', saKosong.adaTombol && saKosong.mati],
    ['belum layak: klik tidak mencetak apa pun', saKosong.dicetak === 0 && !saKosong.langsungDiBody],
    ['sebelum diklik tidak ada lembar sertifikat di halaman', saLayak.sebelumKlik === false],
    ['siap dicetak: tombol hidup dan klik mencetak sekali', saLayak.adaTombol && !saLayak.mati && saLayak.dicetak === 1],
    ['siap dicetak: saat print() dipanggil lembarnya sudah langsung di <body>', saLayak.langsungDiBody],
    ['siap dicetak: lembarnya sama persis dengan yang dicetak mahasiswa', Boolean(saLayak.isiLembar) && saLayak.isiLembar === srLayak.isiLembar],
    ['siap dicetak: lembar bertahan sampai afterprint, lalu dilepas', saLayak.bertahanSampaiAfterprint && saLayak.dilepasSesudahAfterprint],
  ]
  const rusakSa = cekSa.filter(([, ok]) => !ok)
  gagal += rusakSa.length
  console.log((rusakSa.length ? 'GAGAL  ' : 'OK     ') + 'Halaman Cetak Sertifikat (admin)')
  for (const [ket, ok] of cekSa) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const ds = await mod.ujiDesainSertifikat()
  const cekDs = [
    ['aturan: angka, rata, dan warna di luar batas dirapikan; spasi teks dipadatkan', ds.rapikanMembatasi],
    ['aturan: judul kosong yang dicantumkan ditolak, yang tidak dicantumkan boleh', ds.periksaJudulKosong && ds.judulKosongTersembunyiBoleh],
    ['aturan: isian kalimat yang tidak dikenal ditolak, yang dikenal diisi', ds.isianAsingDitolak && ds.isiPola],
    ['aturan: lebar dan tinggi PNG serta JPEG dibaca dari isi berkas, PDF ditolak', ds.ukuranGambar],
    ['aturan: tiga belas jenis huruf, id lama tetap, huruf tak dikenal kembali ke bawaan', ds.jenisHurufDirapikan],
    ['tanpa desain tersimpan: desain bawaan, sembilan isian tercantum, tanpa bilah simpan', ds.awalBawaan],
    ['aturan: nama yang tidak muat diperkecil sampai satu baris, paling kecil separuh, lalu boleh dua baris', ds.ukuranNamaMenyesuaikan],
    ['pratinjau memakai data contoh dan isian bisa dipilih', ds.pratinjauContoh],
    ['satu nama contoh, tanpa pilihan nama pendek atau panjang; nama bertanda data-pas', ds.satuNamaContoh],
    ['tombol mata: jendela pratinjau besar, fokus di kotak nama, saran dari daftar mahasiswa', ds.jendelaTerbuka],
    ['nama yang diketik hanya mengubah lembar di jendela, bukan pratinjau utama; NIM contoh nol semua', ds.jendelaNamaDiketik],
    ['Esc menutup jendela, fokus kembali ke tombol mata; nama diingat, tombol Tutup menutup', ds.jendelaTertutup && ds.jendelaIngatNama],
    ['memilih Judul membuka isian teksnya', ds.pilihJudul],
    ['mengubah teks judul langsung tampil di pratinjau dan memunculkan bilah simpan', ds.teksBerubah],
    ['daftar Jenis huruf: tiga belas huruf, nama ditulis dengan hurufnya sendiri', ds.daftarHuruf],
    ['memilih huruf sambung: pratinjau memakai hurufnya, Huruf kapital dimatikan', ds.hurufSambung],
    ['panah menggeser isian 0,5%, Shift+panah 5%', ds.geserPanah && ds.geserPanahBesar],
    ['isian yang tidak dicentang hilang dari lembar', ds.nomorTidakDicantumkan],
    ['judul kosong yang dicantumkan ditahan sebelum disimpan', ds.judulKosongDitahan],
    ['menyimpan: teks, letak, jenis huruf, dan isian yang tidak dicantumkan tersimpan', ds.tersimpan],
    ['sesudah menyimpan: pesan berhasil, bilah simpan hilang', ds.pesanTersimpan],
    ['cetak contoh: data contoh dengan desain baru, dilepas sesudah afterprint', ds.cetakContoh],
    [
      'Semua isian: setengah tercentang bila sebagian, klik menghapus semua centang, klik lagi mencentang semua',
      ds.indukSebagian && ds.indukKosongkan && ds.indukCentangSemua && ds.indukDibatalkan,
    ],
    ['lembar cetak admin memakai desain tersimpan', ds.cetakAdminPakaiDesain],
    ['siapkanDesainCetak memberi desain yang berlaku', ds.siapCetakLokal],
  ]
  const rusakDs = cekDs.filter(([, ok]) => !ok)
  gagal += rusakDs.length
  console.log((rusakDs.length ? 'GAGAL  ' : 'OK     ') + 'Desain sertifikat (menu Sertifikat Super Admin)')
  for (const [ket, ok] of cekDs) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const ak = await ujiAngkatan()
  const cekAk = [
    ['satu kartu per angkatan di data master, terbaru lebih dulu', ak.kartuSesuaiBasisData],
    ['angkatan terbaru terpilih lebih dulu', ak.bawaanTerbaru],
    ['angkatan yang nilainya disahkan tertulis Disahkan', ak.terkunciTertulis],
    ['memilih kartu memindahkan rincian', ak.pilihBerpindah],
    ['angkatan yang belum selesai belum bisa disahkan, beserta alasannya', ak.belumBisaDikunci],
    ['jumlah di kartu sama dengan daftar yang perlu ditindaklanjuti', ak.jumlahCocok],
    ['tautan Masukkan nilai membawa angkatan dan NIM', ak.tautanInputLengkap],
    ['angkatan yang selesai: pratinjau berhak sertifikat tampil', ak.pratinjauTampil],
    ['admin biasa: tombolnya "Ajukan pengesahan" beserta catatan persetujuan', ak.ajukanUntukAdminBiasa],
    ['tombol kunci mati sebelum nama angkatan diketik persis', ak.matiSebelumDiketik && ak.matiBilaSalahKetik],
    ['tombol kunci hidup setelah diketik persis', ak.hidupBilaCocok],
    ['sesudah disahkan, statusnya dan tautan cetak sertifikat tampil', ak.terkunciSesudahnya && ak.tautanSertifikat],
    ['Cetak Sertifikat menerima ?angkatan=', ak.sertifikatTersaring],
    ['angkatan yang disembunyikan server (lewat atau dinonaktifkan) hilang dari kartu, beserta catatannya', ak.angkatanTersembunyiHilang],
    ['tanpa angkatan tersembunyi, semua kartu kembali dan catatannya hilang', ak.angkatanKembaliSemua],
  ]
  const rusakAk = cekAk.filter(([, ok]) => !ok)
  gagal += rusakAk.length
  console.log((rusakAk.length ? 'GAGAL  ' : 'OK     ') + 'Halaman Angkatan (admin)')
  for (const [ket, ok] of cekAk) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const pn = await ujiPenilaian()
  const cekPn = [
    ['Input Manual punya tombol "Atur penilaian A.1"', pn.adaTombol],
    ['penyunting terbuka: teks aspek, deskripsi, tambah komponen', pn.editorTerbuka],
    ['tombol simpan baru muncul bila ada perubahan', pn.belumAdaSimpan],
    ['komponen baru tanpa nama ditandai', pn.barisBaruDiperiksa],
    ['pratinjau: mahasiswa menjadi belum lengkap karena komponen baru', pn.pratinjauBelumLengkap],
    ['super admin: tombol "Simpan penilaian"', pn.simpanUntukSuperAdmin],
    ['admin biasa: tombol "Ajukan ke Super Admin"', pn.ajukanUntukAdminBiasa],
  ]
  const rusakPn = cekPn.filter(([, ok]) => !ok)
  gagal += rusakPn.length
  console.log((rusakPn.length ? 'GAGAL  ' : 'OK     ') + 'Penyunting penilaian di Input Manual')
  for (const [ket, ok] of cekPn) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const supa = await ujiSuperAdmin()
  const cekSupa = [
    ['super admin membuka panel admin tanpa galat', supa.panelAdminTerbuka],
    ['profil super admin berlencana Super Admin', supa.lencanaSuperAdmin],
    ['menu akun super admin menulis Super Admin', supa.menuAkunSuperAdmin],
    ['admin biasa tetap berlabel Admin', supa.adminBiasaTetap],
  ]
  const rusakSupa = cekSupa.filter(([, ok]) => !ok)
  gagal += rusakSupa.length
  console.log((rusakSupa.length ? 'GAGAL  ' : 'OK     ') + 'Super admin (label peran)')
  for (const [ket, ok] of cekSupa) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const ps = await ujiPanelSuper()
  const cekPs = [
    ['super admin diarahkan ke /super, admin biasa ke /admin', ps.arahSuper && ps.arahAdminBiasa],
    ['admin biasa yang membuka /super dikembalikan ke /admin', ps.adminBiasaDitolak],
    ['menu samping: delapan butir, semuanya di /super', ps.menuDelapan],
    ['tugas utama tepat di bawah Pusat Kendali: persetujuan, penilaian, akses, sertifikat', ps.urutanTugas],
    ['menu samping memakai sorotan gelap', ps.menuGelap],
    ['Pusat Kendali tersorot sebagai menu aktif', ps.kendaliAktif],
    ['ada tautan kembali ke panel Admin', ps.keKemahasiswaan],
    ['Pusat Kendali memuat antrean dan rantai pengawasan', ps.isiKendali],
    ['tanpa basis data, log aktivitas dinyatakan tidak tersedia', ps.tanpaServerJujur],
    ['menu samping dikelompokkan: Utama (5, dengan Sertifikat) dan Pengawasan (3)', ps.menuBerkelompok],
    ['tanpa permintaan menunggu, lonceng tidak muncul', ps.tanpaLonceng],
    ['ada permintaan menunggu: lonceng muncul dengan jumlahnya', ps.loncengMenunggu],
    ['grafik nilai tersimpan: enam batang bulanan yang bisa difokus, bukan jumlah pengajuan', ps.grafikBulanan],
    ['pemilih periode: memilih periode lain menyaring isi dan menandai antrean "Saat ini"', ps.pilihPeriode],
    ['pemilih periode: angkatan dan aturan ditandai "Saat ini", angka yang tersaring tidak', ps.saatIniDitandai],
    ['log perubahan nilai terisi', ps.logNilaiTerisi],
    ['penyaring NIM hanya menyisakan mahasiswa itu', ps.saringNim],
    ['Penilaian & Bobot: semua aspek bisa dipilih, aspek pertama terbuka', ps.kartuSemuaAspek],
    ['Penilaian & Bobot: super admin menyimpan langsung, tanpa mengajukan', ps.simpanLangsung],
    ['draf yang belum disimpan ditanyakan sebelum berganti aspek', ps.drafDitanyakan],
    ['tab Bobot memasang halaman Kurikulum tanpa judulnya, aspek terpilih ikut', ps.bobotTertanam],
    ['kelola aspek: struktur aspek terpilih, pratinjau dampak arsip (alasan wajib), formulir tambah aspek C.3.', ps.kelolaAspek],
    ['kelola aspek: cluster bisa dipilih ulang, area ikut, tombol simpan aktif sesudah alasan', ps.pindahCluster],
    ['Input & Import Nilai: aspek Semester 1 bisa ditambah (area A, kode A.5.), diedit, diubah, dan dihapus', ps.aspekSemester],
    ['Akses Pengguna: daftar dosen beserta status aksesnya', ps.aksesDaftarDosen],
    ['mencabut akses butuh alasan, lalu statusnya berubah', ps.cabutAkses],
    ['hapus akun hanya untuk akses yang dicabut, butuh alasan, lalu barisnya hilang', ps.hapusAkun],
    ['pencarian NIP menyisakan dosen itu', ps.cariAkun],
    ['Ubah kelas dosen: prodi dosen terpilih, Kelas A bisa ditambah lalu tidak ditawarkan lagi, dan bisa dilepas', ps.pilihKelasDosen],
    ['akun super admin (milik sendiri) tidak bisa dicabut', ps.superTidakBisaDicabut],
    ['Ubah data dosen: isian lengkap tanpa kolom alasan, simpan mati tanpa perubahan atau bila kosong, hanya yang diubah tersimpan', ps.ubahDataDosen],
    ['Ubah data admin: hanya email, email akun lain ditolak dengan pesannya', ps.ubahDataAdmin],
    ['Ubah data mahasiswa: NIM dan email berganti, NIM kembar ditolak, fokus kembali ke tombolnya', ps.ubahDataMahasiswa],
    ['Ubah data mahasiswa bernilai: prodi dan angkatan hanya ditampilkan', ps.ubahDataBernilai],
    ['tab Mahasiswa: NIM, prodi, dan angkatan tampil, pencarian NIM jalan, akses bisa dicabut', ps.aksesMahasiswa],
    ['izin lihat data master: hanya di baris admin biasa, butuh alasan, lalu lencananya muncul', ps.beriIzinMaster],
    ['akses angkatan: panel di baris admin biasa, centang = terlihat (Semester 1–3 tercentang, yang lewat kosong), simpan butuh perubahan dan alasan', ps.panelAksesAngkatan],
    ['Data Master: admin tanpa izin melihat kartu minta akses baca (tombolnya mati tanpa alasan), menunya ada', ps.dataMasterTanpaIzin],
    ['Data Master: admin berizin hanya melihat, tanpa tombol tambah, ubah, dan atur mahasiswa (juga di tab Kelas)', ps.dataMasterBacaSaja],
    ['Data Master: super admin melihat menu, empat tab, pratinjau angkatan, Kelas A dan B beserta jumlah anggotanya di setiap prodi, formulir tambah kelas, dan catatan NIM', ps.dataMasterSuper],
    ['Data Master: Atur mahasiswa hanya memuat mahasiswa prodi itu, simpan butuh pilihan dan alasan, saringan baru mengosongkan pilihan', ps.panelAnggotaKelas],
    ['Data Master: pilihan Kelas di formulir tambah mahasiswa mengikuti prodinya', ps.kelasIkutProdi],
    ['pintu API yang belum dibuat (404) dikenali', ps.apiBelumAdaDikenali],
  ]
  const rusakPs = cekPs.filter(([, ok]) => !ok)
  gagal += rusakPs.length
  console.log((rusakPs.length ? 'GAGAL  ' : 'OK     ') + 'Panel Super Admin')
  for (const [ket, ok] of cekPs) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const rl = await ujiRincianLog()
  const cekRl = [
    ['rincian log: sebelum/sesudah menjadi tabel bernama isian, alasan terbaca, tanpa JSON', rl.tabelPerubahan],
    ['rincian log: nama fakultas dan prodi ikut bahasa aktif, alasan apa adanya', rl.namaMasterInggris],
    ['rincian log: nama orang apa adanya, prodi dan angkatannya ikut bahasa aktif', rl.namaOrangApaAdanya],
    ['rincian log: ubah akses terbaca Aktif dan Dicabut (bukan true/false), peran bernama', rl.aksesTerbaca],
    ['rincian log: contoh nilai menjadi tabel dengan nama komponen, sumber, dan cara masuk nilai', rl.contohNilai],
    ['ringkasan baris: isian yang berubah beserta alasannya', rl.ringkasanBaris],
    ['ringkasan baris: jumlah nilai, sumber, semester, dan cara masuk nilai', rl.ringkasanNilai],
  ]
  const rusakRl = cekRl.filter(([, ok]) => !ok)
  gagal += rusakRl.length
  console.log((rusakRl.length ? 'GAGAL  ' : 'OK     ') + 'Rincian Log Aktivitas')
  for (const [ket, ok] of cekRl) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* Sakelar wewenang (Peran & Wewenang): keadaan tertutup dipasang seperti jawaban server, lalu dibuka lagi. */
  const sw = await ujiSakelarWewenang()
  const cekSw = [
    ['berjalan tanpa galat', !sw.galat, sw.galat],
    ['bawaan terbuka: empat tombol Tutup sementara, tanpa sel yang ditutup', sw.bawaanTerbuka],
    ['formulir: dampak tampil dan tombol simpan menunggu alasan', sw.formulirMuncul],
    ['formulir: tombol simpan aktif setelah alasan cukup', sw.simpanAktifSetelahAlasan],
    ['mode lokal: simpan ditolak dengan pesannya, matriks tidak berubah', sw.lokalDitolakDenganPesan && sw.lokalTidakMengubah],
    ['ditutup: matriks menulis Ditutup sementara (termasuk sel perbaikan dosen) dengan tombol Buka lagi', sw.matriksDitutup],
    ['ditutup: jumlah tindakan kartu Mahasiswa, Dosen, dan Admin turun; Super Admin tetap', sw.jumlahTurun],
    ['ditutup: transkrip tanpa tombol Ajukan koreksi nilai, dengan keterangan', sw.koreksiDitutup],
    ['ditutup: sertifikat tanpa tombol Minta akses cetak, dengan keterangan', sw.sertifikatDitutup],
    ['ditutup: Unggah Nilai tanpa templat dan kotak unggah, riwayat tetap', sw.unggahDitutup],
    ['ditutup: menu Log Aktivitas admin hilang, halamannya berketerangan', sw.logAdminDitutup],
    ['ditutup: Log Aktivitas Super Admin tetap terbuka', sw.logSuperTetap],
    ['dibuka lagi: tombol, menu, dan jumlah tindakan kembali', sw.dibukaKembali],
    ['ringkasan log: Dibuka → Ditutup beserta alasannya', sw.ringkasanLog],
  ]
  const rusakSw = cekSw.filter(([, ok]) => !ok)
  gagal += rusakSw.length
  console.log((rusakSw.length ? 'GAGAL  ' : 'OK     ') + 'Sakelar wewenang (Peran & Wewenang)')
  for (const [ket, ok, rinci] of cekSw) console.log('       ' + (ok ? 'v ' : 'x ') + ket + (!ok && rinci ? '  → ' + rinci : ''))

  /* Matriks yang bisa diedit: keterangan per sel dan kebijakan tertulis (isi dipasang seperti jawaban server). */
  const mw = await ujiMatriksWewenang()
  const cekMw = [
    ['berjalan tanpa galat', !mw.galat, mw.galat],
    ['sebelum Ubah matriks: tidak ada tombol keterangan', mw.tanpaTombolUbahSebelumMode],
    ['mode ubah: tombol keterangan di 112 sel, Tambah tindakan, dan Selesai mengubah', mw.modeUbah],
    ['formulir keterangan menyebut isi sel dari aturan server', mw.formulirKeterangan],
    ['formulir tambah tindakan: empat pilihan peran, tombol menunggu nama dan alasan', mw.formulirTambah],
    ['formulir tambah tindakan: tombol aktif setelah nama dan alasan cukup', mw.tambahAktif],
    ['mode lokal: simpan ditolak dengan pesannya', mw.lokalDitolak],
    ['keterangan tampil sebagai Catatan di sel bawaan dan sel kebijakan', mw.catatanTampil],
    ['kebijakan tertulis di kelompok sendiri, bertanda Tidak dijaga server; yang diarsipkan tidak tampil', mw.kelompokKebijakan],
    ['jumlah tindakan di kartu peran tidak ikut berubah', mw.jumlahTetap],
    ['mode ubah: daftar Diarsipkan, tombol Ubah dan Arsipkan di baris kebijakan', mw.arsipDanTombolBaris],
  ]
  const rusakMw = cekMw.filter(([, ok]) => !ok)
  gagal += rusakMw.length
  console.log((rusakMw.length ? 'GAGAL  ' : 'OK     ') + 'Matriks wewenang yang bisa diedit')
  for (const [ket, ok, rinci] of cekMw) console.log('       ' + (ok ? 'v ' : 'x ') + ket + (!ok && rinci ? '  → ' + rinci : ''))

  /* Syarat kelayakan cetak sertifikat yang bisa diubah Super Admin di Aturan Sistem. */
  const sy = await ujiSyaratSertifikat()
  const cekSy = [
    ['berjalan tanpa galat', !sy.galat, sy.galat],
    ['daftar lima syarat: tiga Wajib, dua Aktif, formulir belum tampil', sy.daftarAwal],
    ['klik Ubah syarat memunculkan isian berisi syarat yang berlaku (langsung difokus)', sy.formMuncul],
    ['tanpa perubahan tombol simpan mati', sy.simpanMatiTanpaUbah],
    ['nilai di luar 0 sampai 100 ditolak di layar', sy.angkaDitolak],
    ['dampak ke mahasiswa tampil sebelum disimpan', sy.dampakTampil],
    ['alasan minimal 10 karakter wajib', sy.alasanWajib],
    ['Batal tidak mengubah syarat dan mengembalikan fokus', sy.batalTidakMengubah],
    ['nilai minimum tersimpan dan langsung memengaruhi kelayakan', sy.nilaiTersimpan],
    ['semester dan pengesahan bisa dimatikan; aspek final, komponen, dan nilai tetap diperiksa', sy.duaSyaratMati],
    ['halaman mahasiswa hanya memuat syarat yang aktif', sy.mahasiswaTigaSyarat],
    ['Tambah syarat membuka baris baru (langsung difokus), simpan masih mati', sy.tambahMuncul],
    ['nama syarat terlalu pendek ditahan dengan pesannya', sy.tambahNamaPendek],
    ['syarat baru: dampak tampil dan tombol simpan aktif sesudah alasan diisi', sy.tambahDampak],
    ['syarat manual tersimpan, tampil di daftar, dan menahan mahasiswa yang belum ditandai', sy.tambahTersimpan],
    ['Atur mahasiswa: panel memuat mahasiswa dengan centang sesuai tanda tersimpan', sy.panelTandaMuncul],
    ['Atur mahasiswa: yang dikirim hanya selisih tanda', sy.panelMenghitungSelisih],
    ['tanda membuat mahasiswa layak lagi, jumlahnya naik, fokus kembali ke tombol', sy.tandaMembuatLayak],
    ['halaman mahasiswa memuat syarat tambahan', sy.mahasiswaMelihatSyaratBaru],
    ['syarat nilai aspek diperiksa otomatis dari nilai aspeknya', sy.syaratNilaiBerlaku],
    ['syarat yang dinonaktifkan tidak menghalangi lagi', sy.nonaktifTidakMenghalangi],
    ['menghapus syarat menyebut tanda yang ikut terhapus', sy.hapusMenyebutTanda],
    ['syarat tambahan bisa dihapus dan daftar kembali lima', sy.hapusTersimpan],
    ['syarat baru bawaannya berlaku saat ini juga', sy.mulaiBawaanSekarang],
    ['mulai semester berikutnya: formulir menyebut periodenya dan dampak nanti, tanpa dampak sekarang', sy.jadwalMenyebutDampak],
    ['syarat terjadwal tersimpan, berlencana Mulai, dan belum menahan mahasiswa', sy.jadwalTersimpan],
    ['kartu Periode akademik menyebut syarat yang akan mulai berlaku', sy.pindahMenyebutSyarat],
    ['begitu periodenya tiba, syarat terjadwal otomatis menahan mahasiswa', sy.jadwalTiba],
    ['periode dimundurkan: syarat terjadwal kembali menunggu', sy.jadwalMenungguLagi],
    ['isian syarat yang rusak dibaca aktif (tidak melonggarkan)', sy.isianRusakTetapKetat],
    ['syarat dikembalikan sesudah uji', sy.pulih],
  ]
  const rusakSy = cekSy.filter(([, ok]) => !ok)
  gagal += rusakSy.length
  console.log((rusakSy.length ? 'GAGAL  ' : 'OK     ') + 'Syarat kelayakan cetak sertifikat')
  for (const [ket, ok, rinci] of cekSy) console.log('       ' + (ok ? 'v ' : 'x ') + ket + (!ok && rinci ? '  → ' + rinci : ''))

  const ms = await ujiMataSandi()
  const cekMs = [
    ['kolom sandi berikon mata, tanpa tulisan Tampilkan/Sembunyikan', ms.adaMata],
    ['ditunjuk tetikus: sandi tampil, lalu tersembunyi lagi saat kursor pergi', ms.tunjukTetikus],
    ['ditahan jari: sandi tampil, lalu tersembunyi lagi saat dilepas', ms.tahanSentuh],
    ['klik tetikus diabaikan; Enter/Spasi menyalakan dan mematikan (aria-pressed)', ms.papanKetik],
  ]
  const rusakMs = cekMs.filter(([, ok]) => !ok)
  gagal += rusakMs.length
  console.log((rusakMs.length ? 'GAGAL  ' : 'OK     ') + 'Mata kata sandi di halaman masuk')
  for (const [ket, ok] of cekMs) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* Pendaftaran mahasiswa: formulirnya dibuka dari kalimat Daftar; email student yang belum terdaftar diberi peringatan. */
  const df = await ujiDaftar()
  const cekDf = [
    ['berjalan tanpa galat', !df.galat, df.galat],
    ['halaman masuk: "Masuk" dan "Masuk menggunakan akun kampus"', df.tulisanMasuk],
    ['"Belum memiliki akun? Daftar" segaya dengan Lupa kata sandi?', df.kalimatDaftar],
    ['bahasa Indonesia: tanpa kata "Register" di kartunya', df.tanpaInggris],
    ['kalimat Daftar membuka formulir kosong tanpa bertanya ke server, judulnya difokus', df.daftarMembuka],
    ['Kembali dari formulir kosong: halaman masuk tampil lagi', df.daftarKembali],
    ['kalimat Daftar mati selama masuk diverifikasi', df.daftarMenunggu],
    ['email lain tetap wajib berkata sandi', df.lainTetapWajibSandi],
    ['email lain yang tidak terdaftar tidak ditawari mendaftar', df.lainTidakDitawari],
    ['email student belum terdaftar, dengan atau tanpa kata sandi: peringatan di bawah kata sandi, formulir tidak terbuka sendiri', df.peringatan],
    ['dari peringatan itu kalimat Daftar membuka formulir: emailnya terbawa, peringatannya tidak, judulnya difokus', df.formMuncul],
    ['keterangan hanya email student menempel pada kolom emailnya', df.keteranganEmail],
    ['Kembali ke halaman masuk: emailnya tetap terisi dan difokus', df.kembali],
    ['angkatan yang sudah disahkan tidak ditawarkan', df.angkatanTersaring],
    ['program studi bisa dipilih', df.prodiLengkap],
    ['tiap isian yang salah ditahan dengan pesannya, tanpa dikirim ke server', df.pesanIsian, df.pesanRinci],
    ['galat server tampil dan formulir bisa dikirim lagi', df.galatServer],
    ['yang dikirim hanya isian formulir, tanpa ulangan kata sandi', df.isiKiriman],
    ['Tampilkan kata sandi membuka kedua kolom', df.tampilkanSandi],
    ['berhasil: langsung masuk ke panel mahasiswa', df.langsungMasuk],
    ['pendaftaran ditutup: email student tanpa kata sandi tidak dikirim', df.ditutup],
    ['pendaftaran ditutup: kalimat Daftar tidak ada', df.daftarDitutup],
    ['halaman masuk, peringatan, dan formulirnya berbahasa Inggris saat bahasanya Inggris', df.inggris],
  ]
  const rusakDf = cekDf.filter(([, ok]) => !ok)
  gagal += rusakDf.length
  console.log((rusakDf.length ? 'GAGAL  ' : 'OK     ') + 'Pendaftaran mahasiswa di halaman masuk')
  for (const [ket, ok, rinci] of cekDf) console.log('       ' + (ok ? 'v ' : 'x ') + ket + (!ok && rinci ? '  → ' + rinci : ''))

  const bm = await ujiBahasaMasuk()
  const cekBm = [
    ['halaman masuk berbahasa Inggris selama belum ada pilihan', bm.masukInggris],
    ['halaman masuk punya pemilih ID / EN', bm.adaPemilih],
    ['kunci lama (bawaan yang ikut tersimpan) dibuang', bm.kunciLamaDibuang],
    ['bahasa bawaan tidak disimpan sebagai pilihan', bm.bawaanTidakDisimpan],
    ['menekan EN yang sudah aktif tetap tercatat sebagai pilihan', bm.enAktifTetapDisimpan],
    ['tanpa pilihan, panel tetap Indonesia', bm.panelIndonesia],
    ['memilih ID di halaman masuk mengganti bahasa dan disimpan', bm.pilihIndonesia],
    ['pilihan itu diingat saat halaman masuk dibuka lagi', bm.pilihanDiingat],
  ]
  const rusakBm = cekBm.filter(([, ok]) => !ok)
  gagal += rusakBm.length
  console.log((rusakBm.length ? 'GAGAL  ' : 'OK     ') + 'Bahasa bawaan halaman masuk')
  for (const [ket, ok] of cekBm) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const kr = await ujiKurikulum()
  const cekKr = [
    ['sepuluh aspek bisa dipilih', kr.sepuluhAspek],
    ['bawaan: dibagi otomatis, belum ada perubahan', kr.bawaanOtomatis],
    ['beralih ke manual mengisi porsi yang berlaku', kr.manualDiisiPorsiBerlaku],
    ['jumlah bukan 100 ditandai dan tombol simpan tidak muncul', kr.jumlahSalahDitandai],
    ['pratinjau dampak tampil', kr.dampakTampil],
    ['menyentuh angkatan terkunci: alasan wajib, tombol mati', kr.alasanWajib],
    ['admin biasa: menyentuh angkatan lewat Semester 3 → tombol "Ajukan ke Super Admin" beserta catatannya', kr.ajukanUntukAdminBiasa],
    ['tombol simpan hidup sesudah alasan diisi', kr.hidupSesudahAlasan],
    ['tersimpan dan langsung dipakai menghitung', kr.tersimpan],
    ['kartu aspek tertulis Manual', kr.kartuManual],
  ]
  const rusakKr = cekKr.filter(([, ok]) => !ok)
  gagal += rusakKr.length
  console.log((rusakKr.length ? 'GAGAL  ' : 'OK     ') + 'Halaman Kurikulum: bobot (admin)')
  for (const [ket, ok] of cekKr) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const pm = await ujiPenandaMenu()
  const cekPm = [
    ['enam butir menu (terakhir Tentang VIBE)', pm.jumlahButir === 6],
    ['sorotan awal ada di halaman aktif', pm.awalDiHalamanAktif],
    ['semua butir bisa disorot saat ditunjuk', pm.semuaBisaDisorot],
    ['tidak ada lagi sorotan yang meluncur antarbutir', pm.tanpaSorotanMeluncur],
    ['isi halaman dibungkus animasi masuk', pm.isiBeranimasi],
    ['Ctrl+klik tidak memindahkan penanda', pm.pengubahDiam],
    ['klik biasa memindahkan penanda seketika', pm.pindahSeketika],
    ['aria-current tetap di halaman yang benar-benar terbuka', pm.ariaTetapJujur],
  ]
  const rusakPm = cekPm.filter(([, ok]) => !ok)
  gagal += rusakPm.length
  console.log((rusakPm.length ? 'GAGAL  ' : 'OK     ') + 'Penanda menu mahasiswa')
  for (const [ket, ok] of cekPm) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const rusakTren = cekTren.filter(([, ok]) => !ok)
  gagal += rusakTren.length
  console.log('')
  console.log((rusakTren.length ? 'GAGAL  ' : 'OK     ') + 'Grafik ringkas nilai akhir')
  for (const [ket, ok] of cekTren) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  const rusakPolos = cekPolos.filter(([, ok]) => !ok)
  gagal += rusakPolos.length
  console.log((rusakPolos.length ? 'GAGAL  ' : 'OK     ') + 'Status polos & lembar cetak')
  for (const [ket, ok] of cekPolos) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* --------------------- Lapis terjemahan mesin ---------------------------- */
  console.log('')
  const ot = await ujiOtomatis()
  const cekOtomatis = [
    ['peramban tanpa penerjemah: diam, tidak rusak', ot.diamTanpaApi],
    ['mesin dipanggil saat kamus tidak punya padanan', ot.mesinDipanggil],
    ['hasilnya masuk singgahan', ot.hasilMasuk],
    ['hasilnya dipakai terjemah()', ot.dipakaiTerjemah],
    ['hasil yang kehilangan penanda DIBUANG', ot.penandaHilangDibuang],
    ['kalimat itu jatuh ke Indonesia yang utuh', ot.jatuhKeIndonesia],
    ['kamus manusia tetap menang atas mesin', ot.kamusMenang],
  ]
  const rusakOtomatis = cekOtomatis.filter(([, ok]) => !ok)
  gagal += rusakOtomatis.length
  console.log((rusakOtomatis.length ? 'GAGAL  ' : 'OK     ') + 'Terjemahan mesin sebagai jaring pengaman')
  for (const [ket, ok] of cekOtomatis) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ------------- Bahasa & bantuan di panel admin dan dosen ---------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.admin)
  const pa = await ujiPanelLain('/admin')
  w.localStorage.setItem('sk5c.session', SESI.dosen)
  const pd = await ujiPanelLain('/dosen')
  const cekPanel = [
    ['pemilih bahasa ada di panel admin', pa.adaPemilihBahasa],
    ['isi panel admin ikut berganti', pa.isiIkutBerganti],
    ['pemilih bahasa ada di panel dosen', pd.adaPemilihBahasa],
    ['isi panel dosen ikut berganti', pd.isiIkutBerganti],
    ['tombol bantuan ADA di panel dosen', pd.adaTombolBantuan],
    ['tombol bantuan TIDAK ada di panel admin', !pa.adaTombolBantuan],
  ]
  const rusakPanel = cekPanel.filter(([, ok]) => !ok)
  gagal += rusakPanel.length
  console.log((rusakPanel.length ? 'GAGAL  ' : 'OK     ') + 'Bahasa & bantuan lintas panel')
  for (const [ket, ok] of cekPanel) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ---------------------- Layanan tambahan mengambang ---------------------- */
  console.log('')
  // Teks Asisten VIBE diperiksa dalam bahasa Indonesia; pilihan bahasa dari uji sebelumnya dikembalikan sesudahnya.
  const bahasaSebelum = w.localStorage.getItem('sk5c.bahasa.pilihan')
  w.localStorage.setItem('sk5c.bahasa.pilihan', 'id')
  w.localStorage.setItem('sk5c.session', SESI.dosen)
  const lyDosen = await ujiLayanan('/dosen')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const ly = await ujiLayanan()
  const lyLain = await ujiLayanan('/mahasiswa/transkrip')
  if (bahasaSebelum == null) w.localStorage.removeItem('sk5c.bahasa.pilihan')
  else w.localStorage.setItem('sk5c.bahasa.pilihan', bahasaSebelum)
  const cekLayanan = [
    ['dosen: Asisten VIBE untuk nilai kelasnya', lyDosen.asistenKeterangan === 'Asisten VIBE | Tanya soal VIBE dan nilai kelas Anda'],
    ['dosen: percakapannya terbuka di panel dosen', lyDosen.asistenTerbuka && lyDosen.asistenContoh === 3],
    ['tombol bantuan ada di panel mahasiswa', ly.adaTombol],
    ['ada juga di halaman lain, bukan cuma dashboard', lyLain.adaTombol],
    ['benar-benar mengambang, bukan ikut tergulir', ly.mengambang],
    ['tidak ikut tercetak bersama transkrip', ly.takIkutTercetak],
    ['lapisannya di bawah laci navigasi', ly.diBawahLaci],
    ['panel tertutup sebelum ditekan', ly.tertutupAwal],
    ['tombolnya menyebut keadaannya', ly.menyebutKeadaan],
    ['panel terbuka setelah ditekan', ly.terbuka],
    ['keadaan tombol ikut berubah', ly.keadaanIkutBerubah],
    ['berisi tiga saluran', ly.tigaSaluran],
    ['ada tautan WhatsApp', ly.adaWhatsapp],
    ['ada tautan telepon', ly.adaTelepon],
    ['ada tautan surel', ly.adaSurel],
    ['nomor tel: tanpa spasi', ly.telSah],
    ['tautan keluar memakai rel noopener', ly.tautanKeluarAman],
    ['tiap saluran menyebut nomor atau keterangannya', ly.tiapSaluranBerketerangan],
    ['panelnya memakai bahan kaca', ly.berkaca],
    ['barisnya muncul berurutan', ly.berurutanMasuk],
    ['Escape menutup panelnya', ly.escMenutup],
    ['Asisten VIBE pilihan pertama, untuk nilai mahasiswa', ly.asistenKeterangan === 'Asisten VIBE | Tanya soal VIBE dan nilaimu'],
    ['Asisten VIBE membuka percakapan di panel yang sama', ly.asistenTerbuka],
    ['panel percakapan hampir pekat (asisten-panel)', ly.asistenPekat],
    ['mode lokal: kotak tulis mati dan alasannya tertulis', ly.asistenLokalMati],
    ['tiga contoh pertanyaan', ly.asistenContoh === 3],
    ['tombol kembali memulihkan tiga saluran', ly.asistenKembali],
  ]
  const rusakLayanan = cekLayanan.filter(([, ok]) => !ok)
  gagal += rusakLayanan.length
  console.log((rusakLayanan.length ? 'GAGAL  ' : 'OK     ') + 'Layanan tambahan mengambang')
  for (const [ket, ok] of cekLayanan) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ------------------------ Seret pil pemilih bahasa ----------------------- */
  console.log('')
  w.localStorage.setItem('sk5c.session', SESI.student)
  const sb = await ujiSeretBahasa()
  const cekSeret = [
    ['ada lensa penanda', sb.adaLensa],
    ['lensanya memakai bahan kaca pustaka', sb.lensaKaca],
    ['mulai di segmen kiri (aria-pressed)', sb.mulaiDiKiri],
    ['tanpa peran tablist/tab bawaan pustaka', sb.tanpaPeranTab],
    ['tombolnya bernama bahasa, bukan kodenya', sb.namaBahasa],
    ['KLIK BIASA mengganti bahasa', sb.klikBiasaMengganti],
    ['klik susulan tidak menghitungnya dua kali', sb.klikSusulanDiabaikan],
    ['klik biasa bisa kembali ke segmen kiri', sb.klikBiasaBisaKembali],
    ['menekan bahasa yang sedang tampil tetap diingat', sb.tekanSamaDiingat],
    ['lensa terangkat saat ditekan', sb.lensaTerangkat],
    ['bahasa belum berganti selama diseret', sb.belumBergantiSaatDiseret],
    ['seret lalu dilepas di kanan: bahasa berganti', sb.seretMengganti],
    ['klik susulan sesudah seret tidak membalikkannya', sb.seretTakDibalikKlik],
    ['seret pendek kembali ke tempat semula', sb.seretPendekKembali],
    ['papan ketik tetap dilayani (Enter/Spasi)', sb.papanKetikJalan],
    ['panah kiri/kanan memindahkan pilihan', sb.panahJalan],
  ]
  const rusakSeret = cekSeret.filter(([, ok]) => !ok)
  gagal += rusakSeret.length
  console.log((rusakSeret.length ? 'GAGAL  ' : 'OK     ') + 'Pemilih bahasa: klik, seret, papan ketik')
  for (const [ket, ok] of cekSeret) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  /* ------------- Unggahan nilai dosen: baca, tolak, simpan, batalkan ------------- */
  console.log('')
  const ad = await ujiAlurDosen()
  const cekDosen = [
    ['kelas dosen hanya mahasiswa prodi dan semesternya', ad.kelasTersaring],
    ['kelas yang diampu: hanya anggota kelas itu, juga dari prodi lain; yang belum masuk kelas tidak ikut', ad.kelasPilihan],
    ['kelas punya lebih dari satu tugas', ad.adaDuaTugas],
    ['templat dikenali dari kode tugasnya', ad.templatDikenali],
    ['templat yang diunggah kembali tidak mengubah apa pun', ad.templatTanpaPerubahan],
    ['rekap dosen terbaca (kolom No diabaikan, nama tugas lengkap)', ad.rekapTerbaca],
    ['NIM yang kehilangan nol depannya tetap cocok', ad.nimTanpaNolCocok],
    ['koma desimal terbaca', ad.komaDesimal],
    ['membaca berkas belum menyimpan apa pun', ad.belumTersimpanSaatDibaca],
    ['disimpan: nilainya langsung masuk transkrip', ad.langsungTersimpan],
    ['tercatat sebagai satu unggahan di riwayat dosen', ad.tercatatSebagaiUnggahan],
    ['berkas yang sama diunggah lagi: tidak ada perubahan', ad.unggahUlangTanpaPerubahan],
    ['simpan ulang tanpa perubahan tidak membuat unggahan baru', ad.simpanUlangTidakMenulis],
    ['menolak NIM yang tidak terdaftar', ad.tolakNimAsing],
    ['menolak nilai di luar 0 sampai 100', ad.tolakDiLuarRentang],
    ['menolak nilai yang bukan angka', ad.tolakBukanAngka],
    ['menolak NIM ganda', ad.tolakNimGanda],
    ['menolak kolom berisi angka yang tidak dikenali', ad.tolakKolomAsing],
    ['menolak berkas tanpa kolom NIM', ad.tolakTanpaKolomNim],
    ['menolak dua kolom untuk satu tugas', ad.tolakKolomGanda],
    ['menolak angka di kolom yang judulnya kosong (tempelan bergeser)', ad.tolakAngkaTanpaJudul],
    ['menolak angka di luar baris judul (csv)', ad.tolakAngkaLewatJudul],
    ['kolom tanpa judul disebut dengan huruf Excel-nya', ad.kolomTanpaJudulDisebut],
    ['catatan teks di kolom tanpa judul tidak menghalangi', ad.teksTanpaJudulDibiarkan],
    ['aspek yang belum dibuka disebut sekali per baris', ad.aspekBelumDibukaSekali],
    ['pesan galatnya ada di kamus (ikut diterjemahkan)', ad.pesanGalatDiKamus],
    ['aspek final tidak ditolak: ditandai untuk diajukan ke Super Admin', ad.aspekFinalDiajukan],
    ['sebab persetujuan: angkatan disahkan, aspek final, atau langsung', ad.sebabPersetujuan],
    ['angkatan yang diampu: kelasnya hanya angkatan itu, termasuk yang disahkan', ad.kelasDiampu],
    ['unggahan campuran: pratinjau memisahkan yang diajukan', ad.pratinjauCampur],
    ['perbaikan angkatan disahkan tanpa alasan cukup ditahan, tidak ada yang tersimpan', ad.perbaikanTanpaAlasanDitahan],
    ['unggahan campuran: angkatan berjalan tersimpan, yang disahkan diajukan dan nilainya belum berubah', ad.campuran],
    ['rekap berskala 0-10 diperingatkan, tidak ditolak', ad.peringatkanSkala10],
    ['ringkasan Beranda dihitung dari nilai tersimpan', ad.ringkasanKelas],
    ['dibatalkan: nilainya kembali seperti semula', ad.dibatalkanKembali],
    ['riwayat dosen menandai unggahan yang dibatalkan', ad.riwayatMenandaiBatal],
  ]
  w.localStorage.setItem('sk5c.session', SESI.dosen)
  const lu = await ujiLayarUnggah()
  cekDosen.push(
    ['layar: kotak berkas menerima .xlsx dan .csv', lu.menerimaXlsxDanCsv],
    ['layar: galat berkas tampil', lu.galatTampil],
    ['layar: tombol simpan terkunci selama ada galat', lu.simpanTerkunciSaatGalat],
    ['layar: berkas .xls lama ditolak dengan arahan', lu.xlsLamaDitolak],
    ['layar: pratinjau berkas yang benar', lu.pratinjauTampil],
    ['layar: belum tersimpan sebelum tombol ditekan', lu.belumTersimpanSebelumKlik],
    ['layar: tersimpan setelah tombol ditekan', lu.tersimpanSetelahKlik],
    ['layar: pesan berhasil tampil', lu.pesanBerhasil],
    ['layar: pratinjau ditutup sesudah simpan', lu.pratinjauDitutup],
    ['layar: riwayat unggahan bertambah', lu.riwayatBertambah],
    ['layar: kelas otomatis yang kosong dijelaskan, tanpa templat dan kotak unggah', lu.kelasKosongOtomatis],
    ['layar: angkatan pilihan yang kosong dijelaskan, tanpa templat dan kotak unggah', lu.kelasKosongPilihan],
  )
  const rusakDosen = cekDosen.filter(([, ok]) => !ok)
  gagal += rusakDosen.length
  console.log((rusakDosen.length ? 'GAGAL  ' : 'OK     ') + 'Unggahan nilai dosen')
  for (const [ket, ok] of cekDosen) console.log('       ' + (ok ? 'v ' : 'x ') + ket)

  console.log(gagal ? '\n' + gagal + ' rute bermasalah' : '\nSeluruh rute merender tanpa galat')
  process.exit(0)
})()
