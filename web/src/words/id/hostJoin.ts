import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Gabung ke ${where}`,
  yourName: 'Nama Anda',
  email: 'Email',
  joinButton: 'Gabung',
  joining: 'Bergabung…',
  enterBoth: 'Masukkan nama dan email Anda.',
  enterName: 'Masukkan nama Anda.',
  sentTo: (email: string) => `Kami mengirim kode ke ${email}. Masukkan kode itu untuk bergabung. Kode berlaku selama 10 menit.`,
  code: 'Kode dari email',
  appCode: 'Kode dari aplikasi Anda, atau kode pemulihan',
  wrongCode: 'Kode itu tidak berhasil. Periksa lagi, atau minta kode baru.',
  otherAddress: 'Gunakan email lain',
  newCode: 'Kirim kode baru',
  tooMany: 'Terlalu banyak percobaan. Coba lagi dalam beberapa menit.',
  couldntJoin: 'Tidak dapat bergabung. Coba lagi.',
  confirmFirst: 'Konfirmasi email Anda terlebih dahulu. Buka tautan yang kami kirim, lalu kembali ke undangan ini.',
  noLonger: 'Undangan ini tidak berlaku lagi. Minta undangan baru kepada orang yang mengundang Anda.',
  sameEmail: 'Sudah memakai Compound? Gunakan email yang sama.',
}
