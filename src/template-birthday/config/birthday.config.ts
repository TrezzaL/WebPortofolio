import type {
  BirthdayPackageMeta,
  BirthdaySiteConfig,
  BirthdayThemeMeta,
} from '../types';

export const BIRTHDAY_PACKAGES: BirthdayPackageMeta[] = [
  {
    key: 'sweet',
    name: 'Paket Sweet',
    shortLabel: 'Sweet · 49k',
    priceLabel: 'Rp 49.000',
    tagline: 'Simpel, hangat, dan langsung ke inti momen spesial.',
    photoQuota: 'Hingga 6 foto',
    chapterSummary: '4 Babak Inti (Amplop · Sampul · Momen · Surat · Buket)',
    turnaround: 'Pengerjaan 1–2 hari · 1x revisi ringan',
    included: [
      'Amplop Segel Wax 3D + 1 lagu pilihan',
      'Sampul Scrapbook + Penghitung Hari Bersama',
      '5 Tumpukan Polaroid Interaktif & 3 Kartu Flip',
      'Surat Terlipat 3D & Buket Bunga Mekar',
      'Link aktif permanen untuk dibuka kapan pun',
    ],
    excluded: [
      'Photo Booth Strip & foto selipan di tiap babak',
      'Halaman Kaset Lagu & Ritual Tiup Lilin Kue',
      'Game Tangkap Kelopak Bunga & File Kartu QR Love HD',
    ],
    whatsappOrderText:
      'Halo, aku tertarik pesan Birthday Scrapbook *Paket Sweet (Rp 49.000)*. Boleh info cara ordernya?',
  },
  {
    key: 'complete',
    name: 'Paket Complete',
    shortLabel: 'Complete · 79k',
    priceLabel: 'Rp 79.000',
    badge: 'Paling Laris',
    tagline: 'Pengalaman scrapbook paling lengkap, interaktif, & bikin terharu.',
    photoQuota: 'Hingga 18 foto',
    chapterSummary: 'Full 6 Babak Lengkap + Tab Misteri Anti-Spoiler (?)',
    turnaround: 'Pengerjaan 24 jam · 2x revisi',
    included: [
      'Semua fitur Paket Sweet + Tab Misteri (?)',
      '8 Polaroid + Photo Booth Strip 4 Frame + foto di tiap babak',
      'Halaman Kaset Pita "Kenapa Lagu Ini"',
      'Ritual Make a Wish, Tiup Lilin Kue & Tulis Harapan',
      'Game Tangkap Kelopak Bunga untuk Merangkai Buket',
      'Bebas pilih 3 tema warna + Bonus File Kartu QR Love HD Siap Print',
    ],
    whatsappOrderText:
      'Halo, aku tertarik pesan Birthday Scrapbook *Paket Complete (Rp 79.000)*. Boleh info cara ordernya?',
  },
  {
    key: 'custom',
    name: 'Paket Express & Custom',
    shortLabel: 'Custom · 139k',
    priceLabel: 'Rp 139.000',
    badge: 'Prioritas',
    tagline: 'Buat yang mepet hari H atau ingin request warna & detail khusus.',
    photoQuota: 'Hingga 20+ foto',
    chapterSummary: 'Full 6 Babak + Kustomisasi Penuh Sesuai Permintaan',
    turnaround: 'Pengerjaan kilat 3–6 jam · Prioritas revisi',
    included: [
      'Semua fitur Paket Complete (Full 6 Babak + Kartu QR Love HD)',
      'Pengerjaan Ekspres / Same-Day (3–6 jam jadi)',
      'Request palet warna, gaya teks, atau urutan babak khusus',
      'Opsi tambah catatan ekstra / pesan suara (voice note)',
      'Bantuan setup link nama khusus / custom domain (di luar biaya domain)',
    ],
    whatsappOrderText:
      'Halo, aku tertarik pesan Birthday Scrapbook *Paket Express & Custom (Rp 139.000)*. Boleh diskusi detailnya?',
  },
];

export const BIRTHDAY_THEMES: BirthdayThemeMeta[] = [
  {
    key: 'warm-vintage',
    label: 'Warm Vintage',
    swatch: '#F6EFE6',
    accent: '#9E4B45',
    tagline: 'Kertas kraft hangat, segel burgundy, nuansa film analog',
  },
  {
    key: 'soft-coquette',
    label: 'Soft Coquette',
    swatch: '#FBF2F3',
    accent: '#C46D7E',
    tagline: 'Krem lembut, pita dusty pink, bunga mawar pastel',
  },
  {
    key: 'dreamy-cream',
    label: 'Sage & Cream',
    swatch: '#F4F3EC',
    accent: '#6E7F6B',
    tagline: 'Kertas linen gading, daun eucalyptus, tenang & intim',
  },
];

/**
 * =========================================================================
 * KONFIGURASI UTAMA TEMPLATE ULANG TAHUN
 * Cukup edit isi file ini untuk mengganti nama, foto, lagu, surat,
 * dan warna sesuai permintaan klien.
 * =========================================================================
 */
export const birthdayConfig: BirthdaySiteConfig = {
  meta: {
    pageTitle: 'Untuk Songmin — Selamat Ulang Tahun',
    pageDescription: 'Sebuah buku kenangan kecil untuk merayakan hari lahirmu.',
    defaultTheme: 'warm-vintage',
    defaultPackage: 'complete',
    isDemoMode: true,
    sellerWhatsappNumber: '6282115377730',
    sellerInstagram: 'choirlrizl_',
  },

  couple: {
    recipientName: 'Songmin',
    senderName: 'AL',
    birthdayDateLabel: '3 Desember',
    turningAge: 22,
  },

  music: {
    src: '/audio/aboutyou.mp4',
    title: 'About You',
    artist: 'The 1975',
    note: 'Lagu yang selalu mengingatkanku padamu',
    startAtSeconds: 0,
    defaultVolume: 0.78,
  },

  envelope: {
    eyebrow: 'SPECIAL EDITION · 03 DESEMBER',
    toLabel: 'Untuk',
    recipientLine: 'Songmin',
    subline: 'Ada sesuatu yang kecil tapi tulus untuk hari lahirmu.',
    ctaHint: 'Ketuk segel lilin untuk membuka',
    waxInitials: 'S',
  },

  cover: {
    stampTop: 'HARI LAHIR',
    stampDate: '03 · 12',
    badgeText: 'Babak 01 · Sampul Kenangan',
    headline: 'Selamat ulang tahun, Songmin.',
    subheadline:
      'Terima kasih sudah tumbuh sejauh ini dengan caramu sendiri—dan terima kasih sudah mengizinkanku ikut melihat setiap langkahnya.',
    heroPhoto: '/birthday-photos/5.jpg',
    heroPhotoPosition: '50% 22%',
    heroCaption: 'salah satu foto favoritku dari kamu',
    heroDate: '03 Des · Edisi spesial',
    tinyNote: 'Putar halaman ini pelan-pelan ya, sambil dengerin lagu kita.',
    nextButtonLabel: 'Buka halaman kenangan',
  },

  moments: {
    sectionEyebrow: 'Babak 02 · Potongan Waktu',
    sectionTitle: 'Hal-hal kecil yang tidak ingin aku lupa',
    sectionSubtitle:
      'Bukan cuma hari-hari besar, tapi sore biasa yang terasa lebih ringan setiap ada kamu.',
    anniversaryDate: '2024-05-18',
    counterPrefix: 'Sudah',
    counterSuffix: 'hari berjalan bareng kamu',
    counterSubnote: 'dan masih banyak hari biasa lain yang ingin aku habiskan di sebelahmu.',
    polaroids: [
      {
        id: 'm1',
        image: '/birthday-photos/10.jpg',
        caption: 'Foto paling susah diambil karena si berbulu tidak mau diam, tapi tetap jadi favoritku.',
        date: '18 Mei',
        location: 'Sore di rumah',
        tiltDeg: -2.1,
        objectPosition: '50% 34%',
      },
      {
        id: 'm2',
        image: '/birthday-photos/1.jpg',
        caption: 'Hari itu kamu bilang lagi buru-buru, tapi tetap sempat foto dulu sebelum jalan.',
        date: '09 Jul',
        location: 'Sebelum berangkat',
        tiltDeg: 1.8,
        objectPosition: '50% 20%',
      },
      {
        id: 'm3',
        image: '/birthday-photos/7.jpg',
        caption: 'Suka banget sama suasana sore yang tenang seperti waktu foto ini diambil.',
        date: '27 Agt',
        location: 'Akhir pekan yang santai',
        tiltDeg: -1.4,
        objectPosition: '50% 22%',
      },
      {
        id: 'm4',
        image: '/birthday-photos/4.jpg',
        caption: 'Salah satu momen sederhana yang selalu bikin aku senyum tiap kali lihat ulang.',
        date: '12 Okt',
        location: 'Sudut favorit',
        tiltDeg: 2.2,
        objectPosition: '50% 22%',
      },
      {
        id: 'm5',
        image: '/birthday-photos/9.jpg',
        caption: 'Entah kenapa kamu selalu berhasil bikin hari biasa terasa lebih hangat.',
        date: '19 Nov',
        location: 'Sore menjelang malam',
        tiltDeg: -0.9,
        objectPosition: '50% 18%',
      },
      {
        id: 'm6',
        image: '/birthday-photos/17.jpg',
        caption: 'Makan malam sederhana yang obrolannya tidak terasa sudah sampai larut.',
        date: '23 Nov',
        location: 'Meja sudut luar',
        tiltDeg: 1.9,
        objectPosition: '50% 34%',
      },
      {
        id: 'm7',
        image: '/birthday-photos/14.jpg',
        caption: 'Sisi paling random kamu yang selalu sukses bikin suasana langsung cair.',
        date: '28 Nov',
        location: 'Di tengah hari yang ramai',
        tiltDeg: -2.0,
        objectPosition: '50% 30%',
      },
      {
        id: 'm8',
        image: '/birthday-photos/15.jpg',
        caption: 'Senyum yang seperti ini yang paling sering bikin hariku ikut tenang.',
        date: '01 Des',
        location: 'Malam yang santai',
        tiltDeg: 1.4,
        objectPosition: '50% 24%',
      },
    ],
    photoboothTitle: '4 potongan cepat yang paling sering bikin senyum',
    photoboothDateStamp: 'REEL 04 · 2025/2026',
    photoboothFrames: [
      { image: '/birthday-photos/6.jpg', caption: 'masih kalem di frame pertama', objectPosition: '50% 24%' },
      { image: '/birthday-photos/2.jpg', caption: 'mulai keluar gaya jahilnya', objectPosition: '50% 24%' },
      { image: '/birthday-photos/8.jpg', caption: 'candid paling natural', objectPosition: '50% 22%' },
      { image: '/birthday-photos/3.jpg', caption: 'favoritku dari semuanya', objectPosition: '50% 28%' },
    ],
    flipNotesTitle: 'Tiga hal kecil tentang kamu',
    flipNotes: [
      {
        frontLabel: '01 · Cara kamu bercerita',
        frontHint: 'Ketuk untuk balik kartu',
        backText:
          'Aku suka bagaimana matamu selalu berbinar waktu cerita soal hal sederhana yang baru kamu temui hari itu.',
        tint: 'cream',
      },
      {
        frontLabel: '02 · Cara kamu peduli',
        frontHint: 'Ketuk untuk balik kartu',
        backText:
          'Kadang tanpa banyak kata, kamu selalu jadi orang pertama yang sadar kalau hariku sedang agak berat.',
        tint: 'blush',
      },
      {
        frontLabel: '03 · Tenangnya ada kamu',
        frontHint: 'Ketuk untuk balik kartu',
        backText:
          'Bersamamu, bahkan diam di dalam mobil waktu macet pun tidak pernah terasa canggung.',
        tint: 'sage',
      },
    ],
    nextButtonLabel: 'Kenapa lagu ini?',
  },

  songStory: {
    sectionEyebrow: 'Babak 03 · Pita Kaset Kita',
    sectionTitle: 'Kenapa lagu ini yang aku pilih',
    cassetteSideLabel: 'SIDE A · 03 DESEMBER',
    cassetteHandwrittenLabel: 'About You — untuk Songmin',
    highlightedQuote: '“Ada beberapa hal yang tetap tinggal di kepala, bahkan waktu hari sudah lama berlalu.”',
    quoteAttribution: '— nuansa yang selalu muncul tiap lagu ini diputar',
    snapshots: [
      {
        image: '/birthday-photos/11.jpg',
        caption: 'potongan kecil yang selalu bikin senyum',
        objectPosition: '50% 50%',
      },
      {
        image: '/birthday-photos/12.jpg',
        caption: 'sore tenang sambil dengerin lagu kita',
        objectPosition: '50% 50%',
      },
    ],
    storyParagraphs: [
      'Setiap kali intro lagu ini mulai terdengar, rasanya seperti balik lagi ke sore-sore tenang bareng kamu—saat tidak ada yang terburu-buru dan semua obrolan terasa ringan.',
      'Aku pilih lagu ini untuk menemani scrapbook hari lahirmu, karena seperti nadanya yang pelan dan hangat, kehadiranmu di hidupku juga terasa setenang itu.',
    ],
    tinyFootnote: 'Kalau suatu hari kamu kangen hari ini, tinggal putar lagi lagu ini ya.',
    restartButtonLabel: 'Putar ulang dari awal lagu',
    nextButtonLabel: 'Lanjut tiup lilin',
  },

  wishRitual: {
    sectionEyebrow: 'Babak 04 · Make a Wish',
    sectionTitle: 'Sebelum buka surat, tiup lilinnya dulu ya',
    sectionSubtitle:
      'Tarik napas pelan, simpan satu doa baik untuk usiamu yang baru, lalu ketuk setiap nyala lilin di atas kue.',
    candlePrompt: 'Ketuk tiap nyala lilin pelan-pelan',
    blowAllButtonLabel: 'Tiup lilin satu per satu',
    allBlownHeadline: 'Semoga semua hal baik yang kamu doakan menemukan jalannya.',
    allBlownSubtext:
      'Kalau mau, kamu bisa titip satu harapan di kartu kecil di bawah ini—nanti bisa ikut terkirim di pesan penutup.',
    wishPhoto: {
      image: '/birthday-photos/13.jpg',
      caption: 'semoga tahun barumu selalu sehangat ini',
      objectPosition: '50% 32%',
    },
    wishInputLabel: 'Satu harapan kecil untuk tahun baruku:',
    wishPlaceholder: 'Tulis harapanmu di sini (opsional)...',
    saveWishButtonLabel: 'Simpan harapanku',
    savedWishMessage: 'Harapanmu sudah tersimpan rapi di buku ini.',
    nextButtonLabel: 'Buka surat terlipat',
  },

  letter: {
    sectionEyebrow: 'Babak 05 · Surat Kecil',
    foldedTitle: 'Sedikit tulisan yang aku simpan untuk hari ini',
    foldedHint: 'Ketuk kertas untuk membuka lipatannya',
    dateLine: '3 Desember · Untuk Songmin',
    salutation: 'Hai Songmin,',
    paragraphs: [
      'Selamat ulang tahun ya. Semoga di usia yang baru ini, hidup terasa sedikit lebih ramah sama kamu—dan hal-hal yang selama ini diam-diam kamu doakan mulai menemukan jalannya satu per satu.',
      'Kalau suatu hari kamu merasa capek atau ragu sama langkahmu sendiri, aku harap kamu tetap ingat bahwa kamu sudah melewati banyak hal dengan sangat baik. Aku bangga sekali melihat kamu bertumbuh.',
      'Aku mungkin tidak selalu pandai merangkai kalimat yang besar. Tapi satu hal yang selalu pasti: aku bersyukur bisa mengenalmu sedekat ini, menemani hari-hari biasa bersamamu, dan ikut merayakan hari lahirmu hari ini.',
      'Jaga kesehatan, jangan terlalu keras sama diri sendiri, dan tetap jadi Songmin yang hangat seperti yang aku kenal.',
    ],
    clippedPhoto: {
      image: '/birthday-photos/16.jpg',
      caption: 'selalu aku simpan di sini',
      objectPosition: '50% 22%',
    },
    closing: 'Dengan penuh rasa syukur,',
    signature: 'AL',
    postscript: 'P.S. Jangan langsung ditutup ya, ada satu halaman terakhir untuk merangkai bungamu sendiri.',
    nextButtonLabel: 'Rangkai buket bungamu',
  },

  surprise: {
    sectionEyebrow: 'Babak 06 · Rangkai Kejutan',
    petalGame: {
      sectionEyebrow: 'Babak 06 · Rangkai Buketmu',
      title: 'Tangkap kelopak bunga yang jatuh pelan',
      subtitle:
        'Tidak perlu buru-buru—ketuk 8 kelopak bunga yang melayang di bawah ini untuk merangkai buket ulang tahunmu sendiri.',
      targetCount: 8,
      startHint: 'Ketuk kelopak yang sedang melayang',
      completedMessage: 'Semua kelopak sudah terkumpul... merangkai buket untukmu.',
      petalWhispers: [
        'hangat',
        'tenang',
        'sehat selalu',
        'tawa yang tulus',
        'langkah yang ringan',
        'hal-hal baik',
        'tetap bahagia',
        'untuk Songmin',
      ],
    },
    revealedEyebrow: 'UNTUKMU HARI INI',
    revealedHeadline: 'Sekuntum buket kecil untuk hari lahirmu.',
    revealedMessage:
      'Bunga di layar ini memang tidak wangi, tapi semoga hangatnya tetap sampai. Selamat merayakan usiamu yang baru, Songmin. Semoga tahun ini penuh ketenangan, tawa yang tulus, dan kabar-kabar baik.',
    closingPhoto: {
      image: '/birthday-photos/18.jpg',
      caption: 'selamat merayakan usiamu yang baru, Songmin',
      objectPosition: '50% 30%',
    },
    revealedFootnote:
      'Kalau sudah selesai baca, jangan lupa kabari aku ya—aku mau dengar bagaimana perasaanmu hari ini.',
    whatsappNumber: '6282115377730',
    whatsappPrefill: 'Hai, aku baru selesai buka scrapbook ulang tahunnya. Makasih banyak ya :)',
    whatsappButtonLabel: 'Kirim pesan ke AL',
  },

  qrDefaults: {
    cardSubtitle: 'Scan ini ya, ada sesuatu kecil untuk hari lahirmu.',
    cardFooter: 'Dibuat khusus untukmu',
    defaultStyle: 'warm-vintage',
    adminPin: '2026', // Ganti PIN rahasia seller di sini sebelum deploy!
  },
};
