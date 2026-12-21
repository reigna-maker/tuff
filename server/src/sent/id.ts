import type { Sent } from './en.js'

/** What Tuff sends out, in Indonesian — the English's keys, `en.ts`. */
export const SENT_ID: Sent = {
  letter: {
    colon: ':',
    noteColon: ':',
    fallback: 'Jika tombol tidak berfungsi, buka tautan ini:',
  },
  mailCode: {
    subject: (code: string) => `${code} adalah kode Tuff Anda`,
    code: (code: string) => `Kode Anda adalah ${code}. Kode ini berlaku selama sepuluh menit.`,
    whoTwofaOff:
      'Seseorang yang masuk ke akun Tuff Anda meminta untuk menonaktifkan autentikasi dua faktor. Jika ini bukan Anda, jangan bagikan kode ini, dan keluar dari perangkat lain melalui akun Anda.',
    whoTwofa:
      'Seseorang yang masuk ke akun Tuff Anda meminta untuk mengaktifkan autentikasi dua faktor. Jika ini bukan Anda, jangan bagikan kode ini, dan keluar dari perangkat lain melalui akun Anda.',
    whoWays:
      'Seseorang yang masuk ke akun Tuff Anda meminta untuk menambahkan atau menghapus cara masuk. Jika ini bukan Anda, jangan bagikan kode ini, dan keluar dari perangkat lain melalui akun Anda.',
    whoMail:
      'Seseorang yang masuk ke akun Tuff Anda meminta untuk mengubah cara server ini mengirim email. Jika ini bukan Anda, jangan bagikan kode ini, dan keluar dari perangkat lain melalui akun Anda.',
    whoLeave:
      'Seseorang yang masuk ke akun Tuff Anda meminta untuk menghapus akun ini atau menyerahkan ruang kerja. Jika ini bukan Anda, jangan bagikan kode ini, dan keluar dari perangkat lain melalui akun Anda.',
    whoExport:
      'Seseorang yang masuk ke akun Tuff Anda meminta untuk mengekspor seluruh ruang kerja milik Anda. Jika ini bukan Anda, jangan bagikan kode ini, dan keluar dari perangkat lain melalui akun Anda.',
    open: 'Buka Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `Ekspor ${name} Anda sudah siap`,
    ready: (mb: number) =>
      `Seluruh ruang kerja ada dalam satu file berukuran ${mb} MB. Anda dapat mengunduhnya dari Pengaturan selama 7 hari.`,
    who: 'Jika bukan Anda yang mengekspornya, ubah kata sandi Anda dan keluar dari perangkat lain melalui akun Anda.',
    open: 'Buka Pengaturan',
  },
  factorOn: {
    subject: 'Autentikasi dua faktor aktif di akun Tuff Anda',
    what: 'Masuk ke akun Tuff Anda kini meminta kode dari aplikasi autentikator.',
    then: 'Jika ini bukan Anda, reset kata sandi dari halaman masuk dalam tujuh hari. Ini akan menonaktifkan autentikasi dua faktor dan mengeluarkan semua orang.',
    open: 'Buka Tuff',
  },
  wayIn: {
    addedSubject: (name: string) => `${name} kini dapat dipakai untuk masuk ke akun Tuff Anda`,
    removedSubject: (name: string) => `${name} dihapus dari akun Tuff Anda`,
    added: (who: string) => `${who} ditambahkan sebagai cara masuk ke akun Tuff Anda.`,
    removed: (who: string) => `${who} tidak dapat lagi dipakai untuk masuk ke akun Tuff Anda.`,
    then: 'Jika ini bukan Anda, ubah kata sandi dan keluar dari perangkat lain melalui pengaturan akun Anda.',
    open: 'Buka Tuff',
  },
  emailTaken: {
    subject: 'Seseorang mencoba memakai email ini untuk akun Tuff lain',
    what: 'Seseorang meminta untuk mengubah email sebuah akun Tuff ke alamat ini. Alamat ini sudah punya akun, jadi tidak ada yang berubah.',
    then: 'Jika Anda memang ingin memakai alamat ini, masuklah dengan alamat ini. Jika ini bukan Anda, Anda tidak perlu melakukan apa pun.',
    signIn: 'Masuk',
  },
  emailConfirm: {
    subject: 'Konfirmasi email baru Anda untuk Tuff',
    what: 'Seseorang meminta untuk mengubah email sebuah akun Tuff ke alamat ini.',
    then: 'Konfirmasi perubahan ini agar mulai sekarang Anda masuk dengan alamat ini. Tautan kedaluwarsa dalam 24 jam. Jika ini bukan Anda, abaikan email ini dan tidak ada yang akan berubah.',
    forward: 'Jangan teruskan email ini kepada siapa pun.',
    confirm: 'Konfirmasi email baru',
  },
  emailApprove: {
    subject: 'Setujui email baru untuk akun Tuff Anda',
    what: (to: string) => `Seseorang yang masuk ke akun Tuff Anda meminta untuk mengubah emailnya menjadi ${to}.`,
    then: 'Jika ini Anda, setujui perubahannya dan kami akan mengirim tautan ke alamat baru untuk menyelesaikannya. Jika bukan, abaikan email ini dan tidak ada yang akan berubah. Lalu buka Akun dan keluar dari perangkat yang bukan milik Anda.',
    approve: 'Setujui perubahan',
  },
  emailChanged: {
    subject: 'Email Tuff Anda telah diubah',
    what: (masked: string) => `Email akun Tuff Anda telah diubah menjadi ${masked}.`,
    thenSupport: (support: string) =>
      `Jika ini Anda, Anda tidak perlu melakukan apa pun. Jika bukan, kirim email ke ${support} dari alamat ini dan kami akan mengembalikannya.`,
    thenOwner: 'Jika ini Anda, Anda tidak perlu melakukan apa pun. Jika bukan, beri tahu pemilik server ini.',
    signIn: 'Masuk',
  },
  emailNowSignsIn: {
    subject: 'Email ini kini dipakai untuk masuk ke akun Tuff',
    what: (name: string) => `Alamat ini kini dipakai untuk masuk ke akun Tuff ${name}.`,
    thenSupport: (support: string) => `Jika ini bukan Anda, jangan gunakan akun itu, dan kirim email ke ${support} dari alamat ini.`,
    thenOwner: 'Jika ini bukan Anda, jangan gunakan akun itu, dan beri tahu pemilik server ini.',
    signIn: 'Masuk',
  },
  passwordChanged: {
    subject: 'Kata sandi Tuff Anda telah diubah',
    what: 'Kata sandi akun Tuff Anda baru saja diubah, dan perangkat Anda yang lain telah dikeluarkan.',
    then: 'Jika ini bukan Anda, reset kata sandi sekarang dan periksa perangkat di Akun.',
    reset: 'Reset kata sandi',
  },
  alreadyHere: {
    subject: 'Anda sudah punya akun Tuff',
    what: 'Seseorang mencoba mendaftar ke Tuff dengan alamat email ini, tetapi alamat ini sudah punya akun.',
    how: (origin: string) => `Masuk dengan alamat ini. Jika Anda lupa kata sandi, setel kata sandi baru di ${origin}/forgot.`,
    then: 'Jika ini bukan Anda, tidak ada yang berubah dan Anda tidak perlu melakukan apa pun.',
    signIn: 'Masuk',
  },
  choosePassword: {
    subject: 'Konfirmasi email Anda untuk Tuff',
    what: 'Selamat datang di Tuff. Konfirmasi email Anda dan pilih kata sandi untuk menyelesaikan pendaftaran.',
    then: 'Tautan kedaluwarsa dalam 24 jam. Jika Anda tidak mendaftar ke Tuff, abaikan email ini. Tidak ada yang terjadi sampai tautan digunakan.',
    confirm: 'Pilih kata sandi',
  },
  resetLink: {
    subject: 'Setel kata sandi baru untuk Tuff',
    what: 'Seseorang meminta untuk menyetel kata sandi baru untuk akun Tuff Anda.',
    then: 'Tautan kedaluwarsa dalam 1 jam dan hanya dapat digunakan sekali. Jika ini bukan Anda, abaikan email ini dan tidak ada yang akan berubah.',
    set: 'Setel kata sandi baru',
  },
  passwordReset: {
    subject: 'Kata sandi Tuff Anda telah direset',
    reset:
      'Kata sandi akun Tuff Anda baru saja direset. Semua perangkat telah dikeluarkan, dan token untuk alat yang terhubung telah dicabut.',
    set: 'Kata sandi baru saja disetel untuk akun Tuff Anda. Semua perangkat telah dikeluarkan.',
    thenSupport: (support: string) => `Jika ini bukan Anda, reset kata sandi lagi dan kirim email ke ${support}.`,
    thenOwner: 'Jika ini bukan Anda, reset kata sandi lagi dan beri tahu pemilik server ini.',
    again: 'Reset kata sandi',
  },
  setupTest: {
    subject: 'Email uji coba dari Tuff',
    line: 'Email dari server Tuff Anda berfungsi. Anda mengirimnya dari layar penyiapan.',
    open: 'Buka Tuff',
  },
  instanceTest: {
    subject: 'Email uji coba dari Tuff',
    line: 'Email dari server Tuff Anda berfungsi. Anda meminta email ini di Pengaturan server.',
    open: 'Buka Tuff',
  },
  handOver: {
    open: 'Buka Tuff',
    yours: 'ruang kerja Anda',
    them: 'orang tersebut',
    gaveSubject: 'Anda menyerahkan ruang kerja di Tuff',
    gave: (who: string, where: string) =>
      `Anda menjadikan ${who} pemilik “${where}”. Sekarang Anda anggota, di setiap proyek yang dapat Anda buka.`,
    gaveThen: 'Jika ini bukan Anda, minta mereka mengembalikannya dan ubah kata sandi Anda.',
    tookSubject: 'Anda kini pemilik sebuah ruang kerja di Tuff',
    took: (where: string) => `Anda kini pemilik “${where}”, beserta anggota dan semua proyek di dalamnya.`,
  },
  workspaceDeleted: {
    open: 'Buka Tuff',
    subject: 'Sebuah ruang kerja dihapus di Tuff',
    mineSubject: 'Anda menghapus ruang kerja di Tuff',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} menghapus ruang kerja “${place}”. Proyek, tugas, obrolan, dan file di dalamnya ikut terhapus.`
        : `Ruang kerja “${place}” telah dihapus. Proyek, tugas, obrolan, dan file di dalamnya ikut terhapus.`,
    yoursStay: 'Akun Anda, dan ruang kerja lain tempat Anda bergabung, tidak terpengaruh.',
    mine: (place: string) => `Anda menghapus ruang kerja “${place}”. Semua orang di dalamnya sudah diberi tahu.`,
    backSupport: (support: string) =>
      `Kami menyimpannya selama 30 hari. Untuk memulihkannya, kirim email ke ${support}. Jika ini bukan Anda, segera hubungi kami dan ubah kata sandi Anda.`,
    backOwner:
      'Ruang kerja ini tidak langsung terhapus permanen. Untuk memulihkannya, minta kepada pemilik server ini. Jika ini bukan Anda, segera beri tahu mereka dan ubah kata sandi Anda.',
  },
  testPush: {
    reach: 'Notifikasi sampai ke perangkat ini.',
  },
  someone: {
    somebody: 'Seseorang',
  },
  lines: {
    commented: (who: string) => `${who} berkomentar`,
    addedYou: (who: string) => `${who} menambahkan Anda`,
    sharedYou: (who: string) => `${who} membagikan dokumen kepada Anda`,
    posted: (who: string) => `${who} memposting pengumuman`,
    replied: (who: string) => `${who} membalas di utas`,
    gaveYou: (who: string) => `${who} menugaskannya kepada Anda`,
    hookGaveYou: (hook: string) => `Webhook ${hook} menugaskannya kepada Anda`,
    finished: (who: string) => `${who} menyelesaikannya`,
    reopened: (who: string) => `${who} membukanya lagi`,
    moved: (who: string, list: string) => `${who} memindahkannya ke ${list}`,
    gave: (who: string, to: string) => `${who} menugaskannya kepada ${to}`,
    tookOff: (who: string, off: string | null) =>
      off ? `${who} melepas ${off} dari tugas ini` : `${who} melepas penerima tugas dari tugas ini`,
    dated: (who: string, day: string) => `${who} menyetel tanggal tenggat ke ${day}`,
    undated: (who: string) => `${who} menghapus tanggal tenggat`,
    wrote: (who: string) => `${who} menulis di deskripsi`,
    dueTomorrow: 'Tenggat besok',
    overdue: (day: string) => `Terlambat sejak ${day}`,
    reminder: 'Pengingat',
    unsent: 'Pesan terjadwal tidak terkirim',
    unblocked: (done: string, task: string) => `${done} selesai — Anda bisa memulai ${task}`,
    deployFailed: (environment: string) => `Deploy ke ${environment} gagal`,
    deployFailedAgent: 'Deploy tugas ini gagal',
    asked: (who: string) => `${who} mengajukan pertanyaan`,
    askedYou: (who: string) => `${who} mengajukan pertanyaan kepada Anda`,
    answered: (who: string) => `${who} menjawab pertanyaan Anda`,
    askedApproval: (who: string, what: string) => `${who} meminta persetujuan: ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} meminta persetujuan Anda: ${what}`,
    approvalGitPush: 'mengizinkannya push ke remote, sekali',
    approvalBranchDelete: 'mengizinkannya menghapus branch di remote, sekali',
    approvalGithubMerge: 'mengizinkannya merge pull request, sekali',
    handedOff: 'Agen saling mengoper ini 3 kali. Coba lihat.',
    addedToEvent: (who: string) => `${who} menambahkan Anda ke acara`,
    movedEvent: (who: string, day: string) => (day ? `${who} memindahkan acara ke ${day}` : `${who} memindahkan acara`),
    cancelledEvent: (who: string) => `${who} membatalkan acara`,
    linkedEvent: (who: string) => `${who} mengubah tautan acara`,
    startsNow: 'Dimulai sekarang',
    startsInMinutes: (n: number) => `Dimulai dalam ${n} menit`,
    startsInHours: (n: number) => `Dimulai dalam ${n} jam`,
    tomorrowAt: (time: string) => `Besok pukul ${time}`,
    today: 'Hari ini',
    tomorrow: 'Besok',
    scheduledRun: 'Sudah waktunya untuk run terjadwalnya',
    handoffCap: 'Agen saling mengoper pekerjaan 60 kali dalam satu jam terakhir, jadi mereka dijeda. Coba lihat.',
    aiBudgetWarned: '80% anggaran AI bulan ini sudah terpakai',
    aiBudgetReached: 'Anggaran AI bulan ini sudah habis. Agen tidak akan memulai run baru sampai anggaran dinaikkan atau bulan berakhir.',
  },
  why: {
    mentioned: 'Menyebut Anda',
    assigned: 'Ditugaskan kepada Anda',
    subscribed: 'Aktivitas baru',
    messaged: 'Mengirimi Anda pesan',
    joined: 'Menerima undangan Anda',
    posted: 'Pengumuman baru',
    replied: 'Membalas di utas',
    due: 'Segera tenggat',
    added: 'Menambahkan Anda ke proyek',
    shared: 'Membagikan dokumen kepada Anda',
    reminder: 'Pengingat',
    unblocked: 'Siap dimulai',
    asked: 'Mengajukan pertanyaan kepada Anda',
    unsent: 'Pesan tidak terkirim',
    deploy_failed: 'Deploy gagal',
    signed_in: 'Masuk baru',
    calendar_link_made: 'Tautan kalender dibuat',
    calendar_link_stopped: 'Tautan kalender dinonaktifkan',
    aMessage: 'Sebuah pesan',
    something: 'Tanpa judul',
  },
  signIn: {
    newSignIn: 'Masuk baru',
    unknownDevice: 'Perangkat tidak dikenal',
    app: 'Aplikasi Tuff',
    on: (browser: string, system: string) => `${browser} di ${system}`,
    subject: 'Ada yang baru masuk ke akun Tuff Anda',
    what: (where: string, when: string) => `Ada yang masuk ke akun Tuff Anda di ${where}, ${when}.`,
    then: 'Jika itu Anda, tidak ada yang perlu dilakukan. Jika bukan, keluar dari perangkat itu di Akun dan ubah kata sandi Anda.',
    review: 'Tinjau perangkat',
  },
  calendarLink: {
    madeLine: 'Tautan pribadi ke tugas dan acara Anda telah dibuat. Bukan Anda? Nonaktifkan di Pengaturan › Kalender.',
    unreadLine:
      'Tidak ada kalender yang membacanya selama 90 hari, jadi tautan dinonaktifkan. Dapatkan tautan baru di Pengaturan › Kalender.',
    signedOutLine: 'Keluar dari semua perangkat menonaktifkannya. Dapatkan tautan baru di Pengaturan › Kalender.',
    madeSubject: 'Tautan kalender dibuat untuk akun Tuff Anda',
    madeWhat:
      'Tautan kalender pribadi ke tugas dan acara Tuff Anda baru saja dibuat. Siapa pun yang memiliki tautan ini dapat melihat judul dan tanggalnya.',
    madeThen: 'Jika ini bukan Anda, nonaktifkan di Pengaturan › Kalender dan keluar dari perangkat Anda yang lain.',
    stoppedSubject: 'Tautan kalender Tuff Anda dinonaktifkan',
    stoppedUnread:
      'Tidak ada kalender yang membaca tautan kalender Tuff Anda selama 90 hari, jadi tautan dinonaktifkan. Aplikasi kalender Anda tidak akan menerima tugas dan acara baru darinya.',
    stoppedSignedOut:
      'Keluar dari semua perangkat juga menonaktifkan tautan kalender Tuff Anda. Aplikasi kalender Anda tidak akan menerima tugas dan acara baru darinya.',
    stoppedThen: 'Untuk melihatnya lagi di kalender Anda, dapatkan tautan baru di Pengaturan › Kalender, lalu berlangganan.',
    open: 'Buka pengaturan kalender',
  },
  digest: {
    subject: (n: number) => `${n} hal menunggu Anda di Tuff`,
    subjectBranded: (n: number) => `${n} hal menunggu Anda`,
    hi: (name: string) => `Halo ${name}, ini yang belum Anda baca.`,
    more: (n: number, where: string) => `Dan ${n} lainnya di ${where}.`,
    stop: 'Berhenti menerima email ini',
    colon: ':',
    daily: 'Satu email sehari, untuk yang belum Anda baca.',
  },
  invite: {
    subject: 'Undangan untuk bergabung ke ruang kerja di Tuff',
    subjectBranded: 'Undangan untuk bergabung ke ruang kerja',
    someone: 'Seseorang',
    theirs: 'ruang kerjanya',
    invited: (sender: string, ws: string) => `${sender} mengundang Anda untuk bergabung ke “${ws}” di Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} mengundang Anda untuk bergabung ke “${ws}”.`,
    project: (names: string[]) =>
      names.length === 1
        ? `Anda akan punya akses ke proyek “${names[0]}”.`
        : `Anda akan punya akses ke proyek berikut: ${names.map((n) => `“${n}”`).join(', ')}.`,
    expires: (n: number) => `Undangan ini kedaluwarsa dalam ${n} hari.`,
    join: 'Terima undangan',
    sentWith: 'Dikirim dengan Tuff.',
  },
  feedback: {
    subject: 'Konfirmasi permintaan Anda',
    asked: (page: string) => `Seseorang yang memakai alamat ini mengirim permintaan di halaman masukan ${page}.`,
    why: 'Buka tautan untuk melihat dan mengonfirmasinya, agar tim menerimanya. Tautan berlaku selama dua hari.',
    button: 'Konfirmasi permintaan',
    notYou: 'Jika Anda tidak memintanya, abaikan email ini.',
  },
  feedbackArrived: {
    line: 'Permintaan baru dari halaman masukan',
  },
}
