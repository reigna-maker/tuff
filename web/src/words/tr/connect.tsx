import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Bir ajan bağlayın — Compound',
  badLink: 'Bu bağlantı geçerli değil. Ajanınızdan yeniden başlayın.',
  didntWork: 'Olmadı. Tekrar deneyin.',
  connectAnAgent: 'Bir ajan bağlayın',
  signInFirst: 'Önce Compound’a giriş yapın, sonra izin vermek için buraya döneceksiniz.',
  signIn: 'Giriş yap',
  connectNamed: (agent: string) => `Bağla: ${agent}`,
  wants: (agent: ReactNode) => <>{agent}, Compound’ta sizin adınıza çalışmak istiyor.</>,
  goesTo: (host: ReactNode) => <>İzin verirseniz şu adrese gidersiniz: {host}. Bu adresi tanımıyorsanız iptal edin.</>,
  workspace: 'Çalışma alanı',
  canChange: 'Projelerinizi, görevlerinizi, belgelerinizi ve sohbetlerinizi sizin gibi okuyabilir ve değiştirebilir.',
  cantDelete: 'Hiçbir şeyi silemez ve çalışma alanının ayarlarını değiştiremez.',
  underYourName: 'Yaptıkları sizin adınızla görünür. Bağlantısını istediğiniz zaman hesabınızdaki Token’lar bölümünden kesebilirsiniz.',
  signInAs: 'Şu kimlikle giriş yap',
  you: (name: string) => `${name} (siz)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client}, Compound’ta şu kimlikle çalışmak istiyor: {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Yalnızca ${agent} ajanının projelerinde, onun haklarıyla çalışır.`,
  agentUnderName: (agent: string) =>
    `Yaptıkları ${agent} adıyla görünür. Bağlantısını istediğiniz zaman Kişiler ve ajanlar bölümündeki ajan sayfasından kesebilirsiniz.`,
  access: 'Erişim',
  fullAccess: 'Tam erişim',
  readOnly: 'Salt okunur',
  canOnlyRead: 'Projelerinizi, görevlerinizi, belgelerinizi ve sohbetlerinizi sizin gibi okuyabilir. Hiçbir şeyi değiştiremez.',
  agentCanRead: (agent: string) => `Yalnızca ${agent} ajanının projelerinde okur. Hiçbir şeyi değiştiremez.`,
  agentOnlyReads: (agent: string) => `${agent} yalnızca okuyabilir. Onu bağlayan kişi bunu ajanın sayfasından değiştirebilir.`,
  allow: 'İzin ver',
  cancel: 'İptal',
}
