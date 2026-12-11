import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorization başlığı',
  hint: 'Kendi anahtarını isteyen bir alıcı için. Her gönderimle iletilir ve bir daha gösterilmez.',
  set: 'Ayarlandı',
  notSet: 'Ayarlanmadı',
  add: 'Ekle',
  replace: 'Değiştir',
  remove: 'Kaldır',
  save: 'Kaydet',
  cancel: 'İptal',
  placeholder: 'Bearer …',
  bad: 'En fazla 1 KB, tek satır düz metin kullanın.',
  couldnt: 'Başlık kaydedilemedi. Tekrar deneyin.',
  routine: 'Claude Code rutini',
  routineUrl: 'Rutin URL’si',
  routineUrlHint: 'claude.ai/code/routines adresindeki rutinin API tetikleyicisinden.',
  routineRights:
    'Rutin için Compound’ın MCP bağlayıcısını bağlarken bu ajan olarak giriş yapın. Böylece bu ajanın haklarıyla ve projeleriyle çalışır. Siz olarak giriş yaparsanız sizin tüm haklarınıza sahip olur.',
  routineToken: 'Rutin token’ı',
  routineTokenHint: 'Authorization olarak gönderilir. Saatte en fazla 30 çalıştırma; Compound daha fazlasını göndermez.',
  routineBadUrl: 'Rutinin URL’sini kullanın: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Saatte en fazla 30 çalıştırma.',
  routineMade:
    'Token’ı şimdi kopyalayın; bir daha gösterilmeyecek. Rutin, Compound’ın MCP bağlayıcısı üzerinden veya bu token’la okur ve yanıtlar.',
}
