import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab և Gitea',
  host: 'Կոդի հոսթինգ',
  address: 'Պահոցի հասցե',
  token: 'Մուտքի թոքեն',
  tokenHintGitlab: 'Նախագծի մուտքի թոքեն՝ Maintainer դերով և api շրջանակով։',
  tokenHintGitea: 'Թոքեն՝ պահոցի ադմինիստրատորի իրավունքներով և write:repository շրջանակով։',
  connectHint:
    'Tuff-ը պահոցին ավելացնում է webhook և պահում է թոքենը՝ հետագայում այն հեռացնելու համար։ Առաջադրանք նշող merge request-ները և ճյուղերը, օրինակ՝ RED-12, երևում են դրանում և առաջ են տանում այն։',
  connect: 'Միացնել',
  connecting: 'Միացվում է…',
  linkedBy: (who: string) => `Միացրել է՝ ${who}։ Պահոցից եկող փոփոխությունները կատարվում են նրա անունից։`,
  stopped: (who: string) => `Կանգնեցված է՝ ${who} այլևս չի կարող փոխել այս նախագիծը։ Անջատեք և նորից միացրեք։`,
  disconnect: 'Անջատել',
  disconnecting: 'Անջատվում է…',
  githubFirst: 'Այս նախագիծը կապված է GitHub-ի պահոցի։ Անջատեք այն՝ GitLab կամ Gitea օգտագործելու համար։',
  onGitlab: 'GitLab-ում',
  onGitea: 'Gitea-ում',
}
