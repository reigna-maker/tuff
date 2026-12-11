import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Intestazione Authorization',
  hint: 'Per un destinatario che richiede una propria chiave. Inviata a ogni consegna e mai più mostrata.',
  set: 'Impostata',
  notSet: 'Non impostata',
  add: 'Aggiungi',
  replace: 'Sostituisci',
  remove: 'Rimuovi',
  save: 'Salva',
  cancel: 'Annulla',
  placeholder: 'Bearer …',
  bad: 'Usa una riga di testo semplice, fino a 1 KB.',
  couldnt: 'Impossibile salvare l’intestazione. Riprova.',
  routine: 'Routine di Claude Code',
  routineUrl: 'URL della routine',
  routineUrlHint: 'Dal trigger API della routine su claude.ai/code/routines.',
  routineRights:
    'Quando colleghi il connettore MCP di Compound per la routine, accedi come questo agente. Così lavora con i diritti e i progetti di questo agente. Se accedi come te, ha tutti i tuoi.',
  routineToken: 'Token della routine',
  routineTokenHint: 'Inviato come Authorization. Fino a 30 esecuzioni all’ora; Compound non ne invia di più.',
  routineBadUrl: 'Usa l’URL della routine: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Fino a 30 esecuzioni all’ora.',
  routineMade:
    'Copia il token ora: non verrà più mostrato. La routine legge e risponde tramite il connettore MCP di Compound o con questo token.',
}
