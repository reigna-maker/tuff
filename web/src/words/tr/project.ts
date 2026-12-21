import type * as en from '../project.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const PROJECT_SAID: Words<typeof en.PROJECT_SAID> = {
  tooLarge: (mb: number) => `Çok büyük. Dosyalar en fazla ${mb} MB olabilir.`,
  couldNotUpload: 'Yüklenemedi. Tekrar deneyin.',
  switchTab: 'Sekme değiştir',
  postsHint: 'Haberler ve kararlar için duyuruları kullanın.',
  postsWait: 'Biri bir duyuru yayınladığında burada görünür.',
  asked: (when: string) => ` · soruluyor: ${when}`,
  replies: (n: number) => `${count(n)} yanıt`,
  findInDocs: 'Dosyalarda ara',
  addToDocs: 'Dosyalara ekle',
  uploadFile: 'Dosya yükle',
  docsHint: 'Bir belge yazın, bir dosya yükleyin veya bir bağlantı ekleyin.',
  docsWait: 'Biri bir belge eklediğinde burada görünür.',
  noResults: (q: string) => `“${q}” için sonuç yok.`,
  noDocuments: 'Burada henüz belge yok.',
  noImages: 'Burada henüz görsel yok.',
  noLinks: 'Burada henüz bağlantı yok. Eklemek için bu sayfanın herhangi bir yerine bir bağlantı yapıştırın.',
  noFiles: 'Burada henüz yüklenen dosya yok.',
  noneMine: 'Henüz buraya bir şey eklemediniz.',
  noneShared: 'Burada henüz başkalarından bir şey yok.',
  viewActivity: 'Akışı görüntüle',
  activeLately: 'Son 30 günde etkin',
  homeNoTasks: 'Henüz görev yok.',
  homeNoMessages: 'Henüz mesaj yok.',
  homeNoEvents: 'Yaklaşan bir şey yok.',
  homeNoFiles: 'Henüz dosya yok.',
  homeNoPosts: 'Henüz duyuru yok.',
  homeAttachment: 'Ek',
  leaveProject: 'Projeden ayrıl',
  toolsToSidebar: 'Kenar çubuğunda göster',
  toolsToColumn: 'Sütun olarak göster',
  leaveName: (name: string) => `${name} projesinden ayrılmak istiyor musunuz?`,
  leaveSays:
    'Artık görevlerini, sohbetini, dosyalarını ve duyurularını görmeyeceksiniz. Projedeki herhangi biri veya çalışma alanı sahibi sizi yeniden ekleyebilir.',
  leaveSaysOwner:
    'Projenin kişi listesinden çıkarsınız. Çalışma alanı sahibi olarak projeyi yine açabilir ve kendinizi yeniden ekleyebilirsiniz.',
  leave: 'Ayrıl',
  leaving: 'Ayrılınıyor…',
  couldntLeave: 'Projeden ayrılınamadı. Tekrar deneyin.',
}
