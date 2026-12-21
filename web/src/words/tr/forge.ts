import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab ve Gitea',
  host: 'Kod barındırma',
  address: 'Depo adresi',
  token: 'Erişim token’ı',
  tokenHintGitlab: 'Maintainer rolüne ve api kapsamına sahip bir proje erişim token’ı.',
  tokenHintGitea: 'Depoda yönetici haklarına ve write:repository kapsamına sahip bir token.',
  connectHint:
    'Tuff depoya bir webhook ekler ve daha sonra kaldırmak için token’ı saklar. RED-12 gibi bir görevi anan merge request’ler ve dallar görevde görünür ve onu ilerletir.',
  connect: 'Bağla',
  connecting: 'Bağlanıyor…',
  linkedBy: (who: string) => `Bağlayan: ${who}. Depodan gelen değişiklikler bu kişi adına yapılır.`,
  stopped: (who: string) => `Durduruldu: ${who} artık bu projeyi değiştiremiyor. Bağlantıyı kesip yeniden bağlayın.`,
  disconnect: 'Bağlantıyı kes',
  disconnecting: 'Bağlantı kesiliyor…',
  githubFirst: 'Bu proje bir GitHub deposuna bağlı. GitLab veya Gitea kullanmak için bağlantısını kaldırın.',
  onGitlab: 'GitLab’da',
  onGitea: 'Gitea’da',
}
