import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Ulangi',
  never: 'Tidak berulang',
  repeatOf: (what: string) => `Pengulangan ${what}`,
  every: (_unit: Repeat['every']) => 'Setiap',
  fewer: 'Kurangi',
  more: 'Tambah',
  days: 'Hari',
  weeks: 'Minggu',
  months: 'Bulan',
  years: 'Tahun',
  onDay: (d: number) => `Pada tanggal ${d}`,
  lastDay: 'Hari terakhir',
  onDate: (date: string) => `Pada ${date}`,
  fromDone: 'Hitung sejak selesai',
  onItsDate: 'Buat pada tanggalnya',
  onItsDateSaid: 'Yang berikutnya dibuat pada tanggalnya, meski yang ini belum selesai',
  /* As Google Calendar says it in Indonesian: *Setiap Jumat*, *Setiap 2 minggu pada hari Senin*,
   *Setiap bulan pada tanggal 14*. No plural: the number alone says how many. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: ['Sehari', 'hari'], week: ['Seminggu', 'minggu'], month: ['Sebulan', 'bulan'], year: ['Setahun', 'tahun'] }[
        rule.every
      ]
      return `${n > 1 ? `${n} ${unit[1]}` : unit[0]} setelah selesai`
    }
    if (rule.every === 'day') return n > 1 ? `Setiap ${n} hari` : 'Setiap hari'
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n < 2 && on.workweek(days)) return 'Setiap hari kerja'
      if (n < 2 && days.length === 7) return 'Setiap hari'
      if (n < 2 && days.length === 1) return `Setiap ${on.weekdayLong(days[0]!)}`
      const lead = n > 1 ? `Setiap ${n} minggu` : 'Setiap minggu'
      if (days.length === 1) return `${lead} pada hari ${on.weekdayLong(days[0]!)}`
      return `${lead} pada ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n > 1 ? `Setiap ${n} bulan` : 'Setiap bulan'
      return day === -1 ? `${lead} pada hari terakhir` : `${lead} pada tanggal ${day}`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n > 1 ? `Setiap ${n} tahun` : 'Setiap tahun'} pada ${date}`
  },
}
