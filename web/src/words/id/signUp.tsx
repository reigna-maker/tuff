import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Mulai — Compound',
  tooMany: 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.',
  couldntCreate: 'Tidak dapat membuat akun Anda. Periksa isian lalu coba lagi.',
  couldntReach: 'Tidak dapat terhubung ke Compound. Periksa koneksi Anda lalu coba lagi.',
  checkEmail: 'Periksa email Anda.',
  differentEmail: 'Gunakan email lain',
  start: 'Mulai ruang kerja.',
  yourName: 'Nama Anda',
  email: 'Email',
  notAnEmail: 'Itu tidak tampak seperti alamat email.',
  creating: 'Mengirim…',
  create: 'Lanjutkan',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Kami akan mengirim tautan ke email Anda untuk mengonfirmasi email dan memilih kata sandi. Dengan melanjutkan, Anda menyetujui {terms}{' '}
      dan {privacy}.
    </>
  ),
  terms: 'ketentuan',
  privacy: 'kebijakan privasi',
  haveAccount: 'Sudah punya akun?',
  signIn: 'Masuk',
  noMailTitle: 'Email belum disiapkan.',
  noMail:
    'Server ini belum dapat mengirim email, jadi tidak dapat mengirim tautan yang Anda perlukan untuk mendaftar. Minta seseorang di sini untuk mengundang Anda.',
  closedTitle: 'Pendaftaran ditutup.',
  closed: 'Server ini hanya menerima orang lewat undangan. Minta seseorang di sini untuk mengundang Anda.',
}
