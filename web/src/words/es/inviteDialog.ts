import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Quitar ${email}`,
  emailAddresses: 'Direcciones de correo electrónico',
  emailsExample: 'nombre@empresa.com, otro@empresa.com',
  notMailed: 'la invitación se creó, pero el correo no se envió. Crea un enlace para esa persona.',
  notSent: 'no enviada',
  theLink: 'El enlace',
  linkNotMade: 'no se pudo crear. Inténtalo de nuevo.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Invitar a personas',
  inviteMore: 'Invitar a más personas',
  done: 'Listo',
  linkInstead: 'Crear un enlace',
  sending: 'Enviando…',
  sendMany: (n: number) => `Enviar ${n} invitaciones`,
  sendOne: 'Enviar invitación',
  sentTo: (email: string) => `Enviada a ${email}.`,
  sentToMany: (n: number) => (one(n) ? `Enviada a ${n} persona.` : `Enviadas a ${n} personas.`),
  expires: 'Cada invitación caduca a los 7 días. Puedes cancelarla en Personas y agentes hasta que se acepte.',
  people: 'Personas',
  peopleHint: 'Cada dirección recibe su propia invitación por correo electrónico, válida durante 7 días.',
  projects: 'Proyectos',
  projectsHint: 'Si no eliges ninguno, se unirán al espacio de trabajo y podrás añadirlos a proyectos más adelante.',
  findProject: 'Buscar un proyecto',
  noProjects: 'Aún no hay proyectos.',
  permissions: 'Permisos',
  permissionsHint: 'Solo alguien que gestione estos proyectos puede dar más permisos que crear tareas y canales.',
  inTheWorkspace: 'En el espacio de trabajo',
  copy: 'Copiar',
  byHandTitle: 'Este servidor no puede enviar correos electrónicos',
  byHandHint:
    'Copia cada enlace y envíaselo tú a esa persona. Un enlace solo funciona una vez, solo con esa dirección de correo electrónico, y caduca a los 7 días.',
  copyLinkFor: (email: string) => `Copiar el enlace para ${email}`,
  /* The window's stage. */
  stageNobody: 'Las personas que invites aparecen aquí.',
  stageMany: (n: number) => `${n} personas`,
}
