import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Conectar un agente — Compound',
  badLink: 'Este enlace de conexión no es válido. Vuelve a empezar desde tu agente.',
  didntWork: 'No ha funcionado. Inténtalo de nuevo.',
  connectAnAgent: 'Conectar un agente',
  signInFirst: 'Primero inicia sesión en Compound y después volverás aquí para permitirlo.',
  signIn: 'Iniciar sesión',
  connectNamed: (agent: string) => `Conectar ${agent}`,
  wants: (agent: ReactNode) => <>{agent} quiere trabajar en Compound en tu nombre.</>,
  goesTo: (host: ReactNode) => <>Si lo permites, irás a {host}. Si no conoces esa dirección, cancela.</>,
  workspace: 'Espacio de trabajo',
  canChange: 'Puede leer y cambiar tus proyectos, tareas, documentos y chats, igual que tú.',
  cantDelete: 'No puede eliminar nada ni cambiar la configuración del espacio de trabajo.',
  underYourName: 'Lo que hace aparece con tu nombre. Desconéctalo cuando quieras en Tokens, en tu cuenta.',
  signInAs: 'Iniciar sesión como',
  you: (name: string) => `${name} (tú)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} quiere trabajar en Compound como {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Solo trabaja en los proyectos de ${agent}, con los permisos de ${agent}.`,
  agentUnderName: (agent: string) =>
    `Lo que hace aparece con el nombre de ${agent}. Desconéctalo cuando quieras en la página de ${agent}, en Personas y agentes.`,
  access: 'Acceso',
  fullAccess: 'Acceso completo',
  readOnly: 'Solo lectura',
  canOnlyRead: 'Puede leer tus proyectos, tareas, documentos y chats, igual que tú. No puede cambiar nada.',
  agentCanRead: (agent: string) => `Solo lee en los proyectos de ${agent}. No puede cambiar nada.`,
  agentOnlyReads: (agent: string) => `${agent} solo puede leer. Quien lo conectó puede cambiarlo en su página.`,
  allow: 'Permitir',
  cancel: 'Cancelar',
}
