import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'No compartido — Tuff',
  notShared: 'Este tablero no está compartido.',
  notSharedBody: 'Puede que el enlace se haya desactivado o que el proyecto se haya archivado o eliminado.',
  lockedTitle: 'Se necesita contraseña — Tuff',
  locked: 'Introduce la contraseña',
  lockedBody: 'Pide la contraseña a quien te envió este enlace.',
  password: 'Contraseña',
  unlock: 'Ver tablero',
  wrongPassword: 'Contraseña incorrecta.',
  tooMany: 'Demasiados intentos. Inténtalo más tarde.',
  couldntLoad: 'No se pudo cargar el tablero. Inténtalo de nuevo.',
  viewOnly: 'Solo lectura',
  steps: 'Pasos',
  close: 'Cerrar',
  taskGone: 'Esta tarea ya no está en el tablero.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Compartir tablero en la web',
  on: 'Compartir tablero en la web',
  hint: 'Cualquiera con el enlace puede ver el tablero y abrir sus tareas sin iniciar sesión. No puede cambiar nada.',
  managersOnly: 'Solo quienes gestionan este proyecto pueden cambiar esto.',
  archived: 'Desarchiva el proyecto para compartir su tablero.',
  link: 'Enlace',
  copy: 'Copiar',
  copied: 'Copiado',
  open: 'Abrir',
  password: 'Contraseña',
  noPassword: 'Ninguna. Cualquiera con el enlace puede ver el tablero.',
  hasPassword: 'Definida. El tablero la pide primero.',
  setPassword: 'Definir contraseña',
  change: 'Cambiar',
  remove: 'Quitar',
  newPassword: 'Nueva contraseña',
  save: 'Guardar',
  cancel: 'Cancelar',
  tooShort: 'Usa al menos 8 caracteres.',
  couldntSave: 'No se pudo guardar. Inténtalo de nuevo.',
  shared: 'Tablero compartido en la web',
}
