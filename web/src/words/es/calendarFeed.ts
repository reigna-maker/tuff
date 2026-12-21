import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Enlace del calendario',
  about:
    'Un enlace privado a tus tareas con fecha y a los eventos en los que participas en este espacio de trabajo. Suscríbete a él en Google Calendar, Calendario de Apple u Outlook.',
  get: 'Obtener enlace',
  onSince: (day: string) => `Activo desde el ${day}`,
  lastRead: (when: string) => `última lectura ${when}`,
  notReadYet: 'aún no lo ha leído ningún calendario',
  newLink: 'Obtener nuevo enlace',
  turnOff: 'Desactivar',
  copyItNow: 'Copia este enlace ahora. No volverás a verlo.',
  oldStopped: 'El enlace anterior ya no funciona.',
  anyone: 'Cualquier persona con este enlace puede ver los títulos y las fechas de estas tareas y eventos.',
  copy: 'Copiar',
  copied: 'Copiado',
  openInApp: 'Abrir en la app de calendario',
  googleHow: 'Google Calendar: junto a Otros calendarios, elige + › Desde URL y pega el enlace.',
  appleHow: 'Calendario de Apple: elige Abrir en la app de calendario en tu iPhone o Mac.',
  failed: 'No se pudo cambiar el enlace del calendario. Inténtalo de nuevo.',
  securityOn: 'Enlace del calendario activo',
  openSettings: 'Configuración del calendario',
  unreadStops: 'Un enlace que ningún calendario lee en 90 días deja de funcionar.',
  alsoTurnsOff: 'Cerrar sesión en los otros dispositivos también desactiva tu enlace del calendario.',
}
