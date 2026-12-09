import dayjs from "dayjs"
import "dayjs/locale/vi"
import localizedFormat from "dayjs/plugin/localizedFormat"
import relativeTime from "dayjs/plugin/relativeTime"

import { DATE_FORMAT } from "~/shared/constants/date-format.constant"

dayjs.extend(relativeTime)
dayjs.extend(localizedFormat)

const withLocale = (value: dayjs.ConfigType, lang: string) =>
  dayjs(value).locale(lang === "vi" ? "vi" : "en")

/** `2 hours ago` within a week, then `Dec 6` (this year) or `Dec 6, 2025`. */
const formatRelative = (value: dayjs.ConfigType, lang: string) => {
  const date = withLocale(value, lang)
  const now = dayjs()
  // Clock skew or seeded data can put `value` slightly ahead: never say "in 2 hours".
  if (date.isAfter(now)) return now.locale(date.locale()).fromNow()
  const diffDays = now.diff(date, "day")
  if (diffDays < 1) return date.fromNow()
  if (diffDays < 2) return lang === "vi" ? "hôm qua" : "yesterday"
  return formatDate(value, lang, date.year() === now.year())
}

/** `Dec 9, 2026` / `9 thg 12, 2026`; drop the year with `withoutYear`. */
const formatDate = (
  value: dayjs.ConfigType,
  lang: string,
  withoutYear = false
) => {
  const date = withLocale(value, lang)
  if (lang === "vi") {
    return date.format(
      withoutYear ? DATE_FORMAT.VI_DAY_MONTH : DATE_FORMAT.VI_DAY_MONTH_YEAR
    )
  }
  return date.format(
    withoutYear ? DATE_FORMAT.MONTH_DAY : DATE_FORMAT.MONTH_DAY_YEAR
  )
}

/** `Dec 9, 2026, 10:24` */
const formatDateTime = (value: dayjs.ConfigType, lang: string) =>
  `${formatDate(value, lang)}, ${withLocale(value, lang).format(DATE_FORMAT.HOUR_MINUTE)}`

export const dateHelper = { formatRelative, formatDate, formatDateTime }
