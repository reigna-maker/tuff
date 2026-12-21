import type * as en from '../agentMessages.js'
import type { Words } from '../../data/words.js'

export const AGENT_MESSAGES: Words<typeof en.AGENT_MESSAGES> = {
  now: 'Dodaj do bieżącej pracy',
  nowHint: (name: string) => `${name}: przeczyta między krokami`,
  next: 'Następne uruchomienie',
  nextHint: (name: string) => `${name}: przeczyta, gdy to uruchomienie się skończy`,
  restart: 'Uruchom ponownie',
  restartHint: 'Zatrzyma to uruchomienie i zacznie od nowa z twoją wiadomością',
  notSent: (name: string) => `Nie wysłano do: ${name}`,
  notSentHint: 'Zwykły komentarz. Nie trafi do agenta, chyba że o nim wspomnisz.',
  how: (name: string) => `Jak dostanie to ${name}`,
  waitingFor: (name: string) => `Czeka na następne uruchomienie · ${name}`,
  sentWhenContinues: 'Zostanie wysłane, gdy praca będzie kontynuowana',
  edit: 'Edytuj',
  remove: 'Usuń',
  couldntRemove: 'Nie udało się usunąć. Spróbuj ponownie.',
  sent: (name: string) => `Wysłano do: ${name}`,
  waits: (name: string) => `Czeka na następne uruchomienie · ${name}`,
  restarting: (name: string) => `${name}: uruchomi się ponownie z tą wiadomością`,
  got: (name: string) => `${name}: odebrano`,
  removed: (name: string) => `Usunięto z kolejki · ${name}`,
}
