import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Katılın: ${where}`,
  yourName: 'Adınız',
  email: 'E-posta',
  joinButton: 'Katıl',
  joining: 'Katılınıyor…',
  enterBoth: 'Adınızı ve e-postanızı girin.',
  enterName: 'Adınızı girin.',
  sentTo: (email: string) => `${email} adresine bir kod gönderdik. Katılmak için kodu girin. Kod on dakika geçerlidir.`,
  code: 'E-postadaki kod',
  appCode: 'Uygulamanızdaki kod veya bir yedek kod',
  wrongCode: 'Bu kod çalışmadı. Kontrol edin veya yeni bir kod isteyin.',
  otherAddress: 'Başka bir e-posta kullan',
  newCode: 'Yeni kod gönder',
  tooMany: 'Çok fazla deneme. Birkaç dakika sonra tekrar deneyin.',
  couldntJoin: 'Katılınamadı. Tekrar deneyin.',
  confirmFirst: 'Önce e-postanızı onaylayın. Size gönderdiğimiz bağlantıyı açın, sonra bu davete geri dönün.',
  noLonger: 'Bu davet artık geçerli değil. Sizi davet eden kişiden yeni bir davet isteyin.',
  sameEmail: 'Compound’ı zaten kullanıyor musunuz? Aynı e-postayı kullanın.',
}
