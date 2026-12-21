import type * as en from '../agentWeek.js'
import type { Words } from '../../data/words.js'

export const AGENT_WEEK: Words<typeof en.AGENT_WEEK> = {
  thisWeek: 'इस हफ़्ते',
  thisMonth: 'इस महीने',
  week: 'हफ़्ता',
  month: 'महीना',
  took: 'लिए गए',
  finished: 'पूरे हुए',
  open: 'खुले',
  questions: 'सवाल',
  nAnswered: (n: number) => `${n} का जवाब दिया गया`,
  tokens: 'टोकन',
  noPrice: 'कोई कीमत नहीं',
  latest: 'सबसे नए',
  nothingThisWeek: 'इस हफ़्ते कुछ नहीं।',
  nothingThisMonth: 'इस महीने कुछ नहीं।',
  noTasks: 'कोई टास्क नहीं।',
  showMore: 'और दिखाएं',
  nQuestions: (n: number) => `${n} सवाल`,
  tile: (label: string, n: string) => `${label}: ${n}`,
}
