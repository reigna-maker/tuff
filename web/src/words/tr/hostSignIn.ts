import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Giriş yapın: ${name}`,
  email: 'E-posta',
  sendCode: 'Bana kod gönder',
  sentTo: (email: string) => `${email} adresine bir kod gönderdik. Kod on dakika geçerlidir.`,
  noCode: 'E-posta gelmedi mi? Adresi kontrol edin veya sizi davet eden kişiden adresi eklemesini isteyin.',
  code: 'E-postadaki kod',
  signIn: 'Giriş yap',
  otherAddress: 'Başka bir e-posta kullan',
  newCode: 'Yeni kod gönder',
  appCode: 'Uygulamanızdaki kod veya bir yedek kod',
  wrongCode: 'Bu kod çalışmadı. Kontrol edin veya yeni bir kod isteyin.',
  tooMany: 'Çok fazla deneme. Birkaç dakika sonra tekrar deneyin.',
  couldNotSend: 'Kod gönderilemedi. Tekrar deneyin.',
  tuffAccount: 'Compound hesabınızı kullanın',
  notIn: (name: string) => `Bu hesap şurada yok: ${name}.`,
  providerFailed: 'Bu yolla giriş burada çalışmadı. Bunun yerine e-postanıza gelen bir kodu kullanın.',
  expired: 'Oturumunuzun süresi doldu. Yeniden giriş yapın.',
  security: 'Giriş ve güvenlik',
  securityHint: 'Şifreniz, iki faktörlü kimlik doğrulama, cihazlarınız ve bağlı uygulamalar Compound’ta değiştirilir.',
  openTuff: 'Aç',
}
