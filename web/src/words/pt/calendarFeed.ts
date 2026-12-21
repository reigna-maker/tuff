import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Link do calendário',
  about:
    'Um link privado para suas tarefas com data e os eventos dos quais você participa neste espaço de trabalho. Assine-o no Google Agenda, no Calendário da Apple ou no Outlook.',
  get: 'Gerar link',
  onSince: (day: string) => `Ativo desde ${day}`,
  lastRead: (when: string) => `última leitura ${when}`,
  notReadYet: 'ainda não lido por um calendário',
  newLink: 'Gerar novo link',
  turnOff: 'Desativar',
  copyItNow: 'Copie este link agora. Você não vai vê-lo de novo.',
  oldStopped: 'O link antigo não funciona mais.',
  anyone: 'Qualquer pessoa com este link pode ver os títulos e as datas dessas tarefas e eventos.',
  copy: 'Copiar',
  copied: 'Copiado',
  openInApp: 'Abrir no app de calendário',
  googleHow: 'Google Agenda: ao lado de Outras agendas, escolha + › Do URL e cole o link.',
  appleHow: 'Calendário da Apple: escolha Abrir no app de calendário no seu iPhone ou Mac.',
  failed: 'Não foi possível alterar o link do calendário. Tente novamente.',
  securityOn: 'Link do calendário ativo',
  openSettings: 'Configurações do calendário',
  unreadStops: 'Um link que nenhum calendário lê por 90 dias para de funcionar.',
  alsoTurnsOff: 'Encerrar a sessão nos outros dispositivos também desativa seu link do calendário.',
}
