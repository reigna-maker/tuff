import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Kaldır: ${email}`,
  emailAddresses: 'E-posta adresleri',
  emailsExample: 'ad@sirket.com, baska@sirket.com',
  notMailed: 'davet oluşturuldu ancak e-posta gönderilmedi. Bunun yerine bu kişi için bir bağlantı oluşturun.',
  notSent: 'gönderilmedi',
  theLink: 'Bağlantı',
  linkNotMade: 'oluşturulamadı. Tekrar deneyin.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Kişileri davet et',
  inviteMore: 'Daha fazla davet et',
  done: 'Bitti',
  linkInstead: 'Bunun yerine bağlantı oluştur',
  sending: 'Gönderiliyor…',
  sendMany: (n: number) => `${count(n)} davet gönder`,
  sendOne: 'Davet gönder',
  sentTo: (email: string) => `Gönderildi: ${email}.`,
  sentToMany: (n: number) => `${count(n)} kişiye gönderildi.`,
  expires: 'Her davetin süresi 7 gün sonra dolar. Kabul edilene kadar Kişiler ve ajanlar bölümünden iptal edebilirsiniz.',
  people: 'Kişiler',
  peopleHint: 'Her adrese 7 gün geçerli, ayrı bir e-posta daveti gider.',
  projects: 'Projeler',
  projectsHint: 'Hiçbirini seçmezseniz çalışma alanına katılırlar; projelere daha sonra eklenebilirler.',
  findProject: 'Proje bul',
  noProjects: 'Henüz proje yok.',
  permissions: 'İzinler',
  permissionsHint: 'Yeni görev ve kanaldan fazlasını yalnızca bu projeleri yöneten biri verebilir.',
  inTheWorkspace: 'Çalışma alanında',
  copy: 'Kopyala',
  byHandTitle: 'Bu sunucu e-posta gönderemiyor',
  byHandHint:
    'Her bağlantıyı kopyalayıp o kişiye kendiniz gönderin. Bir bağlantı yalnızca bir kez ve yalnızca o e-posta adresiyle çalışır; süresi 7 günde dolar.',
  copyLinkFor: (email: string) => `Bağlantıyı kopyala: ${email}`,
  /* The window's stage. */
  stageNobody: 'Davet ettikleriniz burada görünür.',
  stageMany: (n: number) => `${count(n)} kişi`,
}
