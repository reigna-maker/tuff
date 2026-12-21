import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Tidak dibagikan — Tuff',
  notShared: 'Papan ini tidak dibagikan.',
  notSharedBody: 'Tautannya mungkin sudah dinonaktifkan, atau proyeknya diarsipkan atau dihapus.',
  lockedTitle: 'Perlu kata sandi — Tuff',
  locked: 'Masukkan kata sandi',
  lockedBody: 'Minta kata sandinya kepada orang yang mengirim tautan ini.',
  password: 'Kata sandi',
  unlock: 'Lihat papan',
  wrongPassword: 'Kata sandi salah.',
  tooMany: 'Terlalu banyak percobaan. Coba lagi nanti.',
  couldntLoad: 'Tidak dapat memuat papan. Coba lagi.',
  viewOnly: 'Hanya lihat',
  steps: 'Langkah',
  close: 'Tutup',
  taskGone: 'Tugas ini sudah tidak ada di papan.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Bagikan papan ke web',
  on: 'Bagikan papan ke web',
  hint: 'Siapa pun yang punya tautannya dapat melihat papan dan membuka tugasnya tanpa masuk. Mereka tidak dapat mengubah apa pun.',
  managersOnly: 'Hanya orang yang mengelola proyek ini yang dapat mengubah ini.',
  archived: 'Keluarkan proyek dari arsip untuk membagikan papannya.',
  link: 'Tautan',
  copy: 'Salin',
  copied: 'Disalin',
  open: 'Buka',
  password: 'Kata sandi',
  noPassword: 'Tidak ada. Siapa pun yang punya tautannya dapat melihat papan.',
  hasPassword: 'Sudah diatur. Papan memintanya lebih dulu.',
  setPassword: 'Atur kata sandi',
  change: 'Ubah',
  remove: 'Hapus',
  newPassword: 'Kata sandi baru',
  save: 'Simpan',
  cancel: 'Batal',
  tooShort: 'Gunakan minimal 8 karakter.',
  couldntSave: 'Tidak dapat menyimpan. Coba lagi.',
  shared: 'Papan dibagikan ke web',
}
