import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Cabeçalho Authorization',
  hint: 'Para um destinatário que pede a própria chave. Enviado em cada entrega e nunca mais exibido.',
  set: 'Definido',
  notSet: 'Não definido',
  add: 'Adicionar',
  replace: 'Substituir',
  remove: 'Remover',
  save: 'Salvar',
  cancel: 'Cancelar',
  placeholder: 'Bearer …',
  bad: 'Use uma linha de texto simples, de até 1 KB.',
  couldnt: 'Não foi possível salvar o cabeçalho. Tente novamente.',
  routine: 'Rotina do Claude Code',
  routineUrl: 'URL da rotina',
  routineUrlHint: 'Do gatilho de API da rotina em claude.ai/code/routines.',
  routineRights:
    'Ao conectar o conector MCP do Compound para a rotina, entre como este agente. Assim ela trabalha com os direitos e projetos deste agente. Conectada como você, ela tem todos os seus.',
  routineToken: 'Token da rotina',
  routineTokenHint: 'Enviado como Authorization. Até 30 execuções por hora; o Compound não envia mais que isso.',
  routineBadUrl: 'Use a URL da rotina: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Até 30 execuções por hora.',
  routineMade: 'Copie o token agora — ele não será exibido de novo. A rotina lê e responde pelo conector MCP do Compound ou com este token.',
}
