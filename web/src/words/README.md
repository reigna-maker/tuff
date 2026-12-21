# The product's words, in every language it speaks

One file a screen, in English. Every other language is a folder beside it
with a file of the same name and the same keys — `docs/specs/languages.md`:

```ts
// web/src/words/tasks.ts
export const TASKS = say('tasks', 'TASKS', {
  noAssignee: 'No assignee',
  dueIn: (n: number) => `Due in ${n} days`,
})

// web/src/words/fr/tasks.ts
import type * as en from '../tasks.js'
import type { Words } from '../../data/words.js'

export const TASKS: Words<typeof en.TASKS> = {
  noAssignee: 'Sans responsable',
  dueIn: (n: number) => `Échéance dans ${n} jours`,
}
```

The English is the product's own and is not changed here. The French is
read against it by us; the Portuguese by
a native speaker before it goes live; every
language after them the same way, `docs/specs/languages.md`. A key left
out or one the English does not have is a build that fails, and
`web/test/languages.test.ts` holds each language to the whole of the
English.

The public site's words (`web/src/cloud/words/`) keep English, French and
Portuguese the old way, `[en, fr, pt]` on one line through `sayOnSite`,
and every other language in a file of its own,
`web/src/cloud/words/<code>/<file>.ts`, laid over the English by `onSite`
(`cloud/words/theirs.ts`) and held to it by
They use this glossary and each
language's way of writing below; a project's lists keep their English
names there, as a new project does for anybody who reads neither French
nor Portuguese.

## The glossary

Taken from what Slack, Asana, Notion, Todoist, Trello, monday.com, Google,
Microsoft and Apple say in their French, Brazilian Portuguese and Spanish
interfaces, so that nothing here reads as a translation. One word for one
thing, everywhere. The Portuguese and Spanish columns were gathered from
those products' help and screens and from memory of them, and wait for a
native speaker's reading (`docs/specs/languages.md`, "Offered, written,
heard"); the rows marked "to be read by the reviewer" are the ones least
sure. A language after these adds its column here before its words.

| English | French | Portuguese (Brazil) | Spanish | Taken from (fr) | Taken from (pt) | Taken from (es) |
| --- | --- | --- | --- | --- | --- | --- |
| Sign in / Sign out | Se connecter / Se déconnecter | Entrar / Sair | Iniciar sesión / Cerrar sesión | Slack, Microsoft | Microsoft, Google | Slack, Google |
| Sign up / Create an account | S’inscrire / Créer un compte | Criar conta · Cadastre-se | Registrarse / Crear una cuenta | Asana, Trello | Asana, Trello | Asana, Trello |
| Password · Forgot your password? | Mot de passe · Mot de passe oublié ? | Senha · Esqueceu a senha? | Contraseña · ¿Has olvidado tu contraseña? | Slack | Google | Google |
| Two-factor authentication | Authentification à deux facteurs | Autenticação de dois fatores | Autenticación en dos pasos | Slack | Slack | Slack, Google |
| Verification code · code | Code de validation · code | Código de verificação · código | Código de verificación · código | Slack | Google, Slack | Google, Slack |
| Recovery codes | Codes de secours | Códigos de backup | Códigos de recuperación | Slack, Google, Notion | Google, Slack | Notion, GitHub |
| Passkey | Clé d’accès | Chave de acesso | Llave de acceso | Google, Apple | Google, Apple | Google, Apple |
| Account · Settings | Compte · Paramètres | Conta · Configurações | Cuenta · Configuración | Slack, Notion | Slack, Notion, Google | Slack, Notion, Google |
| Workspace | Espace de travail | Espaço de trabalho | Espacio de trabajo | Slack, Notion | Slack, Notion | Slack, Notion |
| Owner · Admin · Member · Guest · Client | Propriétaire · Administrateur · Membre · Invité · Client | Proprietário · Administrador · Membro · Convidado · Cliente | Propietario · Administrador · Miembro · Invitado · Cliente | Slack, Notion | Slack, Notion | Slack, Notion |
| People & Agents (the place) | Personnes et agents | Pessoas e agentes | Personas y agentes | Slack's People & user groups | — | — |
| People (a project's) | Personnes | Pessoas | Personas | — | — | — |
| Invite · Invitation | Inviter · Invitation | Convidar · Convite | Invitar · Invitación | Asana | Asana, Slack | Slack, Asana |
| Project · Projects | Projet · Projets | Projeto · Projetos | Proyecto · Proyectos | all | all | all |
| My Tasks | Mes tâches | Minhas tarefas | Mis tareas | Asana | Asana | Asana |
| Reports (the place) | Rapports | Relatórios | Informes | Jira, Microsoft | Jira, Microsoft | Jira, Microsoft |
| Task · Sub-task | Tâche · Sous-tâche | Tarefa · Subtarefa | Tarea · Subtarea | Asana, Todoist | Asana, Todoist | Asana |
| Assignee · Assign · Unassigned | Responsable · Attribuer · Non attribuée | Responsável · Atribuir · Sem responsável | Responsable · Asignar · Sin asignar | Asana, Todoist, Microsoft | Asana | Asana |
| Subscribe / Unsubscribe · Subscribed | Suivre / Ne plus suivre · Suivie | Seguir / Deixar de seguir · Seguindo | Seguir / Dejar de seguir · Siguiendo | Slack, Asana | Asana, Slack | Asana, Slack |
| Mention · @everyone | Mention · @tous | Menção · @todos | Mención · @todos | Slack | Slack | Slack |
| List · Board · Column · Card | Liste · Tableau · Colonne · Carte | Lista · Quadro · Coluna · Cartão | Lista · Tablero · Columna · Tarjeta | Trello | Trello | Trello |
| Label | Étiquette | Etiqueta | Etiqueta | Asana, Todoist | Trello, Todoist | Asana, Trello, Todoist |
| Priority | Priorité | Prioridade | Prioridad | Todoist | Todoist | Todoist, Asana |
| Due · Due date · Starts | Échéance · Date d’échéance · Début | Prazo · Data de entrega · Início | Vence · Fecha de vencimiento · Empieza | Microsoft, Asana | Trello, Asana | Trello, Microsoft To Do |
| Done · Finish · Reopen | Terminée · Terminer · Rouvrir | Concluída · Concluir · Reabrir | Completada · Completar · Reabrir | Microsoft, Notion | Asana, Microsoft To Do | Asana, Todoist |
| Overdue | En retard | Atrasada | Vencida | — | — | Trello, Microsoft To Do |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | Répéter · Ne se répète pas · Tous les jours · Tous les jours ouvrés · Tous les vendredis | Repetir · Não se repete · Todos os dias · Todos os dias úteis · Toda sexta-feira | Repetir · No se repite · Todos los días · Todos los días laborables · Todos los viernes | Google Calendar, Todoist | Google Agenda | Google Calendar |
| Sprint | Sprint | Sprint | Sprint | — | — | Jira, Linear |
| Archive / Unarchive · Restore | Archiver / Désarchiver · Restaurer | Arquivar / Desarquivar · Restaurar | Archivar / Desarchivar · Restaurar | Notion, Gmail | Gmail, Notion | Notion, Gmail |
| Bin · Delete forever | Corbeille · Supprimer définitivement | Lixeira · Excluir permanentemente | Papelera · Eliminar definitivamente | Google Drive, Notion | Google Drive | Google Drive, Notion |
| Notifications · Mark all as read | Notifications · Tout marquer comme lu | Notificações · Marcar tudo como lido | Notificaciones · Marcar todo como leído | Microsoft | Gmail, Microsoft | Gmail, Microsoft |
| Activity | Activité | Atividade | Actividad | Slack, Microsoft | Slack | Slack |
| Chat (the place, every room) | Discussions | Conversas | Conversaciones | — | Slack (its word for channels and DMs together) | Slack |
| Chat (a project's tab) | Discussion | Chat | Chat | — | Microsoft Teams, Google Chat | Microsoft Teams, Google Chat |
| Channel · Direct message | Canal (canaux) · Message direct | Canal (canais) · Mensagem direta | Canal · Mensaje directo | Slack | Slack | Slack |
| Thread · Reply · Replies | Fil de discussion · Répondre · Réponses | Tópico · Responder · Respostas | Hilo · Responder · Respuestas | Slack, Microsoft | to be read by the reviewer | Slack |
| Pin / Unpin | Épingler / Désépingler | Fixar / Desafixar | Fijar / Dejar de fijar | Slack | Slack, WhatsApp | Slack |
| Message · Send | Message · Envoyer | Mensagem · Enviar | Mensaje · Enviar | Slack | Slack | Slack |
| Reaction · Comment | Réaction · Commentaire | Reação · Comentário | Reacción · Comentario | Slack, Notion | Slack, Notion | Slack, Notion |
| Announcements · Announcement · Post (verb) | Annonces · Annonce · Publier | Comunicados · Comunicado · Publicar | Anuncios · Anuncio · Publicar | Microsoft | to be read by the reviewer | Microsoft Teams |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | Fichiers · Documents · Images · Importations · Liens | Arquivos · Documentos · Imagens · Uploads · Links | Archivos · Documentos · Imágenes · Subidas · Enlaces | Google Drive, Slack | Google Drive | Google Drive |
| Recent · My documents · Shared with me | Récents · Mes documents · Partagés avec moi | Recentes · Meus documentos · Compartilhados comigo | Recientes · Mis documentos · Compartidos conmigo | Google Drive | Google Drive | Google Drive |
| Type · All types · Filter (Files' filters) | Type · Tous les types · Filtrer | Tipo · Todos os tipos · Filtrar | Tipo · Todos los tipos · Filtrar | Google Drive | Google Drive | Google Drive |
| Move to… · Moved to Brand | Déplacer vers… · Déplacé vers Brand | Mover para… · Movido para Brand | Mover a… · Movido a Brand | Google Drive | Google Drive | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | Suppressions récentes · Il reste 30 jours | Apagados recentemente · Faltam 30 dias | Eliminados recientemente · Quedan 30 días | Apple (Files, Photos, Notes) | Apple (Arquivos, Fotos, Notas) | Apple |
| Document · Folder · File · Link | Document · Dossier · Fichier · Lien | Documento · Pasta · Arquivo · Link | Documento · Carpeta · Archivo · Enlace | — | — | Google Drive |
| Upload | Importer (a button) · Ajouter un fichier | Fazer upload (a button) · Enviar arquivo | Subir | Slack | Google Drive | Google Drive, Slack |
| Download | Télécharger | Baixar | Descargar | — | Google | Google |
| Search | Rechercher | Pesquisar | Buscar | Todoist, Notion | Notion, Google | Slack, Notion, Google |
| Keyboard shortcuts | Raccourcis clavier | Atalhos de teclado | Atajos de teclado | Todoist | Todoist, Google | Google, Todoist |
| Undo | Annuler (name the action where Cancel is beside it: *Annuler le déplacement*) | Desfazer (name the action where Cancel is beside it: *Desfazer a movimentação*) | Deshacer | Slack, Gmail | Gmail, Slack | Gmail, Slack |
| Copy link | Copier le lien | Copiar link | Copiar enlace | Google, Todoist | Google, Todoist | Google, Notion |
| Plan · Free plan · Upgrade | Forfait · Forfait gratuit · Passer à un forfait supérieur | Plano · Plano gratuito · Fazer upgrade | Plan · Plan gratuito · Mejorar el plan | Slack, Notion, monday.com | Slack, Notion | Slack, Notion |
| Billing · Seat | Facturation · Place | Faturamento · Licença | Facturación · Puesto | Notion | Notion, Microsoft | Slack, Notion |
| Token | Jeton | Token | Token | Asana | GitHub | GitHub |
| Agent · MCP server | Agent · Serveur MCP | Agente · Servidor MCP | Agente · Servidor MCP | Notion, monday.com | — | Notion |
| Offline | Hors ligne | Offline | Sin conexión | Notion, Apple | Notion | Google, Notion |
| Theme · Light · Dark · System | Thème · Clair · Sombre · Système | Tema · Claro · Escuro · Sistema | Tema · Claro · Oscuro · Sistema | Apple | Apple, Google | Apple, Google |
| Time · Log time | Temps · Saisir du temps | Tempo · Registrar tempo | Tiempo · Registrar tiempo | — | — | — |
| Time log | Journal de temps | Registro de tempo | Registro de tiempo | — | — | — |
| Today · Tomorrow · Yesterday | Aujourd’hui · Demain · Hier | Hoje · Amanhã · Ontem | Hoy · Mañana · Ayer | Todoist | Todoist | Todoist |
| Just now · 5m ago · 2h ago | À l’instant · Il y a 5 min · Il y a 2 h | Agora mesmo · Há 5 min · Há 2 h | Ahora mismo · Hace 5 min · Hace 2 h | CLDR | CLDR | CLDR |
| Load more · Show all | Afficher plus · Tout afficher | Carregar mais · Mostrar tudo | Cargar más · Mostrar todo | Slack, Notion | Slack, Notion | Slack, Notion |
| Cancel · Save · Close · Done · Continue · Back · Next | Annuler · Enregistrer · Fermer · Terminé · Continuer · Retour · Suivant | Cancelar · Salvar · Fechar · Concluído · Continuar · Voltar · Avançar | Cancelar · Guardar · Cerrar · Listo · Continuar · Atrás · Siguiente | Slack, Google, Microsoft | Google, Microsoft | Google, Microsoft |
| Delete · Remove · Edit · Duplicate | Supprimer · Retirer · Modifier · Dupliquer | Excluir · Remover · Editar · Duplicar | Eliminar · Quitar · Editar · Duplicar | — | Google, Microsoft | Google, Microsoft |
| Template · Save as template · Rename | Modèle · Enregistrer comme modèle · Renommer | Modelo · Salvar como modelo · Renomear | Plantilla · Guardar como plantilla · Cambiar nombre | Notion, Asana | Notion, Asana | Notion, Asana |
| Leave (a project, a channel) | Quitter (*Quitter le projet*) | Sair (*Sair do projeto*) | Salir (*Salir del proyecto*) | Slack, Asana | Slack, Asana | Slack, Asana |
| Try again | Réessayez. | Tente novamente. | Inténtalo de nuevo. | Google, Microsoft | Google, Microsoft | Google, Microsoft |
| Version · Release notes · Security update | Version · Notes de version · Mise à jour de sécurité | Versão · Notas da versão · Atualização de segurança | Versión · Notas de la versión · Actualización de seguridad | Apple, Microsoft | Apple, Microsoft | Apple, Microsoft |
| Backup · Dismiss (a notice) | Sauvegarde · Ignorer | Backup · Dispensar | Copia de seguridad · Descartar | Apple, Microsoft | Google, Android | Google, Android |

### Indonesian, Korean and Chinese

The same rows, in a table of their own so that four columns do not make
the first one unreadable. Taken from what Slack, Asana, Notion, Google
Workspace and Microsoft 365 say in each, with Lark/Feishu and DingTalk for
the mainland's Chinese and KakaoWork and Naver Works for Korean. Simplified
is the mainland's words (项目, 文件, 设置) and Traditional Taiwan's (專案,
檔案, 設定), not one converted into the other's characters. Like the
Portuguese and Spanish, these wait for a native speaker's reading.

| English | Indonesian | Korean | Chinese, simplified | Chinese, traditional | Taken from |
| --- | --- | --- | --- | --- | --- |
| Sign in / Sign out | Masuk / Keluar | 로그인 / 로그아웃 | 登录 / 退出登录 | 登入 / 登出 | Google, Slack, Notion |
| Sign up / Create an account | Daftar / Buat akun | 가입하기 / 계정 만들기 | 注册 / 创建账号 | 註冊 / 建立帳號 | Notion, Asana, Google |
| Password · Forgot your password? | Kata sandi · Lupa kata sandi? | 비밀번호 · 비밀번호를 잊으셨나요? | 密码 · 忘记密码？ | 密碼 · 忘記密碼？ | Google, Slack |
| Two-factor authentication | Autentikasi dua faktor | 2단계 인증 | 双重验证 | 雙重驗證 | Slack, Notion, Google (ko) |
| Verification code · code | Kode verifikasi · kode | 인증 코드 · 코드 | 验证码 | 驗證碼 | Google, Slack |
| Recovery codes | Kode pemulihan | 복구 코드 | 恢复码 | 復原碼 | Slack, GitHub, Google |
| Passkey | Kunci sandi | 패스키 | 通行密钥 | 通行密鑰 | Google (id), Apple |
| Account · Settings | Akun · Pengaturan | 계정 · 설정 | 账号 · 设置 | 帳號 · 設定 | Slack, Notion, Google |
| Workspace | Ruang kerja | 워크스페이스 | 工作区 | 工作區 | Slack, Notion |
| Owner · Admin · Member · Guest · Client | Pemilik · Admin · Anggota · Tamu · Klien | 소유자 · 관리자 · 멤버 · 게스트 · 클라이언트 | 所有者 · 管理员 · 成员 · 访客 · 客户 | 擁有者 · 管理員 · 成員 · 訪客 · 客戶 | Slack, Notion |
| People & Agents (the place) | Orang & agen | 사람 및 에이전트 | 成员与智能体 | 成員與代理程式 | Slack's People |
| People (a project's) | Orang | 사람 | 成员 | 成員 | Asana, Notion |
| Invite · Invitation | Undang · Undangan | 초대 · 초대장 | 邀请 · 邀请 | 邀請 · 邀請 | Slack, Asana |
| Project · Projects | Proyek | 프로젝트 | 项目 | 專案 | Asana, Microsoft |
| My Tasks | Tugas saya | 내 작업 | 我的任务 | 我的任務 | Asana |
| Reports (the place) | Laporan | 보고서 | 报表 | 報表 | Jira, Microsoft |
| Task · Sub-task | Tugas · Subtugas | 작업 · 하위 작업 | 任务 · 子任务 | 任務 · 子任務 | Asana, Microsoft Planner |
| Assignee · Assign · Unassigned | Penerima tugas · Tugaskan · Belum ditugaskan | 담당자 · 담당자 지정 · 담당자 없음 | 负责人 · 分配 · 未分配 | 負責人 · 指派 · 未指派 | Asana, Feishu, Microsoft |
| Subscribe / Unsubscribe · Subscribed | Ikuti / Berhenti mengikuti · Mengikuti | 팔로우 / 팔로우 취소 · 팔로우 중 | 关注 / 取消关注 · 已关注 | 追蹤 / 取消追蹤 · 追蹤中 | Slack, Asana |
| Mention · @everyone | Sebutan · @semua | 멘션 · @모두 | 提及 · @所有人 | 提及 · @所有人 | Slack |
| List · Board · Column · Card | Daftar · Papan · Kolom · Kartu | 목록 · 보드 · 열 · 카드 | 列表 · 看板 · 列 · 卡片 | 清單 · 看板 · 欄 · 卡片 | Trello, Asana |
| Label | Label | 라벨 | 标签 | 標籤 | Todoist, Asana |
| Priority | Prioritas | 우선순위 | 优先级 | 優先順序 | Todoist, Microsoft |
| Due · Due date · Starts | Tenggat · Tanggal tenggat · Mulai | 마감 · 마감일 · 시작 | 截止 · 截止日期 · 开始 | 截止 · 截止日期 · 開始 | Asana, Microsoft To Do |
| Done · Finish · Reopen | Selesai · Selesaikan · Buka lagi | 완료 · 완료하기 · 다시 열기 | 已完成 · 完成 · 重新打开 | 已完成 · 完成 · 重新開啟 | Asana, Microsoft To Do |
| Overdue | Terlambat | 기한 지남 | 已逾期 | 已逾期 | Google Tasks, Microsoft To Do |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | Ulangi · Tidak berulang · Setiap hari · Setiap hari kerja · Setiap Jumat | 반복 · 반복 안함 · 매일 · 매주 평일 · 매주 금요일 | 重复 · 不重复 · 每天 · 每个工作日 · 每周五 | 重複 · 不重複 · 每天 · 每個工作日 · 每週五 | Google Calendar |
| Sprint | Sprint | 스프린트 | 迭代 | 衝刺 | Jira (ko, zh-TW), Feishu Project, PingCode (zh-CN) |
| Archive / Unarchive · Restore | Arsipkan / Batalkan pengarsipan · Pulihkan | 보관 / 보관 취소 · 복원 | 归档 / 取消归档 · 恢复 | 封存 / 取消封存 · 還原 | Notion, Gmail, Microsoft |
| Bin · Delete forever | Sampah · Hapus permanen | 휴지통 · 영구 삭제 | 回收站 · 永久删除 | 垃圾桶 · 永久刪除 | Google Drive, Notion |
| Notifications · Mark all as read | Notifikasi · Tandai semua sudah dibaca | 알림 · 모두 읽음으로 표시 | 通知 · 全部标为已读 | 通知 · 全部標示為已讀 | Gmail, Microsoft |
| Activity | Aktivitas | 활동 | 动态 | 動態 | Slack (id, ko), Feishu, DingTalk |
| Chat (the place, every room) | Obrolan | 채팅 | 聊天 | 聊天 | Google Chat, Microsoft Teams, KakaoWork |
| Chat (a project's tab) | Obrolan | 채팅 | 聊天 | 聊天 | Google Chat, Microsoft Teams |
| Channel · Direct message | Saluran · Pesan langsung | 채널 · 다이렉트 메시지 | 频道 · 私信 | 頻道 · 私訊 | Slack |
| Thread · Reply · Replies | Utas · Balas · Balasan | 스레드 · 답글 · 답글 | 话题 · 回复 · 回复 | 討論串 · 回覆 · 回覆 | Slack, Feishu (话题) |
| Pin / Unpin | Sematkan / Lepas sematan | 고정 / 고정 해제 | 置顶 / 取消置顶 | 釘選 / 取消釘選 | Slack, Feishu, Microsoft (zh-TW) |
| Message · Send | Pesan · Kirim | 메시지 · 보내기 | 消息 · 发送 | 訊息 · 傳送 | Slack, Feishu |
| Reaction · Comment | Reaksi · Komentar | 반응 · 댓글 | 表情回应 · 评论 | 表情回應 · 留言 | Slack, Notion, Google Docs |
| Announcements · Announcement · Post (verb) | Pengumuman · Pengumuman · Posting | 공지 · 공지 · 게시 | 公告 · 公告 · 发布 | 公告 · 公告 · 發布 | Microsoft Teams, DingTalk, Naver Works |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | File · Dokumen · Gambar · Unggahan · Tautan | 파일 · 문서 · 이미지 · 업로드 · 링크 | 文件 · 文档 · 图片 · 上传 · 链接 | 檔案 · 文件 · 圖片 · 上傳 · 連結 | Google Drive |
| Recent · My documents · Shared with me | Terbaru · Dokumen saya · Dibagikan kepada saya | 최근 · 내 문서 · 나와 공유됨 | 最近 · 我的文档 · 与我共享 | 最近 · 我的文件 · 與我共用 | Google Drive |
| Type · All types · Filter (Files' filters) | Jenis · Semua jenis · Filter | 유형 · 모든 유형 · 필터 | 类型 · 所有类型 · 筛选 | 類型 · 所有類型 · 篩選 | Google Drive |
| Move to… · Moved to Brand | Pindahkan ke… · Dipindahkan ke Brand | 이동… · Brand(으)로 이동함 | 移动到… · 已移动到 Brand | 移至… · 已移至 Brand | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | Baru dihapus · Sisa 30 hari | 최근 삭제된 항목 · 30일 남음 | 最近删除 · 剩余 30 天 | 最近刪除 · 剩下 30 天 | Apple (Files, Photos, Notes) |
| Document · Folder · File · Link | Dokumen · Folder · File · Tautan | 문서 · 폴더 · 파일 · 링크 | 文档 · 文件夹 · 文件 · 链接 | 文件 · 資料夾 · 檔案 · 連結 | Google Drive |
| Upload | Unggah | 업로드 | 上传 | 上傳 | Google Drive, Slack |
| Download | Unduh | 다운로드 | 下载 | 下載 | Google |
| Search | Cari | 검색 | 搜索 | 搜尋 | Slack, Notion, Google |
| Keyboard shortcuts | Pintasan keyboard | 키보드 단축키 | 键盘快捷键 | 鍵盤快速鍵 | Google, Microsoft |
| Undo | Urungkan | 실행 취소 | 撤销 | 復原 | Gmail, Microsoft |
| Copy link | Salin tautan | 링크 복사 | 复制链接 | 複製連結 | Google, Notion |
| Plan · Free plan · Upgrade | Paket · Paket gratis · Upgrade | 요금제 · 무료 요금제 · 업그레이드 | 套餐 · 免费版 · 升级 | 方案 · 免費方案 · 升級 | Slack, Notion, Feishu |
| Billing · Seat | Penagihan · Kursi | 결제 · 시트 | 账单 · 席位 | 帳單 · 席次 | Notion, Slack, Figma (ko) |
| Token | Token | 토큰 | 令牌 | 權杖 | GitHub, Microsoft |
| Agent · MCP server | Agen · Server MCP | 에이전트 · MCP 서버 | 智能体 · MCP 服务器 | 代理程式 · MCP 伺服器 | Notion, Coze, Microsoft Copilot (zh-TW) |
| Offline | Offline | 오프라인 | 离线 | 離線 | Google, Notion |
| Theme · Light · Dark · System | Tema · Terang · Gelap · Sistem | 테마 · 라이트 · 다크 · 시스템 | 主题 · 浅色 · 深色 · 跟随系统 | 主題 · 淺色 · 深色 · 跟隨系統 | Apple, Google |
| Time · Log time | Waktu · Catat waktu | 시간 · 시간 기록 | 工时 · 记录工时 | 工時 · 記錄工時 | Feishu Project, Jira |
| Time log | Catatan waktu | 시간 기록 | 工时记录 | 工時紀錄 | Feishu Project, Jira |
| Today · Tomorrow · Yesterday | Hari ini · Besok · Kemarin | 오늘 · 내일 · 어제 | 今天 · 明天 · 昨天 | 今天 · 明天 · 昨天 | Todoist, Google |
| Just now · 5m ago · 2h ago | Baru saja · 5 mnt lalu · 2 jam lalu | 방금 · 5분 전 · 2시간 전 | 刚刚 · 5 分钟前 · 2 小时前 | 剛剛 · 5 分鐘前 · 2 小時前 | CLDR |
| Load more · Show all | Muat lainnya · Tampilkan semua | 더 보기 · 모두 보기 | 加载更多 · 显示全部 | 載入更多 · 顯示全部 | Slack, Notion |
| Cancel · Save · Close · Done · Continue · Back · Next | Batal · Simpan · Tutup · Selesai · Lanjutkan · Kembali · Berikutnya | 취소 · 저장 · 닫기 · 완료 · 계속 · 뒤로 · 다음 | 取消 · 保存 · 关闭 · 完成 · 继续 · 返回 · 下一步 | 取消 · 儲存 · 關閉 · 完成 · 繼續 · 返回 · 下一步 | Google, Microsoft |
| Delete · Remove · Edit · Duplicate | Hapus · Keluarkan (a person) / Hapus · Edit · Duplikat | 삭제 · 제거 · 편집 · 복제 | 删除 · 移除 · 编辑 · 创建副本 | 刪除 · 移除 · 編輯 · 建立副本 | Google, Microsoft |
| Template · Save as template · Rename | Template · Simpan sebagai template · Ganti nama | 템플릿 · 템플릿으로 저장 · 이름 바꾸기 | 模板 · 存为模板 · 重命名 | 範本 · 儲存為範本 · 重新命名 | Notion, Google |
| Leave (a project, a channel) | Keluar (*Keluar dari proyek*) | 나가기 (*프로젝트 나가기*) | 退出 (*退出项目*) | 離開 (*離開專案*) | Slack, Asana |
| Try again | Coba lagi. | 다시 시도해 주세요. | 请重试。 | 請再試一次。 | Google, Microsoft |
| Version · Release notes · Security update | Versi · Catatan rilis · Pembaruan keamanan | 버전 · 릴리스 노트 · 보안 업데이트 | 版本 · 更新说明 · 安全更新 | 版本 · 版本資訊 · 安全性更新 | Apple, Microsoft |
| Backup · Dismiss (a notice) | Cadangan · Tutup | 백업 · 닫기 | 备份 · 忽略 | 備份 · 關閉 | Google, Android |
| Calendar · Event | Kalender · Acara | 캘린더 · 일정 | 日历 · 日程 | 日曆 · 活動 | Google Calendar, Feishu, Naver Works |
| Timeline | Linimasa | 타임라인 | 时间线 | 時間軸 | Asana, Notion |
| Members (the screen) | Anggota | 멤버 | 成员 | 成員 | Slack, Notion |
| Feedback (a project's page) | Masukan | 피드백 | 反馈 | 意見回饋 | Google, Microsoft |

## How the French is written

- **Vous**, always.
- **Buttons are infinitives** — *Enregistrer*, *Ajouter une tâche*,
  *Marquer comme lu*. **Instructions are imperatives** — *Choisissez une
  conversation.*, *Saisissez le code.*
- **Sentence case**, as in English.
- **Empty states**: *Aucune tâche pour l’instant*, *Aucun message*.
- **Errors** say what happened and what to do, and end with a full stop:
  *Impossible d’enregistrer. Vérifiez votre connexion et réessayez.*
- **Agreement**: a task is feminine — *terminée*, *attribuée*, *suivie*;
  a project, a document, a message masculine.
- **Typography**: a narrow no-break space (U+202F, ` `) before `?`, `!`
  and `;`; a no-break space (U+00A0, ` `) before `:` and inside « »;
  the apostrophe `’`; the ellipsis `…`. Numbers and dates from `LOCALE`.
- **Counts**: `one(n)` from `data/words.ts` — French counts 0 and 1 as one.
- Product names and things people type are never translated: Tuff, Slack,
  Claude, ChatGPT, MCP, a task's title.

## How the Portuguese is written

- **Você**, always — never *tu*, never *o senhor*.
- **Buttons are infinitives** — *Salvar*, *Cancelar*, *Adicionar tarefa*,
  *Marcar como lido*. **Instructions are imperatives** — *Escolha uma
  conversa.*, *Digite o código.*
- **Sentence case**, as in English: *Nova tarefa*, not *Nova Tarefa*.
- **Empty states**: *Nenhuma tarefa ainda*, *Nenhuma mensagem*.
- **Errors** say what happened and what to do, and end with a full stop:
  *Não foi possível salvar. Verifique sua conexão e tente novamente.*
- **Agreement**: a task is feminine — *concluída*, *atribuída*, *atrasada*;
  a project, a document, a message masculine (*mensagem* is feminine:
  *mensagem enviada*).
- **Typography**: no space before `?`, `!`, `:` or `;`; quotes are
  “aspas curvas” (and ‘simples’ inside them), never « »; the ellipsis `…`.
  Numbers and dates from `LOCALE` (`pt-BR`: *5 de out.*, *1.234,5*).
- **Counts**: `one(n)` — Portuguese counts 0 and 1 as one, as French does.
- **No calques**: *há 5 min*, not *5 min atrás*; *Nenhuma tarefa ainda*,
  not *Não há tarefas ainda*; *Excluir*, not *Deletar*.
- Product names and things people type are never translated.

## How the Spanish is written

The template for every language after it — `docs/specs/languages.md`.

- **Tú**, always, as Slack, Notion and Asana say it in Spanish — never
  *usted*. Spain's Spanish (`es-ES`: *añadir*, *ordenador*), kept as
  neutral as it allows: no *vosotros* forms where a sentence can be
  turned to avoid them.
- **Buttons are infinitives** — *Guardar*, *Añadir tarea*, *Marcar como
  leído*. **Instructions are imperatives** — *Elige una conversación.*,
  *Escribe el código.*
- **Sentence case**, as in English: *Nueva tarea*, not *Nueva Tarea*.
- **Empty states**: *Aún no hay tareas*, *No hay mensajes*.
- **Errors** say what happened and what to do, and end with a full stop:
  *No se pudo guardar. Inténtalo de nuevo.*
- **Agreement**: a task, a folder, a label, a list are feminine —
  *completada*, *asignada*, *vencida*; a project, a document, an
  announcement, a message, a file, a channel masculine. A feed line on the
  thing itself agrees with it: *la creó*, *lo creó* (`SAID.feminine`).
- **Typography**: an opening `¿` and `¡`; no space before `?`, `!`, `:` or
  `;`; quotes “ ”; the ellipsis `…`. Numbers and dates from `LOCALE`
  (`es-ES`: *5 oct*, *1234*, *12 345*). One o'clock takes the singular:
  *a la 1:00*, *a las 9:00*.
- **Counts**: `one(n)` — Spanish counts only 1 as one.
- **No calques**: *hace 5 min*, not *5 min atrás*; *Eliminar* for delete
  and *Quitar* for remove, not *Borrar*; *Iniciar sesión*, never
  *loguearse*; no *customizar*, *setear*, *resetear*.
- Product names, code and things people type are never translated; *runner*,
  *token*, *webhook*, *prompt*, *pull request*, *issue* and *commit* stay
  as developers say them in Spanish.

## The glossary in Italian, Russian, Ukrainian and Turkish

The same rows, for four of the languages written after Spanish: a table
of their own rather than four more columns on the one above, which is
already as wide as a screen. Gathered the same way — Asana, Trello,
Todoist, Slack, Google, Microsoft and Apple in each language, from their
help and screens and from memory of them — and waiting for a native
speaker's reading like the Portuguese and the Spanish. Slack and Notion
have no Russian, Ukrainian or Turkish; there Google, Microsoft, Trello,
Asana and Telegram decided.

| English | Italian | Russian | Ukrainian | Turkish |
| --- | --- | --- | --- | --- |
| Sign in / Sign out | Accedi / Esci | Войти / Выйти | Увійти / Вийти | Giriş yap / Çıkış yap |
| Sign up / Create an account | Registrati / Crea un account | Зарегистрироваться / Создать аккаунт | Зареєструватися / Створити акаунт | Kaydol / Hesap oluştur |
| Password · Forgot your password? | Password · Password dimenticata? | Пароль · Забыли пароль? | Пароль · Забули пароль? | Şifre · Şifrenizi mi unuttunuz? |
| Two-factor authentication | Autenticazione a due fattori | Двухфакторная аутентификация | Двофакторна автентифікація | İki faktörlü kimlik doğrulama |
| Verification code · code | Codice di verifica · codice | Код подтверждения · код | Код підтвердження · код | Doğrulama kodu · kod |
| Recovery codes | Codici di recupero | Резервные коды | Резервні коди | Yedek kodlar |
| Passkey | Passkey | Ключ доступа | Ключ доступу | Geçiş anahtarı |
| Account · Settings | Account · Impostazioni | Аккаунт · Настройки | Акаунт · Налаштування | Hesap · Ayarlar |
| Workspace | Area di lavoro | Рабочее пространство | Робочий простір | Çalışma alanı |
| Owner · Admin · Member · Guest · Client | Proprietario · Amministratore · Membro · Ospite · Cliente | Владелец · Администратор · Участник · Гость · Клиент | Власник · Адміністратор · Учасник · Гість · Клієнт | Sahip · Yönetici · Üye · Misafir · Müşteri |
| People & Agents (the place) | Persone e agenti | Люди и агенты | Люди та агенти | Kişiler ve ajanlar |
| People (a project's) | Persone | Люди | Люди | Kişiler |
| Invite · Invitation | Invita · Invito | Пригласить · Приглашение | Запросити · Запрошення | Davet et · Davet |
| Project · Projects | Progetto · Progetti | Проект · Проекты | Проєкт · Проєкти | Proje · Projeler |
| My Tasks | Le mie attività | Мои задачи | Мої завдання | Görevlerim |
| Reports (the place) | Report | Отчёты | Звіти | Raporlar |
| Task · Sub-task | Attività · Sottoattività | Задача · Подзадача | Завдання · Підзавдання | Görev · Alt görev |
| Assignee · Assign · Unassigned | Assegnatario · Assegna · Non assegnata | Исполнитель · Назначить · Без исполнителя | Виконавець · Призначити · Без виконавця | Atanan kişi · Ata · Atanmamış |
| Subscribe / Unsubscribe · Subscribed | Segui / Non seguire più · Seguita | Подписаться / Отписаться · Вы подписаны | Підписатися / Відписатися · Ви підписані | Takip et / Takibi bırak · Takip ediliyor |
| Mention · @everyone | Menzione · @tutti | Упоминание · @все | Згадка · @усі | Bahsetme · @herkes |
| List · Board · Column · Card | Lista · Bacheca · Colonna · Scheda | Список · Доска · Колонка · Карточка | Список · Дошка · Колонка · Картка | Liste · Pano · Sütun · Kart |
| Label | Etichetta | Метка | Мітка | Etiket |
| Priority | Priorità | Приоритет | Пріоритет | Öncelik |
| Due · Due date · Starts | Scadenza · Data di scadenza · Inizio | Срок · Срок выполнения · Начало | Термін · Термін виконання · Початок | Son tarih · Son tarih · Başlangıç |
| Done · Finish · Reopen | Completata · Completa · Riapri | Выполнена · Выполнить · Открыть снова | Виконано · Виконати · Відкрити знову | Tamamlandı · Tamamla · Yeniden aç |
| Overdue | In ritardo | Просрочена | Прострочено | Gecikmiş |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | Ripeti · Non si ripete · Tutti i giorni · Tutti i giorni feriali · Ogni venerdì | Повторять · Не повторяется · Каждый день · По будням · Каждую пятницу | Повторювати · Не повторюється · Щодня · У робочі дні · Щоп’ятниці | Tekrarla · Tekrarlanmaz · Her gün · Hafta içi her gün · Her cuma |
| Sprint | Sprint | Спринт | Спринт | Sprint |
| Archive / Unarchive · Restore | Archivia / Annulla archiviazione · Ripristina | Архивировать / Вернуть из архива · Восстановить | Архівувати / Повернути з архіву · Відновити | Arşivle / Arşivden çıkar · Geri yükle |
| Bin · Delete forever | Cestino · Elimina definitivamente | Корзина · Удалить навсегда | Кошик · Видалити назавжди | Çöp kutusu · Kalıcı olarak sil |
| Notifications · Mark all as read | Notifiche · Segna tutto come letto | Уведомления · Отметить все как прочитанные | Сповіщення · Позначити все як прочитане | Bildirimler · Tümünü okundu olarak işaretle |
| Activity (a project's tab, the feed) | Cronologia | Активность | Активність | Akış |
| Event · Calendar | Evento · Calendario | Событие · Календарь | Подія · Календар | Etkinlik · Takvim |
| Chat (the place, every room) | Conversazioni | Чаты | Чати | Sohbetler |
| Chat (a project's tab) | Chat | Чат | Чат | Sohbet |
| Channel · Direct message | Canale · Messaggio diretto | Канал · Личное сообщение | Канал · Особисте повідомлення | Kanal · Doğrudan mesaj |
| Thread · Reply · Replies | Thread · Rispondi · Risposte | Ветка · Ответить · Ответы | Гілка · Відповісти · Відповіді | İleti dizisi · Yanıtla · Yanıtlar |
| Pin / Unpin | Fissa / Sblocca | Закрепить / Открепить | Закріпити / Відкріпити | Sabitle / Sabitlemeyi kaldır |
| Message · Send | Messaggio · Invia | Сообщение · Отправить | Повідомлення · Надіслати | Mesaj · Gönder |
| Reaction · Comment | Reazione · Commento | Реакция · Комментарий | Реакція · Коментар | Tepki · Yorum |
| Announcements · Announcement · Post (verb) | Annunci · Annuncio · Pubblica | Объявления · Объявление · Опубликовать | Оголошення · Оголошення · Опублікувати | Duyurular · Duyuru · Yayınla |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | File · Documenti · Immagini · Caricati · Link | Файлы · Документы · Изображения · Загруженные · Ссылки | Файли · Документи · Зображення · Завантажені · Посилання | Dosyalar · Belgeler · Görseller · Yüklenenler · Bağlantılar |
| Recent · My documents · Shared with me | Recenti · I miei documenti · Condivisi con me | Недавние · Мои документы · Доступные мне | Нещодавні · Мої документи · Доступні мені | Son kullanılanlar · Belgelerim · Benimle paylaşılanlar |
| Type · All types · Filter (Files' filters) | Tipo · Tutti i tipi · Filtra | Тип · Все типы · Фильтр | Тип · Усі типи · Фільтр | Tür · Tüm türler · Filtrele |
| Move to… · Moved to Brand | Sposta in… · Spostato in Brand | Переместить в… · Перемещено в «Brand» | Перемістити до… · Переміщено до «Brand» | Taşı… · Taşındı: Brand |
| Recently Deleted (a project's Files) · 30 days left | Eliminati di recente · Mancano 30 giorni | Недавно удалённые · Осталось 30 дней | Нещодавно видалені · Залишилося 30 днів | Son silinenler · 30 gün kaldı |
| Document · Folder · File · Link | Documento · Cartella · File · Link | Документ · Папка · Файл · Ссылка | Документ · Папка · Файл · Посилання | Belge · Klasör · Dosya · Bağlantı |
| Upload | Carica | Загрузить | Завантажити | Yükle |
| Download | Scarica | Скачать | Скачати | İndir |
| Search | Cerca | Поиск (a field) · Найти (a button) | Пошук · Знайти | Ara |
| Keyboard shortcuts | Scorciatoie da tastiera | Быстрые клавиши | Комбінації клавіш | Klavye kısayolları |
| Undo | Annulla (name the action where Cancel is beside it: *Annulla lo spostamento*) | Отменить (*Отменить перемещение* beside Cancel) | Скасувати (*Скасувати переміщення* beside Cancel) | Geri al |
| Copy link | Copia link | Копировать ссылку | Копіювати посилання | Bağlantıyı kopyala |
| Plan · Free plan · Upgrade | Piano · Piano gratuito · Passa a un piano superiore | Тариф · Бесплатный тариф · Повысить тариф | Тариф · Безкоштовний тариф · Покращити тариф | Plan · Ücretsiz plan · Planı yükselt |
| Billing · Seat | Fatturazione · Licenza | Оплата · Место | Оплата · Місце | Faturalandırma · Lisans |
| Token | Token | Токен | Токен | Token |
| Agent · MCP server | Agente · Server MCP | Агент · MCP-сервер | Агент · MCP-сервер | Ajan · MCP sunucusu |
| Offline | Offline | Нет подключения · офлайн | Немає з’єднання · офлайн | Çevrimdışı |
| Theme · Light · Dark · System | Tema · Chiaro · Scuro · Sistema | Тема · Светлая · Тёмная · Как в системе | Тема · Світла · Темна · Як у системі | Tema · Açık · Koyu · Sistem |
| Time · Log time | Tempo · Registra tempo | Время · Записать время | Час · Записати час | Süre · Süre kaydet |
| Time log | Registro tempo | Учёт времени | Облік часу | Süre kaydı |
| Today · Tomorrow · Yesterday | Oggi · Domani · Ieri | Сегодня · Завтра · Вчера | Сьогодні · Завтра · Учора | Bugün · Yarın · Dün |
| Just now · 5m ago · 2h ago | Adesso · 5 min fa · 2 h fa | Только что · 5 мин назад · 2 ч назад | Щойно · 5 хв тому · 2 год тому | Az önce · 5 dk önce · 2 sa önce |
| Load more · Show all | Carica altro · Mostra tutto | Загрузить ещё · Показать все | Завантажити ще · Показати всі | Daha fazla yükle · Tümünü göster |
| Cancel · Save · Close · Done · Continue · Back · Next | Annulla · Salva · Chiudi · Fine · Continua · Indietro · Avanti | Отмена · Сохранить · Закрыть · Готово · Продолжить · Назад · Далее | Скасувати · Зберегти · Закрити · Готово · Продовжити · Назад · Далі | İptal · Kaydet · Kapat · Bitti · Devam · Geri · İleri |
| Delete · Remove · Edit · Duplicate | Elimina · Rimuovi · Modifica · Duplica | Удалить · Убрать · Изменить · Дублировать | Видалити · Прибрати · Редагувати · Дублювати | Sil · Kaldır · Düzenle · Çoğalt |
| Template · Save as template · Rename | Modello · Salva come modello · Rinomina | Шаблон · Сохранить как шаблон · Переименовать | Шаблон · Зберегти як шаблон · Перейменувати | Şablon · Şablon olarak kaydet · Yeniden adlandır |
| Leave (a project, a channel) | Esci (*Esci dal progetto*) | Выйти (*Выйти из проекта*) | Вийти (*Вийти з проєкту*) | Ayrıl (*Projeden ayrıl*) |
| Try again | Riprova. | Попробуйте ещё раз. | Спробуйте ще раз. | Tekrar deneyin. |
| Version · Release notes · Security update | Versione · Note di rilascio · Aggiornamento di sicurezza | Версия · Что нового · Обновление безопасности | Версія · Що нового · Оновлення безпеки | Sürüm · Sürüm notları · Güvenlik güncellemesi |
| Backup · Dismiss (a notice) | Backup · Ignora | Резервная копия · Скрыть | Резервна копія · Приховати | Yedek · Kapat |

Three choices worth knowing. Italian has one word, *attività*, for a task
(Asana, Todoist, Microsoft Planner) and for activity, so the feed is
*Cronologia* and a task keeps *attività*. Turkish has one word,
*etkinlik*, for a calendar event (Google, Outlook) and for activity, so
the feed is *Akış*. And an agent is *ajan* in Turkish, as people say it
about AI, where Microsoft writes *aracı*.

## How the Italian is written

- **Tu**, as Slack, Asana and Trello say it in Italian — never *Lei*.
- **Buttons and instructions are imperatives of tu**, as Italian
  interfaces write both — *Salva*, *Aggiungi attività*, *Segna come
  letto*; *Scegli una conversazione.*, *Inserisci il codice.*
- **Sentence case**: *Nuova attività*, not *Nuova Attività*.
- **Empty states**: *Ancora nessuna attività*, *Nessun messaggio*.
- **Errors** say what happened and what to do, and end with a full stop:
  *Impossibile salvare. Riprova.*
- **Agreement**: a task (*attività*), a folder, a label, a list are
  feminine — *completata*, *assegnata*, *l’ha creata*; a project, a
  document, an announcement, a message, a file, a channel, an event
  masculine. `SAID.feminine`: a task.
- **Typography**: the apostrophe `’`; no space before `?`, `!` or `:`;
  quotes “ ”; the ellipsis `…`. Numbers and dates from `LOCALE`
  (`it-IT`: *5 ott*, *1234*, *12.345*).
- **Counts**: `one(n)` — Italian counts only 1 as one.
- English that Italian interfaces keep stays English: *account*,
  *password*, *link*, *file*, *chat*, *thread*, *token*, *webhook*,
  *backup*, *sprint*, *runner*, *prompt*, *pull request*, *issue*.

## How the Russian is written

- **вы**, lowercase, as Google, Microsoft and Asana write it in Russian.
  No bureaucratese: *Не удалось сохранить*, not *Произошла ошибка при
  сохранении*; *Добавить задачу*, not *Осуществить добавление задачи*.
- **Buttons are infinitives** — *Сохранить*, *Добавить задачу*,
  *Отметить как прочитанное*. **Instructions are imperatives of вы** —
  *Выберите чат.*, *Введите код.*
- **Sentence case**: *Новая задача*.
- **Empty states**: *Задач пока нет*, *Сообщений нет*.
- **Errors**: *Не удалось сохранить. Попробуйте ещё раз.*
- **Counts**: `plural(n, { one, few, many, other })` wherever a number
  counts something — *1 задача*, *2 задачи*, *5 задач* — never
  `n === 1`.
- **A thing's name in a slot** never has to inflect: *Задача: …*,
  *в проекте «…»*, *в канале «…»*.
- **Who did it.** The past tense agrees with the person, whose gender the
  product does not know, so a verb about somebody is written as Trello
  writes it in Russian: *создал(а)*, *добавил(а)*, *удалил(а)*. Where the
  feminine is not an ending on the masculine, another verb is chosen.
- **Gender of things**: a task (*задача*) and a folder (*папка*) are
  feminine; a project, a document, a file, a list masculine; an
  announcement (*объявление*) and an event (*событие*) neuter, which
  takes the masculine's pronoun (*его*). `SAID.feminine`: a task.
- **Typography**: quotes « »; the dash —; *ё* written; no space before
  `?`, `!` or `:`; the ellipsis `…`. Numbers and dates from `LOCALE`
  (`ru-RU`: *5 окт.*, *1234*, *12 345*).
- Product names, code and what people type stay as written; *токен*,
  *вебхук*, *промпт*, *раннер* as Russian developers say them; *pull
  request*, *issue* and *commit* in Latin letters.

## How the Ukrainian is written

- **Ukrainian, not Russian in Ukrainian letters**: *завдання*, not
  *задача*; *налаштування*, *сповіщення*, *надіслати*, *скасувати*,
  *пошук*, *зберегти*, *вилучити*; the 2019 spelling, *проєкт*.
- **ви**, lowercase. **Buttons are infinitives** — *Зберегти*, *Додати
  завдання*; **instructions imperatives** — *Виберіть чат.*, *Введіть
  код.*
- **Sentence case**: *Нове завдання*.
- **Empty states**: *Завдань поки немає*, *Повідомлень немає*.
- **Errors**: *Не вдалося зберегти. Спробуйте ще раз.*
- **Counts**: `plural(n, { one, few, many, other })` — *1 завдання*,
  *2 завдання*, *5 завдань* — never `n === 1`.
- **A thing's name in a slot** never has to inflect: *Завдання: …*,
  *у проєкті «…»*.
- **Who did it**: *створив(-ла)*, *додав(-ла)*, *видалив(-ла)*, as the
  Russian does.
- **Gender of things**: a task (*завдання*) and an announcement
  (*оголошення*) are neuter, which takes the masculine's pronoun
  (*його*); a document and a file masculine; a folder (*папка*) and an
  event (*подія*) feminine. `SAID.feminine`: nothing a feed line ends on.
- **Typography**: quotes « »; the apostrophe `’` (*п’ятниця*,
  *з’єднання*); the dash —; no space before `?`, `!` or `:`. Numbers and
  dates from `LOCALE` (`uk-UA`).

## How the Turkish is written

- **Siz**, as Google, Microsoft and Trello say it in Turkish: *Tekrar
  deneyin.*, *Bir sohbet seçin.*
- **Buttons are short imperatives**, as Turkish interfaces write them —
  *Kaydet*, *Görev ekle*, *Okundu olarak işaretle*.
- **Sentence case**: *Yeni görev*; *İ i* and *I ı* kept apart.
- **Empty states**: *Henüz görev yok*, *Mesaj yok*.
- **Errors**: *Kaydedilemedi. Tekrar deneyin.*
- **No suffix on somebody else's word.** A name, a title or a number put
  into a sentence takes no case ending (*{name}'e*, *{project}'de*): the
  sentence is turned so it stands alone — *Proje: …*, *Atanan kişi: …*
  — or the suffix goes on a fixed word after it (*… projesinde*,
  *… kanalına*).
- **Counts**: a noun after a number stays singular — *1 görev*,
  *5 görev* — so a counted word has one form.
- **The feed** puts the verb before the thing, as the English does; in
  Turkish that is an inverted sentence — *Ayşe oluşturdu* and then the
  task — which a log reads as it is. No gender anywhere
  (`SAID.feminine` false).
- **Typography**: quotes “ ”; the apostrophe `’`; no space before `?`,
  `!` or `:`. Numbers and dates from `LOCALE` (`tr-TR`: *5 Eki*,
  *1.234*).

## How the Indonesian is written

- **Anda**, as Google and Notion write it, with a capital A — never
  *kamu*, never *Saudara*. Sentences short; no *silakan* before every
  instruction.
- **Buttons are the plain verb** — *Simpan*, *Tambahkan tugas*, *Tandai
  sudah dibaca*. **Instructions are the same verb, with a full stop** —
  *Pilih percakapan.*, *Masukkan kode.*
- **Sentence case**: *Tugas baru*, not *Tugas Baru*.
- **Empty states**: *Belum ada tugas*, *Tidak ada pesan*.
- **Errors** say what happened and what to do: *Tidak dapat menyimpan.
  Coba lagi.*
- **No plural and no gender**: a number says how many — *5 tugas*, never
  *tugas-tugas*. `one()` is never true; `SAID.feminine` is false.
- **Loanwords as Indonesian software keeps them**: *file*, *folder*,
  *link* is *tautan*, *upload* is *unggah*, *offline*, *template*, *token*,
  *webhook*, *sprint*. Numbers and dates from `LOCALE` (`id-ID`: *5 Okt*,
  *1.234*, a 24-hour clock written *14.05*).
- Product names, code and things people type are never translated.

## How the Korean is written

- **해요체** in sentences — *저장했어요*, *다시 시도해 주세요*, *이 작업을
  삭제할까요?* — as Toss, Kakao and Notion's Korean speak; never
  *합니다* in one place and *해요* in the next.
- **Buttons are a noun or a verb's stem**, as Korean apps write them:
  *저장*, *취소*, *삭제*, *작업 추가*, *읽음으로 표시*, *더 보기*.
- **Empty states**: *아직 작업이 없어요*, *메시지가 없어요*.
- **Errors**: *저장하지 못했어요. 다시 시도해 주세요.*
- **Particles change with the word before them** (을/를, 이/가, 은/는,
  (으)로). In a line of our own, write the right one. Where a name is put in
  — a task's title, a person, a list — use `josa(word, '을')` from
  `./grammar.js`, which reads the last syllable, or turn the sentence so no
  particle follows it (*작업 이름: Fix the login*).
- **No plural and no gender**: a counter word where Korean needs one —
  *작업 5개*, *5명*, *3일* — and `one()` is never true.
- **A person's name** takes *님* with a space where the line addresses or
  names them politely (*Sam 님*); nowhere else.
- **Spacing** is Korean's own (띄어쓰기): *할 일*, *다시 열기*. Lines break
  between words (`word-break: keep-all`), so a long label wraps whole.
- Numbers and dates from `LOCALE` (`ko-KR`: *10월 5일*, *오후 2:05*).
- Product names, code and things people type are never translated.

## How the Chinese is written

Two written languages, not one converted: **simplified** as the mainland
writes it (`zh-CN`: 项目, 文件, 设置, 账号, 登录) and **traditional** as Taiwan
does (`zh-TW`: 專案, 檔案, 設定, 帳號, 登入). A word Taiwan uses differently is
Taiwan's word — 資料夾 not 文件夾, 連結 not 鏈接, 儲存 not 保存, 預設 not 默認,
訊息 not 消息.

- **你, not 您**: friendly and plain, as Feishu, Notion and Slack write
  Chinese; 您 only where a line would be cold without it, which is almost
  nowhere.
- **Buttons are verbs or short phrases**: 保存 / 儲存, 添加任务 / 新增任務,
  标为已读 / 標示為已讀.
- **Empty states**: 暂无任务 / 尚無任務, 还没有消息 / 還沒有訊息.
- **Errors**: 无法保存，请重试。/ 無法儲存，請再試一次。
- **Punctuation is full-width** — ，。？！：；（）「」 in traditional and “ ”
  in simplified — and nothing at the end of a button or a label. No space
  between Chinese characters; one space between Chinese and Latin text or
  a number, as the platforms write it: *5 个任务*, *在 Slack 中*.
- **No plural and no gender**: a measure word where Chinese wants one —
  *5 个任务* / *5 個任務*, *3 人*, *2 天* — and `one()` is never true.
- Numbers and dates from `LOCALE` (`zh-CN`: *10月5日*; `zh-TW`: *10月5日*,
  *下午2:05*).
- Product names, code and things people type are never translated.

## The glossary in Armenian

Eastern Armenian, as Armenia writes it, in a table of its own. Taken from
what Google Workspace, Microsoft 365, Telegram and Facebook say in
Armenian, from their screens and help and from memory of them; Slack,
Notion and Asana have no Armenian. Where an everyday borrowed word is what
people say — *ֆայլ*, *չատ*, *թոքեն*, *սպրինտ* — it is the word, not a
coined one. Like the others, it waits for a native speaker's reading.

| English | Armenian | Taken from |
| --- | --- | --- |
| Sign in / Sign out | Մուտք գործել / Դուրս գալ | Google, Facebook |
| Sign up / Create an account | Գրանցվել / Ստեղծել հաշիվ | Google, Facebook |
| Password · Forgot your password? | Գաղտնաբառ · Մոռացե՞լ եք գաղտնաբառը | Google |
| Two-factor authentication | Երկքայլ վավերացում | Google |
| Verification code · code | Հաստատման կոդ · կոդ | Google, Telegram |
| Recovery codes | Պահուստային կոդեր | Google |
| Passkey | Մուտքի բանալի | Google |
| Account · Settings | Հաշիվ · Կարգավորումներ | Google, Telegram |
| Workspace | Աշխատանքային տարածք | Google Workspace, Microsoft |
| Owner · Admin · Member · Guest · Client | Սեփականատեր · Ադմինիստրատոր · Անդամ · Հյուր · Հաճախորդ | Telegram, Google |
| People & Agents (the place) | Մարդիկ և գործակալներ | — |
| People (a project's) | Մարդիկ | — |
| Invite · Invitation | Հրավիրել · Հրավեր | Google, Telegram |
| Project · Projects | Նախագիծ · Նախագծեր | Microsoft |
| My Tasks | Իմ առաջադրանքները | Google Tasks |
| Reports (the place) | Հաշվետվություններ | — |
| Task · Sub-task | Առաջադրանք · Ենթաառաջադրանք | Google Tasks, Microsoft To Do |
| Assignee · Assign · Unassigned | Պատասխանատու · Նշանակել · Առանց պատասխանատուի | Google Docs (assign) |
| Subscribe / Unsubscribe · Subscribed | Հետևել / Չհետևել · Հետևում եք | Facebook |
| Mention · @everyone | Նշում · @բոլորը | Telegram, Facebook |
| List · Board · Column · Card | Ցուցակ · Տախտակ · Սյունակ · Քարտ | — |
| Label | Պիտակ | Gmail |
| Priority | Առաջնահերթություն | Microsoft |
| Due · Due date · Starts | Ժամկետ · Վերջնաժամկետ · Սկիզբ | Google Tasks |
| Done · Finish · Reopen | Կատարված · Նշել կատարված · Նորից բացել | Google Tasks |
| Overdue | Ժամկետանց | Google Tasks |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | Կրկնել · Չի կրկնվում · Ամեն օր · Աշխատանքային օրերին · Ամեն ուրբաթ | Google Calendar |
| Sprint | Սպրինտ | — |
| Archive / Unarchive · Restore | Արխիվացնել / Հանել արխիվից · Վերականգնել | Gmail, Google Drive |
| Bin · Delete forever | Աղբարկղ · Ընդմիշտ ջնջել | Google Drive |
| Notifications · Mark all as read | Ծանուցումներ · Նշել բոլորը որպես կարդացված | Gmail, Telegram |
| Activity (a project's tab, the feed) | Ակտիվություն | Facebook |
| Event · Calendar | Միջոցառում · Օրացույց | Google Calendar |
| Chat (the place, every room) | Չատեր | — |
| Chat (a project's tab) | Չատ | — |
| Channel · Direct message | Ալիք · Անձնական հաղորդագրություն | Telegram |
| Thread · Reply · Replies | Շղթա · Պատասխանել · Պատասխաններ | Gmail, Outlook |
| Pin / Unpin | Ամրացնել / Ապամրացնել | Telegram |
| Message · Send | Հաղորդագրություն · Ուղարկել | Telegram, Gmail |
| Reaction · Comment | Արձագանք · Մեկնաբանություն | Facebook, Google Docs |
| Announcements · Announcement · Post (verb) | Հայտարարություններ · Հայտարարություն · Հրապարակել | Facebook |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | Ֆայլեր · Փաստաթղթեր · Պատկերներ · Վերբեռնումներ · Հղումներ | Google Drive |
| Recent · My documents · Shared with me | Վերջինները · Իմ փաստաթղթերը · Ինձ հետ կիսված | Google Drive |
| Type · All types · Filter (Files' filters) | Տեսակ · Բոլոր տեսակները · Զտել | Google Drive |
| Move to… · Moved to Brand | Տեղափոխել… · Տեղափոխվեց «Brand» | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | Վերջերս ջնջված · Մնաց 30 օր | Apple |
| Document · Folder · File · Link | Փաստաթուղթ · Թղթապանակ · Ֆայլ · Հղում | Google Drive |
| Upload | Վերբեռնել | Google Drive |
| Download | Ներբեռնել | Google |
| Search | Որոնել (a button) · Որոնում (a field) | Google, Telegram |
| Keyboard shortcuts | Ստեղնային դյուրանցումներ | Google |
| Undo | Հետարկել | Gmail, Google Docs |
| Copy link | Պատճենել հղումը | Google |
| Plan · Free plan · Upgrade | Պլան · Անվճար պլան · Բարելավել պլանը | Google One |
| Billing · Seat | Վճարումներ · Տեղ | Google Workspace |
| Token | Թոքեն | — |
| Agent · MCP server | Գործակալ · MCP սերվեր | Microsoft Copilot |
| Offline | Անցանց | Google |
| Theme · Light · Dark · System | Թեմա · Բաց · Մուգ · Ինչպես համակարգում | Google, Telegram |
| Time · Log time | Ժամանակ · Գրանցել ժամանակ | — |
| Time log | Ժամանակի հաշվառում | — |
| Today · Tomorrow · Yesterday | Այսօր · Վաղը · Երեկ | Google Calendar |
| Just now · 5m ago · 2h ago | Հենց նոր · 5 ր առաջ · 2 ժ առաջ | CLDR |
| Load more · Show all | Բեռնել ավելին · Ցույց տալ բոլորը | Google |
| Cancel · Save · Close · Done · Continue · Back · Next | Չեղարկել · Պահել · Փակել · Պատրաստ է · Շարունակել · Հետ · Հաջորդը | Google, Microsoft |
| Delete · Remove · Edit · Duplicate | Ջնջել · Հեռացնել · Խմբագրել · Կրկնօրինակել | Google, Microsoft |
| Template · Save as template · Rename | Ձևանմուշ · Պահել որպես ձևանմուշ · Վերանվանել | Google Docs |
| Leave (a project, a channel) | Լքել (*Լքել նախագիծը*) | Telegram |
| Try again | Նորից փորձեք։ | Google |
| Version · Release notes · Security update | Տարբերակ · Ինչ է նոր · Անվտանգության թարմացում | Google, Microsoft |
| Backup · Dismiss (a notice) | Պահուստային պատճեն · Փակել | Google |
| Timeline | Ժամանակագիծ | — |
| Members (the screen) | Անդամներ | Telegram, Google |
| Feedback (a project's page) | Հետադարձ կապ | Google |

Three choices worth knowing. A task is *առաջադրանք*, as Google Tasks
says it, not *խնդիր*, which is also a problem. The feed is
*Ակտիվություն*, the word Armenian apps and people use, where
*գործունեություն* reads as a company's report. And a chat is *չատ*, as
people say it, where Telegram's *զրույց* is a conversation of any kind.

## How the Armenian is written

- **Դուք**, capitalised where it addresses the reader, as Google writes
  it — never *դու*. Plain and short: *Չհաջողվեց պահել*, not *Պահպանման
  ընթացքում տեղի ունեցավ սխալ*.
- **Buttons are infinitives** — *Պահել*, *Ավելացնել առաջադրանք*, *Նշել
  որպես կարդացված*. **Instructions are imperatives of Դուք** — *Ընտրեք
  չատը։*, *Մուտքագրեք կոդը։*
- **Sentence case**: *Նոր առաջադրանք*.
- **Empty states**: *Առաջադրանքներ դեռ չկան*, *Հաղորդագրություններ չկան*.
- **Errors**: *Չհաջողվեց պահել։ Նորից փորձեք։*
- **Punctuation is Armenian's own.** A sentence ends on `։` (U+0589), not
  a Latin colon, which reads as one. A question is `՞` (U+055E) over the
  stressed vowel of the word asked about — *Ջնջե՞լ առաջադրանքը*,
  *Մոռացե՞լ եք* — never a `?` at the end. Where English puts a colon
  between a label and its value, Armenian puts `՝` (U+055D) on the label:
  *Պատասխանատու՝ Sam*. Quotes « »; the ellipsis `…`. Nothing at the end
  of a button or a label.
- **Counts**: a noun after a number stays singular — *1 առաջադրանք*,
  *5 առաջադրանք* — so a counted word has one form. `one()` reads nought
  and one as one (CLDR), and is used only where a line drops the number.
- **No gender** (`SAID.feminine` false), and a verb does not agree with
  the person: one *ստեղծեց* for anybody.
- **Somebody else's word takes no ending.** An Armenian noun takes its
  article and its case as an ending (*նախագիծը*, *նախագծում*), and a
  name, a title or a number put into a line cannot be given the right
  one. The sentence is turned so it stands alone — *Նախագիծ՝ …*, *«…»
  նախագծում* — or the ending goes on a fixed word after it. A person's
  name stands bare before the verb, as a log reads (*Sam ստեղծեց*). A
  product's name in Latin letters takes its ending after a hyphen, as
  Armenian writes it: *Slack-ում*, *Tuff-ի*.
- Numbers and dates from `LOCALE` (`hy-AM`: *հոկտեմբերի 5*, *5 հոկ*,
  *12 345*, *14:05*) — and from CLDR's own words in Chrome, Edge and the
  desktop app, which carry no Armenian (`SPELLED` in `hy/grammar.ts`).
- **A long label keeps its word.** A task's facts give a label 72 pixels
  beside its mark and a second line under it, and an Armenian word is
  often longer than both: the label carries a soft hyphen (`\u00ad`) at
  the syllable it may break on — *Առաջնա\u00adհերթություն*,
  *Կարգա\u00adվիճակ*, *Նշանակ\u00adված*, *Պիտակ\u00adներ*,
  *Ժամանակա\u00adցույց* — rather than being cut to a shorter word. It is
  invisible wherever the word fits.
- Product names, code and things people type are never translated;
  *MCP*, *webhook*, *prompt*, *pull request*, *issue* and *commit* stay in
  Latin letters, as Armenian developers write them.

## The glossary in Polish

Polish, in a table of its own. Taken from what Slack, Asana, Trello,
Todoist, Google Workspace, Microsoft 365 and Apple say in Polish, from
their screens and help and from memory of them; Notion has no Polish.
Where tools disagree, the column says which one decided. Like the others,
it waits for a native speaker's reading.

| English | Polish | Taken from |
| --- | --- | --- |
| Sign in / Sign out | Zaloguj się / Wyloguj się | Google, Slack, Microsoft |
| Sign up / Create an account | Zarejestruj się / Utwórz konto | Google, Asana |
| Password · Forgot your password? | Hasło · Nie pamiętasz hasła? | Google |
| Two-factor authentication | Uwierzytelnianie dwuskładnikowe | Slack, Microsoft |
| Verification code · code | Kod weryfikacyjny · kod | Google, Slack |
| Recovery codes | Kody zapasowe | Google, Slack |
| Passkey | Klucz dostępu | Google, Apple |
| Account · Settings | Konto · Ustawienia | Slack, Google |
| Workspace | Przestrzeń robocza | Slack (Asana's *obszar roboczy* reads as a region) |
| Owner · Admin · Member · Guest · Client | Właściciel · Administrator · Członek · Gość · Klient | Slack, Google |
| People & Agents (the place) | Osoby i agenci | Slack's *Osoby* |
| People (a project's) | Osoby | Slack, Asana |
| Invite · Invitation | Zaproś · Zaproszenie | Slack, Asana |
| Project · Projects | Projekt · Projekty | Asana, Microsoft |
| My Tasks | Moje zadania | Asana |
| Reports (the place) | Raporty | Jira, Microsoft |
| Task · Sub-task | Zadanie · Podzadanie | Asana, Todoist |
| Assignee · Assign · Unassigned | Przypisane do (a label) · osoba przypisana (in a sentence) · Przypisz · Nieprzypisane | Asana, Microsoft Planner |
| Subscribe / Unsubscribe · Subscribed | Obserwuj / Przestań obserwować · Obserwujesz | Asana, Slack |
| Mention · @everyone | Wzmianka · @wszyscy | Slack |
| List · Board · Column · Card | Lista · Tablica · Kolumna · Karta | Trello |
| Label | Etykieta | Trello, Todoist, Gmail |
| Priority | Priorytet | Todoist, Asana |
| Due · Due date · Starts | Termin · Termin wykonania · Początek | Asana, Trello |
| Done · Finish · Reopen | Ukończone · Ukończ · Otwórz ponownie | Asana, Microsoft To Do |
| Overdue | Zaległe | Todoist, Microsoft To Do |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | Powtarzaj · Nie powtarza się · Codziennie · W dni robocze · W każdy piątek | Google Calendar |
| Sprint | Sprint | Jira |
| Archive / Unarchive · Restore | Archiwizuj / Przywróć z archiwum · Przywróć | Gmail, Google Drive |
| Bin · Delete forever | Kosz · Usuń na zawsze | Google Drive |
| Notifications · Mark all as read | Powiadomienia · Oznacz wszystkie jako przeczytane | Gmail, Microsoft |
| Activity (a project's tab, the feed) | Aktywność | Slack, Microsoft |
| Event · Calendar | Wydarzenie · Kalendarz | Google Calendar |
| Chat (the place, every room) | Czaty | Microsoft Teams |
| Chat (a project's tab) | Czat | Microsoft Teams, Google Chat |
| Channel · Direct message | Kanał · Wiadomość bezpośrednia | Slack |
| Thread · Reply · Replies | Wątek · Odpowiedz · Odpowiedzi | Slack, Gmail |
| Pin / Unpin | Przypnij / Odepnij | Slack |
| Message · Send | Wiadomość · Wyślij | Slack |
| Reaction · Comment | Reakcja · Komentarz | Slack, Google Docs |
| Announcements · Announcement · Post (verb) | Ogłoszenia · Ogłoszenie · Opublikuj | Microsoft Teams |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | Pliki · Dokumenty · Obrazy · Przesłane · Linki | Google Drive |
| Recent · My documents · Shared with me | Ostatnie · Moje dokumenty · Udostępnione dla mnie | Google Drive |
| Type · All types · Filter (Files' filters) | Typ · Wszystkie typy · Filtruj | Google Drive |
| Move to… · Moved to Brand | Przenieś do… · Przeniesiono do „Brand” | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | Ostatnio usunięte · Zostało 30 dni | Apple |
| Document · Folder · File · Link | Dokument · Folder · Plik · Link | Google Drive |
| Upload | Prześlij | Google Drive |
| Download | Pobierz | Google |
| Search | Szukaj | Google, Slack |
| Keyboard shortcuts | Skróty klawiszowe | Google, Todoist |
| Undo | Cofnij | Gmail, Slack |
| Copy link | Kopiuj link | Google, Slack |
| Plan · Free plan · Upgrade | Plan · Plan bezpłatny · Przejdź na wyższy plan | Slack, Google One |
| Billing · Seat | Rozliczenia · Licencja | Slack, Microsoft |
| Token | Token | GitHub |
| Agent · MCP server | Agent · Serwer MCP | Microsoft Copilot |
| Offline | Offline (a state) · Brak połączenia (a notice) | Google |
| Theme · Light · Dark · System | Motyw · Jasny · Ciemny · Systemowy | Google, Microsoft |
| Time · Log time | Czas · Zarejestruj czas | Jira |
| Time log | Rejestr czasu | Jira |
| Today · Tomorrow · Yesterday | Dzisiaj · Jutro · Wczoraj | Google Calendar, Todoist |
| Just now · 5m ago · 2h ago | Przed chwilą · 5 min temu · 2 godz. temu | CLDR |
| Load more · Show all | Wczytaj więcej · Pokaż wszystko | Google, Slack |
| Cancel · Save · Close · Done · Continue · Back · Next | Anuluj · Zapisz · Zamknij · Gotowe · Kontynuuj · Wstecz · Dalej | Google, Microsoft |
| Delete · Remove · Edit · Duplicate | Usuń · Usuń (*Usuń z projektu*) · Edytuj · Duplikuj | Google, Microsoft |
| Template · Save as template · Rename | Szablon · Zapisz jako szablon · Zmień nazwę | Google Docs, Asana |
| Leave (a project, a channel) | Opuść (*Opuść projekt*) | Slack |
| Try again | Spróbuj ponownie. | Google, Microsoft |
| Version · Release notes · Security update | Wersja · Informacje o wersji · Aktualizacja zabezpieczeń | Microsoft, Apple |
| Backup · Dismiss (a notice) | Kopia zapasowa · Zamknij | Google, Microsoft |
| Timeline | Oś czasu | Microsoft Project, Asana |
| Members (the screen) | Członkowie | Slack, Google |
| Feedback (a project's page) | Opinie | Google |

Three choices worth knowing. The workspace is *przestrzeń robocza*, as
Slack says it, not Asana's *obszar roboczy*. An assignee is a label
*Przypisane do*, as Planner writes it beside a name, and *osoba
przypisana* in a sentence; a task with nobody on it is *nieprzypisane*.
And overdue is *zaległe*, as Todoist and To Do mark it, where *po
terminie* is kept for a sentence (*3 dni po terminie*).

## How the Polish is written

- **ty**, lowercase, as Google, Slack and Microsoft speak Polish now —
  never *Pan/Pani*, never *Państwo*. Plain and short: *Nie udało się
  zapisać*, not *Wystąpił błąd podczas zapisywania*.
- **Buttons are imperatives of ty**, as Polish interfaces write them —
  *Zapisz*, *Dodaj zadanie*, *Oznacz jako przeczytane*. **Instructions are
  the same imperative, with a full stop** — *Wybierz czat.*, *Wpisz kod.*
- **Sentence case**: *Nowe zadanie*.
- **Empty states**: *Nie ma jeszcze zadań*, *Brak wiadomości*.
- **Errors**: *Nie udało się zapisać. Spróbuj ponownie.*
- **Counts**: `plural(n, { one, few, many, other })` wherever a number
  counts something — *1 zadanie*, *2 zadania*, *5 zadań*, *1,5 godziny*
  for the fractions (`other`) — never `n === 1`. Twelve to fourteen are
  `many` (*12 zadań*), twenty-two to twenty-four `few` (*22 zadania*):
  CLDR decides, not the last digit.
- **A thing's name in a slot** never has to inflect: *Zadanie: …*,
  *w projekcie „…”*, *na kanale „…”*. A noun in front of a name takes its
  case (*w projekcie*), the name stays as it was typed.
- **Who did it.** The past tense agrees with the person, whose gender the
  product does not know, so a verb about somebody carries both, as Polish
  interfaces write it: *utworzył(a)*, *dodał(a)*, *zmienił(a)*. Where the
  feminine is not an ending on the masculine, the masculine is followed
  by the feminine's ending: *usunął(-ęła)*, *przeniósł(-osła)*.
- **Gender of things**: a project, a document, a file, a folder and a
  channel are masculine (*go*); a task (*zadanie*), an announcement
  (*ogłoszenie*) and an event (*wydarzenie*) neuter (*je*); a list
  feminine. `ALONE`'s pairs are the masculine's pronoun then the neuter's
  (*usunął(-ęła) go*, *usunął(-ęła) je*), and `SAID.feminine` is true for
  the neuter things — the second of the pair is whatever is not
  masculine.
- **Typography**: quotes „ ” (U+201E, U+201D); the dash —; no space
  before `?`, `!` or `:`; the ellipsis `…`. Numbers and dates from
  `LOCALE` (`pl-PL`: *5 paź*, *5 października*, *1234*, *12 345*, a
  24-hour clock). Chromium carries Polish, so no CLDR table is kept.
- Product names, code and what people type stay as written; *token*,
  *webhook*, *prompt*, *runner*, *pull request*, *issue* and *commit* as
  Polish developers write them.

## The glossary in Hindi

Hindi as India's product screens write it, in Devanagari, in a table of its
own. Taken from what Google (Gmail, Drive, Docs, Calendar, Tasks, Android),
Microsoft 365, WhatsApp and Instagram say in Hindi, from their screens and
help and from memory of them; Slack, Notion and Asana have no Hindi. Like
Google's Hindi, an English word that Indian offices say every day —
*टास्क*, *प्रोजेक्ट*, *फ़ाइल*, *लिंक*, *सेव करें* — is the word, written in
Devanagari, not a Sanskrit coinage nobody speaks; a plain Hindi word stays
where people use it — *सूची*, *टिप्पणी*, *घोषणा*, *प्राथमिकता*. Like the
others, it waits for a native speaker's reading.

| English | Hindi | Taken from |
| --- | --- | --- |
| Sign in / Sign out | साइन इन करें / साइन आउट करें | Google |
| Sign up / Create an account | साइन अप करें / खाता बनाएं | Google |
| Password · Forgot your password? | पासवर्ड · पासवर्ड भूल गए? | Google |
| Two-factor authentication | दो-चरणीय सत्यापन | WhatsApp, Microsoft |
| Verification code · code | सत्यापन कोड · कोड | WhatsApp, Google |
| Recovery codes | बैकअप कोड | Google |
| Passkey | पासकी | Google |
| Account · Settings | खाता · सेटिंग | Google |
| Workspace | वर्कस्पेस | Google Workspace |
| Owner · Admin · Member · Guest · Client | मालिक · एडमिन · सदस्य · मेहमान · क्लाइंट | Google, WhatsApp |
| People & Agents (the place) | लोग और एजेंट | — |
| People (a project's) | लोग | — |
| Invite · Invitation | न्योता भेजें · न्योता | Google |
| Project · Projects | प्रोजेक्ट | Microsoft, Google |
| My Tasks | मेरे टास्क | Google Tasks |
| Reports (the place) | रिपोर्ट | Microsoft |
| Task · Sub-task | टास्क · सबटास्क | Google Tasks |
| Assignee · Assign · Unassigned | ज़िम्मेदार · असाइन करें · असाइन नहीं | Google Docs (assign) |
| Subscribe / Unsubscribe · Subscribed | फ़ॉलो करें / अनफ़ॉलो करें · फ़ॉलो कर रहे हैं | Instagram |
| Mention · @everyone | मेंशन · @सभी | WhatsApp |
| List · Board · Column · Card | सूची · बोर्ड · कॉलम · कार्ड | Google Tasks, Microsoft |
| Label | लेबल | Gmail |
| Priority | प्राथमिकता | Microsoft |
| Due · Due date · Starts | नियत · नियत तारीख · शुरुआत | Google Tasks, Microsoft To Do |
| Done · Finish · Reopen | पूरा हुआ · पूरा करें · फिर से खोलें | Google Tasks |
| Overdue | अतिदेय | Microsoft To Do |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | दोहराएं · दोहराया नहीं जाता · हर दिन · हर कामकाजी दिन · हर शुक्रवार | Google Calendar |
| Sprint | स्प्रिंट | Jira |
| Archive / Unarchive · Restore | संग्रहित करें / संग्रह से निकालें · वापस लाएं | Gmail, Google Drive |
| Bin · Delete forever | ट्रैश · हमेशा के लिए मिटाएं | Google Drive |
| Notifications · Mark all as read | सूचनाएं · सभी को पढ़ा हुआ मार्क करें | Gmail, Android |
| Activity (a project's tab, the feed) | गतिविधि | Google, Microsoft |
| Event · Calendar | इवेंट · कैलेंडर | Google Calendar |
| Chat (the place, every room) | चैट | Google Chat, WhatsApp |
| Chat (a project's tab) | चैट | Google Chat |
| Channel · Direct message | चैनल · डायरेक्ट मैसेज | WhatsApp, Instagram |
| Thread · Reply · Replies | थ्रेड · जवाब दें · जवाब | Google Chat, Gmail |
| Pin / Unpin | पिन करें / अनपिन करें | WhatsApp |
| Message · Send | मैसेज · भेजें | WhatsApp, Google Messages |
| Reaction · Comment | प्रतिक्रिया · टिप्पणी | Google Docs, WhatsApp |
| Announcements · Announcement · Post (verb) | घोषणाएं · घोषणा · पोस्ट करें | Google Classroom |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | फ़ाइलें · दस्तावेज़ · इमेज · अपलोड · लिंक | Google Drive |
| Recent · My documents · Shared with me | हाल ही के · मेरे दस्तावेज़ · मेरे साथ शेयर किए गए | Google Drive |
| Type · All types · Filter (Files' filters) | टाइप · सभी टाइप · फ़िल्टर करें | Google Drive |
| Move to… · Moved to Brand | इसमें ले जाएं… · Brand में ले जाया गया | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | हाल ही में मिटाए गए · 30 दिन बाकी | Apple, Google Photos |
| Document · Folder · File · Link | दस्तावेज़ · फ़ोल्डर · फ़ाइल · लिंक | Google Drive |
| Upload | अपलोड करें | Google Drive |
| Download | डाउनलोड करें | Google |
| Search | खोजें | Google |
| Keyboard shortcuts | कीबोर्ड शॉर्टकट | Google |
| Undo | पहले जैसा करें | Gmail, Google Docs |
| Copy link | लिंक कॉपी करें | Google |
| Plan · Free plan · Upgrade | प्लान · मुफ़्त प्लान · अपग्रेड करें | Google One |
| Billing · Seat | बिलिंग · सीट | Google Workspace |
| Token | टोकन | — |
| Agent · MCP server | एजेंट · MCP सर्वर | Microsoft Copilot |
| Offline | ऑफ़लाइन | Google |
| Theme · Light · Dark · System | थीम · लाइट · डार्क · सिस्टम के हिसाब से | Google, Android |
| Time · Log time | समय · समय दर्ज करें | — |
| Time log | समय का लॉग | — |
| Today · Tomorrow · Yesterday | आज · कल · कल | Google Calendar, CLDR |
| Just now · 5m ago · 2h ago | अभी-अभी · 5 मिनट पहले · 2 घंटे पहले | CLDR |
| Load more · Show all | और लोड करें · सभी दिखाएं | Google |
| Cancel · Save · Close · Done · Continue · Back · Next | रद्द करें · सेव करें · बंद करें · हो गया · जारी रखें · वापस जाएं · आगे बढ़ें | Google |
| Delete · Remove · Edit · Duplicate | मिटाएं · हटाएं · बदलाव करें · डुप्लीकेट बनाएं | Google |
| Template · Save as template · Rename | टेंप्लेट · टेंप्लेट के तौर पर सेव करें · नाम बदलें | Google Docs |
| Leave (a project, a channel) | छोड़ें (*प्रोजेक्ट छोड़ें*) | WhatsApp |
| Try again | फिर से कोशिश करें। | Google |
| Version · Release notes · Security update | वर्शन · नया क्या है · सुरक्षा अपडेट | Google, Android |
| Backup · Dismiss (a notice) | बैकअप · खारिज करें | Google, Android |
| Timeline | टाइमलाइन | — |
| Members (the screen) | सदस्य | WhatsApp, Google |
| Feedback (a project's page) | सुझाव | Google |

Three choices worth knowing. A task is *टास्क*, as Google Tasks and every
Indian office say it, not *कार्य*, which is also work of any kind. Delete
is *मिटाएं* and Remove *हटाएं*, as Google keeps them apart: what is
deleted is gone, what is removed is only taken off. And *कल* is both
tomorrow and yesterday in Hindi, as `Intl` writes it too; the line around
it says which, and where it cannot, the date is written.

## How the Hindi is written

- **आप**, always — never *तुम* or *तू*. Plain and short, as Google's
  Hindi is: *सेव नहीं हो सका*, not *सहेजने की प्रक्रिया में त्रुटि उत्पन्न
  हुई*. Everyday words over Sanskrit ones: *मिटाएं*, not *विलोपित करें*;
  *बदलें*, not *संशोधित करें*.
- **Buttons and instructions are the polite imperative** in *-एं* —
  *सेव करें*, *टास्क जोड़ें*, *पढ़ा हुआ मार्क करें*, *कोड डालें।* — the same
  form for both, as Google writes them; *-ें* is spelled without a
  chandrabindu (*करें*, *जोड़ें*), and plurals in *-एं* (*सूचनाएं*,
  *घोषणाएं*), as Google spells them.
- **Sentence case** does not exist in Devanagari; a name in Latin letters
  inside a line keeps its own case.
- **Empty states**: *अभी कोई टास्क नहीं है*, *कोई मैसेज नहीं*.
- **Errors**: *सेव नहीं हो सका। फिर से कोशिश करें।*
- **Punctuation.** A sentence ends on the purna viram `।` (U+0964), as
  Google's Hindi does, never a Latin full stop; `?` and `!` are Latin.
  Quotes “ ”, the ellipsis `…`, a colon between a label and its value
  (*ज़िम्मेदार: Sam*). Nothing at the end of a button or a label.
- **Nukta** where the sound has it, as Google spells: *फ़ाइल*, *फ़िल्टर*,
  *ज़िम्मेदार*, *ज़्यादा*; *खाली* without one, as Google writes it.
- **Counts**: `one(n)` (CLDR: nought and one) for a word that changes —
  *1 टास्क*, *5 टास्क* is the same, but *1 घंटा*, *5 घंटे*; *1 फ़ाइल*,
  *5 फ़ाइलें*. Never `n === 1`.
- **Gender is the thing's, not the person's.** In a past line with *ने*
  the verb agrees with the thing done, not with who did it — *Sam ने टास्क
  बनाया*, *Sam ने घोषणा पोस्ट की* — so the feed's lines are all written
  with *ने* and a verb that takes it, and never say whether the person is a
  man or a woman. Where a line speaks of a person on their own (*X जुड़
  गए*, *X ने छोड़ा*), the polite plural *गए* stands for anybody, as Hindi
  apps write it. Masculine: टास्क, प्रोजेक्ट, दस्तावेज़, इवेंट, मैसेज,
  लिंक, कॉलम, लेबल, चैनल, वर्कस्पेस. Feminine: घोषणा, फ़ाइल, सूची,
  टिप्पणी, इमेज, तारीख, प्राथमिकता, सेटिंग.
- **The feed's order is fixed** — who, these words, the thing's name, the
  detail — and Hindi puts the verb last. So a line is a short past
  sentence with *ने* that ends on its verb, and where the thing's name
  follows it, a colon before it: *Sam ने टिप्पणी की: Fix the login*; the
  detail after it with an arrow, *→ Done*, as Korean does.
- **Somebody else's word takes a postposition, not an ending.** Hindi
  marks case with a separate word after the noun (*Brand में*, *Sam को*,
  *Tuff का*), so a name, a title or a number put into a line stands
  untouched before it. *का/के/की* agree with what follows, not with the
  name: *Sam का टास्क*, *Sam की फ़ाइल*.
- Numbers and dates from `LOCALE` (`hi-IN`: *5 अक्टू॰*, *19 दिसंबर*,
  *12,34,567*, *2:03 pm*). Digits stay Latin, as `Intl` writes them in
  `hi-IN` and as Indian screens use them, and the thousands are grouped
  the Indian way, in lakhs and crores. Chromium carries Hindi, so no
  `Spelled` table is needed.
- Product names, code and things people type are never translated;
  *MCP*, *webhook*, *prompt*, *pull request*, *issue*, *commit*, *GitHub*
  and *Tuff* stay in Latin letters, as Indian developers write them. Mail
  carries no other Latin word (`server/test/sent-languages.test.ts`).

## The glossary in Japanese

Japan's Japanese, in a table of its own. Taken from what Slack, Asana,
Notion, Google Workspace and Microsoft 365 say in Japanese, from their
screens and help and from memory of them, with Trello for the board and
Apple for what the system names. Where Japanese software keeps the
English word in katakana — *タスク*, *プロジェクト*, *ワークスペース* — it
is the word, not a coined one in kanji. Like the others, it waits for a
native speaker's reading.

| English | Japanese | Taken from |
| --- | --- | --- |
| Sign in / Sign out | ログイン / ログアウト | Slack, Notion, Google |
| Sign up / Create an account | 新規登録 / アカウントを作成 | Notion, Google |
| Password · Forgot your password? | パスワード · パスワードをお忘れですか？ | Google, Slack |
| Two-factor authentication | 2要素認証 | Slack, Notion |
| Verification code · code | 確認コード · コード | Google, Slack |
| Recovery codes | バックアップコード | Slack, Google |
| Passkey | パスキー | Google, Apple |
| Account · Settings | アカウント · 設定 | Slack, Notion, Google |
| Workspace | ワークスペース | Slack, Notion |
| Owner · Admin · Member · Guest · Client | オーナー · 管理者 · メンバー · ゲスト · クライアント | Slack, Notion |
| People & Agents (the place) | メンバーとエージェント | Slack's メンバー |
| People (a project's) | メンバー | Asana, Slack |
| Invite · Invitation | 招待する · 招待 | Slack, Asana |
| Project · Projects | プロジェクト | Asana, Notion |
| My Tasks | マイタスク | Asana |
| Reports (the place) | レポート | Asana, Jira |
| Task · Sub-task | タスク · サブタスク | Asana, Todoist |
| Assignee · Assign · Unassigned | 担当者 · 割り当てる · 未割り当て | Asana |
| Subscribe / Unsubscribe · Subscribed | フォロー / フォロー解除 · フォロー中 | Slack, Asana |
| Mention · @everyone | メンション · @全員 | Slack |
| List · Board · Column · Card | リスト · ボード · 列 · カード | Trello |
| Label | ラベル | Todoist, Gmail |
| Priority | 優先度 | Todoist, Asana |
| Due · Due date · Starts | 期限 · 期日 · 開始 | Asana, Microsoft To Do |
| Done · Finish · Reopen | 完了 · 完了にする · 未完了に戻す | Asana, Microsoft To Do |
| Overdue | 期限切れ | Asana, Todoist |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | 繰り返し · 繰り返さない · 毎日 · 平日（月〜金） · 毎週金曜日 | Google Calendar |
| Sprint | スプリント | Jira |
| Archive / Unarchive · Restore | アーカイブ / アーカイブを解除 · 復元 | Notion, Gmail |
| Bin · Delete forever | ゴミ箱 · 完全に削除 | Google Drive |
| Notifications · Mark all as read | 通知 · すべて既読にする | Gmail, Slack |
| Activity (a project's tab, the feed) | アクティビティ | Slack, Microsoft |
| Event · Calendar | 予定 · カレンダー | Google Calendar |
| Chat (the place, every room) | チャット | Google Chat, Microsoft Teams |
| Chat (a project's tab) | チャット | Microsoft Teams |
| Channel · Direct message | チャンネル · ダイレクトメッセージ | Slack |
| Thread · Reply · Replies | スレッド · 返信 · 返信 | Slack |
| Pin / Unpin | ピン留め / ピン留めを外す | Slack |
| Message · Send | メッセージ · 送信 | Slack |
| Reaction · Comment | リアクション · コメント | Slack, Notion |
| Announcements · Announcement · Post (verb) | お知らせ · お知らせ · 投稿 | Microsoft Teams |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | ファイル · ドキュメント · 画像 · アップロード · リンク | Google Drive |
| Recent · My documents · Shared with me | 最近 · マイドキュメント · 共有アイテム | Google Drive |
| Type · All types · Filter (Files' filters) | 種類 · すべての種類 · 絞り込み | Google Drive |
| Move to… · Moved to Brand | 移動… · 「Brand」に移動しました | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | 最近削除した項目 · 残り30日 | Apple |
| Document · Folder · File · Link | ドキュメント · フォルダ · ファイル · リンク | Google Drive |
| Upload | アップロード | Google Drive, Slack |
| Download | ダウンロード | Google |
| Search | 検索 | Slack, Notion, Google |
| Keyboard shortcuts | キーボードショートカット | Google, Slack |
| Undo | 元に戻す | Gmail, Slack |
| Copy link | リンクをコピー | Google, Notion |
| Plan · Free plan · Upgrade | プラン · フリープラン · アップグレード | Slack, Notion |
| Billing · Seat | 請求 · シート | Slack, Notion |
| Token | トークン | GitHub |
| Agent · MCP server | エージェント · MCPサーバー | Notion, Microsoft |
| Offline | オフライン | Notion, Google |
| Theme · Light · Dark · System | テーマ · ライト · ダーク · システム設定に合わせる | Google, Slack |
| Time · Log time | 時間 · 時間を記録 | — |
| Time log | 作業時間 | — |
| Today · Tomorrow · Yesterday | 今日 · 明日 · 昨日 | Todoist, Google |
| Just now · 5m ago · 2h ago | たった今 · 5 分前 · 2 時間前 | CLDR |
| Load more · Show all | さらに読み込む · すべて表示 | Slack, Notion |
| Cancel · Save · Close · Done · Continue · Back · Next | キャンセル · 保存 · 閉じる · 完了 · 続行 · 戻る · 次へ | Google, Microsoft |
| Delete · Remove · Edit · Duplicate | 削除 · 外す · 編集 · 複製 | Google, Microsoft |
| Template · Save as template · Rename | テンプレート · テンプレートとして保存 · 名前を変更 | Notion, Asana |
| Leave (a project, a channel) | 退出 (*プロジェクトから退出*) | Slack |
| Try again | もう一度お試しください。 | Google, Microsoft |
| Version · Release notes · Security update | バージョン · リリースノート · セキュリティアップデート | Apple, Microsoft |
| Backup · Dismiss (a notice) | バックアップ · 閉じる | Google, Apple |
| Timeline | タイムライン | Asana, Notion |
| Members (the screen) | メンバー | Slack, Notion |
| Feedback (a project's page) | フィードバック | Google, Microsoft |

Three choices worth knowing. An event is *予定*, as Google Calendar
says it, where *イベント* reads as a party or a conference. An
announcement is *お知らせ*, Teams' word, which is a notice rather than a
press release. And a task reopened goes back to *未完了*, as Asana says
it, rather than a coined *再オープン*.

## How the Japanese is written

- **です・ます** in every sentence that speaks to the reader —
  *保存しました*, *もう一度お試しください*, *このタスクを削除しますか？* — as
  Slack, Notion and Google write Japanese. Polite and short: no
  *させていただきます*, no *〜でございます*.
- **Buttons and labels are a noun or a short verb phrase**, as Japanese
  apps write them: *保存*, *キャンセル*, *削除*, *タスクを追加*, *既読にする*,
  *さらに表示*. No full stop at the end of a button or a label.
- **Empty states**: *タスクはまだありません*, *メッセージはありません*.
- **Errors** say what happened and what to do: *保存できませんでした。もう
  一度お試しください。*
- **Punctuation is full width**: 、。？！（）「」 and 『』 inside 「」;
  the long dash ー inside a word. A title, a file's or a project's name put
  into a sentence is in 「」: *「Brand」に移動しました*. A colon between a
  label and its value is full width: *担当者：Sam*.
- **No spaces** between Japanese and a number or a Latin word, as
  Microsoft and Notion write it: *5件のタスク*, *Slackで*, *3日前* — except
  the spaces `Intl` writes itself (*5 分前*), which are left as they come.
- **No plural and no gender**: a counter where Japanese needs one —
  *タスク5件*, *5人*, *3日*, *2個* — and `one()` is never true;
  `SAID.feminine` is false.
- **Particles do not change with the word before them**, so a name goes
  into a line as it is: *Samがタスクを作成しました*. A person is *さん* only
  where a letter or a line addresses them (*Samさん、*); a feed line names
  them bare.
- **Word order is Japanese's**: the thing before the verb, the verb last —
  *「Fix the login」を完了にしました*. A sentence built from parts is a
  function in the language's file for that reason (`REPEAT.said`,
  `SCHEDULE.said`).
- **Katakana for the words Japanese software keeps in English**, with the
  long vowel as Microsoft has written it since 2008: *サーバー*,
  *ユーザー*, *メンバー*. *フォルダ* keeps Google Drive's spelling, the one
  people meet among their own files. *Webhook*, *MCP*,
  *API*, *prompt*, *pull request*, *issue* and *commit* stay in Latin
  letters, as Japanese developers write them.
- Numbers and dates from `LOCALE` (`ja-JP`: *10月5日*, *12/5*, *14:05*,
  *12,345*); Japan writes a 24-hour clock.
- **On screen**: the system's Japanese face (Hiragino Sans on a Mac, Yu
  Gothic UI or Meiryo on Windows, Noto Sans CJK JP on Linux) by
  `<html lang="ja">`, which is also what makes a browser draw a Han
  character the Japanese way; no letter-spacing; lines break between any
  two characters, as Japanese does, under `line-break: strict` — never
  before a small kana, *ー* or a closing bracket (`theme.css`).
- Product names, code and things people type are never translated.
