import type { Sent } from './en.js'
import { one } from './grammar.js'

/** What Tuff sends out, in Brazilian Portuguese — the English's keys, `en.ts`. */
export const SENT_PT: Sent = {
  letter: {
    colon: ':',
    noteColon: ':',
    fallback: 'Se o botão não funcionar, abra este link:',
  },
  mailCode: {
    subject: (code: string) => `${code} é seu código do Tuff`,
    code: (code: string) => `Seu código é ${code}. Ele vale por dez minutos.`,
    whoTwofaOff:
      'Alguém conectado à sua conta do Tuff pediu para desativar a autenticação de dois fatores. Se não foi você, não compartilhe o código e encerre a sessão nos seus outros dispositivos pela sua conta.',
    whoTwofa:
      'Alguém conectado à sua conta do Tuff pediu para ativar a autenticação de dois fatores. Se não foi você, não compartilhe o código e encerre a sessão nos seus outros dispositivos pela sua conta.',
    whoWays:
      'Alguém conectado à sua conta do Tuff pediu para adicionar ou remover uma forma de entrar. Se não foi você, não compartilhe o código e encerre a sessão nos seus outros dispositivos pela sua conta.',
    whoMail:
      'Alguém conectado à sua conta do Tuff pediu para mudar a forma como este servidor envia e-mails. Se não foi você, não compartilhe o código e encerre a sessão nos seus outros dispositivos pela sua conta.',
    whoLeave:
      'Alguém conectado à sua conta do Tuff pediu para excluí-la ou para transferir um espaço de trabalho. Se não foi você, não compartilhe o código e encerre a sessão nos seus outros dispositivos pela sua conta.',
    whoExport:
      'Alguém conectado à sua conta do Tuff pediu para exportar um espaço de trabalho inteiro do qual você é proprietário. Se não foi você, não compartilhe o código e encerre a sessão nos seus outros dispositivos pela sua conta.',
    open: 'Abrir o Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `Sua exportação de ${name} está pronta`,
    ready: (mb: number) => `O espaço de trabalho inteiro está em um arquivo de ${mb} MB. Você pode baixá-lo nas Configurações por 7 dias.`,
    who: 'Se não foi você que exportou, altere sua senha e encerre a sessão nos seus outros dispositivos pela sua conta.',
    open: 'Abrir as Configurações',
  },
  factorOn: {
    subject: 'A autenticação de dois fatores está ativada na sua conta do Tuff',
    what: 'Para entrar na sua conta do Tuff, agora é preciso um código de um app autenticador.',
    then: 'Se não foi você, redefina sua senha na página de entrada em até sete dias. Isso desativa a autenticação de dois fatores e encerra a sessão de todos.',
    open: 'Abrir o Tuff',
  },
  wayIn: {
    addedSubject: (name: string) => `Agora é possível entrar na sua conta do Tuff com ${name}`,
    removedSubject: (name: string) => `${name} foi removido da sua conta do Tuff`,
    added: (who: string) => `${who} agora é uma forma de entrar na sua conta do Tuff.`,
    removed: (who: string) => `Não é mais possível entrar na sua conta do Tuff com ${who}.`,
    then: 'Se não foi você, altere sua senha e encerre a sessão nos seus outros dispositivos nas configurações da sua conta.',
    open: 'Abrir o Tuff',
  },
  emailTaken: {
    subject: 'Alguém tentou usar este e-mail em outra conta do Tuff',
    what: 'Alguém pediu para mudar o e-mail de uma conta do Tuff para este endereço. Este endereço já tem uma conta, então nada mudou.',
    then: 'Se você queria usar este endereço, entre com ele. Se não foi você, não é preciso fazer nada.',
    signIn: 'Entrar',
  },
  emailConfirm: {
    subject: 'Confirme seu novo e-mail no Tuff',
    what: 'Alguém pediu para mudar o e-mail de uma conta do Tuff para este endereço.',
    then: 'Confirme a mudança para entrar com este endereço daqui em diante. O link expira em 24 horas. Se não foi você, ignore este e-mail e nada vai mudar.',
    forward: 'Não encaminhe este e-mail para ninguém.',
    confirm: 'Confirmar o novo e-mail',
  },
  emailApprove: {
    subject: 'Aprove um novo e-mail para sua conta do Tuff',
    what: (to: string) => `Alguém conectado à sua conta do Tuff pediu para mudar o e-mail dela para ${to}.`,
    then: 'Se foi você, aprove a mudança e enviaremos um link para o novo endereço para concluir. Se não foi você, ignore este e-mail e nada vai mudar. Depois, vá em Conta e encerre a sessão em qualquer dispositivo que não seja seu.',
    approve: 'Aprovar a mudança',
  },
  emailChanged: {
    subject: 'O e-mail do seu Tuff foi alterado',
    what: (masked: string) => `O e-mail da sua conta do Tuff foi alterado para ${masked}.`,
    thenSupport: (support: string) =>
      `Se foi você, não é preciso fazer nada. Se não foi, escreva para ${support} a partir deste endereço e vamos desfazer a mudança.`,
    thenOwner: 'Se foi você, não é preciso fazer nada. Se não foi, avise o proprietário deste servidor.',
    signIn: 'Entrar',
  },
  emailNowSignsIn: {
    subject: 'Este e-mail agora entra em uma conta do Tuff',
    what: (name: string) => `Este endereço agora entra na conta do Tuff ${name}.`,
    thenSupport: (support: string) => `Se não foi você, não use essa conta e escreva para ${support} a partir deste endereço.`,
    thenOwner: 'Se não foi você, não use essa conta e avise o proprietário deste servidor.',
    signIn: 'Entrar',
  },
  passwordChanged: {
    subject: 'A senha do seu Tuff foi alterada',
    what: 'A senha da sua conta do Tuff acabou de ser alterada, e a sessão foi encerrada nos seus outros dispositivos.',
    then: 'Se não foi você, redefina sua senha agora e confira os dispositivos em Conta.',
    reset: 'Redefinir senha',
  },
  alreadyHere: {
    subject: 'Você já tem uma conta do Tuff',
    what: 'Alguém tentou criar uma conta no Tuff com este e-mail, mas ele já tem uma conta.',
    how: (origin: string) => `Entre com este endereço. Se você esqueceu sua senha, defina uma nova em ${origin}/forgot.`,
    then: 'Se não foi você, nada mudou e não é preciso fazer nada.',
    signIn: 'Entrar',
  },
  choosePassword: {
    subject: 'Confirme seu e-mail no Tuff',
    what: 'Boas-vindas ao Tuff. Confirme seu e-mail e escolha uma senha para concluir o cadastro.',
    then: 'O link expira em 24 horas. Se você não criou uma conta no Tuff, ignore este e-mail. Nada acontece até o link ser usado.',
    confirm: 'Escolher uma senha',
  },
  resetLink: {
    subject: 'Defina uma nova senha para o Tuff',
    what: 'Alguém pediu para definir uma nova senha para sua conta do Tuff.',
    then: 'O link expira em 1 hora e só pode ser usado uma vez. Se não foi você, ignore este e-mail e nada vai mudar.',
    set: 'Definir uma nova senha',
  },
  passwordReset: {
    subject: 'A senha do seu Tuff foi redefinida',
    reset:
      'A senha da sua conta do Tuff acabou de ser redefinida. A sessão foi encerrada em todos os dispositivos, e os tokens das ferramentas conectadas foram revogados.',
    set: 'Uma senha acabou de ser definida para sua conta do Tuff. A sessão foi encerrada em todos os dispositivos.',
    thenSupport: (support: string) => `Se não foi você, redefina sua senha de novo e escreva para ${support}.`,
    thenOwner: 'Se não foi você, redefina sua senha de novo e avise o proprietário deste servidor.',
    again: 'Redefinir senha',
  },
  setupTest: {
    subject: 'Um e-mail de teste do Tuff',
    line: 'O envio de e-mails do seu servidor Tuff funciona. Você enviou este e-mail pela tela de configuração.',
    open: 'Abrir o Tuff',
  },
  instanceTest: {
    subject: 'Um e-mail de teste do Tuff',
    line: 'O envio de e-mails do seu servidor Tuff funciona. Você pediu este e-mail nas configurações do servidor.',
    open: 'Abrir o Tuff',
  },
  handOver: {
    open: 'Abrir o Tuff',
    yours: 'seu espaço de trabalho',
    them: 'essa pessoa',
    gaveSubject: 'Você transferiu um espaço de trabalho no Tuff',
    gave: (who: string, where: string) =>
      `Você tornou ${who} proprietário de “${where}”. Agora você é membro, em todos os projetos que podia abrir.`,
    gaveThen: 'Se não foi você, peça a essa pessoa que devolva o espaço de trabalho e altere sua senha.',
    tookSubject: 'Você é proprietário de um espaço de trabalho no Tuff',
    took: (where: string) => `Agora você é proprietário de “${where}”: das pessoas e de todos os projetos dele.`,
  },
  workspaceDeleted: {
    open: 'Abrir o Tuff',
    subject: 'Um espaço de trabalho foi excluído no Tuff',
    mineSubject: 'Você excluiu um espaço de trabalho no Tuff',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} excluiu o espaço de trabalho “${place}”. Os projetos, tarefas, conversas e arquivos dele foram excluídos junto.`
        : `O espaço de trabalho “${place}” foi excluído. Os projetos, tarefas, conversas e arquivos dele foram excluídos junto.`,
    yoursStay: 'Sua conta e os outros espaços de trabalho de que você participa não foram afetados.',
    mine: (place: string) => `Você excluiu o espaço de trabalho “${place}”. Todos os membros foram avisados.`,
    backSupport: (support: string) =>
      `Ficamos com ele por 30 dias. Para recuperá-lo, escreva para ${support}. Se não foi você, escreva para nós agora e altere sua senha.`,
    backOwner:
      'Ele não é excluído permanentemente de imediato. Para recuperá-lo, peça ao proprietário deste servidor. Se não foi você, avise-o agora e altere sua senha.',
  },
  testPush: {
    reach: 'As notificações chegam a este dispositivo.',
  },
  someone: {
    somebody: 'Alguém',
  },
  lines: {
    commented: (who: string) => `${who} comentou`,
    addedYou: (who: string) => `${who} adicionou você`,
    sharedYou: (who: string) => `${who} compartilhou um documento com você`,
    posted: (who: string) => `${who} publicou um comunicado`,
    replied: (who: string) => `${who} respondeu em um tópico`,
    gaveYou: (who: string) => `${who} atribuiu a tarefa a você`,
    hookGaveYou: (hook: string) => `O webhook ${hook} atribuiu a tarefa a você`,
    finished: (who: string) => `${who} concluiu a tarefa`,
    reopened: (who: string) => `${who} reabriu a tarefa`,
    moved: (who: string, list: string) => `${who} moveu a tarefa para ${list}`,
    gave: (who: string, to: string) => `${who} atribuiu a tarefa a ${to}`,
    tookOff: (who: string, off: string | null) => (off ? `${who} removeu ${off} da tarefa` : `${who} removeu o responsável`),
    dated: (who: string, day: string) => `${who} definiu o prazo para ${day}`,
    undated: (who: string) => `${who} removeu o prazo`,
    wrote: (who: string) => `${who} escreveu na descrição`,
    dueTomorrow: 'Prazo amanhã',
    overdue: (day: string) => `Atrasada desde ${day}`,
    reminder: 'Lembrete',
    unsent: 'Uma mensagem agendada não foi enviada',
    unblocked: (done: string, task: string) => `${done} foi concluída — você pode começar ${task}`,
    deployFailed: (environment: string) => `Falha no deploy para ${environment}`,
    deployFailedAgent: 'Um deploy desta tarefa falhou',
    asked: (who: string) => `${who} fez uma pergunta`,
    askedYou: (who: string) => `${who} fez uma pergunta para você`,
    answered: (who: string) => `${who} respondeu à sua pergunta`,
    askedApproval: (who: string, what: string) => `${who} pediu uma aprovação: ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} pede sua aprovação: ${what}`,
    approvalGitPush: 'permite que ele faça push para o remoto, uma vez',
    approvalBranchDelete: 'permite que ele exclua um branch no remoto, uma vez',
    approvalGithubMerge: 'permite que ele faça o merge de um pull request, uma vez',
    handedOff: 'Agentes passaram isto de um para o outro 3 vezes. Dê uma olhada.',
    addedToEvent: (who: string) => `${who} adicionou você a um evento`,
    movedEvent: (who: string, day: string) => (day ? `${who} moveu um evento para ${day}` : `${who} moveu um evento`),
    cancelledEvent: (who: string) => `${who} cancelou um evento`,
    linkedEvent: (who: string) => `${who} alterou o link de um evento`,
    startsNow: 'Começa agora',
    startsInMinutes: (n: number) => (n === 1 ? 'Começa em 1 minuto' : `Começa em ${n} minutos`),
    startsInHours: (n: number) => (n === 1 ? 'Começa em 1 hora' : `Começa em ${n} horas`),
    tomorrowAt: (time: string) => `Amanhã às ${time}`,
    today: 'Hoje',
    tomorrow: 'Amanhã',
    scheduledRun: 'Chegou a hora da execução agendada',
    handoffCap: 'Agentes passaram trabalho uns para os outros 60 vezes na última hora, então foram pausados. Dê uma olhada.',
    aiBudgetWarned: '80% do orçamento de IA deste mês foi usado',
    aiBudgetReached:
      'O orçamento de IA deste mês acabou. Os agentes não vão começar novas execuções até que ele seja aumentado ou o mês termine.',
  },
  why: {
    mentioned: 'Mencionou você',
    assigned: 'Atribuída a você',
    subscribed: 'Nova atividade',
    messaged: 'Enviou uma mensagem para você',
    joined: 'Aceitou seu convite',
    posted: 'Novo comunicado',
    replied: 'Respondeu em um tópico',
    due: 'Prazo próximo',
    added: 'Adicionou você a um projeto',
    shared: 'Compartilhou um documento com você',
    reminder: 'Lembrete',
    unblocked: 'Pronta para começar',
    asked: 'Fez uma pergunta para você',
    unsent: 'Mensagem não enviada',
    deploy_failed: 'Falha no deploy',
    signed_in: 'Novo login',
    calendar_link_made: 'Link do calendário criado',
    calendar_link_stopped: 'Link do calendário desativado',
    aMessage: 'Uma mensagem',
    something: 'Sem título',
  },
  signIn: {
    newSignIn: 'Novo login',
    unknownDevice: 'Dispositivo desconhecido',
    app: 'App do Tuff',
    on: (browser: string, system: string) => `${browser} no ${system}`,
    subject: 'Novo login na sua conta do Tuff',
    what: (where: string, when: string) => `Sua conta do Tuff foi acessada em ${where}, ${when}.`,
    then: 'Se foi você, não precisa fazer nada. Se não foi, encerre a sessão nesse dispositivo em Conta e altere sua senha.',
    review: 'Ver dispositivos',
  },
  calendarLink: {
    madeLine: 'Um link privado para suas tarefas e eventos foi criado. Não foi você? Desative-o em Configurações › Calendário.',
    unreadLine: 'Nenhum calendário o leu em 90 dias, então ele foi desativado. Gere um novo link em Configurações › Calendário.',
    signedOutLine: 'Sair de todos os dispositivos o desativou. Gere um novo link em Configurações › Calendário.',
    madeSubject: 'Um link de calendário foi criado para sua conta Tuff',
    madeWhat:
      'Um link de calendário privado para suas tarefas e eventos do Tuff acabou de ser criado. Qualquer pessoa com o link pode ver os títulos e as datas deles.',
    madeThen: 'Se não foi você, desative-o em Configurações › Calendário e saia dos seus outros dispositivos.',
    stoppedSubject: 'Seu link de calendário do Tuff foi desativado',
    stoppedUnread:
      'Nenhum calendário leu seu link de calendário do Tuff em 90 dias, então ele foi desativado. Seu app de calendário não vai mais receber novas tarefas e eventos por ele.',
    stoppedSignedOut:
      'Sair de todos os dispositivos também desativou seu link de calendário do Tuff. Seu app de calendário não vai mais receber novas tarefas e eventos por ele.',
    stoppedThen: 'Para vê-los no seu calendário de novo, gere um novo link em Configurações › Calendário e assine-o.',
    open: 'Abrir configurações do calendário',
  },
  digest: {
    subject: (n: number) => (one(n, 'pt') ? 'Um item está esperando por você no Tuff' : `${n} itens estão esperando por você no Tuff`),
    subjectBranded: (n: number) => (one(n, 'pt') ? 'Um item está esperando por você' : `${n} itens estão esperando por você`),
    hi: (name: string) => `Olá, ${name}, isto é o que você ainda não leu.`,
    more: (n: number, where: string) => `E mais ${n} em ${where}.`,
    stop: 'Parar de receber estes e-mails',
    colon: ':',
    daily: 'Um e-mail por dia com o que você ainda não leu.',
  },
  invite: {
    subject: 'Convite para participar de um espaço de trabalho no Tuff',
    subjectBranded: 'Convite para participar de um espaço de trabalho',
    someone: 'Alguém',
    theirs: 'o espaço de trabalho dele',
    invited: (sender: string, ws: string) => `${sender} convidou você para participar de “${ws}” no Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} convidou você para participar de “${ws}”.`,
    project: (names: string[]) =>
      names.length === 1
        ? `Você terá acesso ao projeto “${names[0]}”.`
        : `Você terá acesso a estes projetos: ${names.map((n) => `“${n}”`).join(', ')}.`,
    expires: (n: number) => `O convite expira em ${n} ${one(n, 'pt') ? 'dia' : 'dias'}.`,
    join: 'Aceitar o convite',
    sentWith: 'Enviado com o Tuff.',
  },
  feedback: {
    subject: 'Confirme seu pedido',
    asked: (page: string) => `Alguém usando este endereço enviou um pedido na página de feedback de ${page}.`,
    why: 'Abra o link para ver e confirmar o pedido, para que a equipe o receba. O link vale por dois dias.',
    button: 'Confirmar pedido',
    notYou: 'Se você não pediu isso, ignore este e-mail.',
  },
  feedbackArrived: {
    line: 'Novo pedido na página de feedback',
  },
}
