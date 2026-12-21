import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Paylaşılmıyor — Tuff',
  notShared: 'Bu pano paylaşılmıyor.',
  notSharedBody: 'Bağlantı kapatılmış ya da proje arşivlenmiş veya silinmiş olabilir.',
  lockedTitle: 'Şifre gerekli — Tuff',
  locked: 'Şifreyi girin',
  lockedBody: 'Şifreyi bu bağlantıyı gönderen kişiden isteyin.',
  password: 'Şifre',
  unlock: 'Panoyu görüntüle',
  wrongPassword: 'Şifre yanlış.',
  tooMany: 'Çok fazla deneme. Daha sonra tekrar deneyin.',
  couldntLoad: 'Pano yüklenemedi. Tekrar deneyin.',
  viewOnly: 'Yalnızca görüntüleme',
  steps: 'Adımlar',
  close: 'Kapat',
  taskGone: 'Bu görev artık panoda değil.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Panoyu web’de paylaş',
  on: 'Panoyu web’de paylaş',
  hint: 'Bağlantıya sahip herkes oturum açmadan panoyu görebilir ve görevlerini açabilir. Hiçbir şeyi değiştiremez.',
  managersOnly: 'Bunu yalnızca bu projeyi yönetenler değiştirebilir.',
  archived: 'Panosunu paylaşmak için projeyi arşivden çıkarın.',
  link: 'Bağlantı',
  copy: 'Kopyala',
  copied: 'Kopyalandı',
  open: 'Aç',
  password: 'Şifre',
  noPassword: 'Yok. Bağlantıya sahip herkes panoyu görebilir.',
  hasPassword: 'Ayarlandı. Pano önce şifreyi sorar.',
  setPassword: 'Şifre belirle',
  change: 'Değiştir',
  remove: 'Kaldır',
  newPassword: 'Yeni şifre',
  save: 'Kaydet',
  cancel: 'İptal',
  tooShort: 'En az 8 karakter kullanın.',
  couldntSave: 'Kaydedilemedi. Tekrar deneyin.',
  shared: 'Pano web’de paylaşıldı',
}
