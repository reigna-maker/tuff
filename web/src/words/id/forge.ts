import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab dan Gitea',
  host: 'Host kode',
  address: 'Alamat repositori',
  token: 'Token akses',
  tokenHintGitlab: 'Token akses proyek dengan peran Maintainer dan cakupan api.',
  tokenHintGitea: 'Token dengan hak admin di repositori dan cakupan write:repository.',
  connectHint:
    'Tuff menambahkan webhook ke repositori dan menyimpan token untuk menghapusnya nanti. Merge request dan branch yang menyebut tugas, seperti RED-12, muncul di tugas itu dan memajukannya.',
  connect: 'Hubungkan',
  connecting: 'Menghubungkan…',
  linkedBy: (who: string) => `Dihubungkan oleh ${who}. Perubahan dari repositori dibuat atas nama mereka.`,
  stopped: (who: string) => `Berhenti: ${who} tidak bisa lagi mengubah proyek ini. Putuskan lalu hubungkan lagi.`,
  disconnect: 'Putuskan',
  disconnecting: 'Memutuskan…',
  githubFirst: 'Proyek ini tertaut ke repositori GitHub. Putuskan tautannya untuk memakai GitLab atau Gitea.',
  onGitlab: 'Di GitLab',
  onGitea: 'Di Gitea',
}
