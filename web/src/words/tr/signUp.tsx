import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Başlayın — Compound',
  tooMany: 'Çok fazla deneme. Birkaç dakika bekleyip tekrar deneyin.',
  couldntCreate: 'Hesabınız oluşturulamadı. Alanları kontrol edip tekrar deneyin.',
  couldntReach: 'Compound’a ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.',
  checkEmail: 'E-postanızı kontrol edin.',
  differentEmail: 'Başka bir e-posta kullan',
  start: 'Bir çalışma alanı başlatın.',
  yourName: 'Adınız',
  email: 'E-posta',
  notAnEmail: 'Bu bir e-posta adresine benzemiyor.',
  creating: 'Gönderiliyor…',
  create: 'Devam',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      E-postanızı onaylamanız ve bir şifre seçmeniz için size bir bağlantı göndereceğiz. Devam ederek {terms} ve {privacy} kabul etmiş
      olursunuz.
    </>
  ),
  terms: 'kullanım koşullarını',
  privacy: 'gizlilik politikasını',
  haveAccount: 'Zaten hesabınız var mı?',
  signIn: 'Giriş yap',
  noMailTitle: 'E-posta ayarlanmamış.',
  noMail:
    'Bu sunucu henüz e-posta gönderemiyor, bu yüzden kaydolmak için gereken bağlantıyı gönderemez. Buradan birinden sizi davet etmesini isteyin.',
  closedTitle: 'Kayıt kapalı.',
  closed: 'Bu sunucuya yalnızca davetle girilebilir. Buradan birinden sizi davet etmesini isteyin.',
}
