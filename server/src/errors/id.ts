import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Edit ${m[1]}: ` : '')

/* A number as Indonesia writes it: thousands grouped with dots. */
const number = (written: string) => written.replace(/,/g, '.')

/**
 * The Indonesian for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the Spanish, in the same order.
 */
export const ERRORS_ID: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Keluarkan proyek ini dari arsip sebelum membagikan papannya.',
    'Turn on Tasks before sharing the board.': 'Aktifkan Tugas sebelum membagikan papan.',
    'Use a password of 8 to 200 characters.': 'Gunakan kata sandi 8 sampai 200 karakter.',
    'Share the board to the web first.': 'Bagikan papan ke web terlebih dahulu.',
    'This board isn’t shared.': 'Papan ini tidak dibagikan.',
    'Enter the password to see this board.': 'Masukkan kata sandi untuk melihat papan ini.',
    'Too many tries. Try again later.': 'Terlalu banyak percobaan. Coba lagi nanti.',
    'Wrong password.': 'Kata sandi salah.',
    /* A whole workspace moved. */
    'An export is already being made.': 'Ekspor sedang dibuat.',
    'Choose the .zip Tuff made.': 'Pilih file .zip yang dibuat Tuff.',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'File tersebut tidak dapat dibaca. Pilih file .zip yang dibuat Tuff.',
    'Only the owner can export the workspace.': 'Hanya pemilik yang dapat mengekspor ruang kerja.',
    'Part of the archive is missing.': 'Sebagian arsip hilang.',
    'That archive is too large to import here.': 'Arsip tersebut terlalu besar untuk diimpor di sini.',
    'That isn’t a Tuff archive.': 'Itu bukan arsip Tuff.',
    'The file is still being read. Try again in a moment.': 'File masih dibaca. Coba lagi sebentar lagi.',
    'There’s nothing in that archive to import.': 'Tidak ada yang bisa diimpor dari arsip tersebut.',
    'These people were already invited.': 'Orang-orang ini sudah diundang.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'Arsip ini berasal dari versi Tuff yang lebih baru. Perbarui server ini, lalu coba lagi.',
    'You can export three times a day. Try again tomorrow.': 'Anda dapat mengekspor tiga kali sehari. Coba lagi besok.',
    /* Mark all as read. */
    'One to five hundred room ids': 'Berikan 1 sampai 500 ID percakapan.',
    'A schedule’s time is set by a person, in Tuff.': 'Waktu jadwal ditetapkan oleh orang, di Tuff.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Kata sandi tidak digunakan di sini. Masuk dengan kode yang dikirim ke email Anda.',
    'Open Tuff at usetuff.com to change this.': 'Buka Tuff di usetuff.com untuk mengubah ini.',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Halaman ini tidak ada.',
    'This page is paused. Try again later.': 'Halaman ini dijeda. Coba lagi nanti.',
    'Send your request from the page.': 'Kirim permintaan Anda dari halaman tersebut.',
    'This page has had a lot of requests today. Try again tomorrow.':
      'Halaman ini sudah menerima banyak permintaan hari ini. Coba lagi besok.',
    'Couldn’t check that you’re a person. Try again.': 'Tidak dapat memastikan bahwa Anda manusia. Coba lagi.',
    'Enter your email address.': 'Masukkan alamat email Anda.',
    'Too many requests. Try again later.': 'Terlalu banyak permintaan. Coba lagi nanti.',
    'Add a title for your request.': 'Tambahkan judul untuk permintaan Anda.',
    'Enter your email address to send this.': 'Masukkan alamat email Anda untuk mengirimnya.',
    'This link has expired or was already used.': 'Tautan ini sudah kedaluwarsa atau sudah dipakai.',
    'Couldn’t send your request. Try again.': 'Tidak dapat mengirim permintaan Anda. Coba lagi.',
    'That address is taken.': 'Alamat itu sudah dipakai.',
    'A page’s name and intro can’t contain web or email addresses.': 'Nama dan pengantar halaman tidak boleh berisi alamat web atau email.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'Alamat sebelumnya dari halaman ini masih mengarah ke sini selama 30 hari. Setelah itu Anda dapat mengubahnya lagi.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Gunakan 3 sampai 40 huruf kecil, angka, dan tanda hubung.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Masukkan kode dari aplikasi autentikator Anda.',
    'That didn’t send. Write to hello@usetuff.com.': 'Tidak terkirim. Kirim email ke hello@usetuff.com.',
    'Connected tools can’t import.': 'Alat yang terhubung tidak dapat mengimpor.',
    'That doesn’t look like a Linear API key.': 'Itu tidak tampak seperti kunci API Linear.',
    'Linear didn’t accept that key.': 'Linear tidak menerima kunci itu.',
    'Linear asked us to wait. Try again in a minute.': 'Linear meminta kami menunggu. Coba lagi dalam satu menit.',
    'Couldn’t reach Linear. Try again.': 'Tidak dapat terhubung ke Linear. Coba lagi.',
    /* An agent's run. */
    'This run is not running.': 'Run ini tidak sedang berjalan.',
    'This run has finished.': 'Run ini sudah selesai.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.': 'Hanya run yang mengerjakan tugas lewat runner yang dapat dijeda.',
    'This run is not paused.': 'Run ini tidak sedang dijeda.',
    'This agent can’t work on this task now.': 'Agen ini tidak dapat mengerjakan tugas ini sekarang.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'Terlalu banyak pekerjaan yang menunggu agen ini. Coba lagi nanti; agen tetap dijeda.',
    'The agent is paused on this task. Press Continue to let it go on.':
      'Agen dijeda pada tugas ini. Tekan Lanjutkan agar agen melanjutkan.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'Runner agen ini sudah menunggu pekerjaan. Coba lagi sebentar lagi.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Sebutkan task_id atau conversation_id.',
    'This agent is reached by a runner: stop its run instead.': 'Agen ini dijangkau lewat runner: hentikan run-nya saja.',
    'Enter your Jira site, like acme.atlassian.net.': 'Masukkan situs Jira Anda, seperti acme.atlassian.net.',
    'Enter the email and API token you use for Jira.': 'Masukkan email dan token API yang Anda gunakan untuk Jira.',
    'Jira didn’t accept that email and token.': 'Jira tidak menerima email dan token itu.',
    'Jira couldn’t find that.': 'Jira tidak dapat menemukannya.',
    'Jira asked us to wait. Try again in a minute.': 'Jira meminta kami menunggu. Coba lagi dalam satu menit.',
    'Couldn’t reach Jira. Try again.': 'Tidak dapat terhubung ke Jira. Coba lagi.',
    'That doesn’t look like an Asana token.': 'Itu tidak tampak seperti token Asana.',
    'Asana didn’t accept that token.': 'Asana tidak menerima token itu.',
    'Asana couldn’t find that.': 'Asana tidak dapat menemukannya.',
    'Asana asked us to wait. Try again in a minute.': 'Asana meminta kami menunggu. Coba lagi dalam satu menit.',
    'Couldn’t reach Asana. Try again.': 'Tidak dapat terhubung ke Asana. Coba lagi.',
    'That doesn’t look like a Plane API key.': 'Itu tidak tampak seperti kunci API Plane.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Masukkan ruang kerja Plane Anda, seperti pada app.plane.so/ruang-kerja-anda.',
    'Plane didn’t accept that key.': 'Plane tidak menerima kunci itu.',
    'Plane couldn’t find that workspace.': 'Plane tidak dapat menemukan ruang kerja itu.',
    'Plane asked us to wait. Try again in a minute.': 'Plane meminta kami menunggu. Coba lagi dalam satu menit.',
    'Couldn’t reach Plane. Try again.': 'Tidak dapat terhubung ke Plane. Coba lagi.',
    'That doesn’t look like a ClickUp API token.': 'Itu tidak tampak seperti token API ClickUp.',
    'ClickUp didn’t accept that token.': 'ClickUp tidak menerima token itu.',
    'ClickUp couldn’t find those lists.': 'ClickUp tidak dapat menemukan daftar itu.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp meminta kami menunggu. Coba lagi dalam satu menit.',
    'Couldn’t reach ClickUp. Try again.': 'Tidak dapat terhubung ke ClickUp. Coba lagi.',
    'Choose between one and fifty lists.': 'Pilih antara 1 dan 50 daftar.',
    'Choose at least one project.': 'Pilih setidaknya satu proyek.',
    'Choose at least one team.': 'Pilih setidaknya satu tim.',
    'An import is already running.': 'Impor sudah sedang berjalan.',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Pilih orang yang ada di ruang kerja ini.',
    'That isn’t the file this import started with.': 'Itu bukan file yang digunakan saat impor ini dimulai.',
    'Imports from a file are started from the web app.': 'Impor dari file dimulai dari aplikasi web.',
    'You don’t have permission to create projects.': 'Anda tidak memiliki izin untuk membuat proyek.',
    'Only the workspace owner can import.': 'Hanya pemilik ruang kerja yang dapat mengimpor.',
    'Choose a time for the reminder.': 'Pilih waktu untuk pengingat.',
    'That isn’t a valid time.': 'Waktu itu tidak valid.',
    'That time has passed.': 'Waktu itu sudah lewat.',
    'Only a muted room can come back on by itself.': 'Hanya percakapan yang dibisukan yang dapat aktif kembali dengan sendirinya.',
    'You have too many reminders set. Remove some first.': 'Anda memiliki terlalu banyak pengingat. Hapus beberapa terlebih dahulu.',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Pilih waktu untuk mengirimnya.',
    'You have too many scheduled messages. Send or delete some first.':
      'Anda memiliki terlalu banyak pesan terjadwal. Kirim atau hapus beberapa terlebih dahulu.',
    'You can’t send messages in that room.': 'Anda tidak dapat mengirim pesan di percakapan itu.',
    'The message it replies to was deleted.': 'Pesan yang dibalasnya sudah dihapus.',
    'This project is still being imported. Try again when it’s done.': 'Proyek ini masih diimpor. Coba lagi setelah selesai.',
    'Some rows could not be read.': 'Beberapa baris tidak dapat dibaca.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.':
      'Terlalu banyak untuk diimpor sekaligus. Impor lebih sedikit setiap kali.',
    'This text is too complex to read. Simplify it and try again.': 'Teks ini terlalu rumit untuk dibaca. Sederhanakan lalu coba lagi.',
    'Too much is being read right now. Try again in a moment.': 'Terlalu banyak yang sedang dibaca saat ini. Coba lagi sebentar lagi.',
    'Too many requests. Try again tomorrow.': 'Terlalu banyak permintaan. Coba lagi besok.',
    'Too many attempts. Try again in a few minutes.': 'Terlalu banyak percobaan. Coba lagi dalam beberapa menit.',
    'Too many attempts. Try again in a minute.': 'Terlalu banyak percobaan. Coba lagi dalam satu menit.',
    'Too many requests. Try again in a minute.': 'Terlalu banyak permintaan. Coba lagi dalam satu menit.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Terlalu banyak tautan yang sedang dibaca. Coba lagi sebentar lagi.',
    'Couldn’t create that workspace. Try again.': 'Tidak dapat membuat ruang kerja itu. Coba lagi.',
    'Enter the code from your authenticator app.': 'Masukkan kode dari aplikasi autentikator Anda.',
    'That code didn’t match. Try again.': 'Kode itu tidak cocok. Coba lagi.',
    'Confirm your email first. Check your inbox for the link.':
      'Konfirmasi email Anda terlebih dahulu. Cari tautannya di kotak masuk Anda.',
    'They haven’t confirmed their email yet.': 'Orang ini belum mengonfirmasi emailnya.',
    'That email address already has an account.': 'Alamat email itu sudah memiliki akun.',
    'This link has already been used or has expired.': 'Tautan ini sudah dipakai atau kedaluwarsa.',
    'This invitation is no longer valid.': 'Undangan ini sudah tidak berlaku.',
    'This link is no longer valid.': 'Tautan ini sudah tidak berlaku.',
    'This invitation is for a different email address.': 'Undangan ini untuk alamat email lain.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Terima undangan ini dari tautan di emailnya.',
    'That email already has an account. Use its password to join.': 'Email itu sudah memiliki akun. Gunakan kata sandinya untuk bergabung.',
    'Your password needs at least 12 characters.': 'Kata sandi Anda harus memiliki setidaknya 12 karakter.',
    'Connected tools can’t join workspaces.': 'Alat yang terhubung tidak dapat bergabung ke ruang kerja.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Masukkan nama Anda.',
    'Connected tools can’t change your password.': 'Alat yang terhubung tidak dapat mengubah kata sandi Anda.',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Tautan kalender hanya dapat dikelola dari Tuff sendiri, dalam keadaan masuk.',
    'Fill in both passwords.': 'Isi kedua kata sandi.',
    'Use at least 12 characters.': 'Gunakan setidaknya 12 karakter.',
    'Your account doesn’t have a password yet.': 'Akun Anda belum memiliki kata sandi.',
    'That didn’t match. Try again.': 'Tidak cocok. Coba lagi.',
    'Connected tools can’t change your email address.': 'Alat yang terhubung tidak dapat mengubah alamat email Anda.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Hanya pemilik, atau orang yang diizinkan pemilik, yang dapat menghubungkan agen.',
    'No workspace at that address.': 'Tidak ada ruang kerja di alamat itu.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Hanya pertanyaan dengan pilihan yang dapat dijawab.',
    'No such choice.': 'Pilihan itu tidak ada.',
    'Someone already answered this question.': 'Seseorang sudah menjawab pertanyaan ini.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Agen ini hanya menerima jawaban tertulis dari orang yang memberinya pekerjaan. Pilih salah satu jawabannya.',
    'An approval is answered with a choice.': 'Persetujuan dijawab dengan pilihan.',
    'A board keeps no templates.': 'Papan tidak menyimpan template.',
    'Only an agent asks a question with choices.': 'Hanya agen yang mengajukan pertanyaan dengan pilihan.',
    'No one who can see this task can be asked.': 'Tidak ada orang yang dapat melihat tugas ini yang bisa ditanya.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Diperlukan what (1–200 karakter), kind (seperti github.merge), dan ref.',
    'Only an agent asks for approval.': 'Hanya agen yang meminta persetujuan.',
    'No one who may approve this can see this task.': 'Tidak ada orang yang boleh menyetujui ini yang dapat melihat tugas ini.',
    'Only the agent that asked closes its question.': 'Hanya agen yang bertanya yang dapat menutup pertanyaannya.',
    'This question is closed already.': 'Pertanyaan ini sudah ditutup.',
    'An approval keeps the words it was asked with.': 'Persetujuan mempertahankan kata-kata yang dipakai saat diminta.',
    'This question was closed without an answer.': 'Pertanyaan ini ditutup tanpa jawaban.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Sebutkan apa yang sedang Anda kerjakan, atau null untuk berhenti menampilkannya.',
    'A thread needs its conversation_id.': 'Utas memerlukan conversation_id-nya.',
    'Its owner’s account is gone, so there is nobody to give it back to.':
      'Akun pemiliknya sudah tidak ada, jadi tidak ada yang dapat menerimanya kembali.',
    'The workspace wasn’t deleted. Try again.': 'Ruang kerja tidak dihapus. Coba lagi.',
    'It isn’t deleted, or its thirty days are over.': 'Ini tidak dihapus, atau 30 harinya sudah lewat.',
    'Only the owner can delete the workspace.': 'Hanya pemilik yang dapat menghapus ruang kerja.',
    'Type the workspace’s name as it’s written.': 'Ketik nama ruang kerja persis seperti tertulis.',
    'An agent’s webhook needs a public https URL.': 'Webhook agen memerlukan URL https publik.',
    'An agent can only join projects the person who connected it is on.':
      'Agen hanya dapat bergabung ke proyek tempat orang yang menghubungkannya berada.',
    'Choose projects you are on.': 'Pilih proyek tempat Anda berada.',
    'They’re no longer in this workspace.': 'Orang ini sudah tidak ada di ruang kerja ini.',
    'You are no longer in this workspace.': 'Anda sudah tidak ada di ruang kerja ini.',
    'Connected tools can’t change how you sign in.': 'Alat yang terhubung tidak dapat mengubah cara Anda masuk.',
    'This sign-in method isn’t set up.': 'Metode masuk ini belum disiapkan.',
    'Only the Tuff app can do this.': 'Hanya aplikasi Tuff yang dapat melakukan ini.',
    'Start again.': 'Mulai lagi.',
    'This took too long. Try again.': 'Terlalu lama. Coba lagi.',
    'That account already signs in to another Tuff account.': 'Akun itu sudah dipakai untuk masuk ke akun Tuff lain.',
    'This is how you sign in. Set a password before removing it.': 'Ini cara Anda masuk. Buat kata sandi sebelum menghapusnya.',
    'Enter a valid email address.': 'Masukkan alamat email yang valid.',
    'That’s already your email address.': 'Itu sudah alamat email Anda.',
    'Too many links sent this hour. Try again later.': 'Terlalu banyak tautan dikirim dalam jam ini. Coba lagi nanti.',
    'There’s no pending email change.': 'Tidak ada perubahan email yang tertunda.',
    'Your password is what’s asked for.': 'Yang diminta adalah kata sandi Anda.',
    'There is no second factor to turn off.': 'Tidak ada faktor kedua yang dapat dinonaktifkan.',
    'Too many codes sent this hour. Try again later.': 'Terlalu banyak kode dikirim dalam jam ini. Coba lagi nanti.',
    'Two-factor authentication is already on.': 'Autentikasi dua faktor sudah aktif.',
    'Enter your password.': 'Masukkan kata sandi Anda.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Siapkan autentikasi dua faktor dari Akun di browser Anda, atau perbarui aplikasinya.',
    'Enter the code we emailed you.': 'Masukkan kode yang kami kirim ke email Anda.',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Nonaktifkan autentikasi dua faktor terlebih dahulu. Anda memerlukan kata sandi Anda.',
    'Choose a valid time zone.': 'Pilih zona waktu yang valid.',
    'You’ve just downloaded your data. Try again in an hour.': 'Anda baru saja mengunduh data Anda. Coba lagi dalam satu jam.',
    'You’re the last owner of this server. Add another owner first.':
      'Anda pemilik terakhir server ini. Tambahkan pemilik lain terlebih dahulu.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'Pendaftaran di server ini ditutup. Minta undangan kepada seseorang yang memakainya.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Jika ruang kerja ini dihapus, server ini tidak akan memiliki pemilik yang dapat masuk. Tambahkan pemilik lain di Pengaturan server terlebih dahulu.',
    'That account hasn’t confirmed its email yet.': 'Akun itu belum mengonfirmasi emailnya.',
    'No account has that email.': 'Tidak ada akun dengan email itu.',
    'The server needs at least one owner.': 'Server memerlukan setidaknya satu pemilik.',
    'Your account has no email.': 'Akun Anda tidak memiliki email.',
    'Hand over the workspaces you own first.': 'Serahkan ruang kerja milik Anda terlebih dahulu.',
    /* Leaving. */
    'You’re not in any workspace.': 'Anda tidak berada di ruang kerja mana pun.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Anda belum berada di ruang kerja mana pun. Masuk di web untuk membuat ruang kerja atau menerima undangan.',
    'You can’t leave a direct message, but you can hide it.':
      'Anda tidak dapat keluar dari pesan langsung, tetapi dapat menyembunyikannya.',
    'You’re the only one in this channel. Delete it instead.': 'Hanya Anda yang ada di saluran ini. Hapus saluran ini saja.',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Anda pemilik ruang kerja ini. Serahkan kepada orang lain sebelum Anda keluar.',
    'This workspace isn’t waiting for an answer.': 'Ruang kerja ini tidak sedang menunggu jawaban.',
    'Say join or leave.': 'Sebutkan join atau leave.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Anda pemilik ruang kerja ini, jadi Anda tidak dapat keluar. Bergabunglah untuk menyerahkannya.',
    'Connected tools can’t turn on notifications.': 'Alat yang terhubung tidak dapat mengaktifkan notifikasi.',
    'Connected tools can’t send notifications.': 'Alat yang terhubung tidak dapat mengirim notifikasi.',
    'Connected tools can’t turn off notifications.': 'Alat yang terhubung tidak dapat menonaktifkan notifikasi.',
    'Connected tools can add people to a channel but not take anyone out.':
      'Alat yang terhubung dapat menambahkan orang ke saluran, tetapi tidak dapat mengeluarkan siapa pun.',
    'Sign in again to turn on notifications on this device.': 'Masuk lagi untuk mengaktifkan notifikasi di perangkat ini.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Terlalu banyak ruang kerja baru hari ini. Coba lagi besok.',
    'That address was just taken. Try another one.': 'Alamat itu baru saja dipakai. Coba alamat lain.',
    'That can’t be used as an address.': 'Itu tidak dapat dipakai sebagai alamat.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'Ruang kerja memiliki satu pemilik. Serahkan di pengaturan ruang kerja.',
    'You can’t change your own role or permissions.': 'Anda tidak dapat mengubah peran atau izin Anda sendiri.',
    'You can’t remove yourself.': 'Anda tidak dapat mengeluarkan diri sendiri.',
    'Connected tools can’t invite people.': 'Alat yang terhubung tidak dapat mengundang orang.',
    'You don’t have permission to invite people.': 'Anda tidak memiliki izin untuk mengundang orang.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'Ruang kerja memiliki satu pemilik. Undang orang ini sebagai anggota, lalu serahkan ruang kerja di pengaturannya.',
    'Choose at least one project for these permissions.': 'Pilih setidaknya satu proyek untuk izin ini.',
    'You can only give these permissions on projects you manage.': 'Anda hanya dapat memberikan izin ini di proyek yang Anda kelola.',
    'Only the owner can set what someone may do in the workspace.':
      'Hanya pemilik yang dapat menentukan apa yang boleh dilakukan seseorang di ruang kerja.',
    'Only the owner can hand the workspace over.': 'Hanya pemilik yang dapat menyerahkan ruang kerja.',
    'Choose who to hand it to.': 'Pilih siapa yang akan menerimanya.',
    'You’re the owner already.': 'Anda sudah menjadi pemilik.',
    'They aren’t in this workspace any more.': 'Orang ini sudah tidak ada di ruang kerja ini.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Hanya Anda yang dapat menghubungkan agen, saat masuk di sini.',
    'You don’t have permission to connect agents.': 'Anda tidak memiliki izin untuk menghubungkan agen.',
    'This connection link isn’t valid.': 'Tautan koneksi ini tidak valid.',
    'You don’t manage this agent.': 'Anda tidak mengelola agen ini.',
    'Connected tools can’t manage tokens.': 'Alat yang terhubung tidak dapat mengelola token.',
    'You don’t have permission to manage tokens.': 'Anda tidak memiliki izin untuk mengelola token.',
    'Tokens for specific projects aren’t available yet.': 'Token untuk proyek tertentu belum tersedia.',
    'Connected tools can’t revoke tokens.': 'Alat yang terhubung tidak dapat mencabut token.',
    'Webhooks need a public https URL.': 'Webhook memerlukan URL https publik.',
    'Give the webhook a name.': 'Beri nama webhook.',
    'A room can have 20 webhooks.': 'Satu percakapan dapat memiliki 20 webhook.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Pilih apa yang mengirim ke sini dan sebuah daftar.',
    'Only a project’s channel can have a webhook that creates tasks.':
      'Hanya saluran proyek yang dapat memiliki webhook yang membuat tugas.',
    'Use a signing secret of 16 characters or more.': 'Gunakan secret penandatanganan dengan 16 karakter atau lebih.',
    'Choose a list of this project that doesn’t finish tasks.': 'Pilih daftar di proyek ini yang tidak menyelesaikan tugas.',
    'This webhook doesn’t take a signing secret.': 'Webhook ini tidak memakai secret penandatanganan.',
    'Paste the secret the tool shows you.': 'Tempel secret yang ditampilkan alat itu.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Kursor ini tidak valid.',
    'You can’t change your own permissions.': 'Anda tidak dapat mengubah izin Anda sendiri.',
    'Owners already have every permission.': 'Pemilik sudah memiliki semua izin.',
    'A subtask can’t have subtasks.': 'Subtugas tidak dapat memiliki subtugas.',
    'A task with subtasks can’t be a subtask.': 'Tugas yang memiliki subtugas tidak dapat menjadi subtugas.',
    'A subtask repeats with its task.': 'Subtugas berulang bersama tugasnya.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Agar memiliki waktu, tugas harus berulang pada hari tertentu, bukan dihitung dari saat selesai.',
    'This task doesn’t run at a time.': 'Tugas ini tidak berjalan pada waktu tertentu.',
    'No agent is on this task.': 'Tidak ada agen di tugas ini.',
    'A trial run can’t be paused. Stop it instead.': 'Uji coba tidak dapat dijeda. Hentikan saja.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Tidak ada agen yang dapat menjalankan uji coba sekarang. Mungkin sudah ada yang mengerjakan tugas ini, atau runner-nya tidak dapat menjalankan uji coba.',
    'An agent can run at most 20 tasks at a time.': 'Satu agen dapat menjalankan paling banyak 20 tugas pada waktu tertentu.',
    'A workspace can have at most 200 tasks that run at a time.':
      'Satu ruang kerja dapat memiliki paling banyak 200 tugas yang berjalan pada waktu tertentu.',
    'It ran less than 15 minutes ago. Try again in a few minutes.':
      'Tugas ini berjalan kurang dari 15 menit yang lalu. Coba lagi dalam beberapa menit.',
    'That label belongs to another project.': 'Label itu milik proyek lain.',
    'Slack isn’t set up on this server.': 'Slack belum disiapkan di server ini.',
    'That link has run out. Connect Slack again.': 'Tautan itu sudah kedaluwarsa. Hubungkan Slack lagi.',
    'Slack didn’t confirm it. Try again.': 'Slack tidak mengonfirmasinya. Coba lagi.',
    'That Slack workspace is connected to another Tuff workspace.': 'Ruang kerja Slack itu terhubung ke ruang kerja Tuff lain.',
    'Slack didn’t answer. Try again in a moment.': 'Slack tidak merespons. Coba lagi sebentar lagi.',
    'Connect Slack in the workspace’s settings first.': 'Hubungkan Slack di pengaturan ruang kerja terlebih dahulu.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack berhenti menerima Tuff. Pemilik perlu menghubungkannya lagi di Pengaturan.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff tidak dapat memposting di saluran itu. Di saluran pribadi, tambahkan aplikasinya terlebih dahulu.',
    'GitHub isn’t set up on this server.': 'GitHub belum disiapkan di server ini.',
    'That link has run out. Connect GitHub again.': 'Tautan itu sudah kedaluwarsa. Hubungkan GitHub lagi.',
    'That installation isn’t one this workspace started.': 'Instalasi itu tidak dimulai dari ruang kerja ini.',
    'That GitHub account is connected to another workspace.': 'Akun GitHub itu terhubung ke ruang kerja lain.',
    'Connect GitHub in the workspace’s settings first.': 'Hubungkan GitHub di pengaturan ruang kerja terlebih dahulu.',
    'The Tuff app can’t see that repository.': 'Aplikasi Tuff tidak dapat melihat repositori itu.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Ketik nama lengkap repositori untuk mengonfirmasi: repositori ini publik, begitu juga semua yang disinkronkan ke sana.',
    'GitHub didn’t confirm it. Try again.': 'GitHub tidak mengonfirmasinya. Coba lagi.',
    'That GitHub account is linked to somebody else.': 'Akun GitHub itu tertaut ke orang lain.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Hubungkan akun GitHub Anda sendiri di pengaturan Akun terlebih dahulu, agar Tuff dapat melihat bahwa instalasi ini milik Anda.',
    'Connect your own GitHub with access to that repository to link it.':
      'Hubungkan akun GitHub Anda sendiri yang memiliki akses ke repositori itu untuk menautkannya.',
    'Waiting for GitHub. Try again in a moment.': 'Menunggu GitHub. Coba lagi sebentar lagi.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Hanya Anda yang dapat melakukan merge, saat masuk di sini.',
    'Connect your GitHub to merge from Tuff.': 'Hubungkan akun GitHub Anda untuk melakukan merge dari Tuff.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Sebutkan merge: true, metodenya (squash, merge, atau rebase), dan commit head-nya.',
    'This can’t be merged now.': 'Ini tidak dapat di-merge sekarang.',
    'New commits were pushed. Look again before merging.': 'Ada commit baru yang di-push. Periksa lagi sebelum melakukan merge.',
    'This repository doesn’t allow that way of merging.': 'Repositori ini tidak mengizinkan cara merge itu.',
    'Couldn’t reach GitHub. Try again.': 'Tidak dapat terhubung ke GitHub. Coba lagi.',
    'GitHub refused the merge.': 'GitHub menolak merge-nya.',
    'GitHub didn’t merge it.': 'GitHub tidak melakukan merge.',
    'Your GitHub can’t see this repository.': 'Akun GitHub Anda tidak dapat melihat repositori ini.',
    'This isn’t the project’s repository.': 'Ini bukan repositori proyek.',
    'Your GitHub can’t merge into this repository.': 'Akun GitHub Anda tidak dapat melakukan merge ke repositori ini.',
    'GitHub doesn’t have this pull request.': 'Pull request ini tidak ada di GitHub.',
    'This pull request isn’t into the project’s repository.': 'Pull request ini tidak ditujukan ke repositori proyek.',
    'This pull request is already merged.': 'Pull request ini sudah di-merge.',
    'This pull request is closed.': 'Pull request ini sudah ditutup.',
    'This pull request is a draft.': 'Pull request ini masih draf.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Pull request ini berasal dari fork. Lakukan merge di GitHub jika memang ingin.',
    'This pull request has conflicts. Resolve them on GitHub first.':
      'Pull request ini memiliki konflik. Selesaikan di GitHub terlebih dahulu.',
    'Checks failed on this pull request.': 'Pemeriksaan pada pull request ini gagal.',
    'Checks are still running on this pull request.': 'Pemeriksaan pada pull request ini masih berjalan.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub masih memeriksa konflik pada pull request ini. Coba lagi sebentar lagi.',
    'This branch is behind its base. Update it on GitHub first.':
      'Branch ini tertinggal dari base-nya. Perbarui di GitHub terlebih dahulu.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'Perlindungan branch GitHub belum mengizinkan merge ini.',
    'Only whoever installed the app on GitHub can connect it.': 'Hanya orang yang memasang aplikasi di GitHub yang dapat menghubungkannya.',
    'That repository is linked to another project.': 'Repositori itu tertaut ke proyek lain.',
    'A sample project can’t be linked to a repository.': 'Proyek contoh tidak dapat ditautkan ke repositori.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Pilih GitLab atau Gitea, lalu masukkan alamat repositori dan token akses.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'Itu bukan alamat repositori. Gunakan alamat seperti https://gitlab.com/group/project.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff tidak dapat menjangkau alamat di jaringan pribadi dari sini.',
    'Use an https address.': 'Gunakan alamat https.',
    'Couldn’t reach that server. Check the address and try again.': 'Tidak dapat menjangkau server itu. Periksa alamatnya dan coba lagi.',
    'That token wasn’t accepted.': 'Token itu tidak diterima.',
    'Couldn’t find that repository with this token.': 'Repositori itu tidak ditemukan dengan token ini.',
    'That server didn’t accept the request. Try again.': 'Server itu tidak menerima permintaan. Coba lagi.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Token memerlukan peran Maintainer (hak admin di Gitea) untuk menambahkan webhook.',
    'This project is linked to a GitHub repository. Unlink it first.':
      'Proyek ini tertaut ke repositori GitHub. Putuskan tautannya terlebih dahulu.',
    'This project already has a repository. Disconnect it first.':
      'Proyek ini sudah memiliki repositori. Putuskan sambungannya terlebih dahulu.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Proyek ini tertaut ke repositori GitLab atau Gitea. Putuskan sambungannya terlebih dahulu.',
    'Somebody you chose isn’t on this project.': 'Seseorang yang Anda pilih tidak ada di proyek ini.',
    'A project needs at least one tool.': 'Proyek memerlukan setidaknya satu alat.',
    'A link starts with http:// or https://.': 'Tautan diawali dengan http:// atau https://.',
    'An agent can’t be on an event.': 'Agen tidak dapat ikut dalam acara.',
    'An all-day event has days, not times.': 'Acara sepanjang hari memiliki tanggal, bukan jam.',
    'An all-day event needs its first day.': 'Acara sepanjang hari memerlukan hari pertamanya.',
    'An event is never done: it repeats from its first day.': 'Acara tidak pernah selesai: acara berulang sejak hari pertamanya.',
    'An event lasts a year at most.': 'Acara berlangsung paling lama satu tahun.',
    'Choose dates within 25 years of today.': 'Pilih tanggal dalam rentang 25 tahun dari hari ini.',
    'A repeating event has to end before it starts again.': 'Acara berulang harus berakhir sebelum dimulai lagi.',
    'An event needs its start and its end.': 'Acara memerlukan waktu mulai dan selesai.',
    'An event with times has no days of its own.': 'Acara dengan jam tidak memiliki tanggal tersendiri.',
    'Not a reminder this event can have.': 'Acara ini tidak dapat memiliki pengingat itu.',
    'Not a time zone.': 'Itu bukan zona waktu.',
    'This event can’t be saved as it is.': 'Acara ini tidak dapat disimpan seperti ini.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'Acara ini berubah setelah Anda membacanya. Baca lagi dan tulis catatan atau orangnya berdasarkan isinya sekarang.',
    'You can put up to 20 reactions on a task.': 'Anda dapat memberi hingga 20 reaksi pada satu tugas.',
    'The end is before the start.': 'Waktu selesai lebih awal dari waktu mulai.',
    'That sprint belongs to another project.': 'Sprint itu milik proyek lain.',
    'A task can’t wait on itself.': 'Tugas tidak dapat menunggu dirinya sendiri.',
    'That would make a loop: it already waits on this task.': 'Itu akan membuat putaran: tugas itu sudah menunggu tugas ini.',
    'A task can wait on fifty things at most.': 'Tugas dapat menunggu paling banyak 50 hal.',
    'That project is archived.': 'Proyek itu sudah diarsipkan.',
    'That list belongs to another project.': 'Daftar itu milik proyek lain.',
    'A subtask is copied with its task.': 'Subtugas disalin bersama tugasnya.',
    'Couldn’t move the task there. Try again.': 'Tidak dapat memindahkan tugas ke sana. Coba lagi.',
    'Couldn’t put the task there. Try again.': 'Tidak dapat menempatkan tugas di sana. Coba lagi.',
    'The end date can’t be before the start date.': 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
    'A copied comment keeps the words it was copied with.': 'Komentar yang disalin mempertahankan kata-kata saat disalin.',
    'A task with more than 1,000 comments can’t be copied with them.':
      'Tugas dengan lebih dari 1.000 komentar tidak dapat disalin bersama komentarnya.',
    'Choose another list to move the tasks to.': 'Pilih daftar lain untuk tujuan pemindahan tugas.',
    'Choose where to move this list’s tasks.': 'Pilih ke mana tugas di daftar ini dipindahkan.',
    'Import isn’t available yet.': 'Impor belum tersedia.',
    'Unknown source': 'Sumber tidak dikenal.',
    'Couldn’t read that export. Check the file and try again.': 'Tidak dapat membaca ekspor itu. Periksa file-nya lalu coba lagi.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.':
      'Anda tidak dapat menghapus percakapan langsung, tetapi dapat keluar darinya.',
    'You can only import into an empty chat.': 'Anda hanya dapat mengimpor ke obrolan yang kosong.',
    'Only files from Slack can be imported.': 'Hanya file dari Slack yang dapat diimpor.',
    'Couldn’t get that file from Slack.': 'Tidak dapat mengambil file itu dari Slack.',
    'That id is taken': 'ID itu sudah dipakai.',
    'One emoji': 'Satu emoji saja.',
    'Only messages in a project can become tasks or posts.': 'Hanya pesan di proyek yang dapat dijadikan tugas atau pengumuman.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Terlalu banyak gambar yang diunggah. Coba lagi nanti.',
    /* An agent renamed. */
    'Give it a name.': 'Beri nama.',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Pilih event dari daftar.',
    'Turn the webhook on to send a test.': 'Aktifkan webhook untuk mengirim uji coba.',
    'Too many tests. Try again later.': 'Terlalu banyak uji coba. Coba lagi nanti.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'Ruang kerja dapat memiliki hingga 20 webhook. Hapus terlebih dahulu satu yang tidak lagi Anda gunakan.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Header Authorization harus berupa satu baris teks biasa, paling besar 1 KB.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'URL routine adalah https://api.anthropic.com/v1/claude_code/routines/…/fire.',
    'A Claude Code routine needs its token.': 'Routine Claude Code memerlukan token-nya.',
    'This agent has no webhook.': 'Agen ini tidak memiliki webhook.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Hanya tautan yang memiliki alamat untuk diubah.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Terlalu banyak undangan dikirim hari ini. Coba lagi besok.',
    'Couldn’t send the invitation. Try again.': 'Tidak dapat mengirim undangan. Coba lagi.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'Alamat email undangan ini tidak valid. Cabut undangannya lalu undang lagi.',
    'You can only invite people onto projects you are on.': 'Anda hanya dapat mengundang orang ke proyek tempat Anda berada.',
    'Use a PNG, JPEG, GIF or WebP image.': 'Gunakan gambar PNG, JPEG, GIF, atau WebP.',
    'Pick one of the faces.': 'Pilih salah satu wajah.',
    'Images can be up to 2 MB.': 'Ukuran gambar paling besar 2 MB.',
    'Only this server’s owners can create workspaces.': 'Hanya pemilik server ini yang dapat membuat ruang kerja.',
    'Choose at least one person on this project.': 'Pilih setidaknya satu orang di proyek ini.',
    'This is too long to send. Make it shorter or split it up.':
      'Ini terlalu panjang untuk dikirim. Persingkat atau bagi menjadi beberapa bagian.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'Ini terlalu panjang untuk disimpan. Persingkat atau pindahkan sebagian ke dokumen.',
    'This workspace is full.': 'Ruang kerja ini sudah penuh.',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      'Ada yang berubah sementara itu. Tidak ada yang dihapus. Coba lagi.',
    'This workspace is out of storage.': 'Penyimpanan ruang kerja ini sudah habis.',
    'No file': 'Tidak ada file.',
    'The display version can be up to 2 MB.': 'Versi tampilan paling besar 2 MB.',
    'Use a JPEG or WebP image.': 'Gunakan gambar JPEG atau WebP.',
    'Only images can have a display version.': 'Hanya gambar yang dapat memiliki versi tampilan.',
    'Give 1 to 100 file ids, separated by commas.': 'Berikan 1 sampai 100 ID file, dipisahkan dengan koma.',
    'This is a document, not an uploaded file. Read it with read_doc.': 'Ini dokumen, bukan file yang diunggah. Baca dengan read_doc.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Berikan proyek atau percakapan, dan 1 sampai 50 handle tugas seperti ACM-41, dipisahkan dengan koma.',
    'Only a written document can be shared to the web.': 'Hanya dokumen tertulis yang dapat dibagikan ke web.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Draf tidak dapat dijadwalkan.',
    'Publish it before anyone can reply.': 'Publikasikan terlebih dahulu agar orang dapat membalas.',
    /* Seen by. */
    'Only a written document says who saw it.': 'Hanya dokumen tertulis yang menunjukkan siapa yang sudah melihatnya.',
    'A draft isn’t seen by anyone yet.': 'Draf belum dilihat oleh siapa pun.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Publikasikan dokumen ini untuk semua orang di proyek sebelum membagikannya ke web.',
    'Only a written document can be kept to some people.': 'Hanya dokumen tertulis yang dapat dibatasi untuk beberapa orang.',
    'Choose people who are on this project.': 'Pilih orang yang ada di proyek ini.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'Hanya dokumen tertulis yang dapat membatasi siapa yang mengeditnya.',
    'Choose people who can see this document.': 'Pilih orang yang dapat melihat dokumen ini.',
    // A list an agent takes.
    'Choose an agent on this project.': 'Pilih agen di proyek ini.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Pilih siapa yang dapat memberinya pekerjaan.',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Pilih hingga 100 orang.',
    'Choose a CLI from the list.': 'Pilih CLI dari daftar.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'ID model hanya boleh berisi huruf, angka, titik, tanda hubung, titik dua, garis miring, dan garis bawah.',
    'Choose how hard it thinks.': 'Pilih seberapa dalam agen berpikir.',
    'Choose from 1 to 8 at once.': 'Pilih 1 sampai 8 sekaligus.',
    'Keep the description under 255 characters.': 'Deskripsi harus kurang dari 255 karakter.',
    'Keep the instructions under 4,000 characters.': 'Instruksi harus kurang dari 4.000 karakter.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Agen ini sudah menjalankan tugas sebanyak yang dapat diterimanya sekaligus. Coba lagi sebentar lagi.',
    'A list that finishes tasks can’t have an agent.': 'Daftar yang menyelesaikan tugas tidak dapat memiliki agen.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Tautan ini untuk akun lain. Masuk ke akun yang meminta perubahan, lalu konfirmasi.',
    'Open this link in a browser and confirm the change there.': 'Buka tautan ini di browser dan konfirmasi perubahannya di sana.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Buka tautan ini di browser yang masuk ke akun yang meminta perubahan, lalu konfirmasi di sana.',
    'Open this link in a browser and approve the change there.': 'Buka tautan ini di browser dan setujui perubahannya di sana.',
    'Open the link from the email and press Confirm.': 'Buka tautan dari email lalu tekan Konfirmasi.',
    'a list is taken only by an agent of its workspace': 'Daftar hanya dapat diambil oleh agen dari ruang kerja ini.',
    'Only a written document holds pictures and files.': 'Hanya dokumen tertulis yang dapat berisi gambar dan file.',
    'Only a written document can be a template.': 'Hanya dokumen tertulis yang dapat menjadi template.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'Hanya dokumen tertulis yang dapat menjadi instruksi untuk agen.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Publikasikan dokumen ini untuk semua orang di proyek terlebih dahulu. Agen hanya membaca apa yang dapat dibaca seluruh proyek.',
    'Not yours to say what agents read here.': 'Anda tidak berhak menentukan apa yang dibaca agen di sini.',
    'A project can have up to 20 documents for agents.': 'Proyek dapat memiliki hingga 20 dokumen untuk agen.',
    'Only a written document has a colour and an icon.': 'Hanya dokumen tertulis yang memiliki warna dan ikon.',
    'A folder takes a colour, not an icon.': 'Folder memakai warna, bukan ikon.',
    'Say which file is to go for good.': 'Sebutkan file mana yang akan dihapus permanen.',
    'No such template.': 'Template itu tidak ada.',
    'This document isn’t shared.': 'Dokumen ini tidak dibagikan.',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Teks itu sudah tidak ada di dokumen.',
    'Choose some words to comment on.': 'Pilih teks yang ingin dikomentari.',
    'Only a comment on words in a document is resolved.': 'Hanya komentar pada teks di dokumen yang dapat diselesaikan.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Dokumen ini berubah sejak dibaca. Baca lagi, lalu buat perubahannya.',
    'This document is too large to add more. Remove something first.':
      'Dokumen ini terlalu besar untuk ditambah. Hapus sesuatu terlebih dahulu.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Kirim isi atau edit, jangan keduanya.',
    'Only a written document’s words can be edited.': 'Hanya teks dokumen tertulis yang dapat diedit.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'edit_id ini sudah dipakai untuk edit lain dalam sepuluh menit terakhir. Berikan edit_id baru untuk edit ini.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'Tugas ini berubah setelah Anda membacanya. Baca lagi dan tulis deskripsinya berdasarkan isinya sekarang.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'Pengumuman ini berubah setelah Anda membacanya. Baca lagi dan tulis isinya berdasarkan isinya sekarang.',
    'Send the whole set or what to add and take off, not both.':
      'Kirim seluruh kumpulan, atau apa yang ditambahkan dan dihapus, jangan keduanya.',
    'Read the document first and send its rev as base_rev.': 'Baca dokumennya terlebih dahulu dan kirim rev-nya sebagai base_rev.',
    'Couldn’t move it there. Try again.': 'Tidak dapat memindahkannya ke sana. Coba lagi.',
    'No preview for that link.': 'Tidak ada pratinjau untuk tautan itu.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'Tugas di proyek ini hanya dapat memiliki satu penerima tugas. Untuk menambahkan lebih banyak, aktifkan Beberapa orang dalam satu tugas di pengaturan proyek.',
    /* A client older than the server. */
    'Update the server': 'Perbarui server.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'Daftar itu milik proyek lain.',
    'a sprint from another project': 'Sprint itu milik proyek lain.',
    'a task from another project': 'Tugas itu milik proyek lain.',
    'a folder from another project': 'Folder itu milik proyek lain.',
    'Say on: true or false.': 'Isi on: true atau false.',
    'Only an agent with a runner can do this.': 'Hanya agen dengan runner yang bisa melakukan ini.',
    'Only whoever connected this agent or the owner can change this.':
      'Hanya orang yang menghubungkan agen ini atau pemilik yang bisa mengubah ini.',
    'a copied comment keeps the words it was copied with': 'Komentar yang disalin mempertahankan kata-kata saat disalin.',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'Itu bukan folder.',
    'a deleted folder': 'Folder itu sudah dihapus.',
    'a folder inside itself': 'Folder tidak dapat berada di dalam dirinya sendiri.',
    'folders nested too deep': 'Folder paling banyak empat tingkat.',
    'A folder can’t go inside itself or a folder in it.': 'Folder tidak dapat masuk ke dalam dirinya sendiri atau folder di dalamnya.',
    'Folders go four levels deep at most.': 'Folder paling banyak empat tingkat.',
    'That isn’t a folder.': 'Itu bukan folder.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Minta format=md atau format=html.',
    'This is an uploaded file. Download it as it is.': 'Ini file yang diunggah. Unduh apa adanya.',
    'A link has nothing to download.': 'Tautan tidak memiliki apa pun untuk diunduh.',
    'A folder can’t be downloaded.': 'Folder tidak dapat diunduh.',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Anda baru saja mengunduh banyak. Coba lagi dalam satu jam.',
    'Another download is still being made. Try again in a moment.': 'Unduhan lain masih disiapkan. Coba lagi sebentar lagi.',
    'A folder holds files, not words.': 'Folder berisi file, bukan teks.',
    'a message from another room': 'Pesan itu milik percakapan lain.',
    'a comment on something else': 'Komentar itu untuk hal lain.',
    'not said yet': 'Pesan tidak dapat bertanggal di masa depan.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Tautan penyiapan ini tidak berfungsi. Gunakan tautan dari log server atau setup.sh.',
    'This server already has an owner. Sign in.': 'Server ini sudah memiliki pemilik. Masuk.',
    'Fill in every field.': 'Isi semua kolom.',
    'Enter an email address to send it to.': 'Masukkan alamat email tujuan.',
    'Enter your name, your email and a password of at least 12 characters.': 'Masukkan nama, email, dan kata sandi minimal 12 karakter.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Server ini disiapkan untuk email lain. Gunakan email di OWNER_EMAIL.',
    'That’s the development account. Use your own email.': 'Itu akun pengembangan. Gunakan email Anda sendiri.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Tulis pengirim sebagai tuff@example.com atau Tuff <tuff@example.com>.',
    'That isn’t a Resend API key.': 'Itu bukan kunci API Resend.',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Tulis server sebagai smtp.example.com, tanpa smtp:// atau port.',
    'Use port 465, 587, 25 or 2525.': 'Gunakan port 465, 587, 25, atau 2525.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Tanpa TLS, Tuff hanya mengirim lewat server di mesin ini atau di jaringannya sendiri, tanpa nama pengguna atau kata sandi.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'Email diatur oleh lingkungan server. Ubah SMTP_URL atau RESEND_API_KEY di sana.',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Masukkan kata sandi. Kata sandi diminta lagi saat server atau penggunanya berubah.',
    'Enter the API key.': 'Masukkan kunci API.',
    'Couldn’t find that server. Check its name.': 'Tidak dapat menemukan server itu. Periksa namanya.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Server itu ada di jaringan pribadi. Tuff hanya mengirim ke server email publik, kecuali SMTP_ALLOW_PRIVATE=1 diatur di server.',
    'Not allowed.': 'Tidak diizinkan.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.':
      'Hanya orang yang menghubungkan agen ini yang dapat memberinya akses penuh.',
    'This connection can only read. Whoever connected it can give it full access.':
      'Koneksi ini hanya dapat membaca. Orang yang menghubungkannya dapat memberinya akses penuh.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Sesi tidak dapat diawali dengan “run:”. Baris seperti itu ditulis oleh runner.',
    'One report can say at most 1,000,000,000 tokens and $10,000.':
      'Satu laporan dapat mencatat paling banyak 1.000.000.000 token dan $10.000.',
    'Give tokens, dollars or both, or null to take the budget off.':
      'Berikan token, dolar, atau keduanya, atau null untuk menghapus anggaran.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Hanya agen yang menyimpan memori, lewat token miliknya sendiri.',
    'Say what to remember.': 'Sebutkan apa yang perlu diingat.',
    'Only someone who can stop this agent here can restart it.':
      'Hanya orang yang dapat menghentikan agen ini di sini yang dapat memulainya ulang.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `File itu terlalu besar. Ukuran file paling besar ${m[1]!.replace('.', ',')} MB.`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `Anda dapat memiliki ${m[1]} token sekaligus. Cabut satu yang tidak Anda gunakan untuk membuat yang lain.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `Proyek dapat memiliki hingga ${m[1]} daftar. Hapus satu yang tidak Anda gunakan untuk menambahkan yang lain.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `Proyek dapat memiliki hingga ${m[1]} label. Hapus satu yang tidak Anda gunakan untuk menambahkan yang lain.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `Alat yang terhubung dapat menyalin ${m[1]} proyek per jam. Coba lagi nanti.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `Memori Anda penuh: kapasitasnya hingga ${number(m[1]!)} karakter. Tulis ulang lebih pendek dengan update_doc, simpan yang masih penting, lalu ingat lagi.`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Setiap baris harus kurang dari ${number(m[1]!)} karakter.`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Tidak dapat terhubung ke ${m[1]}. Coba lagi nanti.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `Agen ini hanya menerima pekerjaan dari ${m[1]} dan ${m[2]} orang lainnya.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Agen ini hanya menerima pekerjaan dari ${m[1]}.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old kosong: berikan kata-kata yang akan diganti.`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old dan new masing-masing paling banyak ${m[2]} karakter. Untuk lebih dari itu, tulis seluruh isinya.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} mencakup lebih dari satu paragraf, judul, item daftar, atau sel. Ubah satu blok setiap kali: satu edit untuk masing-masing, atau seluruh isinya.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} tidak ada di isinya. old dicocokkan persis dengan kata-kata sebagaimana terbaca — termasuk spasi dan huruf kapital, tanpa Markdown (tanpa **, backtick, # atau alamat tautan). Baca lagi dan salin kata-katanya.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} muncul ${m[3]} kali di isinya. Sertakan lebih banyak kata di sekitarnya agar ditemukan satu kali saja, atau kirim all: true untuk mengganti semuanya.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}Ini akan mengganti ${m[2]} tempat; satu panggilan mengganti paling banyak ${m[3]}.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'Isinya akan menjadi terlalu besar untuk disimpan. Ubah lebih sedikit tempat, atau dengan lebih sedikit kata.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => 'Dua tempat memotong sebutan atau tugas yang sama. Sertakan kata-kata di sekitar masing-masing agar ditemukan terpisah.',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `Paling banyak ${m[1]} edit sekaligus.`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} Dokumen berubah sejak dibaca: baca lagi.`,
    ],
  ],
}
