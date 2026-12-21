import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab y Gitea',
  host: 'Alojamiento de código',
  address: 'Dirección del repositorio',
  token: 'Token de acceso',
  tokenHintGitlab: 'Un token de acceso de proyecto con el rol Maintainer y el ámbito api.',
  tokenHintGitea: 'Un token con permisos de administrador en el repositorio y el ámbito write:repository.',
  connectHint:
    'Tuff añade un webhook al repositorio y guarda el token para quitarlo más tarde. Las merge requests y las ramas que nombran una tarea, como RED-12, aparecen en ella y la hacen avanzar.',
  connect: 'Conectar',
  connecting: 'Conectando…',
  linkedBy: (who: string) => `Conectado por ${who}. Los cambios que llegan del repositorio se hacen en su nombre.`,
  stopped: (who: string) => `Detenido: ${who} ya no puede cambiar este proyecto. Desconéctalo y vuelve a conectarlo.`,
  disconnect: 'Desconectar',
  disconnecting: 'Desconectando…',
  githubFirst: 'Este proyecto está vinculado a un repositorio de GitHub. Desvincúlalo para usar GitLab o Gitea.',
  onGitlab: 'En GitLab',
  onGitea: 'En Gitea',
}
