import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Görev oluşturma',
  deleteTasks: 'Görev silme',
  createChannels: 'Kanal oluşturma',
  deleteChannels: 'Kanal silme',
  editOthers: 'Başkalarının görevlerini düzenleme',
  changeSettings: 'Ayarları değiştirme',
  editOthersHint: 'Duyurularını, belgelerini ve yorumlarını da',
  deleteTasksHint: 'Başkalarının belgelerini, dosyalarını ve bağlantılarını da',
  createTasksLine: 'Projeye görev ekleyebilir.',
  deleteTasksLine: 'Başkalarının görevlerini, belgelerini, dosyalarını ve bağlantılarını silebilir.',
  createChannelsLine: 'Projenin sohbetinde kanal oluşturabilir.',
  deleteChannelsLine: 'Projenin kanallarını silebilir.',
  editOthersLine: 'Başkalarının görevlerini, duyurularını, belgelerini ve yorumlarını düzenleyebilir.',
  changeSettingsLine: 'Projenin araçlarını ve kimlerin projede olduğunu değiştirebilir, projeyi arşivleyebilir veya silebilir.',
}
