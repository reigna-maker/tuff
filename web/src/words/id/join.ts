import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Gabung — Compound',
  docTitleIn: (workspace: string) => `Gabung — ${workspace}`,
  couldntJoin: 'Tidak dapat bergabung. Coba lagi.',
  enterAll: 'Masukkan nama, email, dan kata sandi Anda.',
  codeMismatch: 'Kode itu tidak cocok.',
  confirmFirst: 'Konfirmasi email Anda terlebih dahulu. Buka tautan yang kami kirim untuk memilih kata sandi, lalu bergabung.',
  confirmFirstNoMail:
    'Email Anda belum dikonfirmasi, dan server ini belum dapat mengirim email. Minta pemilik server untuk menyiapkan email, atau mengundang Anda lagi.',
  noLonger: 'Tautan ini tidak berlaku lagi',
  noLongerBody: 'Tautan ini sudah dipakai, kedaluwarsa, atau dibatalkan. Minta tautan baru kepada orang yang mengundang Anda.',
  theWorkspace: 'ruang kerja ini',
  alreadyIn: (where: string) => `Anda sudah bergabung di ${where}`,
  signedInAnd: (name: string, where: string) => `Anda masuk sebagai ${name}, dan ${where} adalah salah satu ruang kerja Anda.`,
  open: (where: string) => `Buka ${where}`,
  join: (where: string) => `Gabung ke ${where}`,
  signedInAs: (name: string, email: string) => `Anda masuk sebagai ${name} (${email}).`,
  sentTo: (email: string) => `Undangan ini dikirim ke ${email}.`,
  joining: 'Bergabung…',
  anotherAccount: 'Gunakan akun lain',
  newOrNot: 'Baru di Compound? Pilih kata sandi. Sudah punya akun? Gunakan email dan kata sandinya.',
  yourName: 'Nama Anda',
  email: 'Email',
  code: 'Kode dari aplikasi Anda, atau kode pemulihan',
  joinButton: 'Gabung',
}
