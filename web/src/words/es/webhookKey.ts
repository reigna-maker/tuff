import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Encabezado Authorization',
  hint: 'Para un receptor que pide su propia clave. Se envía con cada entrega y no se vuelve a mostrar.',
  set: 'Establecido',
  notSet: 'Sin establecer',
  add: 'Añadir',
  replace: 'Sustituir',
  remove: 'Quitar',
  save: 'Guardar',
  cancel: 'Cancelar',
  placeholder: 'Bearer …',
  bad: 'Usa una sola línea de texto sin formato, de hasta 1 KB.',
  couldnt: 'No se pudo guardar el encabezado. Inténtalo de nuevo.',
  routine: 'Rutina de Claude Code',
  routineUrl: 'URL de la rutina',
  routineUrlHint: 'Del activador de API de la rutina en claude.ai/code/routines.',
  routineRights:
    'Cuando conectes el conector MCP de Compound para la rutina, inicia sesión como este agente. Así trabajará con los permisos y los proyectos de este agente. Si inicias sesión como tú, tendrá todos los tuyos.',
  routineToken: 'Token de la rutina',
  routineTokenHint: 'Se envía como Authorization. Hasta 30 ejecuciones por hora; Compound no envía más.',
  routineBadUrl: 'Usa la URL de la rutina: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Hasta 30 ejecuciones por hora.',
  routineMade:
    'Copia el token ahora: no se volverá a mostrar. La rutina lee y responde a través del conector MCP de Compound o con este token.',
}
