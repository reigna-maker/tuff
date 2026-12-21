import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Buat tugas',
  deleteTasks: 'Hapus tugas',
  createChannels: 'Buat saluran',
  deleteChannels: 'Hapus saluran',
  editOthers: 'Edit tugas orang lain',
  changeSettings: 'Ubah pengaturan',
  editOthersHint: 'Termasuk pengumuman, dokumen, dan komentar mereka',
  deleteTasksHint: 'Termasuk dokumen, file, dan tautan orang lain',
  createTasksLine: 'Dapat menambahkan tugas ke proyek.',
  deleteTasksLine: 'Dapat menghapus tugas, dokumen, file, dan tautan orang lain.',
  createChannelsLine: 'Dapat membuat saluran di obrolan proyek.',
  deleteChannelsLine: 'Dapat menghapus saluran proyek.',
  editOthersLine: 'Dapat mengedit tugas, pengumuman, dokumen, dan komentar orang lain.',
  changeSettingsLine: 'Dapat mengubah alat proyek dan siapa yang ada di dalamnya, serta mengarsipkan atau menghapusnya.',
}
