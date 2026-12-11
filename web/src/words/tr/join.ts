import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Katıl — Compound',
  docTitleIn: (workspace: string) => `Katıl — ${workspace}`,
  couldntJoin: 'Katılınamadı. Tekrar deneyin.',
  enterAll: 'Adınızı, e-postanızı ve şifrenizi girin.',
  codeMismatch: 'Bu kod eşleşmedi.',
  confirmFirst: 'Önce e-postanızı onaylayın. Şifre seçmek için size gönderdiğimiz bağlantıyı açın, sonra katılın.',
  confirmFirstNoMail:
    'E-postanız onaylanmamış ve bu sunucu henüz e-posta gönderemiyor. Sunucunun sahibinden e-postayı ayarlamasını veya sizi yeniden davet etmesini isteyin.',
  noLonger: 'Bu bağlantı artık geçerli değil',
  noLongerBody: 'Zaten kullanılmış, süresi dolmuş veya iptal edilmiş. Sizi davet eden kişiden yeni bir bağlantı isteyin.',
  theWorkspace: 'çalışma alanı',
  alreadyIn: (where: string) => `Zaten buradasınız: ${where}`,
  signedInAnd: (name: string, where: string) => `${name} olarak giriş yaptınız ve ${where} çalışma alanlarınızdan biri.`,
  open: (where: string) => `Aç: ${where}`,
  join: (where: string) => `Katıl: ${where}`,
  signedInAs: (name: string, email: string) => `${name} (${email}) olarak giriş yaptınız.`,
  sentTo: (email: string) => `Bu davet ${email} adresine gönderildi.`,
  joining: 'Katılınıyor…',
  anotherAccount: 'Başka bir hesap kullan',
  newOrNot: 'Compound’ta yeni misiniz? Bir şifre seçin. Zaten hesabınız var mı? Onun e-postasını ve şifresini kullanın.',
  yourName: 'Adınız',
  email: 'E-posta',
  code: 'Uygulamanızdaki kod veya bir yedek kod',
  joinButton: 'Katıl',
}
