import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Masuk ke ${name}`,
  email: 'Email',
  sendCode: 'Kirim kode ke email saya',
  sentTo: (email: string) => `Kami mengirim kode ke ${email}. Kode berlaku selama 10 menit.`,
  noCode: 'Tidak ada email? Periksa alamatnya, atau minta orang yang mengundang Anda untuk menambahkannya.',
  code: 'Kode dari email',
  signIn: 'Masuk',
  otherAddress: 'Gunakan email lain',
  newCode: 'Kirim kode baru',
  appCode: 'Kode dari aplikasi Anda, atau kode pemulihan',
  wrongCode: 'Kode itu tidak berhasil. Periksa lagi, atau minta kode baru.',
  tooMany: 'Terlalu banyak percobaan. Coba lagi dalam beberapa menit.',
  couldNotSend: 'Tidak dapat mengirim kode. Coba lagi.',
  tuffAccount: 'Gunakan akun Compound Anda',
  notIn: (name: string) => `Akun ini tidak ada di ${name}.`,
  providerFailed: 'Cara masuk itu tidak berhasil di sini. Gunakan kode dari email Anda.',
  expired: 'Sesi masuk Anda sudah berakhir. Masuk lagi.',
  security: 'Masuk dan keamanan',
  securityHint: 'Kata sandi, autentikasi dua faktor, perangkat, dan aplikasi terhubung Anda diubah di Compound.',
  openTuff: 'Buka',
}
