/** `IN_REVIEW` → `inReview`: the i18n key for an enum value. */
const toEnumKey = (value: string) =>
  value
    .toLowerCase()
    .replace(/_([a-z0-9])/g, (_, char: string) => char.toUpperCase())

/** Dark text on light avatar fills (#FFAB00, #00B8D9, #FF5630), white otherwise. */
const LIGHT_FILLS = new Set([
  "#FFAB00",
  "#00B8D9",
  "#FF5630",
  "#5BE49B",
  "#C8FAD6",
])
const getAvatarTextColor = (fill: string) =>
  LIGHT_FILLS.has(fill.toUpperCase()) ? "#141A21" : "#FFFFFF"

const formatNumber = (value: number, locale = "en-US") =>
  new Intl.NumberFormat(locale).format(value)

const slugify = (input: string) =>
  input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export const commonHelper = {
  toEnumKey,
  getAvatarTextColor,
  formatNumber,
  slugify,
  copyToClipboard,
}
