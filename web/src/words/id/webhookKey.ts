import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Header Authorization',
  hint: 'Untuk penerima yang meminta kuncinya sendiri. Dikirim bersama setiap pengiriman dan tidak ditampilkan lagi.',
  set: 'Disetel',
  notSet: 'Belum disetel',
  add: 'Tambahkan',
  replace: 'Ganti',
  remove: 'Hapus',
  save: 'Simpan',
  cancel: 'Batal',
  placeholder: 'Bearer …',
  bad: 'Gunakan satu baris teks biasa, maksimal 1 KB.',
  couldnt: 'Tidak dapat menyimpan header. Coba lagi.',
  routine: 'Routine Claude Code',
  routineUrl: 'URL routine',
  routineUrlHint: 'Dari pemicu API routine di claude.ai/code/routines.',
  routineRights:
    'Saat Anda menghubungkan konektor MCP Compound untuk routine ini, masuklah sebagai agen ini. Dengan begitu routine bekerja dengan hak dan proyek agen ini. Jika masuk sebagai Anda, routine memiliki semua hak Anda.',
  routineToken: 'Token routine',
  routineTokenHint: 'Dikirim sebagai Authorization. Maksimal 30 run per jam; Compound tidak mengirim lebih dari itu.',
  routineBadUrl: 'Gunakan URL routine: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Maksimal 30 run per jam.',
  routineMade:
    'Salin token sekarang — token ini tidak akan ditampilkan lagi. Routine membaca dan menjawab lewat konektor MCP Compound, atau dengan token ini.',
}
