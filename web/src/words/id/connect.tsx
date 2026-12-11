import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Hubungkan agen — Compound',
  badLink: 'Tautan koneksi ini tidak valid. Mulai lagi dari agen Anda.',
  didntWork: 'Itu tidak berhasil. Coba lagi.',
  connectAnAgent: 'Hubungkan agen',
  signInFirst: 'Masuk ke Compound terlebih dahulu, lalu Anda akan kembali ke sini untuk mengizinkannya.',
  signIn: 'Masuk',
  connectNamed: (agent: string) => `Hubungkan ${agent}`,
  wants: (agent: ReactNode) => <>{agent} ingin bekerja di Compound atas nama Anda.</>,
  goesTo: (host: ReactNode) => <>Jika Anda mengizinkan, Anda akan diarahkan ke {host}. Jika Anda tidak mengenal alamat itu, batalkan.</>,
  workspace: 'Ruang kerja',
  canChange: 'Agen ini dapat membaca dan mengubah proyek, tugas, dokumen, dan obrolan Anda, sama seperti Anda.',
  cantDelete: 'Agen ini tidak dapat menghapus apa pun atau mengubah pengaturan ruang kerja.',
  underYourName: 'Yang dilakukannya muncul dengan nama Anda. Putuskan kapan saja di Token, di akun Anda.',
  signInAs: 'Masuk sebagai',
  you: (name: string) => `${name} (Anda)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} ingin bekerja di Compound sebagai {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Agen ini hanya bekerja di proyek ${agent}, dengan hak ${agent}.`,
  agentUnderName: (agent: string) =>
    `Yang dilakukannya muncul dengan nama ${agent}. Putuskan kapan saja di halaman ${agent} di Orang & agen.`,
  access: 'Akses',
  fullAccess: 'Akses penuh',
  readOnly: 'Hanya baca',
  canOnlyRead: 'Agen ini dapat membaca proyek, tugas, dokumen, dan obrolan Anda, sama seperti Anda. Agen ini tidak dapat mengubah apa pun.',
  agentCanRead: (agent: string) => `Agen ini hanya membaca di proyek ${agent}. Agen ini tidak dapat mengubah apa pun.`,
  agentOnlyReads: (agent: string) => `${agent} hanya dapat membaca. Orang yang menghubungkannya dapat mengubah itu di halamannya.`,
  allow: 'Izinkan',
  cancel: 'Batal',
}
