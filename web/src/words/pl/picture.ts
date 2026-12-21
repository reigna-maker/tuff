import type * as en from '../picture.js'
import type { Words } from '../../data/words.js'

export const PICTURE: Words<typeof en.PICTURE> = {
  cantShow: 'Przeglądarki nie wyświetlają tego typu obrazów. Użyj pliku PNG, JPEG, GIF lub WebP.',
  gifTooBig: 'Animowany GIF może mieć najwyżej 2 MB.',
  cantRead: 'Nie udało się odczytać tego obrazu. Spróbuj innego pliku.',
}
